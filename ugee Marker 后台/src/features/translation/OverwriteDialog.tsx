import { Modal } from "antd";
import { ExclamationCircleFilled } from "@ant-design/icons";
import type { DraftPlan } from "../../types";
import "./translation.css";

export function OverwriteDialog({
  plan,
  onConfirm,
  onCancel,
}: {
  plan: DraftPlan | null;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal
      title="翻译覆盖确认"
      open={!!plan}
      centered
      className="translation-overwrite-modal"
      maskClosable={false}
      onOk={onConfirm}
      onCancel={onCancel}
      okText="确认翻译"
      cancelText="取消"
      width={670}
    >
      <div className="translation-overwrite-message">
        <ExclamationCircleFilled aria-hidden />
        <p>
          AI翻译将覆盖其中 {plan?.overwriteIds.length || 0}{" "}
          个模型的已有内容，是否继续？
        </p>
      </div>
    </Modal>
  );
}
