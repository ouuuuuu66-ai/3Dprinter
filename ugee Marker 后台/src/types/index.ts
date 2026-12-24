export type Locale = string;
export type TranslationStatus =
  "untranslated" | "waiting" | "translating" | "translated" | "failed";
export type ModelTab = "全部" | "待审核" | "已上架" | "已下架" | "审核驳回";
export interface Language {
  name: string;
  locale: Locale;
  adapted: boolean;
  enabled: boolean;
  required: boolean;
  ai: boolean;
  order: number;
}
export interface Content {
  name: string;
  description: string;
  files: Record<string, { name: string; description: string }>;
}
export interface Model {
  id: string;
  thumbnail: string;
  type: "官方模型" | "用户模型";
  designer: string;
  review: "待审核" | "已通过" | "审核驳回";
  published: boolean;
  slicing: string;
  contents: Record<Locale, Content>;
  statuses: Record<Locale, TranslationStatus>;
  files: { id: string; physicalName: string; size: string }[];
  categoryIds: string[];
  tagIds: string[];
  sourceHint: Locale;
  print: {
    material: string;
    time: string;
    infill?: number;
    layerHeight?: string;
    weight?: number;
  };
}
export interface Taxonomy {
  id: string;
  names: Record<Locale, string>;
}
export interface TranslationTask {
  id: string;
  batchId: string;
  modelId: string;
  target: Locale;
  sourceLanguage: Locale;
  sourceSnapshot: Content;
  type: "ai" | "reuse";
  status: TranslationStatus;
  result?: Content;
  failureReason?: string;
  startedAt?: number;
  finishedAt?: number;
}
export interface TranslationBatch {
  id: string;
  administratorId: string;
  tab: ModelTab;
  createdAt: number;
  selectedModelIds: string[];
  tasks: TranslationTask[];
  total: number;
  processed: number;
  success: number;
  failed: number;
  skipped: number;
  status: "running" | "completed";
  closed: boolean;
  execution: {
    durationMs: number;
    outcome: "success" | "partial" | "failure";
    failureReason: string;
  };
}
export interface DemoConfig {
  durationMs: number;
  outcome: "success" | "partial" | "failure";
  failureReason: string;
  serviceUnavailable: boolean;
  createFailure: boolean;
  duplicateMode: "none" | "first" | "all";
  reuseSameLanguage: boolean;
  skipIdenticalContent: boolean;
  emptyEnglish: "empty" | "marker";
}
export interface TaskPair {
  modelId: string;
  target: Locale;
}
export interface DraftPlan {
  pairs: TaskPair[];
  skipped: number;
  duplicateCount: number;
  overwriteIds: string[];
}
