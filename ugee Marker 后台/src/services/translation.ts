import type {
  Content,
  DemoConfig,
  DraftPlan,
  Language,
  Model,
  TaskPair,
  TranslationBatch,
} from "../types";
import { targetLanguages } from "../utils/language";
export const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));
export const hasContent = (c?: Content) =>
  !!c &&
  (!!c.name.trim() ||
    !!c.description.trim() ||
    Object.values(c.files).some((f) => f.name.trim() || f.description.trim()));
export function validatePlan(
  pairs: TaskPair[],
  models: Model[],
  languages: Language[],
  demo: DemoConfig,
): DraftPlan {
  const allowed = new Set(targetLanguages(languages).map((l) => l.locale));
  const unique = [
    ...new Map(
      pairs
        .filter(
          (p) =>
            allowed.has(p.target) && models.some((m) => m.id === p.modelId),
        )
        .map((p) => [p.modelId + "|" + p.target, p]),
    ).values(),
  ];
  const nonDuplicate = unique.filter((p, i) => {
    const status = models.find((m) => m.id === p.modelId)!.statuses[p.target];
    return (
      status !== "waiting" &&
      status !== "translating" &&
      demo.duplicateMode !== "all" &&
      !(demo.duplicateMode === "first" && i === 0)
    );
  });
  const remaining = nonDuplicate.filter((p) => {
    const m = models.find((m) => m.id === p.modelId)!;
    return !(
      demo.reuseSameLanguage &&
      demo.skipIdenticalContent &&
      m.sourceHint === p.target &&
      hasContent(m.contents[p.target]) &&
      JSON.stringify(m.contents[p.target]) ===
        JSON.stringify(m.contents["zh-CN"])
    );
  });
  return {
    pairs: remaining,
    skipped: unique.length - remaining.length,
    duplicateCount: unique.length - nonDuplicate.length,
    overwriteIds: [
      ...new Set(
        remaining
          .filter((p) =>
            hasContent(
              models.find((m) => m.id === p.modelId)!.contents[p.target],
            ),
          )
          .map((p) => p.modelId),
      ),
    ],
  };
}
// 仅为评审提供确定性内容；不连接 AI，不推断真实源语言。
export function simulateTranslation(
  source: Content,
  target: string,
  sourceLanguage: string,
  reuse: boolean,
): Content {
  if (reuse && target === sourceLanguage) return clone(source);
  const prefix = `[模拟译文 ${target}] `;
  return {
    name: source.name ? prefix + source.name : "",
    description: source.description ? prefix + source.description : "",
    files: Object.fromEntries(
      Object.entries(source.files).map(([id, f]) => [
        id,
        {
          name: f.name ? prefix + f.name : "",
          description: f.description ? prefix + f.description : "",
        },
      ]),
    ),
  };
}
export function advanceBatch(
  batch: TranslationBatch,
  models: Model[],
  now: number,
): { batch: TranslationBatch; models: Model[] } {
  if (batch.status === "completed") return { batch, models };
  const next = clone(batch),
    updated = clone(models);
  next.tasks.forEach((task, index) => {
    if (task.status === "translated" || task.status === "failed") return;
    const start = next.createdAt + index * next.execution.durationMs;
    if (now < start) return;
    const model = updated.find((m) => m.id === task.modelId)!;
    task.startedAt = start;
    if (now < start + next.execution.durationMs) {
      task.status = "translating";
      model.statuses[task.target] = "translating";
      return;
    }
    const fail =
      next.execution.outcome === "failure" ||
      (next.execution.outcome === "partial" && index % 2 === 1);
    task.finishedAt = start + next.execution.durationMs;
    if (fail) {
      task.status = "failed";
      task.failureReason = next.execution.failureReason;
      model.statuses[task.target] = "failed";
    } else {
      task.status = "translated";
      task.result = simulateTranslation(
        task.sourceSnapshot,
        task.target,
        task.sourceLanguage,
        task.type === "reuse",
      );
      model.contents[task.target] = clone(task.result);
      model.statuses[task.target] = "translated";
    }
  });
  next.success = next.tasks.filter((t) => t.status === "translated").length;
  next.failed = next.tasks.filter((t) => t.status === "failed").length;
  next.processed = next.success + next.failed;
  if (next.processed === next.total) next.status = "completed";
  return { batch: next, models: updated };
}
