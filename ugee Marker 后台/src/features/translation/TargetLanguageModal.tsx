import { Button, Checkbox, Modal } from "antd";
import { SettingOutlined } from "@ant-design/icons";
import type { Language } from "../../types";
import { translationLanguageName } from "./presentation";
import "./translation.css";

interface Props {
  open: boolean;
  languages: Language[];
  selected: string[];
  onChange: (selected: string[]) => void;
  onManage: () => void;
  onStart: () => void;
  onCancel: () => void;
}

export function TargetLanguageModal({
  open,
  languages,
  selected,
  onChange,
  onManage,
  onStart,
  onCancel,
}: Props) {
  return (
    <Modal
      title="选择目标语种"
      open={open}
      centered
      className="translation-target-modal"
      maskClosable={false}
      onCancel={onCancel}
      onOk={onStart}
      okText="开始翻译"
      cancelText="取消"
      width={600}
    >
      <div className="translation-target-heading">
        <span>请选择需要翻译的目标语种</span>
        <Button type="link" icon={<SettingOutlined />} onClick={onManage}>
          管理语种
        </Button>
      </div>
      <Checkbox.Group
        aria-label="目标语种"
        className="translation-target-list"
        value={selected}
        onChange={(value) => onChange(value as string[])}
      >
        {languages.map((language) => (
          <Checkbox key={language.locale} value={language.locale}>
            {translationLanguageName(language.locale, language.name)}
            <span className="translation-locale">（{language.locale}）</span>
          </Checkbox>
        ))}
      </Checkbox.Group>
    </Modal>
  );
}
