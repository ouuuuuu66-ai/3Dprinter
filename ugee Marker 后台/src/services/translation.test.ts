import { describe, expect, it } from "vitest";
import { models, languages, demo } from "../mocks/data";
import { clone, validatePlan, advanceBatch } from "./translation";
import { readField, readModel } from "../utils/language";
import type { TranslationBatch } from "../types";
describe("逐字段语言读取", () => {
  it("每个字段独立兜底；未知、未启用与未适配请求回英文", () => {
    const model = clone(models[1]);
    model.contents["en-US"].description = "English description";
    model.contents["de-DE"] = {
      name: "Deutscher Name",
      description: "",
      files: {},
    };
    const enabled = languages.map((l) =>
      l.locale === "de-DE" ? { ...l, enabled: true, adapted: true } : l,
    );
    const result = readModel(model, "de-DE", enabled, "empty");
    expect(result.name.value).toBe("Deutscher Name");
    expect(result.description.value).toBe("English description");
    for (const request of ["unknown", "", "de-DE"])
      expect(readModel(model, request, languages, "empty").name.locale).toBe(
        "en-US",
      );
    expect(
      readField({ "en-US": "" }, "unknown", languages, "empty"),
    ).toMatchObject({ value: "", pending: true });
    expect(
      readField({ "en-US": "" }, "unknown", languages, "marker").value,
    ).toContain("待确认");
  });
});
describe("创建前校验", () => {
  it("重复任务优先跳过，覆盖模型去重", () => {
    const data = clone(models);
    data[0].statuses["en-US"] = "waiting";
    const pairs = [
      { modelId: data[0].id, target: "en-US" },
      { modelId: data[1].id, target: "en-US" },
      { modelId: data[1].id, target: "zh-CN" },
    ];
    const result = validatePlan(pairs, data, languages, {
      ...demo,
      skipIdenticalContent: false,
    });
    expect(result.pairs).toHaveLength(2);
    expect(result.skipped).toBe(1);
    expect(result.duplicateCount).toBe(1);
    expect(result.overwriteIds).toEqual([data[1].id]);
  });
  it("相同语言内容判定可配置，不强制固化", () => {
    const pair = [{ modelId: models[1].id, target: "zh-CN" }];
    expect(validatePlan(pair, models, languages, demo).pairs).toHaveLength(0);
    expect(
      validatePlan(pair, models, languages, {
        ...demo,
        skipIdenticalContent: false,
      }).pairs,
    ).toHaveLength(1);
  });
  it("混选官方与用户模型，部分重复不计覆盖；多个目标仅计一个覆盖模型", () => {
    const data = clone(models);
    const enabled = languages.map((l) =>
      ["de-DE", "fr-FR"].includes(l.locale)
        ? { ...l, adapted: true, enabled: true }
        : l,
    );
    data[0].statuses["en-US"] = "translating";
    data[1].contents["de-DE"] = clone(data[1].contents["en-US"]);
    const pairs = [
      { modelId: data[0].id, target: "en-US" },
      { modelId: data[0].id, target: "fr-FR" },
      { modelId: data[1].id, target: "en-US" },
      { modelId: data[1].id, target: "de-DE" },
    ];
    const before = clone(data);
    const result = validatePlan(pairs, data, enabled, demo);
    expect(data[0].type).not.toBe(data[1].type);
    expect(result).toMatchObject({
      skipped: 1,
      duplicateCount: 1,
      overwriteIds: [data[1].id],
    });
    expect(result.pairs).toHaveLength(3);
    expect(data).toEqual(before);
  });
});
describe("独立批次推进", () => {
  it("时间戳补算、失败保留内容、成功写入，元数据不变", () => {
    const data = clone(models),
      source = clone(data[0].contents["zh-CN"]);
    const batch: TranslationBatch = {
      id: "b1",
      administratorId: "admin",
      tab: "全部",
      createdAt: 1000,
      selectedModelIds: [data[0].id, data[1].id],
      total: 2,
      processed: 0,
      success: 0,
      failed: 0,
      skipped: 1,
      status: "running",
      closed: false,
      execution: {
        durationMs: 100,
        outcome: "partial",
        failureReason: "timeout",
      },
      tasks: [0, 1].map((i) => ({
        id: `t${i}`,
        batchId: "b1",
        modelId: data[i].id,
        target: "en-US",
        sourceLanguage: "zh-CN",
        sourceSnapshot: source,
        type: "ai",
        status: "waiting",
      })),
    };
    const inProgress = advanceBatch(batch, data, 1050);
    expect(inProgress.batch.tasks[0].status).toBe("translating");
    expect(inProgress.batch.tasks[1].status).toBe("waiting");
    const completed = advanceBatch(
      JSON.parse(JSON.stringify(batch)),
      data,
      5000,
    );
    expect(completed.batch).toMatchObject({
      status: "completed",
      processed: 2,
      total: 2,
      success: 1,
      failed: 1,
      skipped: 1,
    });
    expect(completed.models[0].contents["en-US"].name).toContain(source.name);
    expect(completed.models[1].contents["en-US"]).toEqual(
      data[1].contents["en-US"],
    );
    expect(completed.models[1].statuses["en-US"]).toBe("failed");
    expect(
      completed.models.map((m) => [
        m.review,
        m.published,
        m.categoryIds,
        m.tagIds,
        m.files,
      ]),
    ).toEqual(
      data.map((m) => [
        m.review,
        m.published,
        m.categoryIds,
        m.tagIds,
        m.files,
      ]),
    );
    expect(batch.processed).toBe(0);
  });
});
