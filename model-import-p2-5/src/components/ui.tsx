import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  X,
  Folder,
  ChevronRight,
  Box,
  FileBox,
  Search,
  LoaderCircle,
  Wifi,
  BatteryFull,
  Signal,
  Check,
  Minus,
  ChevronLeft,
  CornerUpLeft,
} from "../assets/icons";
import type {
  ModelFile,
  Folder as FolderType,
  Format,
  ImportResult,
} from "../types";
import { mb, sumMB, selectionError } from "../features/rules";
import { ModelFormatIcon } from "./ModelFormatIcon";
import { DirectoryIcon } from "./DirectoryIcon";
import emptyFolder from "../assets/scan/empty-folder.jpg";
import failedFolder from "../assets/scan/failed-folder.jpg";
export function PhoneFrame({
  children,
  appearance = "",
}: {
  children: ReactNode;
  appearance?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      setScale(Math.min((height - 4) / 1672, (width - 4) / 941));
    });
    if (host.current) observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="phone-host" ref={host}>
      <div
        className="phone-bound"
        style={{ width: 941 * scale, height: 1672 * scale }}
      >
        <div
          className={`phone ${appearance}`}
          style={{ transform: `scale(${scale})` }}
        >
          <div className="statusbar">
            <span>9:41</span>
            <div>
              <Signal />
              <Wifi />
              <BatteryFull />
            </div>
          </div>
          {children}
          <div className="safe-area">
            <i />
          </div>
        </div>
      </div>
    </div>
  );
}
export function AppHeader({
  title,
  onBack,
  right,
  appearance,
}: {
  title: string;
  onBack: () => void;
  right?: ReactNode;
  appearance?: "import-entry" | "printer-entry" | "scan" | "local" | "editor";
}) {
  return (
    <header className={`app-header ${appearance ?? ""}`}>
      <button className="icon-button" onClick={onBack} aria-label="返回">
        {appearance === "import-entry" ||
        appearance === "scan" ||
        appearance === "local" ||
        appearance === "editor" ? (
          <ChevronLeft />
        ) : appearance === "printer-entry" ? (
          <CornerUpLeft />
        ) : (
          <ArrowLeft />
        )}
      </button>
      <h1>{title}</h1>
      <div className="header-right">{right}</div>
    </header>
  );
}
export function Checkbox({
  state = "none",
  disabled = false,
  onChange,
  label,
}: {
  state?: "none" | "checked" | "mixed";
  disabled?: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      className={`checkbox ${state}`}
      role="checkbox"
      aria-checked={state === "mixed" ? "mixed" : state === "checked"}
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
    >
      {state === "checked" ? <Check /> : state === "mixed" ? <Minus /> : null}
    </button>
  );
}
export function FormatTabs({
  value,
  onChange,
}: {
  value: "全部" | Format;
  onChange: (value: "全部" | Format) => void;
}) {
  return (
    <div className="format-tabs" role="tablist">
      {(["全部", "STL", "3MF"] as const).map((tab) => (
        <button
          role="tab"
          aria-selected={value === tab}
          className={value === tab ? "active" : ""}
          key={tab}
          onClick={() => onChange(tab)}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}
export function FileCard({
  file,
  selecting,
  checked,
  disabled,
  onClick,
  appearance,
}: {
  file: ModelFile;
  selecting: boolean;
  checked: boolean;
  disabled: boolean;
  onClick: () => void;
  appearance?: "scan" | "local";
}) {
  return (
    <div className={`file-row ${checked ? "selected" : ""}`}>
      {selecting && (
        <Checkbox
          label={`选择 ${file.name}`}
          state={checked ? "checked" : "none"}
          disabled={disabled}
          onChange={onClick}
        />
      )}
      <button
        className="file-main"
        onClick={onClick}
        aria-label={selecting ? `切换选择 ${file.name}` : `浏览 ${file.name}`}
        disabled={selecting && disabled}
      >
        {appearance === "scan" || appearance === "local" ? (
          <ModelFormatIcon format={file.format} />
        ) : (
          <span className={`file-icon ${file.format === "3MF" ? "mf" : ""}`}>
            <FileBox />
            <b>{file.format}</b>
          </span>
        )}
        <span className="file-text">
          <strong>{file.name}</strong>
          <small>
            {file.format}
            <em>·</em>
            {(appearance === "scan" || appearance === "local") &&
            /^\d{1,2}:\d{2}$/.test(file.displayTime)
              ? `${Number(file.displayTime.split(":")[0]) >= 12 ? "下午" : "上午"} ${file.displayTime}`
              : file.displayTime}
            <em>·</em>
            {mb(file.sizeMB)} MB
          </small>
        </span>
      </button>
    </div>
  );
}
export function FolderRow({
  folder,
  onOpen,
  checkbox,
  appearance,
}: {
  folder: FolderType;
  onOpen: () => void;
  checkbox?: ReactNode;
  appearance?: "directory";
}) {
  return (
    <div className="folder-row">
      {checkbox}
      <button onClick={onOpen}>
        {appearance === "directory" ? <DirectoryIcon /> : <Folder />}
        <span>{folder.name}</span>
        <ChevronRight />
      </button>
    </div>
  );
}
export function ImportActionBar({
  files,
  onImport,
}: {
  files: ModelFile[];
  onImport: () => void;
}) {
  return (
    <footer className="import-bar">
      <div>
        <strong>已选 {files.length} 个文件</strong>
        <small>合计：{mb(sumMB(files))} MB</small>
      </div>
      <button
        className="primary"
        disabled={!files.length || !!selectionError(files)}
        onClick={onImport}
      >
        导入
      </button>
    </footer>
  );
}
export function LoadingOverlay({
  text,
  cancel,
  appearance,
}: {
  text: string;
  cancel?: () => void;
  appearance?: "entry" | "scan" | "import";
}) {
  return (
    <div
      className={`loading-overlay ${appearance === "entry" ? "entry-loading" : appearance === "scan" ? "scan-loading" : appearance === "import" ? "import-loading" : ""}`}
      role="status"
      aria-label={text}
    >
      {cancel && (
        <button className="loading-back" onClick={cancel}>
          {appearance === "scan" ? <ChevronLeft /> : <ArrowLeft />} 返回
        </button>
      )}
      <div className="loading-box">
        {appearance === "entry" ? (
          <span className="entry-spinner" />
        ) : appearance === "scan" || appearance === "import" ? (
          <span className="scan-spinner" />
        ) : (
          <LoaderCircle className="spin" />
        )}
        <span
          className={appearance === "entry" ? "visually-hidden" : undefined}
        >
          {text}
        </span>
      </div>
    </div>
  );
}
export function Toast({ message }: { message: string }) {
  return (
    <div className="toast" role="status" key={message}>
      {message}
    </div>
  );
}
export function BaseModal({
  title,
  children,
  footer,
  appearance,
  headerIcon,
}: {
  title: string;
  children: ReactNode;
  footer: ReactNode;
  appearance?:
    | "entry-hint"
    | "file-permission"
    | "permission-explanation"
    | "import-result";
  headerIcon?: ReactNode;
}) {
  return (
    <div
      className={`modal-overlay ${appearance === "entry-hint" ? "entry-hint-overlay" : appearance === "file-permission" ? "file-permission-overlay" : appearance === "permission-explanation" ? "permission-explanation-overlay" : appearance === "import-result" ? "import-result-overlay" : ""}`}
    >
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        {headerIcon && <div className="modal-header-icon">{headerIcon}</div>}
        <h2>{title}</h2>
        <div className="modal-body">{children}</div>
        <div className="modal-footer">{footer}</div>
      </section>
    </div>
  );
}
export function ImportResultModal({
  result,
  onConfirm,
}: {
  result: ImportResult;
  onConfirm: () => void;
}) {
  const fail = result.kind === "failure";
  const plates = result.kind === "plates";
  return (
    <BaseModal
      appearance="import-result"
      title={fail ? "导入失败" : plates ? "打印盘已达上限" : "部分文件未导入"}
      footer={
        <button className="primary" onClick={onConfirm}>
          确定
        </button>
      }
    >
      {fail ? (
        <p className="result-summary failure">请检查文件后重试。</p>
      ) : (
        <>
          <p className={`result-summary ${result.kind}`}>
            已成功导入 {result.success.length} 个文件，
            {result.failed.length} 个文件{plates ? "暂未导入" : "未导入"}
          </p>
          <h3 className="result-list-title">
            {plates ? "暂未导入文件" : "未导入文件"}
          </h3>
          <div className="failed-list">
            {result.failed.map(({ file, reason }) => (
              <div key={file.id}>
                <strong>{file.name}</strong>
                {!plates && <small>{reason}</small>}
              </div>
            ))}
          </div>
          {plates && (
            <p className="result-note">
              单次最多支持8个打印盘，剩余文件可下次继续导入。
            </p>
          )}
        </>
      )}
    </BaseModal>
  );
}
export function BottomSheet({
  title,
  onClose,
  children,
  appearance,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  appearance?: "scope";
}) {
  return (
    <div
      className={`sheet-overlay ${appearance === "scope" ? "scope-overlay" : ""}`}
      onClick={onClose}
    >
      <section
        className="bottom-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-handle" />
        <header>
          <h2>{title}</h2>
          <button
            className="icon-button"
            aria-label="关闭扫描范围"
            onClick={onClose}
          >
            <X />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}
export function EmptyState({
  failed = false,
  onRetry,
  appearance,
}: {
  failed?: boolean;
  onRetry?: () => void;
  appearance?: "scan";
}) {
  return (
    <div
      className={`empty-state ${appearance === "scan" ? `scan-empty ${failed ? "failed" : ""}` : ""}`}
    >
      {appearance === "scan" ? (
        <img
          className="scan-state-art"
          src={failed ? failedFolder : emptyFolder}
          alt=""
        />
      ) : failed ? (
        <Search />
      ) : (
        <Box />
      )}
      <h3>{failed ? "扫描失败，请重试。" : "暂无模型文件"}</h3>
      {failed && (
        <button className="secondary" onClick={onRetry}>
          {appearance === "scan" ? "点击重试" : "重新扫描"}
        </button>
      )}
    </div>
  );
}
