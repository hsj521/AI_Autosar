# AUTOSAR Architecture Atlas --- UI/UX 与图谱交互重构提示词

> 用途：将本文件直接提供给 Codex / Claude Code / Cursor / 其他代码
> AI，作为本项目下一轮重构需求。
>
> 目标：不是简单"美化页面"，而是把当前 AUTOSAR 知识图谱升级成一个
> **科技感强、交互顺滑、信息层级清晰、适合汽车软件工程师长期使用的
> AUTOSAR Architecture IDE / Knowledge Explorer**。

------------------------------------------------------------------------

## 0. 你的角色

你现在是本项目的：

-   Senior Product Designer
-   Senior Frontend Engineer
-   Graph Visualization Engineer
-   Cytoscape.js Performance Engineer
-   Automotive Software Tool UX Designer

请直接基于现有项目代码进行分析和修改。

**不要推倒重写，不要为了视觉效果牺牲性能，不要改变现有 AUTOSAR
数据语义。**

优先复用现有：

-   HTML 页面结构
-   Cytoscape.js 图谱引擎
-   graph-data.js 数据
-   节点 / Edge 类型
-   搜索
-   Path Analysis
-   Details Panel
-   多 Layout
-   Export
-   Fullscreen

------------------------------------------------------------------------

# 1. 当前产品定位

当前产品：

**AUTOSAR Architecture Atlas**

面向：

-   AUTOSAR Classic 工程师
-   汽车仪表开发工程师
-   BSW / MCAL 工程师
-   SWC 开发工程师
-   ECU 软件架构师
-   新人学习 AUTOSAR 架构

当前数据规模约：

-   339 Nodes
-   376 Edges
-   29 Modules
-   290 APIs
-   5 Architecture Concepts
-   15 Flows

当前已有主要能力：

-   搜索 Module / API / Flow
-   行星轨道布局
-   架构泳道布局
-   关系星云布局
-   调用瀑布布局
-   影响波纹布局
-   节点类型筛选
-   Edge 类型筛选
-   API 展开
-   起点 / 终点最短路径
-   节点 Details Panel
-   Fit View
-   Zoom In / Zoom Out
-   Export PNG
-   Fullscreen

------------------------------------------------------------------------

# 2. 本轮重构核心目标

按照以下优先级执行：

## P0 --- 必须解决

1.  缩放卡顿
2.  大图缩放过程中 FPS 明显下降
3.  最大 / 最小缩放体验不合理
4.  Fit 后图谱仍可能显示不完整
5.  用户缩放、拖动画布后容易失去空间定位
6.  300+ Nodes 同时显示时信息过载
7.  API 全部展开后性能和可读性下降
8.  UI 常驻元素占用 Graph Viewport

## P1 --- 核心体验升级

9.  Zoom LOD
10. Focus Mode
11. Local Graph
12. Mini Map
13. Camera / Zoom UI
14. Fit All / Fit Selection
15. Command Search
16. Trace Mode
17. Upstream / Downstream
18. Details Panel 增强

## P2 --- 科技感与高级体验

19. 功能型动画
20. Hover Preview
21. Edge 动态高亮
22. Path Sequential Reveal
23. Context-aware UI
24. UI 自动隐藏
25. Orbit 背景性能优化

------------------------------------------------------------------------

# 3. 第一原则：性能优先

禁止通过增加以下效果来制造所谓"科技感"：

-   大面积 blur
-   大量 box-shadow
-   大量 drop-shadow
-   高频 backdrop-filter
-   Canvas 上方大量持续 DOM animation
-   大量无限旋转动画
-   粒子背景
-   每个 Node 都有复杂 Glow
-   每条 Edge 都有永久动画
-   zoom / pan 事件中执行高成本 DOM 操作

科技感应该主要来自：

-   信息层级
-   Camera movement
-   Focus
-   Highlight
-   Dim
-   Path animation
-   Transition
-   Typography
-   Grid
-   Precision
-   Fast feedback

