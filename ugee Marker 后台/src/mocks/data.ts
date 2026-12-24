import type { Content, DemoConfig, Language, Model, Taxonomy } from "../types";
export const languages: Language[] = [
  ["简体中文", "zh-CN"],
  ["英语", "en-US"],
  ["德语", "de-DE"],
  ["法语", "fr-FR"],
  ["意大利语", "it-IT"],
  ["西班牙语", "es-ES"],
  ["繁体中文（香港）", "zh-HK"],
  ["繁体中文（台湾）", "zh-TW"],
  ["日语", "ja-JP"],
  ["韩语", "ko-KR"],
  ["葡萄牙语", "pt-PT"],
  ["波兰语", "pl-PL"],
  ["俄语", "ru-RU"],
].map(([name, locale], order) => ({
  name,
  locale,
  adapted: order < 2,
  enabled: order < 2,
  required: order < 2,
  ai: true,
  order,
}));
export const emptyContent = (): Content => ({
  name: "",
  description: "",
  files: {},
});
const names = [
  ["月球探索车", "Lunar Rover"],
  ["几何收纳笔筒", "Geometric Pen Holder"],
  ["机械小恐龙", "Mechanical Dinosaur"],
  ["极简桌面花瓶", "Minimal Desktop Vase"],
  ["星际巡航飞船", "Space Cruiser"],
  ["可动关节小猫", "Articulated Cat"],
  ["山脉手机支架", "Mountain Phone Stand"],
  ["复古机器人", "Retro Robot"],
  ["花瓣灯罩", "Petal Lampshade"],
  ["模块化收纳盒", "Modular Organizer"],
  ["海洋鲸鱼", "Ocean Whale"],
  ["建筑微缩景观", "Architecture Miniature"],
];
export const models: Model[] = names.map(([cn, en], i) => ({
  id: `UG${String(10241 + i)}`,
  thumbnail: `${import.meta.env.BASE_URL}assets/model-${i % 4}.svg`,
  type: i % 3 === 0 ? "用户模型" : "官方模型",
  designer:
    i % 3 === 0 ? ["Alex Chen", "Studio M", "Lena"][i % 3] : "ugee maker",
  review: i % 5 === 0 ? "待审核" : i % 5 === 4 ? "审核驳回" : "已通过",
  published: i % 5 === 1 || i % 5 === 2,
  slicing: i % 4 === 0 ? "待切片" : "切片完成",
  contents: {
    "zh-CN": {
      name: i === 0 ? en : cn,
      description:
        i === 0
          ? "A modular rover for your next creative mission."
          : `${cn}，适用于桌面展示与创意打印。支持分件打印及组装。`,
      files: {
        f1: {
          name: cn + "主体",
          description: "主体模型，建议使用 PLA 材料打印。",
        },
      },
    },
    "en-US": {
      name: i === 3 ? "" : en,
      description:
        i === 1
          ? ""
          : `${en}. Designed for creative printing and desktop display.`,
      files: {
        f1: { name: en + " body", description: "Main body. PLA recommended." },
      },
    },
  },
  statuses: {
    "zh-CN": i === 0 ? "untranslated" : "translated",
    "en-US": i === 3 ? "untranslated" : i === 4 ? "failed" : "translated",
  },
  files: [
    {
      id: "f1",
      physicalName: `model_${10241 + i}_body.stl`,
      size: `${(i + 2) * 3}.8 MB`,
    },
  ],
  categoryIds: [i % 2 ? "decor" : "creative"],
  tagIds: [i % 2 ? "desktop" : "printable"],
  sourceHint: i === 0 ? "en-US" : "zh-CN",
  print: { material: "PLA", time: `${i + 2} 小时` },
}));
export const categories: Taxonomy[] = [
  { id: "decor", names: { "zh-CN": "家居装饰", "en-US": "Home & Decor" } },
  {
    id: "creative",
    names: { "zh-CN": "创意模型", "en-US": "Creative Models" },
  },
];
export const tags: Taxonomy[] = [
  { id: "desktop", names: { "zh-CN": "桌面", "en-US": "Desktop" } },
  { id: "printable", names: { "zh-CN": "可打印", "en-US": "Printable" } },
];
export const demo: DemoConfig = {
  durationMs: 1800,
  outcome: "success",
  failureReason: "模拟翻译服务响应超时",
  serviceUnavailable: false,
  createFailure: false,
  duplicateMode: "none",
  reuseSameLanguage: true,
  skipIdenticalContent: true,
  emptyEnglish: "empty",
};

