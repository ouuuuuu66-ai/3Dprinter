import { useEffect, useRef, useState } from "react";
import type {
  Page,
  Scenario,
  ModelFile,
  Modal,
  ImportResult,
  EditorTask,
  Format,
} from "../types";
import { defaultScenario, TOAST_MS } from "../config";
import { getFiles } from "../mock/data";
import {
  canSelect,
  covered,
  resolveImport,
  selectionError,
  sumMB,
} from "../features/rules";
export interface State {
  page: Page;
  workspace: boolean;
  files: ModelFile[];
  selected: string[];
  tab: "全部" | Format;
  directory: string | null;
  selecting: boolean;
  range: string[];
  scan: "idle" | "loading" | "normal" | "empty" | "error";
  loading: string | null;
  modal: Modal;
  sheet: boolean;
  toast: string | null;
  permission: Scenario["permission"];
  submitted: ModelFile[];
  result: ImportResult | null;
  editor: EditorTask | null;
  source: "AutoScan" | "LocalFiles";
  plate: number;
  activeModel: string | null;
}
const initial = (s: Scenario): State => ({
  page: "CreativeSpace",
  workspace: false,
  files: getFiles(s),
  selected: [],
  tab: "全部",
  directory: null,
  selecting: false,
  range: ["documents", "download"],
  scan: "idle",
  loading: null,
  modal: null,
  sheet: false,
  toast: null,
  permission: s.permission,
  submitted: [],
  result: null,
  editor: null,
  source: "AutoScan",
  plate: 0,
  activeModel: null,
});
export function usePrototype() {
  const [state, setState] = useState<State>(() => initial(defaultScenario));
  const [draft, setDraft] = useState<Scenario>({ ...defaultScenario });
  const [applied, setApplied] = useState<Scenario>({ ...defaultScenario });
  const [revision, setRevision] = useState(0);
  const current = useRef(state);
  current.current = state;
  const scenario = useRef(applied);
  scenario.current = applied;
  const token = useRef(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const patch = (part: Partial<State>) => setState((s) => ({ ...s, ...part }));
  const notify = (message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    patch({ toast: message });
    toastTimer.current = setTimeout(() => patch({ toast: null }), TOAST_MS);
  };
  const later = (fn: () => void, delay: number, id: number) => {
    const timer = setTimeout(() => {
      if (token.current === id) fn();
    }, delay);
    timers.current.push(timer);
  };
  useEffect(
    () => () => {
      token.current++;
      timers.current.forEach(clearTimeout);
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );
  const cancel = () => {
    token.current++;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (toastTimer.current) clearTimeout(toastTimer.current);
  };
  function navigate(page: Page) {
    if (current.current.loading === "导入中…") return;
    cancel();
    patch({
      page,
      workspace: false,
      loading: null,
      modal: null,
      sheet: false,
      toast: null,
    });
  }
  function scan(range = current.current.range) {
    const s = { ...scenario.current };
    const id = ++token.current;
    patch({
      page: "AutoScan",
      source: "AutoScan",
      scan: "loading",
      files: [],
      selected: [],
      tab: "全部",
      loading: "加载中…",
      modal: null,
      sheet: false,
    });
    later(
      () => {
        const files = getFiles(s).filter((f) => covered(f.folderId, range));
        patch({
          loading: null,
          files: s.scan === "normal" ? files : [],
          scan:
            s.scan === "error"
              ? "error"
              : s.scan === "empty" || !files.length
                ? "empty"
                : "normal",
        });
      },
      s.delay,
      id,
    );
  }
  function openFiles(target: "AutoScan" | "LocalFiles") {
    if (target === "AutoScan") scan();
    else {
      cancel();
      patch({
        page: target,
        source: target,
        files: getFiles(scenario.current),
        selected: [],
        directory: null,
        selecting: false,
        loading: null,
        modal: null,
        tab: "全部",
      });
    }
  }
  function requestFiles(target: "AutoScan" | "LocalFiles") {
    if (current.current.permission === "granted") openFiles(target);
    else
      patch({
        modal: {
          type: "permission",
          target,
          explanation: current.current.permission === "revoked",
        },
      });
  }
  function permissionAction(action: "explain" | "allow" | "deny" | "cancel") {
    const modal = current.current.modal;
    if (modal?.type !== "permission") return;
    if (action === "explain") {
      patch({ modal: { ...modal, explanation: false } });
      return;
    }
    if (action === "cancel" || action === "deny") {
      patch({ modal: null });
      return;
    }
    if (scenario.current.grant === "allow") {
      patch({ permission: "granted", modal: null });
      openFiles(modal.target);
    } else {
      patch({ modal: null });
      notify("未获得文件访问权限");
    }
  }
  function enter() {
    if (current.current.loading) return;
    const s = { ...scenario.current };
    const id = ++token.current;
    patch({ loading: "校验中…" });
    later(
      () => {
        patch({ loading: null });
        if (s.query === "error") notify("网络连接失败，请重试。");
        else if (s.device) navigate("ModelImportHome");
        else if (s.account === "parent") navigate("AddPrinter");
        else patch({ modal: { type: "child" } });
      },
      s.delay,
      id,
    );
  }
  function toggle(file: ModelFile) {
    const st = current.current;
    if (st.loading) return;
    const old = st.files.filter((f) => st.selected.includes(f.id));
    if (!canSelect(file, old)) return;
    const removing = st.selected.includes(file.id);
    const ids = removing
      ? st.selected.filter((id) => id !== file.id)
      : [...st.selected, file.id];
    patch({ selected: ids });
    if (!removing) {
      if (file.sizeMB > 100) notify("文件过大，最大支持100MB。");
      else if (
        file.format === "STL" &&
        sumMB(st.files.filter((f) => ids.includes(f.id))) > 300
      )
        notify("已选文件总大小已超过300MB。");
    }
  }
  function clickLocal(file: ModelFile) {
    if (!current.current.selecting) {
      patch({ selecting: true });
      if (scenario.current.autoSelect) toggle(file);
    } else toggle(file);
  }
  function editor(result: ImportResult) {
    patch({
      page: "ModelEditor",
      modal: null,
      result,
      editor: result.task,
      plate: 0,
      activeModel: result.task?.plates[0]?.models[0]?.id ?? null,
    });
    if (result.manual) notify("请手动调整模型位置。");
  }
  function importFiles() {
    const st = current.current;
    const files = st.files
      .filter((f) => st.selected.includes(f.id))
      .map((f) => ({ ...f }));
    if (st.loading || !files.length || selectionError(files)) return;
    const s = { ...scenario.current };
    const id = ++token.current;
    patch({
      loading: "导入中…",
      submitted: files,
      source: st.page === "LocalFiles" ? "LocalFiles" : "AutoScan",
      toast: null,
    });
    later(
      () => {
        const result = resolveImport(files, s);
        patch({ loading: null, result });
        if (result.kind === "success") editor(result);
        else if (result.kind === "toast") notify(result.message!);
        else patch({ modal: { type: "result", result } });
      },
      s.delay + 400,
      id,
    );
  }
  function confirmResult() {
    const modal = current.current.modal;
    if (modal?.type !== "result") return;
    if (modal.result.task) editor(modal.result);
    else patch({ modal: null });
  }
  function back() {
    const st = current.current;
    if (st.loading === "导入中…") return;
    if (st.page === "AutoScan" || st.page === "LocalFiles") {
      if (st.page === "LocalFiles" && st.directory) {
        return false;
      }
      navigate("ModelImportHome");
    } else if (st.page === "ModelEditor") navigate(st.source);
    else if (st.page === "AddPrinter") {
      navigate("CreativeSpace");
      patch({ workspace: true });
    } else navigate("CreativeSpace");
    return true;
  }
  function apply() {
    if (current.current.loading) return;
    setApplied({ ...draft });
    patch({ permission: draft.permission });
    setRevision((n) => n + 1);
  }
  function reset(all = false) {
    if (current.current.loading === "导入中…") return;
    cancel();
    const s = all ? { ...defaultScenario } : scenario.current;
    if (all) {
      setApplied(s);
      setDraft(s);
    }
    setState(initial(s));
    setRevision((n) => n + 1);
  }
  function preset(part: Partial<Scenario>, target: Page) {
    if (current.current.loading) return;
    const s = { ...defaultScenario, ...part };
    cancel();
    setApplied(s);
    setDraft(s);
    setState({ ...initial(s), page: target });
    setRevision((n) => n + 1);
    if (target === "AutoScan") {
      const id = ++token.current;
      setState((st) => ({
        ...st,
        files: [],
        scan: "loading",
        loading: "加载中…",
      }));
      later(
        () => {
          const files = getFiles(s);
          patch({
            files,
            scan: files.length ? "normal" : "empty",
            loading: null,
          });
        },
        s.delay,
        id,
      );
    }
  }
  const selected = state.files.filter((f) => state.selected.includes(f.id));
  return {
    state,
    draft,
    setDraft,
    applied,
    revision,
    selected,
    patch,
    notify,
    navigate,
    enter,
    scan,
    requestFiles,
    permissionAction,
    toggle,
    clickLocal,
    importFiles,
    confirmResult,
    back,
    apply,
    reset,
    preset,
    openFiles,
  };
}
export type Prototype = ReturnType<typeof usePrototype>;
