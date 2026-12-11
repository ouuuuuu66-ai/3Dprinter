import type {
  ModelFile,
  Scenario,
  ImportResult,
  EditorTask,
  Plate,
} from "../types";
import { folders } from "../mock/data";
import { errors, LIMITS } from "../config";
export const sortFiles = (files: ModelFile[]) =>
  [...files].sort((a, b) => b.addedAt - a.addedAt || a.id.localeCompare(b.id));
export const sumMB = (files: ModelFile[]) =>
  Number(files.reduce((n, f) => n + f.sizeMB, 0).toFixed(6));
export const mb = (value: number) => Number(value.toFixed(1)).toString();
export function canSelect(file: ModelFile, selected: ModelFile[]) {
  return (
    selected.some((f) => f.id === file.id) ||
    selected.length === 0 ||
    (selected[0].format === "STL" &&
      file.format === "STL" &&
      selected.length < LIMITS.stlCount)
  );
}
export function selectionError(files: ModelFile[]): string | null {
  if (files.some((f) => f.sizeMB > LIMITS.fileMB))
    return "文件过大，最大支持100MB。";
  if (files[0]?.format === "STL" && sumMB(files) > LIMITS.totalMB)
    return "已选文件总大小已超过300MB。";
  return null;
}
export const descendants = (id: string): string[] => [
  id,
  ...folders.filter((f) => f.parentId === id).flatMap((f) => descendants(f.id)),
];
// An explicit parent covers its direct files. A half-selected parent does not.
export function covered(id: string, range: string[]): boolean {
  const f = folders.find((f) => f.id === id);
  return range.includes(id) || !!(f?.parentId && covered(f.parentId, range));
}
export function folderState(
  id: string,
  range: string[],
): "checked" | "mixed" | "none" {
  if (covered(id, range)) return "checked";
  return descendants(id).some((x) => covered(x, range)) ? "mixed" : "none";
}
export function normalizeRange(range: string[]): string[] {
  let result = [...new Set(range)];
  for (const f of [...folders].reverse()) {
    const children = folders.filter((c) => c.parentId === f.id);
    if (children.length && children.every((c) => covered(c.id, result)))
      result = [...result.filter((x) => !descendants(f.id).includes(x)), f.id];
  }
  return result
    .filter(
      (id) =>
        !result.some(
          (other) => other !== id && descendants(other).includes(id),
        ),
    )
    .sort();
}
export function toggleFolder(id: string, range: string[]): string[] {
  if (folderState(id, range) !== "checked")
    return normalizeRange([
      ...range.filter((x) => !descendants(id).includes(x)),
      id,
    ]);
  let result = [...range];
  const ancestors: string[] = [];
  let parent = folders.find((f) => f.id === id)?.parentId;
  while (parent) {
    ancestors.push(parent);
    parent = folders.find((f) => f.id === parent)?.parentId;
  }
  for (const ancestor of ancestors.reverse()) {
    if (result.includes(ancestor)) {
      result = result.filter((x) => x !== ancestor);
      result.push(
        ...folders.filter((f) => f.parentId === ancestor).map((f) => f.id),
      );
    }
  }
  return normalizeRange(result.filter((x) => !descendants(id).includes(x)));
}
export const sameRange = (a: string[], b: string[]) =>
  JSON.stringify(normalizeRange(a)) === JSON.stringify(normalizeRange(b));
export function createTask(
  files: ModelFile[],
  count: number,
  assignment?: number[],
): EditorTask {
  const format = files[0].format;
  const plates: Plate[] = Array.from(
    { length: Math.max(1, count) },
    (_, i) => ({ id: "plate-" + i, models: [] }),
  );
  if (format === "3MF")
    plates.forEach((p, i) => {
      p.models = [
        {
          id: `part-${i}`,
          fileId: files[0].id,
          name: `${files[0].name} · 零件 ${i + 1}`,
          x: 42,
          y: 48,
          scale: 1,
        },
      ];
    });
  else
    files.forEach((f, i) =>
      plates[assignment?.[i] ?? i % plates.length].models.push({
        id: "model-" + i,
        fileId: f.id,
        name: f.name,
        x: 25 + (i % 3) * 24,
        y: 35 + (i % 2) * 25,
        scale: 1,
      }),
    );
  return {
    name:
      files.length === 1
        ? files[0].name.replace(/\.(stl|3mf)$/i, "")
        : `模型导入 · ${files.length} 个文件`,
    format,
    plates,
  };
}
export function resolveImport(files: ModelFile[], s: Scenario): ImportResult {
  const base = {
    success: [],
    failed: [],
    task: null,
    manual: false,
  } satisfies Omit<ImportResult, "kind">;
  if (s.error !== "none")
    return {
      ...base,
      kind: s.feedback === "toast" ? "toast" : "failure",
      message: errors[s.error],
    };
  const format = files[0]?.format;
  if (!format) return { ...base, kind: "failure" };
  if ((format === "STL" ? s.stl : s.mf) === "fail")
    return { ...base, kind: "failure" };
  if (format === "STL" && s.stl === "partial") {
    if (files.length < 2) return { ...base, kind: "failure" };
    const success = files.filter((_, i) => i % 2 === 0),
      failed = files
        .filter((_, i) => i % 2 === 1)
        .map((file, i) => ({
          file,
          reason: i % 2 ? errors.size : errors.parse,
        }));
    return {
      kind: "partial",
      success,
      failed,
      task: createTask(success, Math.min(8, Math.ceil(success.length / 2))),
      manual: !s.arrange,
    };
  }
  if (format === "STL" && s.stl === "plates") {
    // Mock: two complete objects per plate; twelve files can fill nine planned plates.
    const planned = files.map((file, i) => ({
      file,
      plate: i < 6 ? Math.floor(i / 2) : i - 3,
    }));
    const success = planned.filter((x) => x.plate < 8).map((x) => x.file),
      failed = planned
        .filter((x) => x.plate >= 8)
        .map((x) => ({ file: x.file, reason: "" }));
    const count = Math.min(8, Math.max(...planned.map((x) => x.plate)) + 1);
    return {
      kind: failed.length ? "plates" : "success",
      success,
      failed,
      task: createTask(
        success,
        count,
        planned.filter((x) => x.plate < 8).map((x) => x.plate),
      ),
      manual: !s.arrange,
    };
  }
  return {
    kind: "success",
    success: files,
    failed: [],
    task: createTask(
      files,
      format === "3MF"
        ? s.plateCount
        : Math.min(8, Math.ceil(files.length / 2)),
    ),
    manual: !s.arrange,
  };
}
