# 通知中心 P3 交互原型

当前完整原型源代码、运行所需图标/插画、测试与开发文档。独立于仓库中的其他原型。

- 在线入口：https://ouuuuuu66-ai.github.io/3Dprinter/notification-center-p3/
- 9类功能、62个场景，941×1672等比APP容器。
- 2D图片20积分，3D模型40积分；通知、审批、横幅、额度及异常状态均为浏览器内Mock。
- 数据保存在当前浏览器LocalStorage，不需要后端、账号密钥或支付服务。

## 本地开发

需要Node.js 22.18+，推荐Node.js 24。安装依赖后运行：

```sh
npm install
npm run dev
npm test
npm run test:generation
npm run build
```

`site/`为GitHub Pages发布产物。仓库现有Pages工作流将它复制到独立子路径。修改代码后使用环境变量`GITHUB_PAGES=true`执行`npm run build`，更新site目录并提交。

GitHub Pages版本使用HashRouter支持页面刷新，并在构建时为图标/插画添加项目子路径前缀。开发时未设置GITHUB_PAGES则使用根路径。

未包含原型原图归档、node_modules、缓存、部署凭证、其他平台站点绑定或本地绝对路径输出包。详细实现边界及规则见docs/implementation-status.md。
