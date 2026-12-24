import { Tabs } from "antd";
import type { Model, ModelTab } from "../types";
export const modelTabs: ModelTab[] = [
  "全部",
  "待审核",
  "已上架",
  "已下架",
  "审核驳回",
];
export const matchesTab = (m: Model, tab: ModelTab) =>
  tab === "全部" ||
  (tab === "已上架"
    ? m.published
    : tab === "已下架"
      ? m.review === "已通过" && !m.published
      : m.review === tab);
export function ModelStatusTabs({
  models,
  value,
  onChange,
}: {
  models: Model[];
  value: ModelTab;
  onChange: (tab: ModelTab) => void;
}) {
  return (
    <Tabs
      activeKey={value}
      onChange={(v) => onChange(v as ModelTab)}
      items={modelTabs.map((tab) => ({
        key: tab,
        label: (
          <span>
            {tab}{" "}
            <small className="tab-count">
              {models.filter((m) => matchesTab(m, tab)).length}
            </small>
          </span>
        ),
      }))}
    />
  );
}