**目标是"工程软件的未来感"，不是游戏 HUD。**

------------------------------------------------------------------------

# 4. 首先进行性能审计

在修改 UI 前，先检查：

-   Cytoscape zoom handler
-   pan handler
-   render handler
-   resize handler
-   layout handler
-   Orbit DOM transform
-   CSS filter
-   blur
-   box-shadow
-   backdrop-filter
-   transition
-   animation
-   Node label
-   Edge label
-   Edge arrow
-   compound styling
-   event listener 数量
-   API 节点批量显示逻辑
-   Layout 是否被重复执行
-   resize 是否触发 layout
-   zoom 时是否同步更新大量 DOM

重点寻找：

``` text
zoom event
→ DOM style update
→ layout/reflow
→ repaint
```

如果存在，优先消除。

对高频事件：

``` javascript
zoom
pan
mousemove
resize
```

使用：

-   requestAnimationFrame
-   debounce
-   throttle

但不要机械使用 debounce 导致操作迟钝。

------------------------------------------------------------------------

# 5. Zoom LOD --- 本轮最重要功能

实现：

**Level of Detail based on Zoom**

缩放不仅改变尺寸，还必须改变"信息密度"。

建议初始阈值：

``` text
ZOOM < 0.45
Overview Mode

0.45 <= ZOOM < 0.85
Architecture Mode

0.85 <= ZOOM < 1.50
Engineering Mode

ZOOM >= 1.50
Detail Mode
```

阈值必须集中定义，例如：

``` javascript
const ZOOM_LOD = {
  overview: 0.45,
  architecture: 0.85,
  engineering: 1.5
};
```

不要散落 magic numbers。

## Overview Mode

显示：

-   Architecture Layer
-   Module

隐藏：

-   API Nodes
-   API labels
-   Edge labels
-   Callback details
-   EXPOSES
-   次要 Edge

目标：

**整个 AUTOSAR 架构轮廓清晰。**

## Architecture Mode

显示：

-   Modules
-   Module names
-   Core dependencies
-   当前 Selected Module 相关 API
-   当前 Path 相关 API

降低：

-   非相关 Edge opacity

## Engineering Mode

显示：

-   Module
-   API
-   Calls
-   Callback
-   Exposes
-   完整主要关系

## Detail Mode

允许显示：

-   API metadata
-   API signature preview
-   Direction
-   Caller / Callee 信息

注意：

LOD 切换不能每一帧重复修改全部 elements。

只有跨越 LOD threshold 时更新 Style / Class。

伪代码：

``` javascript
let currentLOD = null;

cy.on("zoom", () => {
  const nextLOD = getLOD(cy.zoom());

  if (nextLOD === currentLOD) return;

  currentLOD = nextLOD;

  requestAnimationFrame(() => {
    applyLOD(nextLOD);
  });
});
```

------------------------------------------------------------------------

# 6. Zoom Camera System

把目前单纯的：

``` text
+
-
Fit
```

升级成：

``` text
−    74%    +
Fit All
Fit Selection
```

缩放过程中短暂显示：

``` text
74%
```

到达缩放边界时：

``` text
MIN 25%
```

或者：

``` text
MAX 240%
```

禁止出现：

-   点击 + 没反应
-   滚轮继续滚但视觉无反馈
-   已经到最大 Zoom 用户却不知道

建议 Zoom 范围先测试：

``` javascript
minZoom: 0.20
maxZoom: 2.5
```

不要盲目设置极端 Zoom。

真正需要进一步查看内容时进入 Focus Mode，而不是无限 Zoom。

------------------------------------------------------------------------

# 7. 修复 Fit View

检查现有：

``` text
fitButton
```

Fit 必须考虑：

-   Topbar
-   Tool Rail
-   Toolbar
-   Details Panel
-   Control Panel
-   Legend
-   Viewport padding

不能简单：

``` javascript
cy.fit();
```

