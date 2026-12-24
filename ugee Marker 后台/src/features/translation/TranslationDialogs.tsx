import { useEffect, useState } from "react";
import { Alert, Button, Checkbox, Modal, Space, Table, Tag } from "antd";
import { usePrototype } from "../../stores/usePrototype";
import { targetLanguages } from "../../utils/language";
import { clone } from "../../services/translation";
import type { DraftPlan, Language, ModelTab, TaskPair } from "../../types";
import { TargetLanguageModal } from "./TargetLanguageModal";
import { OverwriteDialog } from "./OverwriteDialog";
import { translationWarning } from "./presentation";
import { translationLanguageName } from "./presentation";
import "./results.css";
export { OverwriteDialog } from "./OverwriteDialog";
export function ManageLanguages({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const s = usePrototype(),
    [draft, setDraft] = useState<Language[]>([]);
  useEffect(() => {
    if (open) setDraft(clone(usePrototype.getState().languages));
  }, [open]);
  return (
    <Modal
      title="管理语种"
      open={open}
      onCancel={onClose}
      onOk={() => {
        s.setLanguages(draft);
        onClose();
      }}
      okText="确认"
      cancelText="取消"
      width={600}
    >
      <p className="muted">语种配置全局生效。停用后保留历史内容。</p>
      <div className="language-grid">
        {draft.map((l) => (
          <Checkbox
            key={l.locale}
            checked={l.enabled}
            disabled={l.required || !l.adapted}
            onChange={(e) =>
              setDraft(
                draft.map((x) =>
                  x.locale === l.locale
                    ? { ...x, enabled: e.target.checked }
                    : x,
                ),
              )
            }
          >
            <span>{l.name}</span>
            <small>{l.locale}</small>
            {l.required ? (
              <Tag>必选</Tag>
            ) : !l.adapted ? (
              <Tag>待适配</Tag>
            ) : (
              <Tag color="orange">演示适配</Tag>
            )}
          </Checkbox>
        ))}
      </div>
    </Modal>
  );
}
export function TranslationDialogs({
  open,
  onClose,
  modelIds,
  retryPairs,
  originTab,
}: {
  open: boolean;
  onClose: () => void;
  modelIds: string[];
  retryPairs?: TaskPair[];
  originTab?: ModelTab;
}) {
  const s = usePrototype(),
    [chosen, setChosen] = useState<string[]>([]),
    [manage, setManage] = useState(false),
    [overwrite, setOverwrite] = useState<DraftPlan | null>(null);
  const options = targetLanguages(s.languages);
  useEffect(() => {
    if (open) {
      setChosen([]);
      setOverwrite(null);
      setManage(false);
    }
  }, [open]);
  useEffect(() => {
    setChosen((c) => c.filter((x) => options.some((l) => l.locale === x)));
  }, [s.languages]);
  const commit = (plan: DraftPlan) => {
    const err = s.start(
      plan,
      originTab,
      retryPairs ? [...new Set(plan.pairs.map((p) => p.modelId))] : modelIds,
    );
    if (err) {
      translationWarning(err);
      return;
    }
    setOverwrite(null);
    onClose();
  };
  const begin = () => {
    if (s.batch?.status === "running") {
      translationWarning("当前任务未完成，请稍候");
      return;
    }
    if (!retryPairs && !chosen.length) {
      translationWarning("请先选择目标语种");
      return;
    }
    const plan = s.plan(
      retryPairs ||
        modelIds.flatMap((modelId) =>
          chosen.map((target) => ({ modelId, target })),
        ),
    );
    if (!plan.pairs.length) {
      translationWarning(
        plan.duplicateCount > 0 && plan.duplicateCount === plan.skipped
          ? "所选模型及语种已存在翻译任务"
          : "当前内容无需重复翻译",
      );
      return;
    }
    if (plan.overwriteIds.length) setOverwrite(plan);
    else commit(plan);
  };
  return (
    <>
      {retryPairs ? (
        <Modal
          title="重新翻译失败任务"
          open={open && !overwrite}
          onCancel={onClose}
          onOk={begin}
          okText="开始翻译"
          cancelText="取消"
          width={530}
        >
          <Alert
            type="info"
            message={`将重新校验 ${retryPairs.length} 个失败任务，成功创建后生成新批次。`}
          />
        </Modal>
      ) : (
        <TargetLanguageModal
          open={open && !manage && !overwrite}
          languages={options}
          selected={chosen}
          onChange={setChosen}
          onManage={() => setManage(true)}
          onStart={begin}
          onCancel={onClose}
        />
      )}
      <ManageLanguages open={manage && open} onClose={() => setManage(false)} />
      <OverwriteDialog
        plan={open ? overwrite : null}
        onConfirm={() => overwrite && commit(overwrite)}
        onCancel={() => {
          setOverwrite(null);
          if (retryPairs) onClose();
        }}
      />
    </>
  );
}
export function FailureDetails({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const s = usePrototype(),
    [retryPlan, setRetryPlan] = useState<DraftPlan | null>(null);
  const failures = s.batch?.tasks.filter((t) => t.status === "failed") || [];
  const commitRetry = (plan: DraftPlan) => {
    const error = s.start(plan, s.batch?.tab, [
      ...new Set(plan.pairs.map((p) => p.modelId)),
    ]);
    if (error) {
      translationWarning(error);
      return;
    }
    setRetryPlan(null);
    onClose();
  };
  return (
    <>
      <Modal
        title="失败详情"
        open={open && !retryPlan}
        onCancel={onClose}
        centered
        className="translation-failures-modal"
        width={900}
        footer={
          <Space>
            <Button onClick={onClose}>关闭</Button>
            <Button
              type="primary"
              onClick={() => {
                if (s.batch?.status === "running") {
                  translationWarning("当前任务未完成，请稍候");
                  return;
                }
                const plan = s.plan(
                  failures.map((t) => ({
                    modelId: t.modelId,
                    target: t.target,
                  })),
                );
                if (!plan.pairs.length) {
                  translationWarning(
                    plan.duplicateCount === plan.skipped
                      ? "所选模型及语种已存在翻译任务"
                      : "当前内容无需重复翻译",
                  );
                  return;
                }
                if (plan.overwriteIds.length) setRetryPlan(plan);
                else commitRetry(plan);
              }}
            >
              重新翻译
            </Button>
          </Space>
        }
      >
        <Table
          rowKey="id"
          size="small"
          bordered
          pagination={false}
          scroll={{ y: 340 }}
          dataSource={failures}
          columns={[
            {
              title: "模型名称",
              render: (_, t) =>
                s.models.find((m) => m.id === t.modelId)?.contents["zh-CN"]
                  .name,
            },
            {
              title: "目标语种",
              render: (_, t) =>
                `${translationLanguageName(t.target, s.languages.find((l) => l.locale === t.target)?.name || t.target)}（${t.target}）`,
            },
            { title: "失败原因", dataIndex: "failureReason" },
          ]}
        />
      </Modal>
      <OverwriteDialog
        plan={open ? retryPlan : null}
        onCancel={() => setRetryPlan(null)}
        onConfirm={() => retryPlan && commitRetry(retryPlan)}
      />
      {s.batch?.status === "running" && open && (
        <CloseOnNewBatch onClose={onClose} />
      )}
    </>
  );
}
function CloseOnNewBatch({ onClose }: { onClose: () => void }) {
  useEffect(onClose, []);
  return null;
}
