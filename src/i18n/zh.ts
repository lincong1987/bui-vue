// Chinese copy for the BUI Vue workbench, keyed by the normalized English
// source text. Dynamic strings are handled by the patterns at the bottom.

const ZH: Record<string, string> = {
  // ---- shell & navigation -------------------------------------------------
  "Overview": "概览",
  "Modifiers": "修改器",
  "Object": "物体",
  "Material": "材质",
  "Widgets": "组件",
  "Menus": "菜单",
  "Form": "表单",
  "Demos": "演示",
  "Demo pages": "演示页面",
  "Language": "语言",
  "Search": "搜索",
  "Search (F3)": "搜索 (F3)",
  "Toggle theme": "切换主题",
  "Blender Dark": "Blender 暗色",
  "Blender Light": "Blender 亮色",
  "Theme": "主题",
  "Tab": "标签页",
  "Q: pie menu · right-click values · drag panel grips · Tab: next field":
    "Q：饼菜单 · 右键数值 · 拖动面板握把 · Tab：下一个字段",

  // ---- menus --------------------------------------------------------------
  "File": "文件",
  "Edit": "编辑",
  "View": "视图",
  "Add": "添加",
  "Window": "窗口",
  "Help": "帮助",
  "New": "新建",
  "Open...": "打开…",
  "Open Recent": "最近打开",
  "Save": "保存",
  "Save As...": "另存为…",
  "Auto Save": "自动保存",
  "Import": "导入",
  "Export": "导出",
  "Quit": "退出",
  "Undo": "撤销",
  "Redo": "重做",
  "Select All": "全选",
  "Preferences...": "偏好设置…",
  "Frame Selected": "聚焦选中项",
  "Frame All": "显示全部",
  "Toggle Theme (Dark/Light)": "切换主题（暗色/亮色）",
  "Toggle Theme": "切换主题",
  "Search...": "搜索…",
  "Add Cube": "创建立方体",
  "Add Cylinder": "创建圆柱体",
  "Add UV Sphere": "创建 UV 球体",
  "Add Plane": "创建平面",
  "Add Torus": "创建圆环",
  "Add Monkey": "创建猴头",
  "Shade Smooth": "平滑着色",
  "Shade Flat": "平直着色",
  "Shade Auto Smooth": "自动平滑着色",
  "Subdivision Surface": "表面细分",
  "Subdivision": "表面细分",
  "Separate": "分离",
  "Apply Scale": "应用缩放",
  "Set Origin": "设置原点",
  "Add Modifier": "添加修改器",
  "Origin to Geometry": "原点 → 几何中心",
  "Origin to 3D Cursor": "原点 → 3D 游标",
  "Origin to Center of Mass": "原点 → 质心",
  "Object Mode": "物体模式",
  "Edit Mode": "编辑模式",
  "Sculpt Mode": "雕刻模式",
  "Vertex Paint": "顶点绘制",
  "Weight Paint": "权重绘制",
  "Texture Paint": "纹理绘制",
  "New Window": "新建窗口",
  "Toggle Window Fullscreen": "切换窗口全屏",
  "Toggle Window Maximized": "切换窗口最大化",
  "Manual": "手册",
  "Report a Bug": "报告问题",
  "About BUI Vue...": "关于 BUI Vue…",
  "About BUI Vue": "关于 BUI Vue",
  "More": "更多",
  "Mode": "模式",
  "Go to Overview": "前往概览",
  "Go to Modifiers": "前往修改器",
  "Go to Object": "前往物体",
  "Go to Material": "前往材质",
  "Go to Widgets": "前往组件",
  "Go to Menus": "前往菜单",
  "Go to Form": "前往表单",

  // ---- modifier names & panels -------------------------------------------
  "Bevel": "倒角",
  "Array": "阵列",
  "Mirror": "镜像",
  "Solidify": "实体化",
  "Boolean": "布尔",
  "Weld": "焊接",
  "Decimate": "精简",
  "Modifier options": "修改器选项",
  "Copy all modifiers": "复制全部修改器",
  "Apply all": "全部应用",
  "Remove all": "全部移除",
  "Apply All": "全部应用",
  "Copy to Selected": "复制到选中项",
  "Copied modifier stack to selected": "已复制修改器堆栈到选中项",
  "Catmull-Clark": "Catmull-Clark",
  "Simple": "简单",
  "Levels Viewport": "视图层级",
  "Render": "渲染",
  "Optimal Display": "最优显示",
  "Vertices": "顶点",
  "Edges": "边",
  "Affect": "影响",
  "Width Type": "宽度类型",
  "Offset": "偏移",
  "Width": "宽度",
  "Depth": "深度",
  "Percent": "百分比",
  "Amount": "数量",
  "Segments": "分段",
  "Shape": "形状",
  "Harden Normals": "硬化法线",
  "Clamp Overlap": "限制重叠",
  "Fit Type": "适配类型",
  "Fixed Count": "固定数量",
  "Fit Curve": "适配曲线",
  "Fit Length": "适配长度",
  "Count": "数量",
  "Relative Offset": "相对偏移",
  "Factor X": "X 系数",
  "Merge": "合并",
  "Distance": "距离",
  "Limit Method": "限制方式",
  "None": "无",
  "Angle": "角度",
  "All": "全部",
  "Axis": "轴向",
  "Mirror U": "镜像 U",
  "Mirror V": "镜像 V",
  "Clipping": "裁剪",
  "Merge Distance": "合并距离",
  "Thickness": "厚度",
  "Even Thickness": "均匀厚度",
  "Rim": "边缘",

  // ---- shared labels & values --------------------------------------------
  "Name": "名称",
  "Kind": "类型",
  "Scale": "缩放",
  "Size": "尺寸",
  "X": "X",
  "Y": "Y",
  "Z": "Z",
  "X Axis": "X 轴",
  "Value": "数值",
  "Option": "选项",
  "Text": "文本",
  "true": "开",
  "false": "关",
  "on": "开",
  "off": "关",
  "Mesh": "网格",
  "Light": "灯光",
  "Camera": "相机",
  "Item": "条目",

  // ---- Object page --------------------------------------------------------
  "Properties editor · vector fields, sliders and panels": "属性编辑器 · 向量字段、滑块与面板",
  "Transform": "变换",
  "Location": "位置",
  "Rotation": "旋转",
  "Uniform scale": "等比缩放",
  "Visibility": "可见性",
  "Selectable": "可选择",
  "Show in viewports": "在视图中显示",
  "Show in renders": "在渲染中显示",
  "Diffuse": "漫反射",
  "Glossy": "光泽",
  "Transmission": "透射",
  "Volume Scatter": "体积散射",
  "Shadow": "阴影",
  "Mask": "遮罩",
  "Shadow Catcher": "阴影捕捉",
  "Holdout": "保持",
  "Motion Blur": "运动模糊",
  "Enable Motion Blur": "启用运动模糊",
  "Steps": "步数",
  "Motion blur steps": "运动模糊步数",
  "Viewport Display": "视图显示",
  "Display As": "显示为",
  "Textured": "纹理",
  "Solid": "实体",
  "Wireframe": "线框",
  "Bounds": "边界框",
  "Show in Front": "在前面显示",
  "Color": "颜色",

  // ---- Modifiers / Object / Widgets subtitles & values --------------------
  "Stack, collapse and reorder panels — add modifiers from a searchable menu":
    "堆叠、折叠并拖动排序面板 —— 通过可搜索菜单添加修改器",
  "Properties editor · Blender's vector fields, sliders and panels": "属性编辑器 · Blender 风格的向量字段、滑块与面板",
  "Sculpt": "雕刻",

  // ---- Material page ------------------------------------------------------
  "Color swatches → picker, ramp and curve editors, preview tiles": "色块 → 取色器、渐变与曲线编辑器、预览平铺",
  "Surface": "表面",
  "Base Color": "基础色",
  "Emission": "自发光",
  "Second swatch (alpha 0.5)": "第二个色块（透明度 0.5）",
  "Metallic": "金属度",
  "Roughness": "粗糙度",
  "IOR": "折射率",
  "Preview": "预览",
  "Metal": "金属",
  "Gold": "黄金",
  "Glass": "玻璃",
  "Rubber": "橡胶",
  "Wood": "木材",
  "World": "世界",
  "Node": "节点",
  "Color Ramp": "颜色渐变",
  "RGB Curves": "RGB 曲线",
  "Histogram": "直方图",

  // ---- Widgets page -------------------------------------------------------
  "Inputs, toggles, lists, trees, tabs and overlays — all built with BUI Vue components":
    "输入、开关、列表、树、标签页与浮层 —— 全部由 BUI Vue 组件构建",
  "Values": "数值",
  "Search components": "搜索组件",
  "Fonts": "字体",
  "Toggles & Choices": "开关与选项",
  "Smooth": "平滑",
  "Auto Smooth": "自动平滑",
  "Cast Shadow": "投射阴影",
  "Receive Shadow": "接收阴影",
  "Emulate": "模拟",
  "Off": "关闭",
  "3 Button": "三键",
  "Numpad": "小键盘",
  "Hinting": "微调",
  "Auto": "自动",
  "Slight": "轻微",
  "Full": "完整",
  "Opacity": "不透明度",
  "Rendering 25%": "渲染中 25%",
  "Save Preferences": "保存偏好设置",
  "Preferences saved": "偏好设置已保存",
  "Disabled": "已禁用",
  "Play": "播放",
  "Playing": "播放中",
  "Options": "选项",
  "Toggle Overlays": "切换叠加层",
  "List View": "列表视图",
  "Double-click an item to rename": "双击条目重命名",
  "Double-click to rename · wheel scrolls": "双击重命名 · 滚轮滚动",
  "Add item": "添加条目",
  "Remove item": "移除条目",
  "Outliner (Tree View)": "大纲视图（树）",
  "Outliner": "大纲视图",
  "Drag to reorder": "拖动以排序",
  "Scene Collection": "场景集合",
  "Props": "道具",
  "Cube Mesh": "立方体网格",
  "Suzanne": "苏珊",
  "Suzanne Mesh": "苏珊网格",
  "Plane": "平面",
  "Cylinder": "圆柱体",
  "Empty": "空物体",
  "Torus": "圆环",
  "Cube": "立方体",
  "Sun": "太阳",
  "Cam": "相机",
  "Tabs, Popover & Scroll": "标签页、弹出层与滚动",
  "Viewport Options": "视图选项",
  "Show Gizmos": "显示操控器",
  "Show Overlays": "显示叠加层",
  "Resolution": "分辨率",
  "Filter add-ons": "筛选插件",
  "Rename list item": "重命名列表条目",
  "checkbox": "复选框",
  "vector": "向量",
  "text": "文本",

  // ---- Menus page ---------------------------------------------------------
  "Menus & Search": "菜单与搜索",
  "Search-as-you-type menus, pie menus and context menus": "输入即搜索的菜单、饼菜单与右键菜单",
  "Fuzzy search": "模糊搜索",
  "Blender-style fuzzy menus: word prefixes, word initials, Damerau-Levenshtein typos, and recent picks first for one-character queries.":
    "Blender 风格模糊菜单：支持词前缀、词首字母、Damerau-Levenshtein 拼写容错，单字符查询优先显示最近选择。",
  "Type an operator name — try 'ad cu'": "输入操作名，例如 “ad cu”",
  "No results": "无结果",
  "Type to search": "输入以搜索",
  "Recent picks: (none)": "最近选择：（无）",
  "Menu bar": "菜单栏",
  "Open a menu and type to search it — e.g. open Object, type “cylnder”, press Enter. Right-click values and drag panel grips follow the same interaction model as the rest of the workbench.":
    "打开菜单后直接输入即可搜索 —— 例如打开“物体”，输入 “cylnder” 后按回车。右键数值与拖动面板握把也和其余工作台保持一致。",
  "Pie menu": "饼菜单",
  "Press and hold Q anywhere (or use the button). Move toward a sector, release Q to pick. Number keys 1–8 pick too. “More” opens a sub-pie.":
    "在任意位置按住 Q（或点击按钮）打开饼菜单。朝扇区移动后松开 Q 即可选择，也可按数字键 1–8。“更多”会打开二级饼菜单。",
  "Open Pie Menu": "打开饼菜单",
  "Context menus": "右键菜单",
  "Right-click any number field (try the one below) for Copy Value, Paste Value and Reset to Default Value.":
    "右键任意数字字段（试试下面的 N）即可复制数值、粘贴数值或恢复默认值。",
  "N": "N",
  "Copy Value": "复制数值",
  "Paste Value": "粘贴数值",
  "Reset to Default Value": "恢复默认值",

  // ---- Form page ----------------------------------------------------------
  "A compact desktop-style form assembled from BUI Vue inputs, a menubar, tabs and a modal dialog":
    "由 BUI Vue 输入控件、菜单栏、标签页与模态对话框组成的紧凑桌面表单",
  "Items": "条目",
  "Notes": "备注",
  "New item": "新建条目",
  "Visible": "可见",
  "About": "关于",
  "OK": "确定",
  "TODO:": "待办：",
  "light the scene and save the file before rendering.": "在渲染前为场景打光并保存文件。",
  "A compact desktop form built with BUI Vue components.": "一个用 BUI Vue 组件构建的紧凑桌面表单。",
  "Built from components": "由组件拼装",
  "This compact desktop-style window is assembled from BUI Vue parts:": "这个紧凑的桌面风格窗口由多个 BUI Vue 部件拼装而成：",
  "and a modal dialog from": "以及由以下函数打开的模态对话框：",
  "This compact desktop-style window is assembled from BUI Vue parts: BuiMenuBar, BuiTextField, BuiDropdown, BuiNumberField, BuiNumberSlider, BuiCheckbox, BuiButton and a modal dialog from openDialog().":
    "这个紧凑的桌面风格窗口由多个 BUI Vue 部件拼装而成：BuiMenuBar、BuiTextField、BuiDropdown、BuiNumberField、BuiNumberSlider、BuiCheckbox、BuiButton，以及由 openDialog() 打开的模态对话框。",
  "Switch tabs, add rows, edit the form and open the About dialog — every control follows the same theme, undo and keyboard rules as the rest of the workbench.":
    "切换标签页、添加行、编辑表单并打开“关于”对话框 —— 每个控件都遵循与工作台其余部分相同的主题、撤销和键盘规则。",
  "Try the interactions": "试试这些交互",
  "Drag the Count field to scrub, click its edge arrows to step by one, or Tab through the form. Right-click a number field for copy, paste and reset actions.":
    "拖动“数量”字段即可连续调值，点击两侧箭头可按 1 步进，也可以用 Tab 在表单中移动。右键数字字段可执行复制、粘贴和恢复默认值。",

  // ---- library microcopy & component feedback -----------------------------
  "Nothing to undo": "没有可撤销的操作",
  "Nothing to redo": "没有可重做的操作",
  "Cancelled": "已取消",
  "Copied value": "已复制数值",
  "Copied vector": "已复制向量",
  "Pasted vector": "已粘贴向量",
  "Toggled checkbox": "已切换复选框",
  "Change checkboxes": "修改复选框",
  "Change vector": "修改向量",
  "Press a key…": "请按键…",
  "Press a key": "请按键",
  "Hotkey": "快捷键",
  "Add Stop": "添加色标",
  "Remove Stop": "移除色标",
  "Stop Color": "色标颜色",
  "Eyedropper": "吸管",
  "Hex:": "十六进制：",
  "Sample a color from the screen": "从屏幕取色",
  "New file": "新建文件",
  "Open file": "打开文件",
  "Saved": "已保存",
  "Save as": "另存为",
  "Quit (demo)": "退出（演示）",
  "Select all": "全选",
  "Preferences (demo)": "偏好设置（演示）",
  "New window": "新建窗口",
  "Add menu": "添加菜单",
  "Object menu": "物体菜单",
  "Pie picked": "饼菜单选择",

  // ---- dialog copy --------------------------------------------------------
  "BUI Vue — Blender-style UI components for Vue 3.": "BUI Vue —— 面向 Vue 3 的 Blender 风格 UI 组件库。",
  "29 components for panels, numeric inputs, vectors, menus, pie menus, color tools, lists, trees and canvas editors.":
    "29 个组件，覆盖面板、数值输入、向量、菜单、饼菜单、颜色工具、列表、树与画布编辑器。",
  "Built with Vue 3.5, TypeScript and Vite. Blender Dark and Light theme tokens are included.":
    "使用 Vue 3.5、TypeScript 与 Vite 构建，内置 Blender 暗色与亮色主题 token。",

  // ---- library names & option values used inside dynamic statuses ----------
  "Checkbox": "复选框",
  "Add-on": "插件",
};

