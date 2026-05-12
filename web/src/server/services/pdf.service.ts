import { existsSync } from 'node:fs'
import path from 'node:path'
import chromium from '@sparticuz/chromium'
import { chromium as playwrightChromium, type Browser } from 'playwright-core'
import type { JsonObject } from '@/types/resume/json/json-object'
import type { ResumeLanguage } from '@/types/ui/resume-language'
import { PREVIEW_CSS, renderResumeDocument } from '@/server/services/preview.service'

const PDF_RENDER_TIMEOUT_MS = 30_000
const LOCAL_BROWSER_PATHS = [
  process.env.SOFTWORKER_CHROMIUM_PATH,
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  path.join(process.env.LOCALAPPDATA ?? '', 'Google\\Chrome\\Application\\chrome.exe'),
  path.join(process.env.LOCALAPPDATA ?? '', 'Microsoft\\Edge\\Application\\msedge.exe'),
].filter((browserPath): browserPath is string => browserPath !== undefined && browserPath.length > 0)

let browserPromise: Promise<Browser> | null = null

function getInstalledBrowserPath(): string | null {
  for (const browserPath of LOCAL_BROWSER_PATHS) {
    if (existsSync(browserPath)) {
      return browserPath
    }
  }

  return null
}

async function launchPdfBrowser(): Promise<Browser> {
  const installedBrowserPath = getInstalledBrowserPath()

  if (installedBrowserPath) {
    return playwrightChromium.launch({
      headless: true,
      executablePath: installedBrowserPath,
    })
  }

  return playwrightChromium.launch({
    headless: true,
    executablePath: await chromium.executablePath(),
    args: chromium.args,
  })
}

async function getBrowser(): Promise<Browser> {
  browserPromise ??= launchPdfBrowser().catch((error) => {
    browserPromise = null
    throw error
  })

  return await browserPromise
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> {
  let timeoutId: NodeJS.Timeout | undefined

  return await Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      timeoutId = setTimeout(() => reject(new Error(message)), timeoutMs)
    }),
  ]).finally(() => {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }
  })
}

export async function renderResumePdf(language: ResumeLanguage, resume: JsonObject): Promise<Buffer> {
  const browser = await getBrowser()
  const page = await browser.newPage({
    viewport: {
      width: 1240,
      height: 1754,
    },
  })

  try {
    const html = await renderResumeDocument(resume, language, PREVIEW_CSS)

    await page.setContent(html, {
      waitUntil: 'load',
      timeout: PDF_RENDER_TIMEOUT_MS,
    })
    await page.emulateMedia({ media: 'print' })
    await page.evaluate(async () => {
      if ('fonts' in document && document.fonts) {
        await document.fonts.ready
      }
    })

    const pdf = await withTimeout(
      page.pdf({
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
      }),
      PDF_RENDER_TIMEOUT_MS,
      'PDF generation timed out.',
    )

    return Buffer.from(pdf)
  } finally {
    await page.close().catch(() => {})
  }
}
