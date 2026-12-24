# ugee Marker 后台 · T1 多语言交互原型

在线原型：https://ouuuuuu66-ai.github.io/3Dprinter/ugee-marker-admin/#/admin/models

React + TypeScript + Vite + Ant Design + Zustand。本目录为独立原型项目，使用模拟数据和 LocalStorage，不接真实后台或 AI。包含批量翻译、状态浮层、语种管理、结果反馈、失败重试及三栏多语言编辑。

## 开发

Node.js 22/24，执行 npm ci、npm run dev。验证：npm test、npm run build。

生产构建使用 HashRouter 和相对资源路径，支持 GitHub Pages 子目录及刷新。site/ 为已验证的构建产物，更新源码后执行 npm run build 并将 dist/ 内容同步到 site/。

仓库现有 .github/workflows/static.yml 在发布其他原型的同时，将 site/ 发布到 /ugee-marker-admin/。开发文档和原始产品截图保留于本地交付包，本目录仅包含可运行原型所需源码、测试、静态资源及空白模板。

数据仅存于当前浏览器；切换域名后演示数据独立。更多语种通过 /#/demo 演示配置临时开启，不代表确认上线范围。
