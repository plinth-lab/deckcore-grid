# @plinth-lab/deckcore-grid

**简体中文** | [English](./README.en.md)

> **磐台 DeckCore 开源 Vue 3 类 Excel 十万行虚拟网格与十万级虚拟选择器（MIT License）**
>
> High-density Vue 3 Excel-grade Virtual Grid, Multi-Column TypedArray Sorter & 100k-Item Virtual Selectors.

[![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)](./LICENSE)
[![Vue 3](https://img.shields.io/badge/Vue-3.5%2B-42b883.svg)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6.svg)](https://www.typescriptlang.org/)

- **官网与在线文档**：https://plinth-lab.com/
- **十万行实机在线压测**：https://ua.plinth-lab.com/
- **全栈实机后台演示**：https://demo.plinth-lab.com/
- **开源全家桶**：[deckcore-community](https://github.com/plinth-lab/deckcore-community) · [deckcore-ui](https://github.com/plinth-lab/deckcore-ui) · [deckcore-grid](https://github.com/plinth-lab/deckcore-grid) · [taskd](https://github.com/plinth-lab/taskd)
- **技术交流 QQ 群**：`1134554599` · **商务邮箱**：`contact@plinth-lab.com`

---

## 核心能力

1. **`ExcelPreviewGrid`（类 Excel 高密度虚拟网格）**：
   - 行列双向虚拟滚动，轻松承载 3 万~10 万行报表数据；
   - 基于 TypedArray 的多列复合排序引擎（`sortExcelIndices` / `createExcelSortKeyCache`，3 万行双列排序约 23ms）；
   - 类 Excel 拖拽框选单元格，状态栏实时计算 **计数 / 求和 / 均值 / 最小 / 最大**，支持 TSV 剪贴板复制；
   - 表头图钉一键冻结列，支持按需加载 SheetJS 导出 `.xlsx`。
2. **`FdDataGrid` + `sortReportRowsMulti`（高密度报表网格与多列排序）**：
   - 原生支持数字、百分比、日期、多行指标单元格的多列优先级排序；
   - 左右粘性固定列、表头拖拽自定义列宽、置顶汇总行。
3. **`FdVirtualSelect` & `FdVirtualTreeSelect`（十万级虚拟下拉与树形多选）**：
   - 流畅渲染 **100,000 项** 下拉选项，支持常用项置顶、已选标签折叠与三级分组三态勾选。
4. **`WeakMap` 多容器主题引擎**：
   - 内置 14 套亮/暗预设主题，支持多容器局部主题隔离（`applyDeckCoreTheme`）。

---

## 快速安装

```bash
npm install @plinth-lab/deckcore-grid vue reka-ui lucide-vue-next @tanstack/vue-virtual
```

## 使用示例

```vue
<script setup lang="ts">
import '@plinth-lab/deckcore-grid/style.css'
import {
  ExcelPreviewGrid,
  sortReportRowsMulti,
  applyDeckCoreTheme
} from '@plinth-lab/deckcore-grid'

// 与 @plinth-lab/deckcore-ui 共享同一主题运行时，双包并存自动同步
applyDeckCoreTheme({ preset: 'robin-feather' })

// ExcelPreviewGrid 接收列标题数组（string[]）与二维数据行（unknown[][]）
const columns = ['ID', '渠道', '消耗 ($)', 'ROI']
const rows = [
  [1, 'Meta', 1280.5, '142.3%'],
  [2, 'Google', 960.0, '118.6%'],
  [3, 'TikTok', 745.2, '135.0%']
]

// 多列排序规则对象采用 ResolvedReportSortRule：{ column: { key, title, type }, order }
const sorted = sortReportRowsMulti(
  [
    { id: 2, cost: 960.0, date: '2026-12-09' },
    { id: 1, cost: 1280.5, date: '2026-12-08' }
  ],
  [{ column: { key: 'cost', title: '消耗 ($)', type: 'number' }, order: 'desc' }]
) // sorted[0].id === 1
</script>

<template>
  <div style="height: 420px;">
    <ExcelPreviewGrid
      :columns="columns"
      :rows="rows"
      :total-rows="rows.length"
      export-filename="channel-report"
    />
  </div>
</template>
```

---

## 完整全栈底座与商业版本

需要**零前端代码 PHP 7.2~8.5 声明 Schema 即生成报表与后台**（含选区一键制图、AI 副驾驶异常诊断、受控 BI、飞书文档中心、多后台联邦 SSO 与行业现成套件）？

- **版本对比与永久买断定价**：https://plinth-lab.com/pricing
- **全栈实机演示**：https://demo.plinth-lab.com/


## Excel 导出最小配置

首次导出前，在应用入口配置一次 SheetJS：

```ts
import { configureExcelRuntimeLoader } from '@plinth-lab/deckcore-grid'

// 在应用中安装 xlsx；打包器将在导出时按需加载。
configureExcelRuntimeLoader({ loader: () => import('xlsx') })
```

也可以自行托管 SheetJS 浏览器脚本（须提供 `window.XLSX`）：

```ts
configureExcelRuntimeLoader({ scriptUrl: '/vendor/xlsx.full.min.js' })
```

优先使用自定义 loader，其次复用已有的 `window.XLSX`，最后加载 `scriptUrl`。
不再假定任何主站路径；未配置时会显示可操作的配置错误。重新调用配置函数可替换运行库或使用新地址重试。

## License

[MIT](./LICENSE) © 2026 Plinth Lab (磐石工坊)
