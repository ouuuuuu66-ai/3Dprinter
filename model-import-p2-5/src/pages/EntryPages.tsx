import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Home,
  Smile,
  Sparkles,
  WandSparkles,
  Orbit,
  Settings,
  ArrowLeftRight,
  Video,
  RotateCcw,
  Play,
  Printer,
  Share,
  Heart,
  Box,
  Palette,
  Compass,
} from "../assets/icons";
import type { Prototype } from "../store/usePrototype";
import { AppHeader } from "../components/ui";
import { entryAssets as art } from "../assets/entry";

const outsideScope = (p: Prototype) => p.notify("此入口不在本次评审范围");

function CreativeNavigation({ p }: { p: Prototype }) {
  return (
    <nav className="entry-bottom-nav" aria-label="APP底部导航">
      <button onClick={() => outsideScope(p)}>
        <Home />
        <span>首页</span>
      </button>
      <button onClick={() => p.patch({ workspace: true })}>
        <Printer />
        <span>工作台</span>
      </button>
      <button className="active" onClick={() => p.patch({ workspace: false })}>
        <span className="create-nav-icon">
          <Sparkles />
        </span>
        <span>创作</span>
      </button>
      <button onClick={() => outsideScope(p)}>
        <Smile />
        <span>我的</span>
      </button>
    </nav>
  );
}

export function CreativeSpace({ p }: { p: Prototype }) {
  if (p.state.workspace) return <Workspace p={p} />;
  return (
    <>
      <header className="entry-creative-header">
        <h1>创作空间</h1>
        <button
          className="entry-coins"
          aria-label="账号"
          onClick={() => p.notify("当前使用模拟账号")}
        >
          <img src={art.coins} alt="" />
          <strong>1220</strong>
        </button>
      </header>
      <main className="entry-creative-content app-scroll">
        <div className="entry-creation-grid">
          <button
            className="entry-creation-card import"
            aria-label="导入模型"
            onClick={p.enter}
          >
            <div className="entry-creation-copy">
              <h2>导入模型</h2>
              <p>
                导入已有3D文件
                <br />
                快速开始打印
              </p>
              <span className="entry-round-arrow">
                <ChevronLeft />
              </span>
            </div>
            <img
              className="entry-card-art"
              src={art.importModel}
              alt=""
              draggable={false}
            />
          </button>
          <button
            className="entry-creation-card free"
            onClick={() => outsideScope(p)}
          >
            <div className="entry-creation-copy">
              <h2>自由创作</h2>
              <p>
                从想法开始
                <br />
                轻松做出小作品
              </p>
              <span className="entry-round-arrow">
                <ChevronRight />
              </span>
            </div>
            <img
              className="entry-card-art"
              src={art.freeCreate}
              alt=""
              draggable={false}
            />
          </button>
        </div>
        <section className="entry-discovery-section">
          <div className="entry-section-heading">
            <h2>
              <WandSparkles />
              AI魔法
            </h2>
            <button onClick={() => outsideScope(p)}>
              更多AI魔法
              <ChevronRight />
            </button>
          </div>
          <button
            className="entry-feature-card stamps"
            aria-label="印章工坊"
            onClick={() => outsideScope(p)}
          >
            <img src={art.stamps} alt="动物与花朵印章作品" draggable={false} />
            <span className="entry-feature-caption">
              <span>
                <strong>印章工坊</strong>
                <small>把灵感变成小印章</small>
              </span>
              <span className="entry-go">GO</span>
            </span>
          </button>
        </section>
        <section className="entry-discovery-section worlds">
          <div className="entry-section-heading">
            <h2>
              <Orbit />
              主题世界
            </h2>
            <button onClick={() => outsideScope(p)}>
              更多主题
              <ChevronRight />
            </button>
          </div>
          <button
            className="entry-feature-card dinosaurs"
            aria-label="恐龙世界"
            onClick={() => outsideScope(p)}
          >
            <img src={art.dinosaurs} alt="恐龙主题模型" draggable={false} />
            <span className="entry-feature-caption">
              <strong>恐龙世界</strong>
              <span className="entry-go">GO</span>
            </span>
          </button>
        </section>
      </main>
      <CreativeNavigation p={p} />
    </>
  );
}

