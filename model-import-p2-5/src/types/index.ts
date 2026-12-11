export type Page =
  | "CreativeSpace"
  | "AddPrinter"
  | "ModelImportHome"
  | "AutoScan"
  | "LocalFiles"
  | "ModelEditor";
export type Format = "STL" | "3MF";
export interface ModelFile {
  id: string;
  folderId: string;
  path: string;
  name: string;
  format: Format;
  addedAt: number;
  displayTime: string;
  sizeMB: number;
}
export interface Folder {
  id: string;
  parentId: string | null;
  name: string;
  path: string;
  addedAt: number;
}
export type ErrorCode =
  | "read"
  | "incompatible"
  | "parse"
  | "size"
  | "complexity"
  | "initialize"
  | "network"
  | "server"
  | "task";
export interface Scenario {
  account: "parent" | "child";
  device: boolean;
  deviceState: "online" | "offline" | "busy";
  query: "success" | "error";
  permission: "granted" | "unknown" | "revoked";
  grant: "allow" | "deny";
  scan: "normal" | "empty" | "error";
  dataset:
    | "normal"
    | "oversize"
    | "batch"
    | "many"
    | "empty"
    | "stl"
    | "3mf"
    | "duplicate"
    | "plates";
  sizeOverride: number;
  fileSizes: Record<string, number>;
  stl: "success" | "partial" | "plates" | "fail";
  mf: "success" | "fail";
  error: "none" | ErrorCode;
  feedback: "toast" | "modal";
  arrange: boolean;
  plateCount: number;
  autoSelect: boolean;
  delay: number;
}
export interface EditorModel {
  id: string;
  fileId: string;
  name: string;
  x: number;
  y: number;
  scale: number;
}
export interface Plate {
  id: string;
  models: EditorModel[];
}
export interface EditorTask {
  name: string;
  format: Format;
  plates: Plate[];
}
export interface ImportResult {
  kind: "success" | "partial" | "plates" | "failure" | "toast";
  success: ModelFile[];
  failed: { file: ModelFile; reason: string }[];
  task: EditorTask | null;
  message?: string;
  manual: boolean;
}
export type Modal =
  | { type: "child" }
  | {
      type: "permission";
      target: "AutoScan" | "LocalFiles";
      explanation: boolean;
    }
  | { type: "result"; result: ImportResult }
  | { type: "info"; title: string; body: string }
  | null;
