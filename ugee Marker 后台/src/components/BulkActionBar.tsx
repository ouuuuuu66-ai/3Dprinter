import { Toast as message } from "./feedback";
import { Button, Space } from "antd";
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  TagsOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";
import { usePrototype } from "../stores/usePrototype";
import "../features/translation/translation.css";
export function BulkActionBar({
  ids,
  onTranslate,
}: {
  ids: string[];
  onTranslate: () => void;
}) {
  const s = usePrototype();
  if (!ids.length) return null;
  return (
    <div
      className="bulk-bar bulk-bar--translation"
      role="region"
      aria-label="模型批量操作"
    >
      <span className="translation-selected-count">已选 {ids.length} 项</span>
      <Space size={12} wrap className="translation-bulk-actions">
        <Button
          type="primary"
          ghost
          icon={<ThunderboltOutlined />}
          onClick={onTranslate}
        >
          批量AI翻译
        </Button>
        <Button
          icon={<ArrowUpOutlined />}
          onClick={() => s.setPublished(ids, true)}
        >
          批量上架
        </Button>
        <Button
          icon={<ArrowDownOutlined />}
          onClick={() => s.setPublished(ids, false)}
        >
          批量下架
        </Button>
        <Button
          icon={<TagsOutlined />}
          onClick={() =>
            message.info("官方标签流程预留，等待现有规则及原型确认")
          }
        >
          批量添加官方标签
        </Button>
        <Button onClick={() => s.select([])}>取消选择</Button>
      </Space>
    </div>
  );
}