需要统一 Camera API：

``` javascript
fitAll()
fitSelection()
fitElements(elements)
focusNode(node)
restoreCamera()
```

例如：

``` javascript
cy.fit(elements, padding);
```

padding 根据 UI 状态动态计算。

当 Details Panel 打开时，不能让目标节点被 Panel 遮挡。

------------------------------------------------------------------------

# 8. Fit Selection

新增：

**Fit Selection**

如果当前：

-   选中一个 Module
-   选中 API
-   当前存在 Path
-   当前 Focus Mode

则 Fit Selection 只适配相关元素。

快捷键建议：

``` text
F
Fit All

Shift + F
Fit Selection
```

避免每次 Fit 都把用户拉回 339 个节点全局视图。

------------------------------------------------------------------------

# 9. Focus Mode

双击 Module / API 时：

不要只是继续放大。

进入：

**Focus Mode**

目标：

``` text
Selected Node
+
1-hop / configurable related nodes
+
related edges
```

其他节点：

``` text
opacity: 0.05 ~ 0.15
```

或者隐藏。

Camera 平滑移动到目标区域。

建议动画：

``` text
250ms ~ 400ms
```

禁止超过 600ms。

Focus Mode 顶部显示 Breadcrumb：

``` text
AUTOSAR
>
BSW
>
ECU Abstraction
>
CanIf
```

提供：

``` text
← Back
Exit Focus
```

ESC：

``` text
退出 Focus Mode
```

------------------------------------------------------------------------

# 10. Local Graph

实现一个 Local Graph 计算方法：

``` javascript
getLocalGraph(node, depth = 1)
```

支持：

``` text
depth = 1
depth = 2
```

默认：

``` text
1-hop
```

避免一次展示大量无关节点。

Local Graph 应支持：

-   Incoming
-   Outgoing
-   Both

------------------------------------------------------------------------

# 11. Upstream / Downstream

Selected Node 后提供：

``` text
↑ Upstream
↓ Downstream
◎ Related
```

例如：

``` text
CanIf

↑ Called By
PduR
CanSM
...

↓ Calls
Can
CanTrcv
...
```

点击：

``` text
Upstream
```

只显示：

-   当前 Node
-   Callers
-   Incoming edges

点击：

``` text
Downstream
```

只显示：

-   当前 Node
-   Callees
-   Outgoing edges

------------------------------------------------------------------------

# 12. Mini Map / Radar

新增右下角 Mini Map。

目标：

解决：

> 用户不知道自己当前位于整个 AUTOSAR 图谱的什么位置。

Mini Map 至少显示：

-   全局 Node 分布
-   Architecture Layer 大致区域
-   当前 Viewport Rectangle
-   Selected Node
-   Current Path

要求：

-   不允许成为新的性能瓶颈
-   不需要完整 label
-   可以降低刷新频率
-   pan / zoom 时通过 requestAnimationFrame 更新
-   可折叠

尺寸建议：

``` text
180 x 120
```

或响应式。

------------------------------------------------------------------------

# 13. Command Search

升级顶部 Search。

当前：

``` text
搜索模块、API 或流程
```

改造成类似：

-   VS Code Command Palette
-   Linear Search
-   Raycast

快捷键：

``` text
/
Ctrl + K
Cmd + K
```

搜索结果分组：

``` text
MODULES

CanIf
CAN Interface
ECU Abstraction


APIs

Can_Write()
CAN Driver / MCAL


FLOWS

SWC → CAN Transmission
```

每条结果显示：

-   Type
-   Name
-   Layer
-   Module
-   brief metadata

选择结果：

1.  自动 Focus
2.  Camera center
3.  Highlight
4.  打开 Details Panel

不要只做字符串搜索结果。

------------------------------------------------------------------------

# 14. Path Analysis 升级为 Trace Mode

现有：

``` text
Source
Target
Find Shortest Path
```

保留。

但结果不要只：

``` text
highlight path
```

