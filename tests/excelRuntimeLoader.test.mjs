/** Public runtime-loader behavior: configuration, retries, validation and script injection. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  configureExcelRuntimeLoader,
  loadExcelRuntime
} from '../src/services/excelRuntimeLoader.ts'

const runtime = {
  utils: {
    aoa_to_sheet: () => ({}),
    book_new: () => ({ SheetNames: [], Sheets: {} }),
    book_append_sheet: () => {}
  },
  write: () => new ArrayBuffer(0)
}

function browser() {
  const scripts = []
  globalThis.window = {
    location: { href: 'https://example.test/app/' },
    setTimeout,
    clearTimeout
  }
  globalThis.document = {
    scripts,
    createElement: () => {
      const script = new EventTarget()
      script.remove = () => scripts.splice(scripts.indexOf(script), 1)
      return script
    },
    head: { appendChild: script => scripts.push(script) }
  }
  return scripts
}

function reset() {
  configureExcelRuntimeLoader()
  delete globalThis.window
  delete globalThis.document
}

test('deduplicates custom loaders and accepts them outside a browser', async () => {
  let calls = 0
  configureExcelRuntimeLoader({ loader: async () => {
    calls += 1
    return runtime
  } })
  const first = loadExcelRuntime()
  assert.equal(loadExcelRuntime(), first)
  assert.equal(await first, runtime)
  assert.equal(calls, 1)
  reset()
})

test('retries failures and validates the supplied runtime contract', async () => {
  let calls = 0
  configureExcelRuntimeLoader({ loader: () => {
    calls += 1
    if (calls === 1) throw new Error('offline')
    return runtime
  } })
  await assert.rejects(loadExcelRuntime(), /offline/)
  assert.equal(await loadExcelRuntime(), runtime)
  configureExcelRuntimeLoader({ loader: () => ({}) })
  await assert.rejects(loadExcelRuntime(), /Invalid Excel runtime/)
  reset()
})

test('unconfigured export gives actionable guidance and reuses an existing global', async () => {
  browser()
  await assert.rejects(loadExcelRuntime(), /configureExcelRuntimeLoader/)
  window.XLSX = runtime
  assert.equal(await loadExcelRuntime(), runtime)
  configureExcelRuntimeLoader({ loader: () => { throw new Error('custom priority') } })
  await assert.rejects(loadExcelRuntime(), /custom priority/)
  reset()
})

test('script URL loads once, validates its global and supports retry after network errors', async () => {
  const scripts = browser()
  configureExcelRuntimeLoader({ scriptUrl: '/vendor/xlsx.js?v=2' })
  const first = loadExcelRuntime()
  await Promise.resolve()
  assert.equal(scripts[0].src, 'https://example.test/vendor/xlsx.js?v=2')
  scripts[0].dispatchEvent(new Event('error'))
  await assert.rejects(first, /Check scriptUrl/)
  assert.equal(scripts.length, 0)
  const retry = loadExcelRuntime()
  await Promise.resolve()
  window.XLSX = runtime
  scripts[0].dispatchEvent(new Event('load'))
  assert.equal(await retry, runtime)
  reset()
})

test('an old failure does not invalidate a reconfigured loader', async () => {
  let rejectOld
  configureExcelRuntimeLoader({ loader: () => new Promise((_, reject) => {
    rejectOld = reject
  }) })
  const old = loadExcelRuntime()
  await Promise.resolve()
  configureExcelRuntimeLoader({ loader: () => runtime })
  const current = loadExcelRuntime()
  rejectOld(new Error('old failure'))
  await assert.rejects(old, /old failure/)
  assert.equal(await current, runtime)
  assert.equal(loadExcelRuntime(), current)
  reset()
})
