import { useState } from "react";
import { Button, Progress, Space } from "antd";
import {
  CheckCircleFilled,
  CloseOutlined,
  LoadingOutlined,
  CloseCircleFilled,
} from "@ant-design/icons";
import { usePrototype } from "../stores/usePrototype";
import { FailureDetails } from "../features/translation/TranslationDialogs";
import "../features/translation/results.css";
export function BatchStatusBar() {
  const { batch, tab, closeResult } = usePrototype(),
    [details, setDetails] = useState(false);
  if (!batch || batch.closed || batch.tab !== tab) return null;
  const running = batch.status === "running";
  return (
    <>
      <div
        className="batch-bar translation-result-bar"
        role="status"
        aria-label="批次翻译状态"
      >
        <Space
          className="translation-result-stats"
          split={<span className="result-divider" />}
        >
          <span className="batch-main">
            {running ? "翻译中" : "翻译完成"}{" "}
            <strong>
              {batch.processed}/{batch.total}
            </strong>
          </span>
          {running && (
            <Progress
              percent={Math.round((batch.processed / batch.total) * 100)}
              showInfo={false}
              size="small"
              style={{ width: 240 }}
            />
          )}
          <span
            className={`result-stat ${batch.success ? "has-success" : "is-zero"}`}
          >
            <CheckCircleFilled /> 成功 {batch.success}
          </span>
          <span
            className={`result-stat ${batch.failed ? "has-failure" : "is-zero"}`}
          >
            <CloseCircleFilled /> 失败 {batch.failed}
          </span>
          {batch.skipped > 0 && (
            <span className="muted">跳过 {batch.skipped}</span>
          )}
        </Space>
        <Space>
          {!running && batch.failed > 0 && (
            <Button type="link" onClick={() => setDetails(true)}>
              查看失败详情
            </Button>
          )}
          {!running && (
            <Button
              aria-label="关闭翻译结果"
              type="text"
              icon={<CloseOutlined />}
              onClick={closeResult}
            />
          )}
        </Space>
      </div>
      <FailureDetails
        key={batch.id}
        open={details}
        onClose={() => setDetails(false)}
      />
    </>
  );
}