type PatternFn = (m: RegExpMatchArray, tr: (s: string) => string) => string;

const PATTERNS: [RegExp, PatternFn][] = [
  [/^Theme: (.+) \(click to switch\)$/, (m, tr) => `主题：${tr(m[1])}（点击切换）`],
  [/^Invalid expression: (.+)$/, (m) => `表达式无效：${m[1]}`],
  [/^Undo: (.+)$/, (m, tr) => `撤销：${tr(m[1])}`],
  [/^Redo: (.+)$/, (m, tr) => `重做：${tr(m[1])}`],
  [/^(.+) reset to (.+)$/, (m, tr) => `${tr(m[1])} 已重置为 ${m[2]}`],
  [/^(.+) = (.+)$/, (m, tr) => `${tr(m[1])} = ${m[2]}`],
  [/^Hex (#[0-9a-fA-F]+)$/, (m) => `十六进制：${m[1]}`],
  [/^Picked (#[0-9a-fA-F]+)$/, (m) => `已取色 ${m[1]}`],
  [/^Pie picked: (.+)$/, (m, tr) => `饼菜单选择：${tr(m[1])}`],
  [/^Picked: (.+)$/, (m, tr) => `已选择：${tr(m[1])}`],
  [/^Search query: (.+)$/, (m, tr) => `搜索词：${tr(m[1])}`],
  [/^Search: (.+)$/, (m, tr) => `搜索：${tr(m[1])}`],
  [/^Add menu: (.+)$/, (m, tr) => `添加菜单：${tr(m[1])}`],
  [/^Object menu: (.+)$/, (m, tr) => `物体菜单：${tr(m[1])}`],
  [/^Add: (.+)$/, (m, tr) => `添加：${tr(m[1])}`],
  [/^Form tab: (.+)$/, (m, tr) => `表单标签页：${tr(m[1])}`],
  [/^Recent picks: (.+)$/, (m, tr) => {
    const raw = m[1];
    if (raw === "(none)") return "最近选择：（无）";
    return `最近选择：${raw.split(", ").map((part) => tr(part)).join("、")}`;
  }],
  [/^Added stop at (.+)$/, (m) => `已添加色标（位置 ${m[1]}）`],
  [/^Curve point (\d+)$/, (m) => `曲线控制点 ${m[1]}`],
  [/^Added (.+) modifier \((\d+) total\)$/, (m, tr) => `已添加 ${tr(m[1])} 修改器（共 ${m[2]} 个）`],
  [/^Applied (\d+) modifiers$/, (m) => `已应用 ${m[1]} 个修改器`],
  [/^Added (.+) \((.+)\)$/, (m, tr) => `已添加 ${tr(m[1])}（${tr(m[2])}）`],
  [/^Set (\d+) checkboxes$/, (m) => `已设置 ${m[1]} 个复选框`],
  [/^Renamed item (\d+) to (.+)$/, (m, tr) => `已将第 ${m[1]} 项重命名为 ${tr(m[2])}`],
  [/^Renamed: (.+)$/, (m, tr) => `已重命名：${tr(m[1])}`],
  [/^List item (\d+): (.+)$/, (m, tr) => `列表项 ${m[1]}：${tr(m[2])}`],
  [/^Added item \((\d+)\)$/, (m) => `已添加条目（共 ${m[1]} 个）`],
  [/^Removed item \((\d+) left\)$/, (m) => `已移除条目（剩余 ${m[1]} 个）`],
  [/^Selected: (.+)$/, (m, tr) => `已选择：${tr(m[1])}`],
  [/^Selected (.+)$/, (m, tr) => `已选择 ${tr(m[1])}`],
  [/^(.+) (expanded|collapsed)$/, (m, tr) => `${tr(m[1])} ${m[2] === "expanded" ? "已展开" : "已折叠"}`],
  [/^(.+): (hide|select|render) (on|off)$/, (m, tr) => {
    const col = ({ hide: "隐藏", select: "可选", render: "渲染" } as Record<string, string>)[m[2]] || m[2];
    return `${tr(m[1])}：${col} ${m[3] === "on" ? "开" : "关"}`;
  }],
  [/^Activated material tile (\d+)$/, (m) => `已选择材质平铺 ${m[1]}`],
  [/^Add-on (\d+)$/, (m) => `插件 ${m[1]}`],
  [/^Stop (\d+)$/, (m) => `色标 ${m[1]}`],
  [/^(.+) modifier panel$/, (m, tr) => `${tr(m[1])} 修改器面板`],
  [/^Change (.+)$/, (m, tr) => `修改${tr(m[1])}`],
  [/^Toggle (.+)$/, (m, tr) => `切换${tr(m[1])}`],
  [/^Edit (.+)$/, (m, tr) => `编辑${tr(m[1])}`],
  [/^Paste (.+)$/, (m, tr) => `粘贴${tr(m[1])}`],
  [/^Go to (.+)$/, (m, tr) => `前往${tr(m[1])}`],
  [/^(.+?): (.+)$/, (m, tr) => {
    const label = ZH[m[1]];
    if (label === undefined) return m[0];
    return `${label}：${tr(m[2])}`;
  }],
];

const SEGMENT_SEPS = [" › ", " · ", " ▸ "];

function normalize(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function translateCore(core: string, depth = 0, splitSegments = true): string {
  if (!core || depth > 6) return core;
  const direct = ZH[core];
  if (direct !== undefined) return direct;
  if (splitSegments) {
    for (const sep of SEGMENT_SEPS) {
      if (core.includes(sep)) {
        return core
          .split(sep)
          .map((part) => translateCore(part.trim(), depth + 1, false))
          .join(sep);
      }
    }
  }
  const tr = (value: string) => translateCore(normalize(value), depth + 1);
  for (const [pattern, build] of PATTERNS) {
    const m = core.match(pattern);
    if (m) return build(m, tr);
  }
  return core;
}

export function translateString(raw: string, locale: "zh" | "en"): string {
  if (locale !== "zh" || !raw) return raw;
  const leading = raw.match(/^\s*/)?.[0] ?? "";
  const trailing = raw.match(/\s*$/)?.[0] ?? "";
  const core = normalize(raw);
  if (!core) return raw;
  const out = translateCore(core);
  return out === core ? raw : `${leading}${out}${trailing}`;
}
