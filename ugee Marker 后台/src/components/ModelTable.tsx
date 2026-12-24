import { Checkbox, Button, Space, Table, Tag } from "antd";
import { TranslationSummary } from "./TranslationStatus";
import type { Model } from "../types";
export function ModelTable({
  models,
  selected,
  locked,
  retained,
  onSelect,
  onEdit,
  offset,
}: {
  models: Model[];
  selected: string[];
  locked: boolean;
  retained: boolean;
  onSelect: (ids: string[]) => void;
  onEdit: (id: string) => void;
  offset: number;
}) {
  const all = models.length > 0 && models.every((m) => selected.includes(m.id));
  return (
    <Table<Model>
      rowKey="id"
      dataSource={models}
      pagination={false}
      scroll={{ x: 1180 }}
      className="model-table"
      columns={[
        {
          title: (
            <Checkbox
              aria-label="选择当前页全部模型"
              checked={all}
              indeterminate={
                !all && models.some((m) => selected.includes(m.id))
              }
              disabled={locked}
              onChange={(e) =>
                onSelect(
                  e.target.checked
                    ? [
                        ...new Set([
                          ...(retained ? [] : selected),
                          ...models.map((m) => m.id),
                        ]),
                      ]
                    : selected.filter((id) => !models.some((m) => m.id === id)),
                )
              }
            />
          ),
          width: 46,
          render: (_, m) => (
            <Checkbox
              aria-label={`选择模型 ${m.id}`}
              checked={selected.includes(m.id)}
              disabled={locked || (retained && selected.includes(m.id))}
              onChange={(e) =>
                onSelect(
                  e.target.checked
                    ? [...(retained ? [] : selected), m.id]
                    : selected.filter((id) => id !== m.id),
                )
              }
            />
          ),
        },
        { title: "序号", width: 58, render: (_, __, i) => offset + i + 1 },
        {
          title: "缩略图",
          width: 90,
          render: (_, m) => (
            <img
              className="table-thumbnail"
              src={m.thumbnail}
              alt="模型占位图"
            />
          ),
        },
        {
          title: "模型名称",
          width: 225,
          render: (_, m) => (
            <div className="name-cell">
              <Button type="link" onClick={() => onEdit(m.id)}>
                {m.contents["zh-CN"].name || "—"}
              </Button>
              <small>{m.id}</small>
            </div>
          ),
        },
        {
          title: "翻译状态",
          width: 150,
          render: (_, m) => <TranslationSummary model={m} />,
        },
        {
          title: "类型",
          width: 104,
          render: (_, m) => (
            <Tag color={m.type === "官方模型" ? "blue" : "default"}>
              {m.type}
            </Tag>
          ),
        },
        { title: "设计师", dataIndex: "designer", width: 110 },
        {
          title: "状态",
          width: 95,
          render: (_, m) => (
            <span
              className={`model-state ${m.review === "已通过" ? (m.published ? "published" : "offline") : "pending"}`}
            >
              <i />
              {m.review === "已通过"
                ? m.published
                  ? "已上架"
                  : "已下架"
                : m.review}
            </span>
          ),
        },
        { title: "切片状态", dataIndex: "slicing", width: 105 },
        {
          title: "操作",
          width: 95,
          fixed: "right",
          render: (_, m) => (
            <Space>
              <Button type="link" size="small" onClick={() => onEdit(m.id)}>
                编辑
              </Button>
            </Space>
          ),
        },
      ]}
    />
  );
}
