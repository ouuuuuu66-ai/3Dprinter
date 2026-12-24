import { Space, Tabs } from "antd";
import { StatusIcon } from "./TranslationStatus";
import { targetLanguages } from "../utils/language";
import type { Language, Model } from "../types";
import { translationLanguageName } from "../features/translation/presentation";
export function LanguageTabs({
  languages,
  model,
  value,
  onChange,
}: {
  languages: Language[];
  model: Model;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Tabs
      activeKey={value}
      onChange={onChange}
      items={targetLanguages(languages).map((l) => ({
        key: l.locale,
        label: (
          <Space size={5}>
            {translationLanguageName(l.locale, l.name)}（{l.locale}）
            <StatusIcon status={model.statuses[l.locale]} appearance="list" />
          </Space>
        ),
      }))}
    />
  );
}