function Workspace({ p }: { p: Prototype }) {
  const [cameraOn, setCameraOn] = useState(true);
  return (
    <>
      <main className="entry-workspace-content app-scroll">
        <div className="workspace-device-header">
          <button className="workspace-device" onClick={() => outsideScope(p)}>
            <img src={art.printer} alt="打印机" />
            <span>
              <strong>
                {p.applied.device ? "ugee Funbox(2)" : "暂无可用打印机"}
              </strong>
              <small>
                <i />
                {p.applied.device ? "空闲" : "未绑定设备"}
              </small>
            </span>
            <ArrowLeftRight />
          </button>
          <button
            className="workspace-settings"
            onClick={() => outsideScope(p)}
          >
            <Settings />
            设置
          </button>
        </div>
        <div className={`workspace-camera ${cameraOn ? "" : "off"}`}>
          <img src={art.camera} alt="打印机内部视图示意" />
          <button className="camera-timelapse" onClick={() => outsideScope(p)}>
            <Video />
            延时摄影
            <ChevronRight />
          </button>
          <button
            className="camera-toggle"
            role="switch"
            aria-label="摄像机模拟开关"
            aria-checked={cameraOn}
            onClick={() => setCameraOn(!cameraOn)}
          >
            <span className="switch-track">
              <i />
            </span>
            <span>摄像机</span>
          </button>
          <button
            className="camera-rotate"
            aria-label="调整摄像机视图"
            onClick={() => outsideScope(p)}
          >
            <RotateCcw />
          </button>
        </div>
        <section className="workspace-print-card">
          <div className="workspace-print-status">
            <Play />
            {p.applied.device ? "可打印" : "暂无可用打印机"}
          </div>
          <h2>开始打印啦</h2>
          <p>挑选一个玩具开始打印</p>
          <div>
            <button onClick={() => outsideScope(p)}>探索玩具</button>
            <button onClick={p.enter}>我的模型</button>
          </div>
        </section>
        <button className="workspace-firmware" onClick={() => outsideScope(p)}>
          新的固件版本可用，<strong>立即升级&gt;</strong>
        </button>
        <section className="workspace-filament">
          <div className="filter-message">
            当前风扇剩余100h需要更换滤芯
            <ChevronRight />
          </div>
          <h2>耗材-料架</h2>
          <div className="filament-spool">
            <i />
            <b />
          </div>
        </section>
      </main>
      <nav className="workspace-bottom-nav" aria-label="工作台底部导航">
        <button onClick={() => outsideScope(p)}>
          <Compass />
          探索
        </button>
        <button className="active" onClick={() => p.patch({ workspace: true })}>
          <Printer />
          设备
        </button>
        <button onClick={() => outsideScope(p)}>
          <Heart />
          玩具
        </button>
        <button onClick={() => p.patch({ workspace: false })}>
          <Palette />
          创造
        </button>
        <button onClick={() => outsideScope(p)}>
          <Smile />
          我的
        </button>
      </nav>
    </>
  );
}

export function AddPrinter({ p }: { p: Prototype }) {
  return (
    <>
      <AppHeader
        appearance="printer-entry"
        title="添加打印机"
        onBack={() => p.back()}
        right={
          <button className="printer-assign" onClick={() => outsideScope(p)}>
            <Share />
            分配打印机
          </button>
        }
      />
      <main className="entry-printer-content app-scroll">
        <section>
          <h2>我的打印机</h2>
          <p className="printer-empty">暂无打印机</p>
        </section>
        <section className="other-printers">
          <h2>其它打印机</h2>
          {["UG-01", "UG-02"].map((name) => (
            <button
              className="printer-model-card"
              key={name}
              onClick={() => p.notify("此处为添加打印机承接占位")}
            >
              <img src={art.printer} alt="" />
              <strong>{name}</strong>
            </button>
          ))}
        </section>
      </main>
      <div className="printer-config-action">
        <button onClick={() => p.notify("此处为添加打印机承接占位")}>
          配置新的打印机
        </button>
      </div>
    </>
  );
}

export function ModelImportHome({ p }: { p: Prototype }) {
  return (
    <>
      <AppHeader
        appearance="import-entry"
        title="模型导入"
        onBack={() => p.back()}
      />
      <main className="entry-import-content app-scroll">
        <h2>已有模型？从这里开始</h2>
        <button
          className="entry-source-card"
          aria-label="自动扫描"
          onClick={() => p.requestFiles("AutoScan")}
        >
          <img src={art.autoScan} alt="" draggable={false} />
          <span>
            <strong>自动扫描</strong>
            <small>快速查找常用文件夹中的模型</small>
          </span>
          <ChevronRight />
        </button>
        <button
          className="entry-source-card"
          aria-label="本地文件"
          onClick={() => p.requestFiles("LocalFiles")}
        >
          <img src={art.localFiles} alt="" draggable={false} />
          <span>
            <strong>本地文件</strong>
            <small>自行浏览文件夹，选择模型文件</small>
          </span>
          <ChevronRight />
        </button>
        <p className="entry-supported">支持格式：STL、3MF</p>
      </main>
    </>
  );
}
