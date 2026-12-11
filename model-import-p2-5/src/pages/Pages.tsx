import { ChevronRight, Folder } from "../assets/icons";
import type { Prototype } from "../store/usePrototype";
import { folders } from "../mock/data";
import { canSelect, covered, sortFiles } from "../features/rules";
import {
  AppHeader,
  EmptyState,
  FileCard,
  FolderRow,
  FormatTabs,
  ImportActionBar,
} from "../components/ui";
export { CreativeSpace, AddPrinter, ModelImportHome } from "./EntryPages";
import { CreativeSpace, AddPrinter, ModelImportHome } from "./EntryPages";
export function AutoScan({ p }: { p: Prototype }) {
  const { state: s } = p;
  const visible = sortFiles(
    s.files.filter(
      (f) =>
        covered(f.folderId, s.range) &&
        (s.tab === "全部" || s.tab === f.format),
    ),
  );
  const range =
    s.range
      .map((id) =>
        folders.find((f) => f.id === id)?.path.replace("内部存储/", ""),
      )
      .slice(0, 3)
      .join("、") + (s.range.length > 3 ? "…" : "");
  return (
    <>
      <AppHeader
        appearance="scan"
        title="自动扫描"
        onBack={() => p.back()}
        right={
          <button
            className="icon-button"
            aria-label="扫描范围设置"
            onClick={() => p.patch({ sheet: true })}
          >
            <Folder />
          </button>
        }
      />
      <div className="scan-range" title={range}>
        <span>扫描范围：</span>
        <p>{range}</p>
      </div>
      <FormatTabs value={s.tab} onChange={(tab) => p.patch({ tab })} />
      <main className="file-list app-scroll">
        {s.scan === "error" ? (
          <EmptyState appearance="scan" failed onRetry={() => p.scan()} />
        ) : s.scan === "loading" ? null : !visible.length ? (
          <EmptyState appearance="scan" />
        ) : (
          visible.map((f) => (
            <FileCard
              appearance="scan"
              key={f.id}
              file={f}
              selecting
              checked={s.selected.includes(f.id)}
              disabled={!canSelect(f, p.selected)}
              onClick={() => p.toggle(f)}
            />
          ))
        )}
      </main>
      <ImportActionBar files={p.selected} onImport={p.importFiles} />
    </>
  );
}
export function LocalFiles({ p }: { p: Prototype }) {
  const { state: s } = p;
  const directory = folders.find((f) => f.id === s.directory);
  const crumbs = [];
  let f = directory;
  while (f) {
    crumbs.unshift(f);
    f = folders.find((x) => x.id === f!.parentId);
  }
  const visible = sortFiles(s.files.filter((f) => f.folderId === s.directory));
  return (
    <>
      <AppHeader
        appearance="local"
        title="本地文件"
        onBack={() => {
          if (directory) p.patch({ directory: directory.parentId });
          else p.back();
        }}
        right={
          s.selecting ? (
            <button
              className="text-button"
              onClick={() => p.patch({ selecting: false, selected: [] })}
            >
              取消
            </button>
          ) : undefined
        }
      />
      <div className="local-path">
        <div className="breadcrumb">
          <Folder aria-hidden="true" />
          <button onClick={() => p.patch({ directory: null })}>内部存储</button>
          {crumbs.map((f) => (
            <span key={f.id}>
              <ChevronRight />
              <button onClick={() => p.patch({ directory: f.id })}>
                {f.name}
              </button>
            </span>
          ))}
        </div>
        <small>{directory?.path ?? "内部存储"}</small>
      </div>
      <main
        className={`file-list app-scroll local-browser ${s.selecting ? "selecting" : ""}`}
      >
        <div className="local-folders">
          {folders
            .filter((f) => f.parentId === s.directory)
            .sort((a, b) => b.addedAt - a.addedAt)
            .map((f) => (
              <FolderRow
                appearance="directory"
                key={f.id}
                folder={f}
                onOpen={() => p.patch({ directory: f.id })}
              />
            ))}
        </div>
        <div className="local-models">
          {visible.map((f) => (
            <FileCard
              appearance="local"
              key={f.id}
              file={f}
              selecting={s.selecting}
              checked={s.selected.includes(f.id)}
              disabled={s.selecting && !canSelect(f, p.selected)}
              onClick={() => p.clickLocal(f)}
            />
          ))}
        </div>
        {!visible.length &&
          !folders.some((f) => f.parentId === s.directory) && <EmptyState />}
      </main>
      {s.selecting && (
        <ImportActionBar files={p.selected} onImport={p.importFiles} />
      )}
    </>
  );
}
export { ModelEditor } from "./EditorPage";
import { ModelEditor } from "./EditorPage";
export function Pages({ p }: { p: Prototype }) {
  switch (p.state.page) {
    case "CreativeSpace":
      return <CreativeSpace p={p} />;
    case "AddPrinter":
      return <AddPrinter p={p} />;
    case "ModelImportHome":
      return <ModelImportHome p={p} />;
    case "AutoScan":
      return <AutoScan p={p} />;
    case "LocalFiles":
      return <LocalFiles p={p} />;
    case "ModelEditor":
      return <ModelEditor p={p} />;
  }
}
