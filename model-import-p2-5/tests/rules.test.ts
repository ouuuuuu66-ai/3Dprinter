import { test } from "node:test";
import assert from "node:assert/strict";
import {
  canSelect,
  covered,
  folderState,
  normalizeRange,
  resolveImport,
  sameRange,
  selectionError,
  sumMB,
  toggleFolder,
} from "../src/features/rules";
import { defaultScenario } from "../src/config";
import { getFiles, makeFile } from "../src/mock/data";
test("100MB and 300MB inclusive boundaries; invalid selection remains representable", () => {
  const a = makeFile("a", "a.stl", "documents", 100);
  assert.equal(selectionError([a]), null);
  assert.equal(
    selectionError([{ ...a, sizeMB: 100.1 }]),
    "文件过大，最大支持100MB。",
  );
  assert.equal(selectionError([a, { ...a, id: "b" }, { ...a, id: "c" }]), null);
  assert.equal(
    selectionError([
      a,
      { ...a, id: "b" },
      { ...a, id: "c" },
      { ...a, id: "d", sizeMB: 0.1 },
    ]),
    "已选文件总大小已超过300MB。",
  );
  assert.equal(
    selectionError([{ ...a, sizeMB: 101 }].filter(() => false)),
    null,
  );
});
test("20 STL cap; selected rows remain cancellable; formats exclusive", () => {
  const files = getFiles({ ...defaultScenario, dataset: "many" });
  assert.equal(canSelect(files[20], files.slice(0, 20)), false);
  assert.equal(canSelect(files[0], files.slice(0, 20)), true);
  assert.equal(canSelect(files[20], files.slice(0, 19)), true);
  const mf = makeFile("mf", "mf.3mf", "documents", 1, "3MF");
  assert.equal(canSelect(mf, [files[0]]), false);
  assert.equal(canSelect(files[0], [mf]), false);
  assert.equal(canSelect({ ...mf, id: "other" }, [mf]), false);
  assert.equal(canSelect(mf, [mf]), true);
  assert.equal(canSelect(mf, []), true);
});
test("range parent full -> partial excludes parent direct files -> full", () => {
  const range = ["documents", "download"];
  const partial = toggleFolder("models", range);
  assert.equal(folderState("documents", partial), "mixed");
  assert.equal(covered("documents", partial), false);
  assert.equal(covered("projects", partial), true);
  assert.equal(covered("models", partial), false);
  assert.equal(folderState("download", partial), "checked");
  const full = toggleFolder("models", partial);
  assert.equal(folderState("documents", full), "checked");
  assert.equal(covered("documents", full), true);
  assert.equal(sameRange(full, range), true);
});
test("clicking mixed restores full; cross directory; canonical ranges", () => {
  const partial = toggleFolder("models", ["documents"]);
  assert.deepEqual(toggleFolder("documents", partial), ["documents"]);
  const cross = toggleFolder("3d", partial);
  assert.equal(folderState("download", cross), "mixed");
  assert.equal(folderState("documents", cross), "mixed");
  assert.equal(sameRange(["models", "projects"], ["documents"]), true);
  assert.deepEqual(normalizeRange(["documents", "models"]), ["documents"]);
  assert.deepEqual(toggleFolder("documents", ["documents"]), []);
});
test("default dataset shared paths and stable ids; distinct duplicate names", () => {
  const files = getFiles(defaultScenario);
  assert.equal(files.length, 6);
  assert.equal(sumMB(files), 66.8);
  assert.equal(files.find((f) => f.id === "dino")!.format, "3MF");
  const duplicates = getFiles({ ...defaultScenario, dataset: "duplicate" });
  assert.equal(duplicates[0].name, duplicates[1].name);
  assert.notEqual(duplicates[0].id, duplicates[1].id);
  assert.notEqual(duplicates[0].path, duplicates[1].path);
});
test("STL success and partial only successful files enter task", () => {
  const files = getFiles({ ...defaultScenario, dataset: "stl" });
  const success = resolveImport(files, defaultScenario);
  assert.equal(success.kind, "success");
  assert.equal(success.task!.plates.flatMap((p) => p.models).length, 4);
  const partial = resolveImport(files, { ...defaultScenario, stl: "partial" });
  assert.equal(partial.kind, "partial");
  assert.equal(partial.success.length, 2);
  assert.equal(partial.failed.length, 2);
  assert.equal(partial.task!.plates.flatMap((p) => p.models).length, 2);
  assert.equal(
    resolveImport(files.slice(0, 1), { ...defaultScenario, stl: "partial" })
      .kind,
    "failure",
  );
});
test("STL plate cap keeps 11 files in 8 plates; file and plate counts differ", () => {
  const files = getFiles({ ...defaultScenario, dataset: "plates" });
  const result = resolveImport(files, { ...defaultScenario, stl: "plates" });
  assert.equal(result.kind, "plates");
  assert.equal(result.success.length, 11);
  assert.equal(result.failed.length, 1);
  assert.equal(result.task!.plates.length, 8);
  assert.equal(result.task!.plates.flatMap((p) => p.models).length, 11);
  assert.equal(result.task!.plates[0].models.length, 2);
  assert.equal(result.task!.plates[7].models.length, 1);
});
test("precise totals and per-ID size overrides survive duplicate names", () => {
  const a = makeFile("a", "a.stl", "documents", 99.9);
  assert.equal(
    selectionError([
      a,
      { ...a, id: "b" },
      { ...a, id: "c" },
      { ...a, id: "d", sizeMB: 0.31 },
    ]),
    "已选文件总大小已超过300MB。",
  );
  const files = getFiles({
    ...defaultScenario,
    dataset: "duplicate",
    fileSizes: { same1: 101 },
  });
  assert.equal(files[0].sizeMB, 101);
  assert.equal(files[1].sizeMB, 9.6);
});
test("3MF whole file only and no fixed eight plate cap", () => {
  const file = getFiles(defaultScenario).find((f) => f.format === "3MF")!;
  const result = resolveImport([file], {
    ...defaultScenario,
    stl: "partial",
    plateCount: 12,
  });
  assert.equal(result.kind, "success");
  assert.equal(result.task!.plates.length, 12);
  assert.equal(result.success.length, 1);
  assert.equal(result.failed.length, 0);
  assert.equal(
    resolveImport([file], { ...defaultScenario, mf: "fail" }).kind,
    "failure",
  );
});
test("business errors override success, feedback modes do not overlap; arrange is success", () => {
  const files = getFiles(defaultScenario).slice(0, 1);
  assert.equal(
    resolveImport(files, { ...defaultScenario, error: "network" }).kind,
    "toast",
  );
  assert.equal(
    resolveImport(files, {
      ...defaultScenario,
      error: "task",
      feedback: "modal",
    }).kind,
    "failure",
  );
  assert.equal(
    resolveImport(files, { ...defaultScenario, error: "parse" }).task,
    null,
  );
  const manual = resolveImport(files, { ...defaultScenario, arrange: false });
  assert.equal(manual.kind, "success");
  assert.equal(manual.manual, true);
  assert.ok(manual.task);
});