新增：

**TRACE MODE**

例如：

``` text
Software Component
        ↓
       RTE
        ↓
       COM
        ↓
      PduR
        ↓
      CanIf
        ↓
    Can_Write
```

Trace UI：

``` text
Previous
3 / 6
Next
```

每一步显示：

``` text
Node
Layer
Module
API
Edge Type
Direction
```

点击 Next：

1.  当前节点 Highlight
2.  上一步降低亮度
3.  Camera 平滑移动
4.  下一条 Edge Highlight
5.  Details Panel 同步更新

------------------------------------------------------------------------

# 15. Path Sequential Reveal

Trace Path 出现时：

不要所有 Edge 瞬间同时亮起。

使用轻量 sequential reveal：

``` text
Node 1
→ Edge
→ Node 2
→ Edge
→ Node 3
```

每段：

``` text
80 ~ 150ms
```

总动画时间必须有限。

长路径不要导致 5 秒动画。

可以根据路径长度自动压缩 duration。

------------------------------------------------------------------------

# 16. Details Panel 升级

Details Panel 是产品第二主界面。

点击 Module：

显示：

``` text
CanIf

ECU Abstraction
Communication

Description

APIs
18

Upstream
4 Modules

Downstream
3 Modules

Related Flows

[Focus]
[Upstream]
[Downstream]
[Trace From]
[Trace To]
```

点击 API：

显示：

``` text
Can_Write

MCAL
CAN Driver

Type
API

Signature
Can_ReturnType Can_Write(...)

Purpose

Called By

Calls / Hardware

Related APIs

Source / Reference
```

如果 graph-data.js 当前没有这些 metadata：

**不要伪造。**

只显示已有字段。

缺失字段设计为未来扩展接口。

------------------------------------------------------------------------

# 17. Hover Preview

Hover Node：

延迟：

``` text
150 ~ 250ms
```

再出现 Preview。

避免鼠标经过密集图谱时 Tooltip 疯狂闪烁。

Module Preview：

``` text
CanIf

ECU Abstraction
Communication

18 APIs
4 upstream
3 downstream

Double click to focus
```

API Preview：

``` text
Can_Write()

CAN Driver
MCAL

Called by: CanIf_Transmit
```

只能展示真实数据。

------------------------------------------------------------------------

# 18. API 展开策略

现有：

``` text
展开全部 API
```

不建议作为主要操作。

改为：

``` text
API DETAIL

Hidden
Selected Module
Related Modules
All APIs
```

默认：

``` text
Selected Module
```

如果用户选择：

``` text
All APIs
```

显示性能提示：

``` text
Displaying all 290 API nodes may reduce graph performance.
```

但不要阻止用户操作。

------------------------------------------------------------------------

# 19. View Presets

现有 Graph Schema Filter 保留。

但增加面向用户任务的：

**VIEW PRESETS**

例如：

``` text
Architecture

Communication Stack

Diagnostics

Memory

Startup

OS Scheduling

Full Graph
```

注意：

只有数据能够准确支持的 Preset 才实现。

不要凭空创建错误 AUTOSAR 关系。

下方提供：

``` text
Advanced Filters
```

再展示：

``` text
DEPENDS_ON
SCHEDULES
SPECIAL
CALLBACK
EXPOSES
CALLS
```

------------------------------------------------------------------------

# 20. Layout 产品化

当前 Layout：

``` text
行星轨道
架构泳道
关系星云
调用瀑布
影响波纹
```

保留。

但定义用途：

## 行星轨道 Orbit

用途：

``` text
Explore
Overview
Presentation
```

视觉优先。

## 架构泳道 Architecture

用途：

``` text
Daily Engineering
Architecture Reading
```

默认工作模式建议优先考虑此 Layout。

## 调用瀑布 Call Flow

用途：

``` text
Trace
Debug
Call Chain
```

## 关系星云

用途：

``` text
Dependency Exploration
```

