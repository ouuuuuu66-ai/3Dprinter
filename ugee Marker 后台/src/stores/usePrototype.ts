import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { models, languages, demo, emptyContent } from "../mocks/data";
import { advanceBatch, clone, validatePlan } from "../services/translation";
import type {
  Content,
  DemoConfig,
  DraftPlan,
  Language,
  Model,
  ModelTab,
  TaskPair,
  TranslationBatch,
} from "../types";
interface State {
  models: Model[];
  languages: Language[];
  demo: DemoConfig;
  tab: ModelTab;
  selections: Partial<Record<ModelTab, string[]>>;
  retained: boolean;
  batch?: TranslationBatch;
  setTab: (tab: ModelTab) => void;
  select: (ids: string[]) => void;
  setLanguages: (languages: Language[]) => void;
  setDemo: (data: Partial<DemoConfig>) => void;
  plan: (pairs: TaskPair[]) => DraftPlan;
  start: (
    plan: DraftPlan,
    tab?: ModelTab,
    selectedIds?: string[],
  ) => string | undefined;
  tick: (now?: number) => void;
  closeResult: () => void;
  saveContent: (id: string, locale: string, content: Content) => void;
  setPublished: (ids: string[], published: boolean) => void;
  saveMetadata: (
    id: string,
    data: Pick<Model, "print" | "categoryIds" | "tagIds">,
  ) => void;
  reset: () => void;
}
export const usePrototype = create<State>()(
  persist(
    (set, get) => ({
      models: clone(models),
      languages: clone(languages),
      demo: clone(demo),
      tab: "全部",
      selections: {},
      retained: false,
      setTab: (tab) => set({ tab }),
      select: (ids) => {
        const s = get();
        if (s.batch?.tab === s.tab && s.batch.status === "running") return;
        set({
          selections: { ...s.selections, [s.tab]: ids },
          retained: s.batch?.tab === s.tab ? false : s.retained,
        });
      },
      setLanguages: (languages) => set({ languages }),
      setDemo: (data) => set((s) => ({ demo: { ...s.demo, ...data } })),
      plan: (pairs) =>
        validatePlan(pairs, get().models, get().languages, get().demo),
      start: (plan, tab, selectedIds) => {
        const s = get();
        if (s.batch?.status === "running") return "当前任务未完成，请稍候";
        if (s.demo.serviceUnavailable)
          return "AI翻译服务暂时不可用，请稍后重试";
        if (s.demo.createFailure) return "翻译任务创建失败，请重试";
        const checked = validatePlan(plan.pairs, s.models, s.languages, {
          ...s.demo,
          duplicateMode: "none",
        });
        if (!checked.pairs.length)
          return checked.duplicateCount === plan.pairs.length
            ? "所选模型及语种已存在翻译任务"
            : "当前内容无需重复翻译";
        const id = crypto.randomUUID(),
          createdAt = Date.now(),
          origin = tab || s.tab;
        const tasks = checked.pairs.map((p, i) => {
          const m = s.models.find((m) => m.id === p.modelId)!;
          return {
            id: `${id}-${i}`,
            batchId: id,
            modelId: p.modelId,
            target: p.target,
            sourceLanguage: m.sourceHint,
            sourceSnapshot: clone(m.contents["zh-CN"] || emptyContent()),
            type:
              s.demo.reuseSameLanguage && m.sourceHint === p.target
                ? ("reuse" as const)
                : ("ai" as const),
            status: "waiting" as const,
          };
        });
        const batch: TranslationBatch = {
          id,
          administratorId: "demo-admin",
          tab: origin,
          createdAt,
          selectedModelIds: selectedIds || [
            ...new Set(tasks.map((t) => t.modelId)),
          ],
          tasks,
          total: tasks.length,
          processed: 0,
          success: 0,
          failed: 0,
          skipped: plan.skipped + checked.skipped,
          status: "running",
          closed: false,
          execution: {
            durationMs: s.demo.durationMs,
            outcome: s.demo.outcome,
            failureReason: s.demo.failureReason,
          },
        };
        const nextModels = clone(s.models);
        tasks.forEach((t) => {
          nextModels.find((m) => m.id === t.modelId)!.statuses[t.target] =
            "waiting";
        });
        const selections = { ...s.selections };
        if (s.batch) delete selections[s.batch.tab];
        delete selections[origin];
        set({ models: nextModels, batch, retained: true, selections });
        return undefined;
      },
      tick: (now = Date.now()) => {
        const s = get();
        if (!s.batch || s.batch.status !== "running") return;
        set(advanceBatch(s.batch, s.models, now));
      },
      closeResult: () => {
        const s = get();
        if (!s.batch || s.batch.status === "running") return;
        set({ batch: { ...s.batch, closed: true }, retained: false });
      },
      saveContent: (id, locale, content) =>
        set((s) => ({
          models: s.models.map((m) =>
            m.id !== id ||
            ["waiting", "translating"].includes(m.statuses[locale])
              ? m
              : {
                  ...m,
                  contents: { ...m.contents, [locale]: clone(content) },
                  statuses: { ...m.statuses, [locale]: "translated" },
                },
          ),
        })),
      setPublished: (ids, published) =>
        set((s) => ({
          models: s.models.map((m) =>
            ids.includes(m.id) ? { ...m, published } : m,
          ),
        })),
      saveMetadata: (id, data) =>
        set((s) => ({
          models: s.models.map((m) =>
            m.id === id ? { ...m, ...clone(data) } : m,
          ),
        })),
      reset: () =>
        set({
          models: clone(models),
          languages: clone(languages),
          demo: clone(demo),
          tab: "全部",
          selections: {},
          retained: false,
          batch: undefined,
        }),
    }),
    {
      name: "ugee-t1-prototype-v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
