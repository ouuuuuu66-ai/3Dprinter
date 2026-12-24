import { Toast } from "../../components/feedback";

// Only this module's feedback uses the reference's amber presentation.
export function translationWarning(content: string) {
  return Toast.warning({
    content,
    key: "batch-translation-feedback",
    className: "translation-feedback",
  });
}

export const translationLanguageName = (locale: string, name: string) =>
  locale === "en-US" ? "英文" : name;