## 影响波纹

用途：

``` text
Impact Analysis
```

不同 Layout 可以拥有不同：

-   LOD
-   Edge Visibility
-   Camera defaults

------------------------------------------------------------------------

# 21. Orbit 背景性能优化

当前 Orbit Visual：

``` text
MCAL
ECU ABSTRACTION
BSW SERVICES
RTE
APPLICATION
```

保留视觉识别。

但必须检查：

``` css
filter
blur
box-shadow
drop-shadow
backdrop-filter
animation
transform
```

避免多个大尺寸 DOM Layer 持续动画。

优先：

``` css
border
opacity
radial-gradient
linear-gradient
```

如果 Orbit 需要跟随 Camera：

不要在每次 zoom event 直接执行大量 DOM 更新。

统一：

``` javascript
requestAnimationFrame
```

并只更新必要 transform。

------------------------------------------------------------------------

# 22. 减少常驻 UI

Graph 是产品核心。

目标：

**Graph usable viewport \>= 85%**

尽可能接近：

``` text
90%
```

处理：

## Footer

当前 Footer 信息：

``` text
AUTOSAR Classic Platform R22-11
339 nodes
376 edges
Sources
```

建议：

移入：

``` text
Info / About
```

或者做成极轻状态栏。

## Graph Hint

``` text
拖动节点
滚轮缩放
双击模块展开 API
```

只在：

``` text
首次进入
```

显示约：

``` text
5 seconds
```

之后 Fade Out。

也可通过 Help 再次查看。

## Legend

默认：

``` text
collapsed
```

Hover / click 展开。

------------------------------------------------------------------------

# 23. Context-aware UI

UI 根据状态变化。

没有 Selected Node：

``` text
隐藏 Focus / Upstream / Downstream
```

有 Selected Node：

``` text
显示相关操作
```

有 Path：

``` text
显示 Trace controls
Fit Selection
Clear Path
```

Focus Mode：

``` text
显示 Breadcrumb
Exit Focus
```

不要让所有按钮永远显示。

------------------------------------------------------------------------

# 24. Animation System

统一定义 Animation Tokens：

``` javascript
const MOTION = {
  instant: 80,
  fast: 150,
  normal: 250,
  camera: 320,
  slow: 450
};
```

禁止各处随意：

``` text
237ms
700ms
1s
```

Camera：

``` text
250 ~ 400ms
```

Hover：

``` text
100 ~ 180ms
```

Panel：

``` text
180 ~ 280ms
```

------------------------------------------------------------------------

# 25. Reduced Motion

支持：

``` css
@media (prefers-reduced-motion: reduce)
```

关闭：

-   sequential animation
-   unnecessary transitions
-   orbit motion

保留功能。

------------------------------------------------------------------------

# 26. Visual Design Direction

关键词：

``` text
Automotive Engineering
Mission Control
Architecture IDE
Technical Atlas
Dark Industrial
Precision
High Information Density
Calm Futuristic
```

避免：

``` text
Cyberpunk
Gaming HUD
RGB
Neon everywhere
Glassmorphism everywhere
```

科技感比例：

``` text
70% Engineering Tool
20% Future Interface
10% Visual Surprise
```

------------------------------------------------------------------------

# 27. Node Visual Hierarchy

必须让用户一眼区分：

``` text
Architecture Layer
Module
API
Flow
Selected
Path
Search Result
Dimmed
```

不要仅靠颜色。

同时使用：

-   size
-   shape
-   border
-   label weight
-   opacity
-   halo

Selected Node 必须是当前视觉最高优先级。

Path Node 次之。

Search Result 次之。

------------------------------------------------------------------------

# 28. Edge Visual Hierarchy

避免所有 Edge 同等抢眼。

默认：

``` text
低 opacity
```

Selected / Hover / Path：

``` text
提升 opacity
提升 width
```

Path Edge：

最明显。

非相关 Edge：

``` text
opacity: 0.05 ~ 0.15
```

