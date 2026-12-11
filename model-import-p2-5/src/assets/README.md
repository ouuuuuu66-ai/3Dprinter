# 素材替换

本次入口模块图片位于entry，index.ts统一导出，sources.json记录裁切来源。只提取插画、横幅及设备图片，没有完整页面截图。

入口页布局位于pages/EntryPages.tsx，模块变量和样式位于styles/entry.css。通用图标集中在assets/icons.ts；其他模块继续使用styles/tokens.css及theme.css。后续可替换独立SVG、透明PNG或更清晰的照片，不改业务回调。禁止整张设计稿加透明热区替代组件。

本次自动扫描插画位于scan，sources.json记录原图与裁切坐标；格式图标为components/ModelFormatIcon.tsx原生SVG。对应外观集中在styles/scan.css，其他页面不启用扫描外观。

