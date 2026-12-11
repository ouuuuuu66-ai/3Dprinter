import {
  Box,
  ChevronRight,
  ExternalLink,
  LayoutGrid,
  CircleHelp,
  Folder,
} from "../assets/icons";
import { usePrototype } from "../store/usePrototype";
import type { Page, Scenario } from "../types";
import {
  PhoneFrame,
  BaseModal,
  ImportResultModal,
  LoadingOverlay,
  Toast,
} from "../components/ui";
import { FolderPicker } from "../components/FolderPicker";
import { ScenarioPanel } from "../components/ScenarioPanel";
import { Pages } from "../pages/Pages";
const groups: {
  title: string;
  items: {
    label: string;
    target: Page;
    scenario?: Partial<Scenario>;
    sheet?: boolean;
  }[];
}[] = [
  {
    title: "2.1 模型导入入口",
    items: [
      { label: "创作空间", target: "CreativeSpace" },
      {
        label: "设备使用权限校验",
        target: "CreativeSpace",
        scenario: { device: false, account: "child" },
      },
      { label: "模型导入首页", target: "ModelImportHome" },
    ],
  },
  {
    title: "2.2 文件选择",
    items: [
      {
        label: "文件访问权限申请",
        target: "ModelImportHome",
        scenario: { permission: "unknown" },
      },
      { label: "自动扫描", target: "AutoScan" },
      { label: "扫描范围设置", target: "AutoScan", sheet: true },
      { label: "本地文件浏览", target: "LocalFiles" },
      { label: "本地文件选择", target: "LocalFiles" },
    ],
  },
  {
    title: "2.3 文件导入",
    items: [
      {
        label: "STL 文件导入",
        target: "AutoScan",
        scenario: { dataset: "stl" },
      },
      {
        label: "3MF 文件导入",
        target: "AutoScan",
        scenario: { dataset: "3mf" },
      },
    ],
  },
  {
    title: "2.4 导入结果及异常",
    items: [
      {
        label: "全部导入成功",
        target: "AutoScan",
        scenario: { stl: "success" },
      },
      {
        label: "部分文件未导入",
        target: "AutoScan",
        scenario: { stl: "partial", dataset: "stl" },
      },
      {
        label: "打印盘已达上限",
        target: "AutoScan",
        scenario: { stl: "plates", dataset: "plates" },
      },
      { label: "全部导入失败", target: "AutoScan", scenario: { stl: "fail" } },
      { label: "异常 Toast", target: "AutoScan", scenario: { error: "parse" } },
    ],
  },
  {
    title: "承接页面",
    items: [
      {
        label: "模型编辑",
        target: "AutoScan",
        scenario: { stl: "success", arrange: false },
      },
    ],
  },
];
export default function App() {
  const p = usePrototype();
  const s = p.state;
  const title = (
    {
      CreativeSpace: "创作空间",
      AddPrinter: "添加打印机",
      ModelImportHome: "模型导入首页",
      AutoScan: "自动扫描",
      LocalFiles: "本地文件",
      ModelEditor: "模型编辑",
    } as const
  )[s.page];
  return (
    <div className="workbench">
      <aside className="navigation">
        <div className="brand">
          <div className="brand-icon">
            <Box />
          </div>
          <div>
            <strong>
              ugee <span>Marker</span>
            </strong>
            <small>模型导入 · 交互原型</small>
          </div>
        </div>
        <div className="project-tag">
          <LayoutGrid />
          <span>P2-5 产品评审</span>
          <b>PHASE 01</b>
        </div>
        <div className="nav-scroll">
          {groups.map((group) => (
            <section key={group.title}>
              <h3>{group.title}</h3>
              {group.items.map((item) => (
                <button
                  key={item.label}
                  disabled={!!s.loading}
                  className={item.label === title ? "active" : ""}
                  onClick={() => {
                    p.preset(item.scenario ?? {}, item.target);
                    if (item.sheet) p.patch({ sheet: true });
                    if (item.label === "本地文件选择")
                      p.patch({ directory: "documents", selecting: true });
                    if (item.label === "模型编辑")
                      p.notify("请先选择文件并点击导入，查看编辑承接页");
                  }}
                >
                  <span>{item.label}</span>
                  {item.label === title && <ChevronRight />}
                </button>
              ))}
            </section>
          ))}
        </div>
        <footer className="nav-footer">
          <span className="version-pill">v1.0</span>
          <p>
            本地 Mock · 无真实文件上传
            <br />
            入口、文件选择与导入结果视觉已还原
          </p>
        </footer>
      </aside>
      <section className="prototype-stage">
        <header className="stage-header">
          <div>
            <span className="eyebrow">INTERACTIVE PROTOTYPE</span>
            <h2>
              模型导入 <span>/ {title}</span>
            </h2>
          </div>
          <span className="stage-badge">可交互预览</span>
        </header>
        <div className="stage-body">
          <PhoneFrame
            appearance={
              s.page === "CreativeSpace"
                ? s.workspace
                  ? "entry-workspace"
                  : "entry-creative"
                : s.page === "ModelImportHome"
                  ? "entry-home"
                  : s.page === "AddPrinter"
                    ? "entry-printer"
                    : s.page === "AutoScan"
                      ? "scan-skin"
                      : s.page === "LocalFiles"
                        ? "local-skin"
                        : s.page === "ModelEditor"
                          ? "editor-skin"
                          : ""
            }
          >
            <Pages p={p} />
            {s.sheet && !s.loading && (
              <FolderPicker
                range={s.range}
                onClose={() => p.patch({ sheet: false })}
                onConfirm={(range) => {
                  p.patch({ range, sheet: false });
                  p.scan(range);
                }}
              />
            )}
            {s.modal?.type === "child" && (
              <BaseModal
                appearance="entry-hint"
                title="温馨提示"
                footer={
                  <>
                    <button
                      className="secondary"
                      onClick={() => p.patch({ modal: null })}
                    >
                      取消
                    </button>
                    <button
                      className="primary"
                      onClick={() => {
                        p.patch({ modal: null });
                        p.notify("发送成功");
                      }}
                    >
                      去申请
                    </button>
                  </>
                }
              >
                <p>
                  还没有可使用的打印机，
                  <br />
                  可以向家长申请使用。
                </p>
              </BaseModal>
            )}
            {s.modal?.type === "permission" && (
              <BaseModal
                appearance={
                  s.modal.explanation
                    ? "permission-explanation"
                    : "file-permission"
                }
                headerIcon={!s.modal.explanation ? <Folder /> : undefined}
                title={
                  s.modal.explanation
                    ? "存储权限使用说明"
                    : "允许 ugee Marker 访问\n本地文件？"
                }
                footer={
                  <>
                    <button
                      className="secondary"
                      onClick={() => p.permissionAction("cancel")}
                    >
                      取消
                    </button>
                    <button
                      className="primary"
                      onClick={() =>
                        p.permissionAction(
                          s.modal?.type === "permission" && s.modal.explanation
                            ? "explain"
                            : "allow",
                        )
                      }
                    >
                      去授权
                    </button>
                  </>
                }
              >
                <p
                  className={
                    !s.modal.explanation ? "visually-hidden" : undefined
                  }
                >
                  {s.modal.explanation
                    ? "用“自动扫描”和“本地文件”需要开启文件访问权限，用于查找和读取设备中的模型文件。"
                    : "ugee Marker 需要访问已授权文件夹，以浏览模型文件。"}
                </p>
                {s.modal.explanation && (
                  <p>
                    未授权时，这两个功能暂不可用，你仍可通过系统文件管理程序
                    <span className="permission-file-link">选择模型文件</span>
                    并导入。
                  </p>
                )}
                {!s.modal.explanation && (
                  <button
                    className="permission-deny"
                    onClick={() => p.permissionAction("deny")}
                  >
                    不允许
                  </button>
                )}
                <small
                  className={`simulation-label ${s.modal.explanation ? "visually-hidden" : ""}`}
                >
                  模拟授权界面 · 实际界面以系统为准
                </small>
              </BaseModal>
            )}
            {s.modal?.type === "result" && (
              <ImportResultModal
                result={s.modal.result}
                onConfirm={p.confirmResult}
              />
            )}
            {s.modal?.type === "info" && (
              <BaseModal
                title={s.modal.title}
                footer={
                  <button
                    className="primary"
                    onClick={() => p.patch({ modal: null })}
                  >
                    知道了
                  </button>
                }
              >
                <p>{s.modal.body}</p>
              </BaseModal>
            )}
            {s.loading && (
              <LoadingOverlay
                appearance={
                  s.page === "CreativeSpace" &&
                  !s.workspace &&
                  s.loading === "校验中…"
                    ? "entry"
                    : s.page === "AutoScan" && s.loading === "加载中…"
                      ? "scan"
                      : s.loading === "导入中…"
                        ? "import"
                        : undefined
                }
                text={s.loading}
                cancel={
                  s.loading === "加载中…"
                    ? () => p.navigate("ModelImportHome")
                    : undefined
                }
              />
            )}
            {s.toast && <Toast message={s.toast} />}
          </PhoneFrame>
        </div>
        <footer className="stage-footer">
          <span>
            <span className="preview-dot" />
            941 × 1672 等比画布
          </span>
          <span>可点击操作 · APP 内独立滚动</span>
          <button
            onClick={() =>
              p.patch({
                modal: {
                  type: "info",
                  title: "交互演示说明",
                  body: "左侧快速定位场景，右侧设置下一次操作的模拟结果。请在APP内点击入口、选择文件并导入。所有操作仅为本地模拟。",
                },
              })
            }
          >
            <CircleHelp />
            操作说明
          </button>
        </footer>
      </section>
      <ScenarioPanel p={p} />
    </div>
  );
}