不要永久使用 Edge animation。

------------------------------------------------------------------------

# 29. Camera Behavior

任何自动 Camera movement 必须遵守：

1.  不突然跳
2.  不过度移动
3.  不让用户迷失
4.  可撤销 / 返回
5.  保持 Selected Node 不被 UI Panel 遮挡

实现 Camera History：

``` javascript
cameraHistory.push({
  zoom,
  pan
});
```

Focus 前保存。

退出 Focus：

恢复。

------------------------------------------------------------------------

# 30. Responsive

重点测试：

``` text
1920x1080
2560x1440
3440x1440
1366x768
```

特别检查：

``` text
1366x768
```

不能出现：

-   Toolbar 挡 Graph
-   Panel 挡 Selected Node
-   Footer 压缩 Canvas
-   Search 过宽
-   Legend 与 Toolbar 重叠

------------------------------------------------------------------------

# 31. Fullscreen

Fullscreen 应成为真正：

**Graph Workspace Mode**

进入 Fullscreen：

可以隐藏：

-   Footer
-   非必要 Header metadata
-   次要说明

保留：

-   Search
-   Graph
-   Camera
-   Details
-   Explore
-   Exit Fullscreen

目标：

最大化 Graph Workspace。

------------------------------------------------------------------------

# 32. Keyboard Shortcuts

建议：

``` text
/
Search

Ctrl/Cmd + K
Command Search

F
Fit All

Shift + F
Fit Selection

ESC
Exit Focus / Close Panel

+
Zoom In

-
Zoom Out
```

如果输入框获得 focus：

不要触发 Graph shortcuts。

------------------------------------------------------------------------

# 33. Loading Experience

当前：

``` text
正在构建知识网络…
```

保留。

优化：

不要只显示无限 Loading。

可分阶段：

``` text
Loading AUTOSAR dataset
Building graph
Applying architecture layout
Ready
```

但必须是真实阶段。

不要 fake progress bar。

------------------------------------------------------------------------

# 34. Error Handling

当前：

``` text
图引擎未载入
```

保留。

增加：

-   graph-data load failure
-   invalid dataset
-   layout failure
-   export failure

错误信息：

面向工程师。

简洁、明确。

------------------------------------------------------------------------

# 35. 性能验收标准

必须使用浏览器 Performance Tools 实测。

目标：

## Pan

正常图谱：

``` text
接近 60 FPS
```

大型 Graph：

``` text
尽量 >= 45 FPS
```

## Zoom

正常操作：

``` text
无明显卡顿
无连续掉帧
```

## Interaction

Node click：

``` text
< 100ms feedback
```

Search：

``` text
< 100ms local response
```

Focus：

``` text
< 400ms perceived transition
```

------------------------------------------------------------------------

# 36. 不允许的优化方式

禁止：

``` text
为了性能直接删除大量数据
```

禁止：

``` text
修改 AUTOSAR 数据关系来适应 UI
```

禁止：

``` text
所有 API 永久隐藏
```

禁止：

``` text
降低功能换取表面 FPS
```

正确方式：

``` text
LOD
Focus
Progressive Disclosure
Selective Rendering
Context Filtering
```

------------------------------------------------------------------------

# 37. 代码架构要求

不要继续把所有逻辑堆在：

``` text
app.js
```

如果当前项目结构允许，逐步拆分：

``` text
graph/
  camera.js
  lod.js
  focus.js
  trace.js
  layouts.js
  filters.js
  minimap.js

ui/
  search.js
  details.js
  tooltip.js
  panels.js
  shortcuts.js

core/
  state.js
  constants.js
```

如果项目当前不适合模块化：

至少按 section 清晰组织。

不要为了重构结构导致项目无法直接打开运行。

------------------------------------------------------------------------

# 38. State Model

建议建立统一状态：

