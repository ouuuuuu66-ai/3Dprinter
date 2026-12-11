# 模型导入 Implementation Plan

> **For agentic workers:** Use inline execution for this authorized local deliverable. Steps use checkbox syntax for tracking.

**Goal:** 完成六页可运行原型及独立场景面板。
**Architecture:** 共享 Mock 数据、纯函数规则、集中状态和页面组件。操作读取已应用场景快照；失败恢复选择现场。
**Tech Stack:** React、TypeScript、Vite。
**Spec:** ../../design.html（交付目录上级的已确认设计）

## Global Constraints

- 单文件 ≤100MB；STL ≤20个、总量 ≤300MB；3MF单选，不混选。
- STL最多8盘；3MF无固定8盘限制；全部本地模拟。
- 941×1672逻辑画布；三栏；浅紫色；不使用截图热区。

### Task 1: 数据与纯函数规则

Files: src/types/index.ts, src/mock/data.ts, src/config/index.ts, src/features/rules.ts, tests/rules.test.ts。

- [x] 建立文件、目录、场景、任务类型和默认数据。
- [x] 实现 canSelect、selectionError、folderState、toggleFolder、resolveImport。
- [x] 测试21个文件、100/300MB边界、半选恢复与3MF完整导入。

```ts
assert.equal(selectionError([file(101)]), "文件过大，最大支持100MB。");
assert.equal(selectionError([file(100)]), null);
```

### Task 2: 共享状态与视觉组件

Files: src/store/usePrototype.ts, src/components/ui.tsx, src/styles/theme.css。

- [x] 建立可取消扫描令牌、权限、导入快照、Toast与结果状态。
- [x] 实现 PhoneFrame、Header、Checkbox、FileCard、FolderRow、Tabs、ActionBar、Modal、Sheet、Toast、Loading、EmptyState。
- [x] TypeScript 检查组件接口。

```sh
npm run build
```

### Task 3: 页面与场景面板

Files: src/pages/Pages.tsx, src/components/FolderPicker.tsx, src/components/ScenarioPanel.tsx, src/app/App.tsx。

- [x] 实现创作入口、添加页、首页、扫描、本地浏览、编辑承接。
- [x] 接入临时范围、跨目录选择、结果反馈、编辑工具。
- [x] 实现场景草稿/应用、重置、默认恢复及左侧快捷定位。
- [x] 浏览器走通权限→扫描→选择→导入→编辑，失败保留现场。

### Task 4: 验证与交付

Files: README.md, tests/rules.test.ts, docs/validation.md。

- [x] 执行测试及生产构建，修复失败。
- [x] 浏览器检查窗口缩放、遮罩、Tab与目录选择、失败与结果框。
- [x] README记录启动、预设、素材替换、待确认和实际验证范围。
- [x] 打包可下载项目，排除node_modules，保留lockfile与dist。
