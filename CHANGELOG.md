# Changelog

本项目的主要变更记录在此文件中。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)。

## Unreleased

### Added

- 基于 Cytoscape.js 3.34.0 的离线交互式 AUTOSAR 知识图谱（`viewer/`）
- 搜索、节点类型/关系类型过滤、四种布局切换
- 模块 API 双击展开/收起、路径分析（有向优先，无向回退）
- PNG 导出、全屏模式、响应式移动端布局
- 深色工程分析工作台主题，CSS 变量体系
- `tools/build_viewer_data.py`：Viewer 数据生成流水线
- `tools/validate_viewer.py`：Viewer 完整性校验（vendor、HTML、CSS、JS）

### Fixed

- 修复 `.engine-error` 的 `display: flex` 覆盖 HTML `hidden` 属性导致"图引擎未载入"始终显示的问题（`viewer/styles.css` 添加 `[hidden] { display: none !important; }`）

### Planned

- 扩展更多 AUTOSAR Classic 服务层与 ECU 抽象模块。
- 增加跨 AUTOSAR release 的可追溯差异记录。

## 0.1.0 - 2026-08-11

### Added

- AUTOSAR Classic Platform R22-11 分层知识图谱和全局索引。
- 25 个核心模块、257 条 API 参考记录及固定/生成/供应商 API 分类规则。
- CAN TX/RX、诊断、存储和 SPI 访问调用链。
- ECU 启动、OS Task、Interrupt/Callback 运行流和典型工程用例。
- Obsidian vault 配置、双链接结构和模块模板。
- Neo4j 节点、关系 CSV 及 Cypher 导入脚本。
- 知识图谱生成器、结构校验器、API 提取和官方规范来源审计工具。
- 根目录工程说明、Agent 协作规范、变更记录和部署文档。