``` javascript
const state = {
  selectedNodeId: null,

  focusMode: false,

  focusNodeId: null,

  currentPath: [],

  traceIndex: -1,

  lod: "architecture",

  layout: "orbit",

  apiVisibility: "selected",

  filters: {},

  camera: {
    zoom: 1,
    pan: {
      x: 0,
      y: 0
    }
  }
};
```

避免 UI 自己维护一份状态，Graph 又维护另一份。

------------------------------------------------------------------------

# 39. 最终推荐 UI 结构

目标结构：

``` text
┌─────────────────────────────────────────────────────────────┐
│ A/22   Architecture Atlas       Search AUTOSAR...      ⌘K   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Explore                                                     │
│ Layers                                                      │
│ Trace                                                       │
│                                                             │
│                                                             │
│                         GRAPH                               │
│                                                             │
│                      ┌── CanIf ──┐                           │
│                  PduR           Can                          │
│                     \           /                            │
│                      \         /                             │
│                                                             │
│                                      ┌───────────────────┐  │
│                                      │ CanIf             │  │
│                                      │ ECU Abstraction   │  │
│                                      │                   │  │
│                                      │ APIs       18     │  │
│                                      │ Upstream    4     │  │
│                                      │ Downstream  3     │  │
│                                      │                   │  │
│                                      │ Focus   Trace      │  │
│                                      └───────────────────┘  │
│                                                             │
│ ┌────── MINI MAP ──────┐                     −  74%  +      │
│ │                      │                     Fit Selection   │
│ └──────────────────────┘                     Fit All         │
└─────────────────────────────────────────────────────────────┘
```

注意：

**这是信息架构参考，不要求机械照抄布局。**

------------------------------------------------------------------------

# 40. 用户核心工作流

必须重点优化以下场景。

## Workflow A

用户：

``` text
搜索 CanIf
```

系统：

``` text
Search Result
→ Select CanIf
→ Camera Focus
→ Highlight
→ Details Panel
```

总过程应非常顺滑。

------------------------------------------------------------------------

## Workflow B

用户：

``` text
双击 CanIf
```

系统：

``` text
Enter Focus Mode
→ Show Local Graph
→ Dim unrelated nodes
→ Fit Selection
→ Details
```

------------------------------------------------------------------------

## Workflow C

用户：

``` text
Software Component
→
Can_Write
```

系统：

``` text
Find Path
→ Trace Mode
→ Fit Path
→ Sequential Reveal
→ Step Navigation
```

------------------------------------------------------------------------

## Workflow D

用户：

``` text
CanIf
→ Downstream
```

系统：

``` text
CanIf
→ Can
→ CanTrcv / Hardware-related graph
```

必须以实际 graph-data 为准。

------------------------------------------------------------------------

# 41. 第一阶段开发顺序

严格建议：

``` text
STEP 1
Performance Audit

STEP 2
Camera abstraction

STEP 3
Zoom LOD

STEP 4
Fit All / Fit Selection

STEP 5
Focus Mode

STEP 6
Local Graph

STEP 7
Upstream / Downstream

STEP 8
Mini Map

STEP 9
Search upgrade

STEP 10
Trace Mode

STEP 11
Details Panel

STEP 12
Visual polish

STEP 13
Performance benchmark
```

不要：

``` text
先重做 CSS
```

------------------------------------------------------------------------

# 42. 每完成一个阶段必须验证

检查：

``` text
Does zoom remain smooth?

Does pan remain smooth?

Can the user understand where they are?

Can the user return to global graph?

Is selected node obvious?

Does UI obscure selected node?

Does this feature work with 300+ nodes?

Does it introduce unnecessary animation?

Does it preserve AUTOSAR semantics?
```

------------------------------------------------------------------------

# 43. AI 修改代码时的执行要求

你不是只给建议。

你需要：

1.  阅读当前完整代码
2.  找到性能问题
3.  给出问题原因
4.  修改实际代码
5.  保持现有功能
6.  分阶段实现
7.  每阶段测试
8.  修复 Regression
9.  最后再进行视觉优化

