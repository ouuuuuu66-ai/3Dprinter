import { useId, useState } from "react";
import {
  Move,
  Copy,
  Trash2,
  ZoomIn,
  ZoomOut,
  ScanLine,
  Maximize2,
} from "../assets/icons";
import type { Prototype } from "../store/usePrototype";
import { AppHeader, EmptyState } from "../components/ui";
import dinosaur from "../assets/editor/dinosaur.png";

function BlueStamp() {
  const id = useId().replaceAll(":", "");
  return (
    <svg className="stamp-model" viewBox="0 0 260 220" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#8bcaff" />
          <stop offset="1" stopColor="#3692e6" />
        </linearGradient>
      </defs>
      <path d="M28 112v47c0 56 204 56 204 0v-47" fill="#398bd3" />
      <ellipse cx="130" cy="111" rx="102" ry="63" fill={`url(#${id})`} />
      <path
        d="m130 64 14 27 30 4-22 21 5 29-27-14-27 14 5-29-22-21 30-4Z"
        fill="#5aa8ec"
        stroke="#9fd4ff"
        strokeWidth="4"
      />
    </svg>
  );
}

export function ModelEditor({ p }: { p: Prototype }) {
  const { state: s } = p;
  const [moving, setMoving] = useState(false);
  const [scaleTools, setScaleTools] = useState(false);
  const task = s.editor;
  if (!task)
    return (
      <>
        <AppHeader
          appearance="editor"
          title="模型编辑"
          onBack={() => p.back()}
        />
        <EmptyState />
      </>
    );
  const plate = task.plates[s.plate];
  const active =
    plate.models.find((m) => m.id === s.activeModel) ?? plate.models[0];
  function update(fn: (t: typeof task) => void) {
    const next = structuredClone(task);
    fn(next);
    p.patch({ editor: next });
  }
  function tool(name: string) {
    if (!active) {
      p.notify("请先选择一个模型");
      return;
    }
    if (name === "复制")
      update((t) => {
        t!.plates[s.plate].models.push({
          ...active,
          id: active.id + "-" + Date.now(),
          x: Math.min(85, active.x + 12),
          y: Math.min(85, active.y + 8),
        });
      });
    if (name === "删除") {
      update((t) => {
        t!.plates[s.plate].models = t!.plates[s.plate].models.filter(
          (m) => m.id !== active.id,
        );
      });
      p.patch({ activeModel: null });
    }
    if (name === "放大" || name === "缩小")
      update((t) => {
        const m = t!.plates[s.plate].models.find((m) => m.id === active.id)!;
        m.scale = Math.max(
          0.4,
          Math.min(2, m.scale + (name === "放大" ? 0.15 : -0.15)),
        );
      });
    if (name === "移动") setMoving(!moving);
  }
  return (
    <>
      <AppHeader
        appearance="editor"
        title="模型编辑"
        onBack={() => p.back()}
        right={
          <button
            className="editor-more"
            aria-label="更多"
            onClick={() =>
              p.patch({
                modal: {
                  type: "info",
                  title: "模型编辑",
                  body: "本页面为模型导入结果承接，更多编辑能力后续接入。",
                },
              })
            }
          >
            更多
          </button>
        }
      />
      <main className="editor-reference-main">
        <h2 className="editor-task-name" title={task.name}>
          {task.name}
        </h2>
        <div
          className="editor-plate-tabs"
          aria-label={`打印盘，共${task.plates.length}盘`}
        >
          {task.plates.map((plate, i) => (
            <button
              key={plate.id}
              className={s.plate === i ? "active" : ""}
              aria-pressed={s.plate === i}
              aria-label={`打印盘 ${i + 1}`}
              onClick={() =>
                p.patch({ plate: i, activeModel: plate.models[0]?.id ?? null })
              }
            >
              {i + 1}
            </button>
          ))}
        </div>
        <div className="editor-print-space">
          <ScanLine />
          打印空间 180 × 180 × 180 mm
        </div>
        <div className="editor-reference-preview">
          <span className="editor-plate-chip">
            盘 {s.plate + 1} · {plate.models.length} 个零件
          </span>
          <div className="editor-axis-legend">
            <span>
              <i />X
            </span>
            <span>
              <i />Y
            </span>
            <span>
              <i />Z
            </span>
          </div>
          <div
            className={`editor-model-stage ${moving ? "moving" : ""}`}
            aria-label="模拟打印盘，开启移动后点击位置"
            onClick={(e) => {
              if (!moving || !active) return;
              const box = e.currentTarget.getBoundingClientRect();
              update((t) => {
                const model = t!.plates[s.plate].models.find(
                  (m) => m.id === active.id,
                )!;
                model.x = Math.max(
                  10,
                  Math.min(90, ((e.clientX - box.left) / box.width) * 100),
                );
                model.y = Math.max(
                  10,
                  Math.min(90, ((e.clientY - box.top) / box.height) * 100),
                );
              });
            }}
          >
            <div className="editor-grid-ground" />
            <div className="editor-grid-wall" />
            {plate.models.map((m) => (
              <button
                key={m.id}
                className={`editor-model ${active?.id === m.id ? "active" : ""}`}
                aria-label={`选择模型 ${m.name}`}
                title={m.name}
                style={{
                  left: `${m.x}%`,
                  top: `${m.y}%`,
                  transform: `translate(-50%,-50%) scale(${m.scale})`,
                }}
                onClick={(e) => {
                  if (!moving) e.stopPropagation();
                  p.patch({ activeModel: m.id });
                }}
              >
                {task.format === "3MF" ? (
                  <img
                    src={dinosaur}
                    alt="蓝色恐龙模型示意"
                    draggable={false}
                  />
                ) : (
                  <BlueStamp />
                )}
              </button>
            ))}
          </div>
          <div className="editor-orientation" aria-hidden="true">
            <span>Z</span>
            <span>Y</span>
            <span>X</span>
          </div>
          {moving && (
            <p className="editor-move-hint">点击打印盘上的位置，移动当前模型</p>
          )}
        </div>
      </main>
      <div className="editor-reference-controls">
        {scaleTools && (
          <div className="editor-scale-options">
            <button onClick={() => tool("放大")}>
              <ZoomIn />
              放大
            </button>
            <button onClick={() => tool("缩小")}>
              <ZoomOut />
              缩小
            </button>
            <button
              className={moving ? "active" : ""}
              onClick={() => tool("移动")}
            >
              <Move />
              {moving ? "结束移动" : "移动"}
            </button>
          </div>
        )}
        <div className="editor-reference-tools">
          <button
            aria-expanded={scaleTools}
            onClick={() => setScaleTools(!scaleTools)}
          >
            <Maximize2 />
            缩放
          </button>
          <button onClick={() => tool("复制")}>
            <Copy />
            复制
          </button>
          <button onClick={() => tool("删除")}>
            <Trash2 />
            删除
          </button>
        </div>
        <button
          className="primary editor-next"
          onClick={() =>
            p.notify("模型导入演示已完成，后续切片及打印不在本阶段范围")
          }
        >
          下一步
        </button>
      </div>
    </>
  );
}
