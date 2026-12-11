import type { ErrorCode, Scenario } from "../types";
export const LIMITS = {
  fileMB: 100,
  stlCount: 20,
  totalMB: 300,
  stlPlates: 8,
  triangles: 1_000_000,
};
export const TOAST_MS = 2800;
export const errors: Record<ErrorCode, string> = {
  read: "无法读取文件",
  incompatible: "暂不支持该文件",
  parse: "文件损坏或无法解析",
  size: "模型尺寸超出打印范围",
  complexity: "模型数据量过大，无法导入",
  initialize: "模型加载失败",
  network: "网络异常，请重试",
  server: "导入失败，请重试",
  task: "导入失败，请重试",
};
export const defaultScenario: Scenario = {
  account: "parent",
  device: true,
  deviceState: "online",
  query: "success",
  permission: "granted",
  grant: "allow",
  scan: "normal",
  dataset: "normal",
  sizeOverride: 0,
  fileSizes: {},
  stl: "success",
  mf: "success",
  error: "none",
  feedback: "toast",
  arrange: true,
  plateCount: 3,
  autoSelect: false,
  delay: 900,
};
