/**
 * @plinth-lab/deckcore-grid
 *
 * High-density Vue 3 Excel-grade virtual grid, 100k-item virtual selectors,
 * multi-column cooperative sorting engines, and multi-container theme runtime.
 */
import './theme/tokens.css'
import './theme/tailwind.css'

export { default as ExcelPreviewGrid } from './components/excel/ExcelPreviewGrid.vue'
export { default as FdDataGrid } from './ui/FdDataGrid.vue'
export { default as FdVirtualSelect } from './ui/FdVirtualSelect.vue'
export { default as FdVirtualTreeSelect } from './ui/FdVirtualTreeSelect.vue'

export {
  sortExcelIndices,
  createExcelSortKeyCache,
  type ExcelSortRule
} from './services/excelPreviewSort'

export {
  createReportRowSortPlan,
  createMultiReportRowSortPlan,
  sortReportRows,
  sortReportRowsMulti,
  compareReportRows,
  prepareReportSortKey,
  type ReportSortRule,
  type ResolvedReportSortRule,
  type PreparedReportSortKey
} from './services/reportRowSort'

export {
  applyFlowDeskTheme,
  applyFlowDeskTheme as applyDeckCoreTheme,
  getFlowDeskThemeState,
  getFlowDeskContainerThemeState,
  registerThemePreset,
  unregisterThemePreset,
  listThemePresets,
  themePresets,
  type FlowDeskThemeConfig,
  type FlowDeskThemeConfig as DeckCoreThemeConfig,
  type FlowDeskThemePreset,
  type FlowDeskThemePreset as DeckCoreThemePreset,
  type DeckCoreThemePresetDefinition
} from './theme'

export {
  configureExcelRuntimeLoader,
  loadExcelRuntime,
  type ExcelRuntime,
  type ExcelRuntimeSheet,
  type ExcelRuntimeWorkbook,
  type ExcelRuntimeLoader,
  type ExcelRuntimeLoaderConfig
} from './services/excelRuntimeLoader'
