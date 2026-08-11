# AGENTS.md

本文件定义本仓库中人工开发者和自动化 Agent 的协作约束。所有改动必须保持知识图谱可重建、可追溯、可验证。

## 项目目标

维护一套面向工程检索的 AUTOSAR Classic Platform 知识图谱，事实基线为 R22-11，兼顾以下使用方式：

- Obsidian vault 浏览和双向链接检索
- AI Agent 基于 frontmatter、Markdown 链接和调用链进行检索
- Neo4j 图数据导入和影响分析
- AUTOSAR API 来源审计

## 目录职责

- `tools/knowledge_graph_model.py`：模块、概念、API 和依赖关系的主要事实源。
- `tools/build_knowledge_graph.py`：生成 Markdown、Obsidian 配置、CSV、Cypher 和 manifest。
- `tools/validate_knowledge_graph.py`：校验结构、链接、API 表、图导出和 manifest。
- `tools/verify_autosar_api_sources.py`：使用本地官方 PDF 校验固定标准 API。
- `AUTOSAR-Knowledge-Graph/`：生成结果和少量由生成器内模板维护的说明页。
- `AUTOSAR_Codex_Knowledge_Graph_Prompt.md`：项目原始需求与设计输入。

## 修改规则

1. 修改模块、API、概念或关系时，优先修改结构化模型和生成器，不直接修补生成文件。
2. 若必须修改生成页面模板，应同步修改 `tools/build_knowledge_graph.py` 中对应渲染逻辑。
3. 每次生成后必须提交更新后的 `.manifest.json`、Markdown、CSV 和 Cypher，不能只提交模型文件。
4. 保持文件名在 Obsidian vault 内唯一；内部关系同时使用 Obsidian wikilink 和相对 Markdown link。
5. 新增模块页必须符合 `AUTOSAR-Knowledge-Graph/SCHEMA.md` 和 `_templates/Module.md` 的字段与章节约定。
6. 不得把供应商私有 API、IRQ 名称或寄存器符号标记成 AUTOSAR 固定标准 API。

## 事实与证据

- 固定 API 和标准模块行为以 `AUTOSAR-Knowledge-Graph/SOURCES.md` 中的 AUTOSAR R22-11 官方规范为准。
- 生成式接口必须保留 pattern 或配置生成身份，不能伪装成固定符号。
- R20-11 仅作为比较版本；没有明确差异证据时，不声明跨版本完全一致。
- 供应商实现、硬件寄存器和项目配置必须标记其来源与适用范围。
- 不提交 AUTOSAR 官方 PDF、客户资料、密钥、凭据或其他无再分发权限的内容。

## 开发流程

```powershell
python tools/build_knowledge_graph.py
python tools/validate_knowledge_graph.py
```

涉及固定标准 API 时，再执行：

```powershell
python tools/verify_autosar_api_sources.py <AUTOSAR_R22_11_PDF目录>
```

`verify_autosar_api_sources.py` 需要 `pypdf`。规范 PDF 只允许从使用者提供的本地目录读取，不得复制到仓库。

## 质量门禁

提交前至少满足：

- `python tools/build_knowledge_graph.py` 成功执行。
- `python tools/validate_knowledge_graph.py` 返回 `PASS`。
- 连续执行两次生成器后，受版本控制的生成文件没有非确定性差异。
- `git diff --check` 无空白错误。
- 新增 Markdown 链接指向存在的仓库文件。
- 已扫描凭据、私钥和令牌模式，没有敏感信息进入提交。
- 无法执行的验证必须在交付说明中明确列出，不能虚构结果。

## 代码与文档风格

- Python 最低版本为 3.10，使用 4 空格缩进、类型标注和标准库优先原则。
- 变量和函数使用小驼峰，类使用大驼峰，常量使用全大写加下划线。
- 注释只解释必要的设计原因、约束或非显然行为。
- Markdown 使用清晰标题、相对链接和可复制执行的命令。
- 对外说明使用中文，代码、规范名称和专业术语可保留英文。

## 提交与发布

- 只暂存本次任务涉及的文件，不使用 `git add .` 或 `git add -A`。
- 提交信息遵循仓库既有模板；没有其他约定时使用 `[jeffrey][YYYY/M/D][summary]` 标题和编号正文。
- 推送、创建标签或发布 Release 前必须获得用户明确授权。
- 发布和回滚流程见 [DEPLOYMENT.md](DEPLOYMENT.md)，版本变化记录见 [CHANGELOG.md](CHANGELOG.md)。

## Skill routing

请求匹配已安装 Skill 时按最短路径使用对应 Skill。产品思考和计划归流程类 Skill；浏览器、QA、发布和部署归 gstack 执行类 Skill。验证和代码审查必须作为两个独立阶段执行，未经证据验证不得声明完成。
