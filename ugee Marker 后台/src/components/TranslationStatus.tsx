import {
  CheckCircleFilled,
  CheckSquareFilled,
  ClockCircleOutlined,
  ExclamationCircleFilled,
  ExclamationCircleOutlined,
  LoadingOutlined,
  DownOutlined,
} from "@ant-design/icons";
import { Popover, Tooltip } from "antd";
import { create } from "zustand";
import { useEffect } from "react";
import { usePrototype } from "../stores/usePrototype";
import { targetLanguages } from "../utils/language";
import type { Model, TranslationStatus } from "../types";
import { translationLanguageName } from "../features/translation/presentation";
import "../features/translation/translation.css";
const labels: Record<TranslationStatus, string> = {
  untranslated: "未翻译",
  waiting: "等待翻译",
  translating: "翻译中",
  translated: "已翻译",
  failed: "翻译失败",
};
export function StatusIcon({
  status = "untranslated",
  appearance = "default",
}: {
  status?: TranslationStatus;
  appearance?: "default" | "list";
}) {
  const icons = {
    untranslated: <span className="empty-circle" />,
    waiting: <ClockCircleOutlined />,
    translating: <LoadingOutlined spin />,
    translated:
      appearance === "list" ? <CheckSquareFilled /> : <CheckCircleFilled />,
    failed:
      appearance === "list" ? (
        <ExclamationCircleOutlined />
      ) : (
        <ExclamationCircleFilled />
      ),
  };
  return (
    <Tooltip title={labels[status]}>
      <span
        aria-label={labels[status]}
        className={`status-icon ${status}`}
        tabIndex={appearance === "list" ? 0 : undefined}
      >
        {icons[status]}
      </span>
    </Tooltip>
  );
}
const usePopover = create<{
  id: string;
  set: (id: string) => void;
  close: (id: string) => void;
}>((set) => ({
  id: "",
  set: (id) => set({ id }),
  close: (id) => set((current) => (current.id === id ? { id: "" } : current)),
}));
export function TranslationSummary({ model }: { model: Model }) {
  const languages = usePrototype((s) => s.languages),
    { id, set, close } = usePopover();
  useEffect(() => () => close(model.id), [model.id, close]);
  useEffect(() => {
    if (id !== model.id) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close(model.id);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [id, model.id, close]);
  const others = targetLanguages(languages).filter((l) => l.locale !== "en-US");
  return (
    <div className="translation-summary model-translation-summary">
      <span>
        英文 <StatusIcon status={model.statuses["en-US"]} appearance="list" />
      </span>
      <Popover
        trigger="click"
        placement="bottomLeft"
        autoAdjustOverflow={false}
        classNames={{ root: "model-translation-popover" }}
        destroyOnHidden
        open={id === model.id}
        onOpenChange={(v) => (v ? set(model.id) : close(model.id))}
        content={
          <div
            id={`translation-popover-${model.id}`}
            className="model-translation-language-list"
            role="list"
            aria-label="其他语种翻译状态"
          >
            {others.map((l) => (
              <div key={l.locale} role="listitem">
                <span>{translationLanguageName(l.locale, l.name)}</span>
                <StatusIcon
                  status={model.statuses[l.locale]}
                  appearance="list"
                />
              </div>
            ))}
          </div>
        }
      >
        <button
          className="summary-button"
          aria-label={`${model.id}其他语种翻译状态`}
          aria-expanded={id === model.id}
          aria-controls={`translation-popover-${model.id}`}
        >
          {
            others.filter((l) => model.statuses[l.locale] === "translated")
              .length
          }
          /{others.length} <DownOutlined rotate={id === model.id ? 180 : 0} />
        </button>
      </Popover>
    </div>
  );
}
