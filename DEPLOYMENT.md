# 部署与发布

本项目不是常驻服务。“部署”包含三种交付方式：发布 GitHub 仓库、将知识图谱作为 Obsidian vault 使用，以及将图数据导入 Neo4j。

## 环境要求

- Git 2.30 或更高版本
- Python 3.10 或更高版本
- 可选：Obsidian，用于本地知识图谱浏览
- 可选：Neo4j 5.x，用于图查询
- 可选：`pypdf`，用于本地 AUTOSAR PDF 的 API 来源审计

## 发布前检查

在仓库根目录执行：

```powershell
python tools/build_knowledge_graph.py
python tools/validate_knowledge_graph.py
git diff --check
```

生成器应正常退出，校验器应输出 `PASS: AUTOSAR knowledge graph validation`。再次执行生成器后，不应出现非确定性差异。

涉及固定标准 API 的发布还应执行：

```powershell
python -m pip install pypdf
python tools/verify_autosar_api_sources.py <AUTOSAR_R22_11_PDF目录>
```

不要将规范 PDF 复制进仓库。

## 发布到 GitHub

首次发布：

```powershell
git init -b main
git add -- README.md AGENTS.md CHANGELOG.md DEPLOYMENT.md .gitignore AUTOSAR_Codex_Knowledge_Graph_Prompt.md AUTOSAR-Knowledge-Graph tools
git commit
gh repo create hsj521/AI_Autosar --public --source . --remote origin --push
```

后续发布：

```powershell
git push origin main
```

创建标签或 GitHub Release 属于独立发布动作，只有在版本内容完成验证并获得明确授权后执行。

## 使用 Obsidian

1. 获取仓库后启动 Obsidian。
2. 选择“Open folder as vault”。
3. 打开 `AUTOSAR-Knowledge-Graph/`。
4. 从 `INDEX.md` 或 `QUERY.md` 开始检索。

`.obsidian/app.json` 和 `.obsidian/graph.json` 是项目配置，应保留在版本控制中；个人工作区状态不应提交。

## 导入 Neo4j

图数据位于 `AUTOSAR-Knowledge-Graph/11_GRAPH_EXPORT/`。完整导入会覆盖目标数据库，只适用于空数据库或已确认可替换的环境：

```powershell
neo4j-admin database import full autosar `
    --nodes=AUTOSAR-Knowledge-Graph/11_GRAPH_EXPORT/nodes.csv `
    --relationships=AUTOSAR-Knowledge-Graph/11_GRAPH_EXPORT/edges.csv `
    --overwrite-destination=true
```

在线增量装载可将 CSV 放入 Neo4j `import` 目录后执行 `import.cypher`。生产环境操作前必须备份数据库，并按实际 Neo4j 版本核对参数。

## 发布验证

```powershell
git status --short --branch
git remote -v
git ls-remote origin refs/heads/main
gh repo view hsj521/AI_Autosar --json nameWithOwner,url,visibility,defaultBranchRef
```

远端仓库必须为 `PUBLIC`，默认分支必须为 `main`，本地工作区应无未提交变更。

## 回滚

- 文档或数据错误：创建修复提交并重新生成、校验、推送，不改写公开历史。
- GitHub 发布错误：在确认影响范围后撤销对应提交，禁止未经授权强制推送。
- Neo4j 导入错误：停止写入并从导入前备份恢复；不要在未确认目标路径时执行覆盖导入。
- Obsidian 配置异常：重新获取仓库中的 `.obsidian/app.json` 和 `.obsidian/graph.json`，个人 workspace 文件不作为恢复源。

## 发布检查清单

- [ ] 已更新 [CHANGELOG.md](CHANGELOG.md)
- [ ] 已执行生成与结构校验
- [ ] 已确认 manifest、CSV 和 Cypher 与模型一致
- [ ] 已确认无 AUTOSAR PDF、客户资料或敏感凭据
- [ ] 已确认 GitHub 仓库可见性和默认分支
- [ ] 已记录未执行的可选验证
