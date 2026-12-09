# @plinth-lab/deckcore-grid — Agent Guide

## 1. Repository Role
- **Package**: `@plinth-lab/deckcore-grid` (MIT License)
- **Scope**: High-density Vue 3.5+ Excel-grade virtual grid (`ExcelPreviewGrid`), virtual data grid (`FdDataGrid`), 100k-item virtual selectors (`FdVirtualSelect`, `FdVirtualTreeSelect`), TypedArray multi-column sorters (`excelPreviewSort`, `reportRowSort`), and `WeakMap` multi-container theme runtime.

## 2. Entry Points & Machine-Readable Assets
- **Library entry**: `src/index.ts`
- **Stylesheet**: `@plinth-lab/deckcore-grid/style.css` (must be imported once by consumers).
- **AI Discovery**: `llms.txt` and `ai-manifest.json` (also exported as `./llms.txt` and `./ai-manifest.json`).

## 3. Key Conventions & Pitfalls
- **`ExcelPreviewGrid` Input Contract**: `columns` is `readonly string[]` and `rows` is a **2D array** (`readonly (readonly unknown[])[]`), not an array of keyed objects. Replace the dataset as a whole rather than mutating deep reactive proxies in hot paths.
- **Lazy SheetJS Export Configuration**: No hardcoded vendor URL is assumed. Before the first `.xlsx` export, consumers must call:
  ```ts
  configureExcelRuntimeLoader({ loader: () => import('xlsx') })
  // or
  configureExcelRuntimeLoader({ scriptUrl: '/vendor/xlsx.full.min.js' })
  ```
  Priority order: custom `loader` -> existing `window.XLSX` -> `scriptUrl`. Re-calling `configureExcelRuntimeLoader()` resets the cached runtime promise.
- **Multi-Container Theme Isolation**: Pass a target DOM `HTMLElement` to `applyDeckCoreTheme(config, containerEl)` to isolate themes per container without mutating `:root`.
- **Sorting Engines**: Use `sortExcelIndices` / `createExcelSortKeyCache` for 2D grid index sorting, and `sortReportRowsMulti` / `createMultiReportRowSortPlan` for report rows.

## 4. Verification Commands
```bash
npm run typecheck
npm run build
node --test tests/excelRuntimeLoader.test.mjs
```
