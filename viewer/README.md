# AUTOSAR Architecture Atlas

这是面向 AUTOSAR Classic 工程检索的交互式 Architecture IDE。它使用 Cytoscape.js 展示模块、API、概念、运行步骤及其依赖和调用关系，并通过 Camera、LOD、Focus 和 Trace 控制复杂图谱的信息密度。

## 使用

直接打开 `viewer/index.html`。所有运行时代码、图数据和 Cytoscape.js 均保存在仓库中，不需要安装 Node.js，也不需要联网。

推荐使用 Chrome、Edge 或 Firefox 的当前稳定版本。

## 重新生成数据

在仓库根目录执行：

```powershell
python tools/build_viewer_data.py
python tools/validate_viewer.py
```

输入事实来自 `tools/knowledge_graph_model.py`，Viewer 数据会生成到 `viewer/data/graph-data.json` 和 `viewer/data/graph-data.js`。HTML 使用 JS 版本，因此通过 `file://` 双击打开时不会受到浏览器跨域限制。

## 交互

- 使用 `/` 或 `Ctrl/Cmd + K` 搜索模块、API 或流程，选择结果后直接进入 Focus。
- 默认收起控制与详情抽屉，让知识网络占满主画布。
- 双击节点进入 1-hop Local Graph；在详情面板查看 Upstream、Downstream 或 Related。
- 使用 API Detail 选择 Hidden、Selected Module、Related Modules 或 All APIs；全量模式由 Zoom LOD 自动降载。
- Camera 支持 20%–250% 缩放、Zoom 百分比、Fit All、Fit Selection，以及 `F`/`Shift + F` 快捷键。
- Architecture Radar 显示全局节点分布、当前视口、选择节点和 Trace 路径，点击即可移动 Camera。
- CAN signal、CAN diagnostic、LIN、Ethernet、Storage 与 I/O 链路使用可见的 channel/profile 标签。
- 画布使用高对比深色标签；悬停或选中关系时展开完整语义，重复的 I/O 扇出标签默认收起以减少视觉噪声。
- 默认使用可缩放的行星轨道布局：Hardware 为暖色核心，MCAL、ECU Abstraction、BSW Services、RTE 与 Application 依次向外分轨；轨道会随画布拖拽和缩放同步。
- 背景采用 `#090d14` 碳黑底色与低成本环境光，不使用粒子、模糊或大面积持续动画。
- 在行星轨道、架构泳道、关系星云、调用瀑布和影响波纹之间切换；五种模式共享高对比节点材质，但使用不同的空间组织、环境光和关系路由。
- 自动布局把架构层概念作为独立导航锚点，不参与模块斥力计算；Fit 会动态避让控制面板、详情面板和 Trace 控件。
- 选择起点和终点后进入 Trace Mode，可按步骤查看节点、关系、方向和工程详情。
- 节点 Hover Preview 延迟出现；点击节点或关系可在右侧查看真实工程字段与来源。
- 导出当前完整图谱为 PNG。

## 第三方组件

见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