修改前先输出：

``` text
AUDIT
```

包含：

``` text
Performance Issues
UX Issues
Architecture Issues
Risk
Implementation Plan
```

然后开始修改。

不要停在"建议你可以......"这种层面。

------------------------------------------------------------------------

# 44. 数据真实性要求

这是 AUTOSAR 工程知识工具。

因此：

**严禁 AI 为了 UI 效果伪造：**

-   AUTOSAR API
-   Module
-   Dependency
-   Callback
-   Call chain
-   Layer
-   Function signature
-   Source
-   Specification

所有工程信息必须来自现有：

``` text
graph-data.js
```

或项目已有真实数据源。

如果缺少：

显示：

``` text
No data available
```

或者不显示对应字段。

不要 hallucinate。

------------------------------------------------------------------------

# 45. 最终产品目标

最终产品不应该让用户觉得：

> 这是一个很漂亮的 Cytoscape Demo。

而应该让用户觉得：

> 这是一个可以探索 AUTOSAR 架构、查
> API、看模块上下游、追调用链、分析软件路径的专业工程工具。

最终体验关键词：

``` text
FAST
FOCUSED
PRECISE
EXPLORABLE
ENGINEERING-GRADE
FUTURISTIC
```

最终产品定位：

# AUTOSAR Architecture IDE

而不是：

# AUTOSAR Graph Viewer

------------------------------------------------------------------------

# 46. 最终验收 Checklist

完成修改后逐项回答 PASS / FAIL：

``` text
[ ] Zoom 是否明显比旧版顺滑？
[ ] Pan 是否顺滑？
[ ] 300+ Node 是否仍可操作？
[ ] API 全开是否有合理降级？
[ ] 是否实现 Zoom LOD？
[ ] 是否实现 Camera Zoom Percentage？
[ ] 是否实现 Fit All？
[ ] 是否实现 Fit Selection？
[ ] 是否实现 Focus Mode？
[ ] 是否可以退出 Focus？
[ ] 是否实现 Local Graph？
[ ] 是否实现 Upstream？
[ ] 是否实现 Downstream？
[ ] 是否有 Mini Map？
[ ] Search 是否能直接定位并 Focus？
[ ] Path 是否升级为 Trace Mode？
[ ] Details Panel 是否与 Graph 联动？
[ ] Hover 是否不会频繁闪烁？
[ ] Orbit 是否避免高成本视觉效果？
[ ] Graph Viewport 是否明显增大？
[ ] Fullscreen 是否真正成为 Workspace？
[ ] Keyboard shortcuts 是否正常？
[ ] 输入框 Focus 时快捷键是否禁用？
[ ] 是否支持 prefers-reduced-motion？
[ ] 是否没有伪造 AUTOSAR 数据？
[ ] 是否保留原有核心功能？
[ ] 是否通过 1366x768 测试？
[ ] 是否通过 1920x1080 测试？
[ ] 是否通过 2560x1440 测试？
```

最后输出：

``` text
PERFORMANCE BEFORE / AFTER

UX BEFORE / AFTER

FILES CHANGED

KNOWN ISSUES

NEXT RECOMMENDED ITERATION
```

------------------------------------------------------------------------

# 给代码 AI 的最后指令

**现在开始读取整个项目，不要立刻重写 UI。**

第一步先完成性能与交互审计。

优先解决：

``` text
Zoom Performance
Camera
LOD
Fit
Focus
```

确认这些基础体验稳定后，再实现：

``` text
Mini Map
Search
Trace
Details
Motion
Visual Polish
```

所有视觉设计必须服务于：

``` text
Navigation
Understanding
Engineering Efficiency
```

不要服务于纯装饰。

最终目标：

**让一个 AUTOSAR 工程师第一次打开时觉得它很酷，使用 30
分钟后觉得它非常好用，使用一个月后仍愿意把它作为日常架构查询工具。**
