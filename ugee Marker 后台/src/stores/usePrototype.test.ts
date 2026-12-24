import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { readModel, targetLanguages } from "../utils/language";
let store: (typeof import("./usePrototype"))["usePrototype"];
const memory = new Map<string, string>();
beforeAll(async () => {
  Object.defineProperty(globalThis, "localStorage", {
    value: {
      getItem: (key: string) => memory.get(key) || null,
      setItem: (key: string, value: string) => memory.set(key, value),
      removeItem: (key: string) => memory.delete(key),
    },
    configurable: true,
  });
  store = (await import("./usePrototype")).usePrototype;
});
beforeEach(() => {
  store.getState().reset();
});
const startPair = () => {
  const s = store.getState();
  return s.start(s.plan([{ modelId: s.models[0].id, target: "en-US" }]));
};
describe("共享业务状态", () => {
  it("翻译执行期间保存非翻译字段，不改内容、任务状态及审核上下架", () => {
    startPair();
    const s = store.getState(),
      m = s.models[0];
    const before = JSON.parse(JSON.stringify(m));
    s.saveMetadata(m.id, {
      print: { ...m.print, material: "PETG", infill: 15 },
      categoryIds: ["decor"],
      tagIds: ["desktop"],
    });
    const after = store.getState().models[0];
    expect(after.contents).toEqual(before.contents);
    expect(after.statuses).toEqual(before.statuses);
    expect([after.review, after.published]).toEqual([
      before.review,
      before.published,
    ]);
    expect(after.print).toMatchObject({ material: "PETG", infill: 15 });
    expect(store.getState().batch!.status).toBe("running");
  });
  it("同管理员一个批次；运行中选择锁定；源内容快照固定", () => {
    const id = store.getState().models[0].id;
    store.getState().select([id]);
    expect(startPair()).toBeUndefined();
    const first = store.getState().batch!;
    store.getState().select(["another"]);
    expect(store.getState().selections["全部"]).toBeUndefined();
    expect(startPair()).toBe("当前任务未完成，请稍候");
    const m = store.getState().models[0];
    store.getState().saveContent(id, "zh-CN", {
      ...m.contents["zh-CN"],
      name: "源字段后来编辑",
    });
    store.getState().tick(first.createdAt + 100000);
    expect(store.getState().models[0].contents["en-US"].name).toBe(
      first.tasks[0].sourceSnapshot.name,
    );
  });
  it("批次结束后新选择独立，关闭结果不清空新选择", () => {
    startPair();
    store.getState().tick(Date.now() + 100000);
    expect(store.getState().retained).toBe(true);
    const id = store.getState().models[1].id;
    store.getState().select([id]);
    expect(store.getState().retained).toBe(false);
    store.getState().closeResult();
    expect(store.getState().selections["全部"]).toEqual([id]);
  });
  it("创建失败保留旧结果及当前选择；失败重试创建新批次", () => {
    store.getState().setDemo({ outcome: "failure" });
    startPair();
    store.getState().tick(Date.now() + 100000);
    const old = store.getState().batch!,
      id = store.getState().models[2].id;
    store.getState().select([id]);
    store.getState().setDemo({ createFailure: true });
    const pairs = old.tasks
      .filter((t) => t.status === "failed")
      .map((t) => ({ modelId: t.modelId, target: t.target }));
    let s = store.getState();
    expect(s.start(s.plan(pairs))).toBe("翻译任务创建失败，请重试");
    expect(store.getState().batch!.id).toBe(old.id);
    expect(store.getState().selections["全部"]).toEqual([id]);
    store.getState().setDemo({ createFailure: false, outcome: "success" });
    s = store.getState();
    expect(
      s.start(s.plan(pairs), old.tab, [old.tasks[0].modelId]),
    ).toBeUndefined();
    expect(store.getState().batch!.id).not.toBe(old.id);
    expect(
      store.getState().batch!.tasks.map((t) => [t.modelId, t.target]),
    ).toEqual(pairs.map((t) => [t.modelId, t.target]));
  });
  it("持久化恢复运行批次并按时间戳完成", async () => {
    startPair();
    store.getState().setTab("已上架");
    const saved = localStorage.getItem("ugee-t1-prototype-v1")!;
    const oldId = store.getState().batch!.id;
    store.setState({ batch: undefined, retained: false, tab: "全部" });
    localStorage.setItem("ugee-t1-prototype-v1", saved);
    await store.persist.rehydrate();
    expect(store.getState().batch!.id).toBe(oldId);
    expect(store.getState().tab).toBe("已上架");
    expect(store.getState().retained).toBe(true);
    store.getState().tick(Date.now() + 100000);
    expect(store.getState().batch!.status).toBe("completed");
  });
  it("语种启停联动目标选项与Web调用，保留历史内容及翻译状态", () => {
    let s = store.getState();
    const modelId = s.models[1].id;
    s.setLanguages(
      s.languages.map((l) =>
        l.locale === "de-DE" ? { ...l, adapted: true, enabled: true } : l,
      ),
    );
    s.saveContent(modelId, "de-DE", {
      name: "Gespeicherter Modellname",
      description: "Beschreibung",
      files: {},
    });
    s = store.getState();
    const history = s.models.find((m) => m.id === modelId)!;
    expect(targetLanguages(s.languages).some((l) => l.locale === "de-DE")).toBe(
      true,
    );
    expect(readModel(history, "de-DE", s.languages, "empty").name.locale).toBe(
      "de-DE",
    );
    s.setLanguages(
      s.languages.map((l) =>
        l.locale === "de-DE" ? { ...l, enabled: false } : l,
      ),
    );
    s = store.getState();
    expect(targetLanguages(s.languages).some((l) => l.locale === "de-DE")).toBe(
      false,
    );
    expect(readModel(history, "de-DE", s.languages, "empty").name.locale).toBe(
      "en-US",
    );
    expect(s.models.find((m) => m.id === modelId)).toEqual(history);
    s.setLanguages(
      s.languages.map((l) =>
        l.locale === "de-DE" ? { ...l, enabled: true } : l,
      ),
    );
    s = store.getState();
    expect(s.models.find((m) => m.id === modelId)!.statuses["de-DE"]).toBe(
      "translated",
    );
    expect(readModel(history, "de-DE", s.languages, "empty").name.value).toBe(
      "Gespeicherter Modellname",
    );
  });
  it("部分跳过批次保留普通选中记录，在其他Tab创建新批次才替换旧记录", () => {
    let s = store.getState();
    const selectedIds = [s.models[0].id, s.models[1].id];
    s.select(selectedIds);
    s.setDemo({ duplicateMode: "first" });
    s = store.getState();
    const plan = s.plan(
      selectedIds.map((modelId) => ({ modelId, target: "en-US" })),
    );
    expect(s.start(plan, "全部", selectedIds)).toBeUndefined();
    expect(store.getState().batch).toMatchObject({
      total: 1,
      skipped: 1,
      selectedModelIds: selectedIds,
    });
    store.getState().tick(Date.now() + 100000);
    store.getState().setTab("已上架");
    store.getState().select([selectedIds[1]]);
    store.getState().setDemo({ duplicateMode: "none", createFailure: true });
    s = store.getState();
    const retry = s.plan([{ modelId: selectedIds[1], target: "en-US" }]);
    expect(s.start(retry)).toBe("翻译任务创建失败，请重试");
    expect(store.getState().batch!.tab).toBe("全部");
    s.setDemo({ createFailure: false });
    s = store.getState();
    expect(s.start(retry)).toBeUndefined();
    expect(store.getState().batch).toMatchObject({
      tab: "已上架",
      selectedModelIds: [selectedIds[1]],
    });
    expect(store.getState().selections["全部"]).toBeUndefined();
  });
});
