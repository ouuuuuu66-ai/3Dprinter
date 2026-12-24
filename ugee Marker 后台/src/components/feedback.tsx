import { useEffect } from "react";
import { App } from "antd";
import type { MessageInstance } from "antd/es/message/interface";
import type { ModalFuncProps } from "antd";
let messages: MessageInstance | undefined;
let confirmModal: ReturnType<typeof App.useApp>["modal"] | undefined;
export function FeedbackBridge() {
  const context = App.useApp();
  useEffect(() => {
    messages = context.message;
    confirmModal = context.modal;
  }, [context]);
  return null;
}
export const Toast = {
  info: (...args: Parameters<MessageInstance["info"]>) =>
    messages?.info(...args),
  success: (...args: Parameters<MessageInstance["success"]>) =>
    messages?.success(...args),
  warning: (...args: Parameters<MessageInstance["warning"]>) =>
    messages?.warning(...args),
  error: (...args: Parameters<MessageInstance["error"]>) =>
    messages?.error(...args),
};
export const confirm = (options: ModalFuncProps) =>
  confirmModal?.confirm(options);
export { Tooltip } from "antd";
