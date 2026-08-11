# AUTOSAR Interactive Knowledge Graph

这是 AUTOSAR Engineering Brain 的交互式 HTML 知识网图。它使用 Cytoscape.js 展示模块、API、概念、运行步骤及其依赖和调用关系。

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

- 搜索模块、API 或流程节点并定位。
- 双击模块，仅展开该模块暴露的 API。
- 选择全部 API、流程步骤和关系类型。
- 在 AUTOSAR 分层、CoSE 关系力场、调用层级和同心布局之间切换。
- 选择起点和终点，高亮最短路径。
- 点击节点或关系，在右侧查看工程详情和来源。
- 导出当前完整图谱为 PNG。

## 第三方组件

见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
