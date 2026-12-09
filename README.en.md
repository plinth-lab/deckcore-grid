# @plinth-lab/deckcore-grid

[简体中文](./README.md) | **English**

> **High-density Vue 3 Excel-grade Virtual Grid & 100k-Item Virtual Selectors (MIT License)**
>
> Built for analytics consoles, UA/BI reporting, and high-volume admin tables: 30,000+ rows dual-column TypedArray sorting in ~23ms, drag cell selection with instant Sum/Avg/Min/Max status bar, header pin column freeze, and 100,000-option virtualized cascading dropdowns.

[![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)](./LICENSE)
[![Vue 3](https://img.shields.io/badge/Vue-3.5%2B-42b883.svg)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6.svg)](https://www.typescriptlang.org/)

- **Website & Docs**: https://plinth-lab.com/
- **100k-Row Live Sandbox**: https://ua.plinth-lab.com/
- **Full-Stack Demo**: https://demo.plinth-lab.com/
- **Open-Source Suite**: [deckcore-community](https://github.com/plinth-lab/deckcore-community) · [deckcore-ui](https://github.com/plinth-lab/deckcore-ui) · [deckcore-grid](https://github.com/plinth-lab/deckcore-grid) · [taskd](https://github.com/plinth-lab/taskd)
- **QQ Group**: `1134554599` · **Email**: `contact@plinth-lab.com`

---

## Key Capabilities

1. **`ExcelPreviewGrid`**:
   - Virtualized rows & columns for tens of thousands of records;
   - TypedArray-backed multi-column sorting (`sortExcelIndices` / `createExcelSortKeyCache`);
   - Drag cell selection with Excel-like status bar aggregation (Count / Sum / Average / Min / Max) & TSV clipboard copy;
   - Header pin icon column freeze + optional SheetJS `.xlsx` export.
2. **`FdDataGrid` + `sortReportRowsMulti`**:
   - Multi-column priority sorting with numeric/percent/date/multiline cell awareness;
   - Sticky left/right frozen columns, interactive column width resizing, and pinned summary rows.
3. **`FdVirtualSelect` & `FdVirtualTreeSelect`**:
   - Smooth **100,000-option** virtual scrolling, pinned favorites, tag collapse, and 3-level tri-state group selection.
4. **Multi-Container `WeakMap` Theme Engine**:
   - 14 built-in light/dark presets with isolated DOM-container theming (`applyDeckCoreTheme`).

---

## Install

```bash
npm install @plinth-lab/deckcore-grid vue reka-ui lucide-vue-next @tanstack/vue-virtual
```

## Usage

```vue
<script setup lang="ts">
import '@plinth-lab/deckcore-grid/style.css'
import {
  ExcelPreviewGrid,
  sortReportRowsMulti,
  applyDeckCoreTheme
} from '@plinth-lab/deckcore-grid'

// Shares the same theme runtime with @plinth-lab/deckcore-ui automatically
applyDeckCoreTheme({ preset: 'robin-feather' })

// ExcelPreviewGrid accepts string[] headers and unknown[][] 2D rows
const columns = ['ID', 'Channel', 'Spend ($)', 'ROI']
const rows = [
  [1, 'Meta', 1280.5, '142.3%'],
  [2, 'Google', 960.0, '118.6%'],
  [3, 'TikTok', 745.2, '135.0%']
]

// Multi-column sort rules use ResolvedReportSortRule: { column: { key, title, type }, order }
const sorted = sortReportRowsMulti(
  [
    { id: 2, cost: 960.0, date: '2026-12-09' },
    { id: 1, cost: 1280.5, date: '2026-12-08' }
  ],
  [{ column: { key: 'cost', title: 'Spend ($)', type: 'number' }, order: 'desc' }]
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

## Need Full Schema-Driven Reporting, Charts, AI Copilot & Multi-Tenant Admin?

Check out **Plinth DeckCore** (PHP 7.2~8.5 + Vue 3 full-stack enterprise admin & reporting platform):

- **Editions & Permanent Buyout Pricing**: https://plinth-lab.com/pricing
- **Live Admin Demo**: https://demo.plinth-lab.com/


## Excel export setup

Before the first Excel export, configure SheetJS once in your application entry:

```ts
import { configureExcelRuntimeLoader } from '@plinth-lab/deckcore-grid'

// Install xlsx in your application; your bundler loads it only when exporting.
configureExcelRuntimeLoader({ loader: () => import('xlsx') })
```

Alternatively, host the SheetJS browser bundle yourself (it must expose `window.XLSX`):

```ts
configureExcelRuntimeLoader({ scriptUrl: '/vendor/xlsx.full.min.js' })
```

The custom loader takes priority, then an existing `window.XLSX`, then `scriptUrl`.
No vendor URL is assumed. Without a runtime, export shows a configuration error.
Call the configuration function again to replace a runtime or retry with a new URL.

## License

[MIT](./LICENSE) © 2026 Plinth Lab (磐石工坊)
