# AUTOSAR Engineering Brain

面向 AUTOSAR Classic Platform 工程检索的知识图谱项目。仓库以 AUTOSAR R22-11 为事实基线，提供可直接用于 Obsidian、AI Agent 和 Neo4j 的 Markdown、CSV 与 Cypher 资产。

## 项目内容

- AUTOSAR Classic 分层、模块依赖和运行时关系
- 29 个核心模块与 290 条 API 参考记录
- CAN、诊断、存储、SPI 等调用链和工程用例
- 339 个图节点、376 条关系边及 Neo4j 导入脚本
- 基于结构化模型的确定性生成和一致性校验

## 快速开始

环境要求：Python 3.10 或更高版本。生成和结构校验只使用 Python 标准库。

```powershell
python tools/build_knowledge_graph.py
python tools/validate_knowledge_graph.py
```

### 交互式知识图谱

打开 [Architecture Atlas](viewer/index.html) 即可离线浏览 29 个模块。详见[查看器使用说明](viewer/README.md)。

- 直接双击 `viewer/index.html` 离线使用，或启动本地 HTTP 服务：
  ```powershell
  python -m http.server 8000 --directory .
  ```
  然后打开 http://127.0.0.1:8000/viewer/
- 339 个节点、376 条关系的可拖拽、缩放、搜索图谱
- 搜索模块、API、流程步骤并自动定位
- 在行星总览单击模块进入链路页，沿箭头查看上下游、运行步骤和模块依赖
- [直接查看 PduR 的 CAN 发送链路](viewer/index.html#module=pdur&flow=can_tx)，可切换接收和诊断场景
- 路径分析：输入起点和终点，以可逐步播放的 Trace 展示最短路径
- 节点/边详情面板：类型、分层、文档链接、上下游关系
- Architecture Radar、20%–250% Camera、Zoom LOD、PNG 导出、全屏与响应式布局
- 完全离线可用，不依赖 npm、后端服务或外部 CDN

校验通过后，将 `AUTOSAR-Knowledge-Graph/` 作为 Obsidian vault 打开，或从以下入口开始阅读：

- [知识图谱说明](AUTOSAR-Knowledge-Graph/README.md)
- [全局索引](AUTOSAR-Knowledge-Graph/INDEX.md)
- [查询指南](AUTOSAR-Knowledge-Graph/QUERY.md)
- [数据结构](AUTOSAR-Knowledge-Graph/SCHEMA.md)
- [资料来源](AUTOSAR-Knowledge-Graph/SOURCES.md)
- [Neo4j 导入](AUTOSAR-Knowledge-Graph/11_GRAPH_EXPORT/README.md)

## 工程结构

```text
.
├── AUTOSAR-Knowledge-Graph/       # 生成的知识图谱、Obsidian 配置和图导出
├── viewer/                        # 交互式 Cytoscape.js 知识网图（离线可用）
│   ├── index.html                 # 主页面
│   ├── app.js                     # 图谱引擎
│   ├── chain.js 与 chain.css      # 模块链路视图
│   ├── styles.css                 # 深色行星轨道主题
│   ├── data/graph-data.js         # 图数据（window.AUTOSAR_GRAPH）
│   ├── data/graph-data.json       # 图数据（调试/分析用）
│   └── vendor/cytoscape.min.js    # Cytoscape.js 3.34.0
├── tools/
│   ├── knowledge_graph_model.py   # 模块、API、概念和调用链事实模型
│   ├── build_knowledge_graph.py   # Markdown、CSV、Cypher 和 manifest 生成器
│   ├── build_viewer_data.py       # Viewer 数据生成器
│   ├── validate_knowledge_graph.py
│   ├── validate_viewer.py         # Viewer 完整性校验
│   ├── verify_autosar_api_sources.py
│   └── extract_autosar_apis.py
└── AUTOSAR_Codex_Knowledge_Graph_Prompt.md
```

`AUTOSAR-Knowledge-Graph/` 内的大部分文件由生成器维护。需要修改模块事实、API 或关系时，应先修改 `tools/knowledge_graph_model.py` 或 `tools/build_knowledge_graph.py`，再重新生成并校验。

## API 来源校验

固定标准 API 可针对本地 AUTOSAR R22-11 规范 PDF 复核。该步骤需要安装 `pypdf`，并由使用者自行合法获取官方规范文件。

```powershell
python -m pip install pypdf
python tools/verify_autosar_api_sources.py <AUTOSAR_R22_11_PDF目录>
```

仓库不会分发 AUTOSAR 官方 PDF。本项目是工程导航与关系摘要，不替代 AUTOSAR 官方规范、供应商集成手册或项目安全分析。

## 工程文档

1. [AGENTS.md](AGENTS.md)：协作规则、事实来源与质量门禁
2. [CHANGELOG.md](CHANGELOG.md)：版本变更记录
3. [DEPLOYMENT.md](DEPLOYMENT.md)：发布、使用和回滚说明

## 版权与使用边界

AUTOSAR 名称、规范及相关材料的权利归其各自权利人所有。仓库只保存自编工程摘要、API 符号、关系数据和来源链接。公开访问不等同于授予额外许可；使用者应自行确认 AUTOSAR 及其他第三方材料的许可要求。
