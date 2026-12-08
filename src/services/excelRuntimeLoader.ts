/** Configurable, lazy SheetJS loading for standalone grid consumers. */

/** Minimal worksheet surface used by report export. */
export interface ExcelRuntimeSheet {
  [key: string]: unknown
}

/** Minimal workbook surface used by report export. */
export interface ExcelRuntimeWorkbook {
  SheetNames: string[]
  Sheets: Record<string, ExcelRuntimeSheet>
}

/** SheetJS contract required by the grid's XLSX exporter. */
export interface ExcelRuntime {
  utils: {
    aoa_to_sheet: (rows: unknown[][]) => ExcelRuntimeSheet
    book_new: () => ExcelRuntimeWorkbook
    book_append_sheet: (
      workbook: ExcelRuntimeWorkbook,
      sheet: ExcelRuntimeSheet,
      name: string
    ) => void
  }
  write: (
    workbook: ExcelRuntimeWorkbook,
    options: { bookType: 'xlsx'; type: 'array'; compression: boolean }
  ) => ArrayBuffer
}

/** Return the SheetJS module itself (or its default export) from your loader. */
export type ExcelRuntimeLoader = () => ExcelRuntime | Promise<ExcelRuntime>

/** The custom loader takes priority over scriptUrl; otherwise window.XLSX is reused. */
export interface ExcelRuntimeLoaderConfig {
  loader?: ExcelRuntimeLoader
  scriptUrl?: string
}

declare global {
  interface Window {
    XLSX?: ExcelRuntime
  }
}

const EXCEL_LOAD_TIMEOUT_MS = 10_000
let configuration: ExcelRuntimeLoaderConfig = {}
let runtimePromise: Promise<ExcelRuntime> | null = null

/** Configure once before exporting; calling again resets the cached runtime. */
export function configureExcelRuntimeLoader(config: ExcelRuntimeLoaderConfig = {}): void {
  configuration = { ...config }
  runtimePromise = null
}

/** Load and validate SheetJS, sharing in-flight requests and allowing retry on failure. */
export function loadExcelRuntime(): Promise<ExcelRuntime> {
  if (!runtimePromise) {
    const config = { ...configuration }
    const pending = Promise.resolve().then(async () => {
      if (config.loader) {
        return validateRuntime(await config.loader())
      }
      if (typeof window === 'undefined' || typeof document === 'undefined') {
        throw new Error('Excel export requires a browser or a configured custom loader.')
      }
      if (window.XLSX) {
        return validateRuntime(window.XLSX)
      }
      if (!config.scriptUrl?.trim()) {
        throw new Error(
          'Excel export is not configured. Call configureExcelRuntimeLoader({ loader: () => import("xlsx") }) ' +
          'or configureExcelRuntimeLoader({ scriptUrl: "/vendor/xlsx.full.min.js" }) before exporting.'
        )
      }
      return startScriptRuntime(config.scriptUrl)
    })
    runtimePromise = pending
    // An older failed load must not clear a newer configuration's cached promise.
    void pending.catch(() => {
      if (runtimePromise === pending) {
        runtimePromise = null
      }
    })
  }
  return runtimePromise
}

function validateRuntime(value: unknown): ExcelRuntime {
  const runtime = value as ExcelRuntime | undefined
  if (
    typeof runtime?.write !== 'function' ||
    typeof runtime?.utils?.aoa_to_sheet !== 'function' ||
    typeof runtime?.utils?.book_new !== 'function' ||
    typeof runtime?.utils?.book_append_sheet !== 'function'
  ) {
    throw new Error('Invalid Excel runtime. Supply SheetJS/XLSX with write and worksheet utilities.')
  }
  return runtime
}

const failedHostScripts = new WeakSet<HTMLScriptElement>()

function startScriptRuntime(scriptUrl: string): Promise<ExcelRuntime> {
  const assetSource = new URL(scriptUrl, window.location.href)
  // Script configuration is trusted application code; reject non-network schemes.
  if (!['http:', 'https:'].includes(assetSource.protocol)) {
    return Promise.reject(new Error('Excel scriptUrl must use HTTP or HTTPS.'))
  }
  const existing = Array.from(document.scripts).find(
    (entry) => entry.src === assetSource.href && !failedHostScripts.has(entry)
  )
  const script = existing || document.createElement('script')

  return new Promise((resolve, reject) => {
    const cleanup = () => {
      script.removeEventListener('load', handleLoad)
      script.removeEventListener('error', handleError)
      window.clearTimeout(timeoutId)
    }
    const fail = (error: Error) => {
      cleanup()
      // Only remove elements this loader owns; mark failed host scripts so retries load a fresh tag.
      if (!existing) {
        script.remove()
      } else {
        failedHostScripts.add(existing)
      }
      reject(error)
    }
    const handleLoad = () => {
      try {
        const runtime = validateRuntime(window.XLSX)
        cleanup()
        resolve(runtime)
      } catch (error) {
        fail(error instanceof Error ? error : new Error(String(error)))
      }
    }
    const handleError = () => fail(new Error(`Failed to load Excel runtime: ${assetSource.href}. Check scriptUrl and network access.`))
    const timeoutId = window.setTimeout(
      () => fail(new Error(`Excel runtime timed out: ${assetSource.href}. Check scriptUrl and retry.`)),
      EXCEL_LOAD_TIMEOUT_MS
    )
    script.addEventListener('load', handleLoad)
    script.addEventListener('error', handleError)
    if (!existing) {
      script.async = true
      script.src = assetSource.href
      document.head.appendChild(script)
    }
  })
}
