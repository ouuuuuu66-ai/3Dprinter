import { useState } from "react";
import { ChevronRight, Database } from "../assets/icons";
import { folders } from "../mock/data";
import { folderState, sameRange, toggleFolder } from "../features/rules";
import { BottomSheet, Checkbox, FolderRow } from "./ui";
export function FolderPicker({
  range,
  onClose,
  onConfirm,
}: {
  range: string[];
  onClose: () => void;
  onConfirm: (range: string[]) => void;
}) {
  const [draft, setDraft] = useState([...range]);
  const [directory, setDirectory] = useState<string | null>(null);
  const parent = folders.find((f) => f.id === directory);
  const crumbs = [];
  let f = parent;
  while (f) {
    crumbs.unshift(f);
    f = folders.find((p) => p.id === f!.parentId);
  }
  return (
    <BottomSheet
      appearance="scope"
      title="选择要扫描的文件夹"
      onClose={onClose}
    >
      <div className="breadcrumb">
        <button onClick={() => setDirectory(null)}>
          <Database /> 内部存储
        </button>
        {crumbs.map((f) => (
          <span key={f.id}>
            <ChevronRight />
            <button onClick={() => setDirectory(f.id)}>{f.name}</button>
          </span>
        ))}
      </div>
      <div className="sheet-folders">
        {parent && (
          <button
            className="up-folder"
            onClick={() => setDirectory(parent.parentId)}
          >
            返回上一级
          </button>
        )}
        {folders
          .filter((f) => f.parentId === directory)
          .map((f) => (
            <FolderRow
              appearance="directory"
              key={f.id}
              folder={f}
              onOpen={() => setDirectory(f.id)}
              checkbox={
                <Checkbox
                  label={`扫描 ${f.name}`}
                  state={folderState(f.id, draft)}
                  onChange={() => setDraft(toggleFolder(f.id, draft))}
                />
              }
            />
          ))}
        {!folders.some((f) => f.parentId === directory) && (
          <p className="folder-empty">此目录没有子文件夹</p>
        )}
      </div>
      <div className="sheet-action">
        <small>已选择 {draft.length} 项扫描范围</small>
        <button
          className="primary"
          disabled={!draft.length || sameRange(draft, range)}
          onClick={() => onConfirm(draft)}
        >
          确认并重新扫描
        </button>
      </div>
    </BottomSheet>
  );
}
