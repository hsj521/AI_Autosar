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

## 上下游链路

在行星总览中单击模块，或打开 [PduR 的 CAN 发送链路](index.html#module=pdur&flow=can_tx)。点击上游或下游模块继续探索，浏览器后退可返回前一步，点击「行星总览」或按 Esc 退出。

- 运行场景按同一 profile 内的 `CALLS_OR_FLOWS_TO` 有向边排列，箭头表示调用或数据流。点击同一模块的不同步骤可定位到对应 API。
- 模块关系区分别标注依赖、调度、回调和例外访问。缺少运行记录时，只展示已知关系，能串联时补充一条多跳依赖示例。
- API 归属取自 `EXPOSES` 及 `parentModule`，不将归属解释为调用。选择「路径分析」可将当前模块填入起点，按原有图谱关系搜索路径。

## 交互

- 使用 `/` 或 `Ctrl/Cmd + K` 搜索模块、API 或流程，选择模块进入链路页，选择 API 或运行步骤进入 Focus。
- 默认收起控制与详情抽屉，让知识网络占满主画布。
- 双击非模块节点进入 1-hop Local Graph；在详情面板查看 Upstream、Downstream 或 Related。
- 使用 API Detail 选择 Hidden、Selected Module、Related Modules 或 All APIs；全量模式由 Zoom LOD 自动降载。
- Camera 支持 20%–250% 缩放、Zoom 百分比、Fit All、Fit Selection，以及 `F`/`Shift + F` 快捷键。
- Architecture Radar 显示全局节点分布、当前视口、选择节点和 Trace 路径，点击即可移动 Camera。
- CAN signal、CAN diagnostic、LIN、Ethernet、Storage 与 I/O 链路使用可见的 channel/profile 标签。
- 默认图使用分层配色和模块简称，悬停、搜索或打开详情可查看全名。悬停或选中关系时展开完整语义，重复的 I/O 扇出标签默认收起以减少视觉噪声。
- 默认使用可缩放的行星轨道布局：Hardware 为暖色核心，MCAL、ECU Abstraction、BSW Services、RTE 与 Application 依次向外分轨；轨道会随画布拖拽和缩放同步。宽度不超过 720px 时，默认图改为按层折行排列。
- 选择起点和终点后进入 Trace Mode，可点击路径节点或按左右方向键逐步查看节点、关系、方向和工程详情。
- 节点 Hover Preview 延迟出现；点击节点或关系可在右侧查看真实工程字段与来源。
- 导出当前完整图谱为 PNG。

## 第三方组件

见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
