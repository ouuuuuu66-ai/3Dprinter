import type { Folder, ModelFile, Scenario, Format } from "../types";
export const folders: Folder[] = [
  ["documents", null, "Documents"],
  ["models", "documents", "My Models"],
  ["projects", "documents", "Projects"],
  ["download", null, "Download"],
  ["3d", "download", "3D Models"],
  ["mf", "download", "3MF Files"],
  ["stl", "download", "STL Files"],
  ["temp", "download", "Temporary"],
  ["music", null, "Music"],
  ["pictures", null, "Pictures"],
  ["other", null, "其他文件夹"],
].map(([id, parentId, name], i) => ({
  id: id!,
  parentId,
  path: "",
  name: name!,
  addedAt: 100 - i,
}));
for (const f of folders)
  f.path =
    (f.parentId
      ? folders.find((x) => x.id === f.parentId)!.path + "/"
      : "内部存储/") + f.name;
export const makeFile = (
  id: string,
  name: string,
  folderId: string,
  sizeMB: number,
  format: Format = "STL",
  order = 0,
): ModelFile => ({
  id,
  name,
  folderId,
  sizeMB,
  format,
  path: folders.find((f) => f.id === folderId)!.path + "/" + name,
  addedAt:
    Date.UTC(2026, 8, 14, 14, 38) - (order === 1 ? 360000 : order * 86400000),
  displayTime:
    order === 0
      ? "14:38"
      : order === 1
        ? "14:32"
        : new Date(Date.UTC(2026, 8, 14) - order * 86400000)
            .toISOString()
            .slice(0, 10)
            .replaceAll("-", "/"),
});
const normal = [
  makeFile("star", "星星印章.stl", "documents", 4.2),
  makeFile("base", "星星印章底座.stl", "models", 2.8, "STL", 1),
  makeFile("dino", "恐龙小夜灯.3mf", "download", 26.5, "3MF", 2),
  makeFile("rocket", "小火箭.stl", "3d", 8.6, "STL", 3),
  makeFile("robot", "机器人模型.3mf", "mf", 18.4, "3MF", 4),
  makeFile("duck", "小鸭子.stl", "stl", 6.3, "STL", 5),
];
export function getFiles(s: Scenario): ModelFile[] {
  let files: ModelFile[];
  switch (s.dataset) {
    case "oversize":
      files = [makeFile("large", "大型雕塑.STL", "documents", 101), normal[0]];
      break;
    case "batch":
      files = Array.from({ length: 4 }, (_, i) =>
        makeFile(
          "batch" + i,
          `大型零件 ${i + 1}.stl`,
          "documents",
          80,
          "STL",
          i,
        ),
      );
      break;
    case "many":
      files = Array.from({ length: 21 }, (_, i) =>
        makeFile(
          "many" + i,
          `测试零件 ${String(i + 1).padStart(2, "0")}.stl`,
          "documents",
          1,
          "STL",
          i,
        ),
      );
      break;
    case "plates":
      files = Array.from({ length: 12 }, (_, i) =>
        makeFile(
          "plate" + i,
          `分盘模型 ${i + 1}.stl`,
          "documents",
          2,
          "STL",
          i,
        ),
      );
      break;
    case "stl":
      files = normal.filter((f) => f.format === "STL");
      break;
    case "3mf":
      files = normal.filter((f) => f.format === "3MF");
      break;
    case "empty":
      files = [];
      break;
    case "duplicate":
      files = [
        makeFile("same1", "星星印章.stl", "documents", 4.2),
        makeFile("same2", "星星印章.stl", "projects", 9.6, "STL", 1),
        normal[2],
      ];
      break;
    default:
      files = normal;
  }
  return files.map((f) => ({
    ...f,
    sizeMB:
      s.fileSizes?.[f.id] ?? (s.sizeOverride > 0 ? s.sizeOverride : f.sizeMB),
  }));
}
