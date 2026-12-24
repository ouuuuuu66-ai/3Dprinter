import type { Content, Language, Model, Taxonomy, DemoConfig } from "../types";
export const targetLanguages = (languages: Language[]) =>
  languages
    .filter((l) => l.enabled && l.adapted && l.ai)
    .sort((a, b) => a.order - b.order);
export function readField(
  value: Record<string, string>,
  request: string,
  languages: Language[],
  policy: DemoConfig["emptyEnglish"] = "empty",
) {
  const valid = languages.some(
    (l) => l.locale === request && l.enabled && l.adapted,
  );
  const own = valid ? value[request] : "";
  return own?.trim()
    ? { value: own, locale: request, pending: false }
    : value["en-US"]?.trim()
      ? { value: value["en-US"], locale: "en-US", pending: false }
      : {
          value: policy === "marker" ? "[英文内容为空 · 规则待确认]" : "",
          locale: "en-US",
          pending: true,
        };
}
export function readModel(
  model: Model,
  request: string,
  languages: Language[],
  policy: DemoConfig["emptyEnglish"],
) {
  const field = (get: (c: Content) => string) =>
    readField(
      Object.fromEntries(
        Object.entries(model.contents).map(([l, c]) => [l, get(c)]),
      ),
      request,
      languages,
      policy,
    );
  return {
    name: field((c) => c.name),
    description: field((c) => c.description),
    files: model.files.map((f) => ({
      ...f,
      name: field((c) => c.files[f.id]?.name || ""),
      description: field((c) => c.files[f.id]?.description || ""),
    })),
  };
}
export const readTaxonomy = (
  entry: Taxonomy,
  request: string,
  languages: Language[],
  policy: DemoConfig["emptyEnglish"],
) => readField(entry.names, request, languages, policy).value;
