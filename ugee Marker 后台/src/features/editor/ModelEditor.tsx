import { LanguageTabs } from "../../components/LanguageTabs";
import { Toast as message, confirm } from "../../components/feedback";
import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Input,
  InputNumber,
  Select,
  Modal,
  Space,
  Tag,
} from "antd";
import {
  SettingOutlined,
  ThunderboltOutlined,
  FileOutlined,
} from "@ant-design/icons";
import { ManageLanguages } from "../translation/TranslationDialogs";
import { categories, tags } from "../../mocks/data";
import "./editor.css";
import { usePrototype } from "../../stores/usePrototype";

import { emptyContent } from "../../mocks/data";
import {
  clone,
  hasContent,
  simulateTranslation,
} from "../../services/translation";

import type { Content } from "../../types";
interface Draft {
  content: Content;
  baseline: string;
}
export function ModelEditor({
  id,
  onClose,
}: {
  id: string | null;
  onClose: () => void;
}) {
  const s = usePrototype(),
    m = s.models.find((m) => m.id === id),
    [locale, setLocale] = useState("zh-CN"),
    [drafts, setDrafts] = useState<Record<string, Draft>>({}),
    [loading, setLoading] = useState<Record<string, boolean>>({});
  const [manage, setManage] = useState(false);
  const [metadata, setMetadata] = useState<Pick<
    import("../../types").Model,
    "print" | "categoryIds" | "tagIds"
  > | null>(null);
  useEffect(() => {
    setLocale("zh-CN");
    setDrafts({});
    setLoading({});
    setMetadata(null);
  }, [id]);
  useEffect(() => {
    if (
      !s.languages.some(
        (l) => l.locale === locale && l.enabled && l.adapted && l.ai,
      )
    )
      setLocale("zh-CN");
  }, [s.languages, locale]);
  if (!m) return null;
  const meta = metadata || m;
  const changePrint = (data: Partial<typeof m.print>) =>
    setMetadata({ ...meta, print: { ...meta.print, ...data } });
  const saved = m.contents[locale] || emptyContent(),
    draft = drafts[locale],
    content = draft?.content || saved;
  const locked = ["waiting", "translating"].includes(m.statuses[locale]);
  const conflict = !!draft && draft.baseline !== JSON.stringify(saved);
  const put = (next: Content) =>
    setDrafts((d) => ({
      ...d,
      [locale]: {
        content: next,
        baseline: d[locale]?.baseline || JSON.stringify(saved),
      },
    }));
  const update = (field: "name" | "description", value: string) =>
    put({ ...clone(content), [field]: value });
  const updateFile = (
    fileId: string,
    field: "name" | "description",
    value: string,
  ) =>
    put({
      ...clone(content),
      files: {
        ...content.files,
        [fileId]: {
          ...(content.files[fileId] || { name: "", description: "" }),
          [field]: value,
        },
      },
    });
  const translate = () => {
    if (s.demo.serviceUnavailable) {
      message.warning("AI翻译服务暂时不可用，请稍后重试");
      return;
    }
    if (
      s.demo.reuseSameLanguage &&
      locale === m.sourceHint &&
      JSON.stringify(saved) === JSON.stringify(m.contents["zh-CN"])
    ) {
      message.info("当前内容无需重复翻译");
      return;
    }
    const fill = () => {
      setLoading((previous) => ({ ...previous, [locale]: true }));
      const requestLocale = locale,
        modelId = m.id,
        baseline = JSON.stringify(saved),
        source = clone(m.contents["zh-CN"]);
      setTimeout(() => {
        setLoading((previous) => ({ ...previous, [requestLocale]: false }));
        if (usePrototype.getState().demo.outcome === "failure") {
          message.error("模拟翻译失败，原有内容已保留");
          return;
        }
        if (
          ["waiting", "translating"].includes(
            usePrototype.getState().models.find((x) => x.id === modelId)!
              .statuses[requestLocale],
          )
        ) {
          message.info("当前语种已有批量任务，请稍候");
          return;
        }
        setDrafts((d) => ({
          ...d,
          [requestLocale]: {
            content: simulateTranslation(
              source,
              requestLocale,
              m.sourceHint,
              s.demo.reuseSameLanguage,
            ),
            baseline,
          },
        }));
        message.success("模拟译文已填充，请手动保存");
      }, s.demo.durationMs);
    };
    if (hasContent(content))
      confirm({
        title: "翻译覆盖确认",
        content: "将覆盖当前语种的编辑内容，填充后需手动保存。",
        okText: "确认填充",
        cancelText: "取消",
        onOk: fill,
      });
    else fill();
  };
  const close = () => {
    if (Object.keys(drafts).length || metadata)
      confirm({
        title: "放弃未保存内容？",
        okText: "放弃并关闭",
        cancelText: "继续编辑",
        onOk: onClose,
      });
    else onClose();
  };
  const save = () => {
    const dirty = Object.entries(drafts);
    if (
      dirty.some(
        ([l, d]) =>
          ["waiting", "translating"].includes(m.statuses[l]) ||
          d.baseline !== JSON.stringify(m.contents[l] || emptyContent()),
      )
    ) {
      message.warning("存在翻译锁定或内容冲突，请先处理后保存");
      return;
    }
    dirty.forEach(([l, d]) => s.saveContent(m.id, l, d.content));
    if (metadata)
      s.saveMetadata(m.id, {
        print: metadata.print,
        categoryIds: metadata.categoryIds,
        tagIds: metadata.tagIds,
      });
    setDrafts({});
    message.success("已保存");
    onClose();
  };
  return (
    <>
      <Modal
        title={
          <Space>
            编辑模型 <Tag>{m.id}</Tag>
          </Space>
        }
        open={!!id}
        onCancel={close}
        width="94vw"
        centered
        maskClosable={false}
        className="editor-modal editor-reference-modal"
        footer={
          <Space>
            <span className="muted">
              {Object.keys(drafts).length || metadata
                ? "存在未保存修改"
                : "内容已保存"}
            </span>
            <Button onClick={close}>取消</Button>
            <Button type="primary" onClick={save}>
              保存
            </Button>
          </Space>
        }
      >
        <div className="editor-grid">
          <aside className="editor-gallery">
            <div className="model-preview">
              <img src={m.thumbnail} />
            </div>
            <div className="thumbnail-strip">
              <img src={m.thumbnail} />
            </div>
            <p className="muted">展示图 1/1 · 当前共享模型素材</p>
          </aside>
          <section className="editor-information">
            <div className="editor-language-heading">
              <Button
                size="small"
                type="link"
                icon={<SettingOutlined />}
                onClick={() => setManage(true)}
              >
                管理语种
              </Button>
            </div>
            <LanguageTabs
              languages={s.languages}
              model={m}
              value={locale}
              onChange={setLocale}
            />
            <div className="editor-heading">
              <h3>基本信息</h3>
              <Button
                onClick={translate}
                disabled={locked || conflict || loading[locale]}
                loading={!!loading[locale]}
                icon={<ThunderboltOutlined />}
              >
                AI翻译并填充
              </Button>
            </div>
            {locked && (
              <Alert
                showIcon
                type="info"
                message="当前语种正在等待翻译或翻译中，原有内容保留，字段暂时只读。"
              />
            )}
            {conflict && (
              <Alert
                type="warning"
                message="后台内容已更新，当前存在未保存修改。冲突策略待研发预研。"
                action={
                  <Button
                    size="small"
                    onClick={() =>
                      setDrafts((d) => {
                        const next = { ...d };
                        delete next[locale];
                        return next;
                      })
                    }
                  >
                    放弃草稿并载入最新内容
                  </Button>
                }
              />
            )}
            <label className="field-label">模型名称</label>
            <Input
              value={content.name}
              aria-label="模型名称"
              className={locked ? "translation-field-locked" : ""}
              readOnly={locked || !!loading[locale]}
              onChange={(e) => update("name", e.target.value)}
            />
            <label className="field-label">分类</label>
            <Select
              aria-label="模型分类"
              mode="multiple"
              value={meta.categoryIds}
              options={categories.map((c) => ({
                value: c.id,
                label: c.names["zh-CN"],
              }))}
              onChange={(categoryIds) => setMetadata({ ...meta, categoryIds })}
              style={{ width: "100%" }}
            />
            <label className="field-label">标签</label>
            <Select
              aria-label="模型标签"
              mode="multiple"
              value={meta.tagIds}
              options={tags.map((t) => ({
                value: t.id,
                label: t.names["zh-CN"],
              }))}
              onChange={(tagIds) => setMetadata({ ...meta, tagIds })}
              style={{ width: "100%" }}
            />
            <label className="field-label">模型描述</label>
            <Input.TextArea
              rows={9}
              value={content.description}
              aria-label="模型描述"
              className={locked ? "translation-field-locked" : ""}
              readOnly={locked || !!loading[locale]}
              onChange={(e) => update("description", e.target.value)}
            />
            <p className="muted">
              富文本编辑器预留；原有 HTML 与图片引用作为内容保存，不执行。
            </p>
          </section>
          <aside className="file-panel">
            <h3>打印参数</h3>
            <div className="editor-print-grid">
              <label>
                推荐材料
                <Input
                  aria-label="推荐材料"
                  value={meta.print.material}
                  onChange={(e) => changePrint({ material: e.target.value })}
                />
              </label>
              <label>
                填充率（%）
                <InputNumber
                  aria-label="填充率"
                  min={0}
                  max={100}
                  value={meta.print.infill}
                  placeholder="未填写"
                  onChange={(v) => changePrint({ infill: v ?? undefined })}
                />
              </label>
              <label>
                层高
                <Input
                  aria-label="层高"
                  value={meta.print.layerHeight || ""}
                  placeholder="未填写"
                  onChange={(e) => changePrint({ layerHeight: e.target.value })}
                />
              </label>
              <label>
                打印时长
                <Input
                  aria-label="打印时长"
                  value={meta.print.time}
                  onChange={(e) => changePrint({ time: e.target.value })}
                />
              </label>
              <label>
                材料重量（克）
                <InputNumber
                  aria-label="材料重量"
                  min={0}
                  value={meta.print.weight}
                  placeholder="未填写"
                  onChange={(v) => changePrint({ weight: v ?? undefined })}
                />
              </label>
            </div>
            <h3>模型文件</h3>
            {m.files.map((f) => (
              <div className="file-card" key={f.id}>
                <strong>
                  <FileOutlined /> {f.physicalName} <Tag>STL</Tag>
                </strong>
                <small>{f.size} · 物理文件保持不变</small>
                <label className="field-label">展示名称</label>
                <Input
                  value={content.files[f.id]?.name || ""}
                  aria-label="文件展示名称"
                  className={locked ? "translation-field-locked" : ""}
                  placeholder={f.physicalName}
                  readOnly={locked || !!loading[locale]}
                  onChange={(e) => updateFile(f.id, "name", e.target.value)}
                />
                <label className="field-label">文件描述</label>
                <Input.TextArea
                  rows={3}
                  value={content.files[f.id]?.description || ""}
                  aria-label="文件描述"
                  className={locked ? "translation-field-locked" : ""}
                  readOnly={locked || !!loading[locale]}
                  onChange={(e) =>
                    updateFile(f.id, "description", e.target.value)
                  }
                />
              </div>
            ))}
          </aside>
        </div>
      </Modal>
      <ManageLanguages
        open={manage}
        onClose={() => {
          setManage(false);
          if (
            !s.languages.some(
              (l) => l.locale === locale && l.enabled && l.adapted,
            )
          ) {
            setLocale("zh-CN");
          }
        }}
      />
    </>
  );
}
