import { Toast as message, confirm } from "../components/feedback";
import {
  Alert,
  Button,
  Card,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Switch,
} from "antd";
import { Link } from "react-router-dom";
import { usePrototype } from "../stores/usePrototype";
export function DemoSettings() {
  const s = usePrototype();
  const extend = (enabled: boolean) => {
    if (s.batch?.status === "running") {
      message.warning("请在当前批次结束后修改演示适配范围");
      return;
    }
    s.setLanguages(
      s.languages.map((l) =>
        ["de-DE", "fr-FR", "it-IT", "es-ES"].includes(l.locale)
          ? { ...l, adapted: enabled, enabled }
          : l,
      ),
    );
  };
  return (
    <main className="demo-page">
      <Space>
        <Link to="/admin/models">
          <Button>返回模型管理</Button>
        </Link>
        <Link to="/web/models">
          <Button>打开社区</Button>
        </Link>
      </Space>
      <h1>演示配置</h1>
      <Alert
        showIcon
        type="warning"
        message="本页独立于正式业务布局。以下设置只用于评审复现，不代表确认的上线语种、服务规则或正式文案。"
      />
      <Card title="模拟任务执行">
        <div className="settings-row">
          <span>单任务耗时（毫秒）</span>
          <InputNumber
            min={300}
            max={30000}
            step={300}
            value={s.demo.durationMs}
            onChange={(v) => s.setDemo({ durationMs: v || 1800 })}
          />
        </div>
        <div className="settings-row">
          <span>执行结果（确定性）</span>
          <Select
            value={s.demo.outcome}
            onChange={(outcome) => s.setDemo({ outcome })}
            options={[
              { value: "success", label: "全部成功" },
              { value: "partial", label: "部分失败（第 2、4…任务失败）" },
              { value: "failure", label: "全部失败" },
            ]}
          />
        </div>
        <div className="settings-row">
          <span>失败原因</span>
          <Input
            value={s.demo.failureReason}
            onChange={(e) => s.setDemo({ failureReason: e.target.value })}
          />
        </div>
        <div className="settings-row">
          <span>重复任务注入</span>
          <Select
            value={s.demo.duplicateMode}
            onChange={(duplicateMode) => s.setDemo({ duplicateMode })}
            options={[
              { value: "none", label: "不注入（仍校验真实运行任务）" },
              { value: "first", label: "首个组合重复" },
              { value: "all", label: "全部重复" },
            ]}
          />
        </div>
        {(
          [
            "serviceUnavailable",
            "createFailure",
            "reuseSameLanguage",
            "skipIdenticalContent",
          ] as const
        ).map((key, i) => (
          <div className="settings-row" key={key}>
            <span>
              {
                [
                  "AI服务暂不可用",
                  "批次创建失败",
                  "按 Mock 源语言标记复用相同语言内容",
                  "相同源语言且内容相同时跳过（Mock 全字段比较）",
                ][i]
              }
            </span>
            <Switch
              checked={s.demo[key]}
              onChange={(value) => s.setDemo({ [key]: value })}
            />
          </div>
        ))}
        <p className="muted">
          执行速度、成功失败结果在批次创建时冻结；源语言使用模型
          sourceHint，不是真实自动识别。模拟译文带有明确标记。
        </p>
      </Card>
      <Card title="待确认事项的演示接口">
        <div className="settings-row">
          <span>临时适配并开启德 / 法 / 意 / 西语</span>
          <Switch
            checked={s.languages.some((l) => l.locale === "de-DE" && l.adapted)}
            onChange={extend}
          />
        </div>
        <div className="settings-row">
          <span>英文也为空时</span>
          <Select
            value={s.demo.emptyEnglish}
            onChange={(emptyEnglish) => s.setDemo({ emptyEnglish })}
            options={[
              { value: "empty", label: "返回空值（演示默认）" },
              { value: "marker", label: "显示待确认标记" },
            ]}
          />
        </div>
        <p className="muted">以上均为演示选择，最终业务规则尚未确认。</p>
      </Card>
      <Button
        danger
        onClick={() =>
          confirm({
            title: "重置所有本地模拟数据？",
            content: "会清除当前选择、批次、译文和语种演示设置。",
            okText: "重置",
            cancelText: "取消",
            onOk: () => {
              s.reset();
              message.success("演示数据已重置");
            },
          })
        }
      >
        重置演示数据
      </Button>
    </main>
  );
}
