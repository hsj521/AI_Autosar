# Changelog

本项目的主要变更记录在此文件中。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)。

## Unreleased

### Added

- 基于 Cytoscape.js 3.34.0 的离线交互式 AUTOSAR 知识图谱（`viewer/`）
- 搜索、节点类型/关系类型过滤、五种布局切换
- 模块 API 双击展开/收起、路径分析（有向优先，无向回退）
- PNG 导出、全屏模式、响应式移动端布局
- 与个人网站一致的深空配色、环境光、微弱噪点与 CSS 变量体系；移除规则网格背景
- Hardware 核心与五层架构轨道组成的 2.5D 行星布局，轨道背景与 Cytoscape 视口同步缩放和拖拽
- `tools/build_viewer_data.py`：Viewer 数据生成流水线
- `tools/validate_viewer.py`：Viewer 完整性校验（vendor、HTML、CSS、JS）

### Fixed

- 修复 `.engine-error` 的 `display: flex` 覆盖 HTML `hidden` 属性导致"图引擎未载入"始终显示的问题（`viewer/styles.css` 添加 `[hidden] { display: none !important; }`）
- 修正 Ethernet 链路为 `PduR -> SoAd -> TcpIp -> EthIf -> Eth Driver -> Hardware`，并补齐 LIN Driver 与项目级 IoHwAb。
- 移除指向架构层概念的普通依赖及 `Dcm -> NvM`，用具体模块关系表达 CAN、LIN、Ethernet、I/O、诊断和存储链路。
- 将 `OS -> RTE`、CDD 例外访问和下层 callback 拆分为 `SCHEDULES_OR_ACTIVATES`、`SPECIAL_ACCESS` 与 `CALLBACK_TO`。
- 路径分析改为确定性的 profile-aware 加权路由，Dcm 和 Com 分别优先诊断 CAN 与普通 CAN，并在详情中显示关系标签与 channel/profile。
- 提升画布关系标签可读性：默认显示紧凑 channel/profile，保持水平排版，并在悬停、选中和路径高亮时展开完整关系说明。
- 拉开行星轨道与 I/O 驱动扇区间距，提高节点和关系字号，并收起重复 I/O 叶子标签，改善总览清晰度。
- 统一五种布局的深空节点材质与高对比文字，重构为架构泳道、关系星云、调用瀑布和影响波纹；扩大布局间距，并加入克制的轨道呼吸与节点悬停反馈。

### Changed

- 将 Viewer 重构为画布优先的 `Architecture Atlas`：控制和详情改为按需抽屉，AUTOSAR 六层成为画布空间结构。
- 重写语义布局，模块按六大架构域纵向展开；移动端使用可读缩放下限与局部拖动浏览。
- 节点改为紧凑点状语义符号，并修复搜索结果直接按 Enter 无法选中首项的问题。
- 关系事实新增 label、profile、description 与官方 evidence，并同步到 Viewer、CSV、Cypher 和校验规则。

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
