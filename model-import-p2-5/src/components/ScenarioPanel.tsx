import {
  RotateCcw,
  SlidersHorizontal,
  Check,
  ChevronDown,
} from "../assets/icons";
import type { Prototype } from "../store/usePrototype";
import type { Scenario } from "../types";
import { errors } from "../config";
import { getFiles } from "../mock/data";
export function ScenarioPanel({ p }: { p: Prototype }) {
  const d = p.draft;
  const busy = !!p.state.loading;
  const dirty = JSON.stringify(d) !== JSON.stringify(p.applied);
  function field<K extends keyof Scenario>(
    key: K,
    label: string,
    options: [string, string][],
  ) {
    return (
      <label className="scenario-field">
        <span>{label}</span>
        <div className="select-wrap">
          <select
            aria-label={label}
            value={String(d[key])}
            onChange={(e) => {
              const value = e.target.value;
              const v =
                typeof d[key] === "boolean"
                  ? value === "true"
                  : typeof d[key] === "number"
                    ? Number(value)
                    : value;
              p.setDraft({ ...d, [key]: v });
            }}
          >
            {options.map(([value, name]) => (
              <option key={value} value={value}>
                {name}
              </option>
            ))}
          </select>
          <ChevronDown />
        </div>
      </label>
    );
  }
  return (
    <aside className="scenario-panel">
      <div className="panel-heading">
        <span className="eyebrow">SCENARIO LAB</span>
        <h2>
          <SlidersHorizontal />
          场景调试
        </h2>
        <p>设置下一次操作的模拟结果</p>
      </div>
      <div className="config-status">
        <span className={dirty ? "pending" : "ready"}>
          {dirty ? "有待应用的修改" : "配置已生效"}
        </span>
        <small>应用版本 {p.revision + 1}</small>
      </div>
      <div className="scenario-scroll">
        <fieldset disabled={busy}>
          <section>
            <h3>账号与设备</h3>
            {field("account", "账号类型", [
              ["parent", "家长账号"],
              ["child", "儿童账号（已加入家庭）"],
            ])}
            {field("device", "打印机使用权限", [
              ["true", "拥有使用权限"],
              ["false", "无使用权限"],
            ])}
            {field("deviceState", "打印机状态", [
              ["online", "在线"],
              ["offline", "离线"],
              ["busy", "忙碌"],
            ])}
            {field("query", "权限查询结果", [
              ["success", "查询成功"],
              ["error", "查询异常 / 超时"],
            ])}
          </section>
          <section>
            <h3>文件权限与扫描</h3>
            {field("permission", "当前文件访问权限", [
              ["granted", "已授权"],
              ["unknown", "未授权"],
              ["revoked", "已撤销"],
            ])}
            {field("grant", "模拟系统授权结果", [
              ["allow", "授权成功"],
              ["deny", "拒绝授权"],
            ])}
            {field("scan", "下次扫描结果", [
              ["normal", "正常文件列表"],
              ["empty", "暂无模型文件"],
              ["error", "扫描失败"],
            ])}
            {field("dataset", "文件数据集", [
              ["normal", "默认 6 个模型"],
              ["oversize", "单文件 >100MB"],
              ["batch", "4 × 80MB STL"],
              ["many", "21 个 STL 文件"],
              ["empty", "无模型文件"],
              ["stl", "仅 STL 文件"],
              ["3mf", "仅 3MF 文件"],
              ["duplicate", "跨目录同名文件"],
              ["plates", "12 个 STL · 超盘测试"],
            ])}
            <label className="scenario-field">
              <span>文件大小覆盖（MB，0为原始值）</span>
              <input
                type="number"
                min="0"
                max="1000"
                value={d.sizeOverride}
                onChange={(e) =>
                  p.setDraft({
                    ...d,
                    sizeOverride: Math.max(0, Number(e.target.value)),
                  })
                }
              />
            </label>
            <details className="file-overrides">
              <summary>逐个修改模型文件大小</summary>
              {getFiles(d).map((file) => (
                <label className="scenario-field" key={file.id}>
                  <span title={file.path}>
                    {file.name}
                    <small>{file.path.replace("内部存储/", "")}</small>
                  </span>
                  <input
                    aria-label={"大小 " + file.id}
                    type="number"
                    min="0"
                    max="1000"
                    step="0.1"
                    value={file.sizeMB}
                    onChange={(e) =>
                      p.setDraft({
                        ...d,
                        fileSizes: {
                          ...d.fileSizes,
                          [file.id]: Math.max(0, Number(e.target.value)),
                        },
                      })
                    }
                  />
                </label>
              ))}
            </details>
            {field("autoSelect", "本地首次点击文件", [
              ["false", "仅进入选择模式（默认）"],
              ["true", "进入并勾选该文件"],
            ])}
          </section>
          <section>
            <h3>导入与模型处理</h3>
            {field("stl", "STL 导入结果", [
              ["success", "全部成功"],
              ["partial", "部分成功（选择至少2个）"],
              ["plates", "按盘分配，保留前8盘"],
              ["fail", "全部失败"],
            ])}
            {field("mf", "3MF 导入结果", [
              ["success", "完整导入成功"],
              ["fail", "整个文件导入失败"],
            ])}
            {field("error", "业务异常（优先于导入结果）", [
              ["none", "无异常"],
              ...Object.entries(errors).map(
                ([k, v]) =>
                  [
                    k,
                    `${({ read: "读取", incompatible: "兼容", parse: "解析", size: "尺寸", complexity: "复杂度", initialize: "初始化", network: "网络", server: "服务端", task: "任务创建" } as Record<string, string>)[k]} · ${v}`,
                  ] as [string, string],
              ),
            ])}
            {field("feedback", "具体异常反馈形式", [
              ["toast", "统一异常 Toast"],
              ["modal", "通用导入失败弹窗"],
            ])}
            {field("arrange", "自动摆盘", [
              ["true", "自动摆盘完成"],
              ["false", "未完成，支持手动调整"],
            ])}
            <label className="scenario-field">
              <span>3MF 模拟打印盘数量（无8盘限制）</span>
              <input
                type="number"
                min="1"
                max="30"
                value={d.plateCount}
                onChange={(e) =>
                  p.setDraft({
                    ...d,
                    plateCount: Math.max(
                      1,
                      Math.min(30, Number(e.target.value)),
                    ),
                  })
                }
              />
            </label>
            {field("delay", "模拟操作耗时", [
              ["400", "快速 · 0.4秒"],
              ["900", "标准 · 0.9秒"],
              ["2400", "慢速 · 2.4秒"],
            ])}
          </section>
        </fieldset>
        <div className="panel-note">
          <strong>如何演示</strong>
          <p>
            修改配置并应用，再到 APP
            中点击对应入口或导入按钮。数据集在下次进入文件页或重新扫描时生效。
          </p>
          <p>
            STL
            超盘测试：切换“12个STL”数据集，选择全部12个再导入，将成功导入11个文件、保留8盘。
          </p>
          <p>具体业务异常优先于成功配置；3MF不使用STL部分成功及8盘限制。</p>
        </div>
        <div className="runtime-summary">
          <h3>当前运行状态</h3>
          <dl>
            <div>
              <dt>页面</dt>
              <dd>{p.state.page}</dd>
            </div>
            <div>
              <dt>文件访问</dt>
              <dd>{p.state.permission}</dd>
            </div>
            <div>
              <dt>已选 / 已提交</dt>
              <dd>
                {p.selected.length} / {p.state.submitted.length}
              </dd>
            </div>
            <div>
              <dt>当前任务</dt>
              <dd>{p.state.loading ?? p.state.result?.kind ?? "空闲"}</dd>
            </div>
          </dl>
        </div>
      </div>
      <div className="panel-actions">
        <button className="primary" disabled={busy} onClick={p.apply}>
          <Check />
          应用当前场景
        </button>
        <div>
          <button disabled={busy} onClick={() => p.reset()}>
            <RotateCcw />
            重置当前场景
          </button>
          <button disabled={busy} onClick={() => p.reset(true)}>
            恢复默认数据
          </button>
        </div>
        <button
          className="return-space"
          disabled={busy}
          onClick={() => p.navigate("CreativeSpace")}
        >
          返回创作空间
        </button>
      </div>
    </aside>
  );
}
