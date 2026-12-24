import { Toast as message } from "../components/feedback";
import { useState } from "react";
import { Button, Input, Pagination, Select, Space } from "antd";
import {
  DownloadOutlined,
  UploadOutlined,
  GlobalOutlined,
  SearchOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { usePrototype } from "../stores/usePrototype";
import { ModelStatusTabs, matchesTab } from "../components/ModelStatusTabs";
import { ModelTable } from "../components/ModelTable";
import { BulkActionBar } from "../components/BulkActionBar";
import { BatchStatusBar } from "../components/BatchStatusBar";
import {
  ManageLanguages,
  TranslationDialogs,
} from "../features/translation/TranslationDialogs";
import { ModelEditor } from "../features/editor/ModelEditor";
import { translationWarning } from "../features/translation/presentation";
export function ModelManagement() {
  const s = usePrototype(),
    [query, setQuery] = useState(""),
    [search, setSearch] = useState(""),
    [type, setType] = useState("all"),
    [designer, setDesigner] = useState(""),
    [page, setPage] = useState(1),
    [size, setSize] = useState(8),
    [editor, setEditor] = useState<string | null>(null),
    [manage, setManage] = useState(false),
    [translate, setTranslate] = useState(false);
  const retained = s.retained && s.batch?.tab === s.tab,
    selected = retained ? s.batch!.selectedModelIds : s.selections[s.tab] || [];
  const locked = s.batch?.tab === s.tab && s.batch.status === "running";
  const filtered = s.models.filter(
    (m) =>
      matchesTab(m, s.tab) &&
      (type === "all" || m.type === type) &&
      (!search ||
        m.contents["zh-CN"].name.toLowerCase().includes(search.toLowerCase()) ||
        m.id.includes(search)) &&
      (!designer || m.designer.toLowerCase().includes(designer.toLowerCase())),
  );
  const safePage = Math.min(
    page,
    Math.max(1, Math.ceil(filtered.length / size)),
  );
  const openTranslate = () => {
    if (s.batch?.status === "running") {
      translationWarning("当前任务未完成，请稍候");
      return;
    }
    setTranslate(true);
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">CONTENT MANAGEMENT</div>
          <h1>模型管理</h1>
          <p>统一维护社区模型与多语言内容</p>
        </div>
        <Space>
          <Button
            icon={<DownloadOutlined />}
            onClick={() =>
              message.info("多语言导出接口已预留，待现有导出规则及模板确认")
            }
          >
            导出多语言
          </Button>
          <Button
            icon={<UploadOutlined />}
            onClick={() =>
              message.info("多语言导入接口已预留，待现有校验及覆盖规则确认")
            }
          >
            导入多语言
          </Button>
          <Button
            icon={<DownloadOutlined />}
            href={`${import.meta.env.BASE_URL}templates/多语言空白模版.xlsx`}
            download="多语言空白模版.xlsx"
          >
            模板下载
          </Button>
        </Space>
      </div>
      <div className="content-card">
        <div className="tabs-row">
          <ModelStatusTabs
            models={s.models}
            value={s.tab}
            onChange={(v) => {
              s.setTab(v);
              setPage(1);
            }}
          />
          <Button icon={<GlobalOutlined />} onClick={() => setManage(true)}>
            管理语种
          </Button>
        </div>
        <div className="filter-bar">
          <Space size={16} wrap>
            <label>
              模型名称{" "}
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onPressEnter={() => {
                  setSearch(query);
                  setPage(1);
                }}
                placeholder="请输入模型名称或 ID"
                prefix={<SearchOutlined />}
                allowClear
                style={{ width: 225 }}
              />
            </label>
            <label>
              模型类型{" "}
              <Select
                value={type}
                onChange={(v) => {
                  setType(v);
                  setPage(1);
                }}
                style={{ width: 130 }}
                options={[
                  { value: "all", label: "全部类型" },
                  { value: "官方模型", label: "官方模型" },
                  { value: "用户模型", label: "用户模型" },
                ]}
              />
            </label>
            <label>
              设计师{" "}
              <Input
                placeholder="请输入设计师"
                value={designer}
                onChange={(e) => {
                  setDesigner(e.target.value);
                  setPage(1);
                }}
                style={{ width: 150 }}
              />
            </label>
            <Button
              type="primary"
              onClick={() => {
                setSearch(query);
                setPage(1);
              }}
            >
              查询
            </Button>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => {
                setQuery("");
                setSearch("");
                setType("all");
                setDesigner("");
                setPage(1);
              }}
            >
              重置
            </Button>
          </Space>
        </div>
        {!retained && (
          <BulkActionBar ids={selected} onTranslate={openTranslate} />
        )}
        <BatchStatusBar />
        <ModelTable
          models={filtered.slice((safePage - 1) * size, safePage * size)}
          selected={selected}
          retained={!!retained}
          locked={!!locked}
          onSelect={s.select}
          onEdit={setEditor}
          offset={(safePage - 1) * size}
        />
        <div className="pagination-row">
          <span className="muted">共 {filtered.length} 个模型</span>
          <Pagination
            total={filtered.length}
            current={safePage}
            pageSize={size}
            showSizeChanger
            pageSizeOptions={[8, 12, 24]}
            onChange={(p, z) => {
              setPage(p);
              setSize(z);
            }}
          />
        </div>
      </div>
      <ManageLanguages open={manage} onClose={() => setManage(false)} />
      <TranslationDialogs
        open={translate}
        onClose={() => setTranslate(false)}
        modelIds={selected}
      />
      <ModelEditor
        key={editor || "closed"}
        id={editor}
        onClose={() => setEditor(null)}
      />
    </>
  );
}

