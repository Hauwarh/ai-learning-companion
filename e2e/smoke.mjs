/**
 * Phone smoke test (V1.0). Serves the built dist/ itself; run:
 *   npm run build && npm run test:e2e
 * Uses the installed Google Chrome when present, otherwise Playwright's Chromium.
 */
import { serveDist } from './serve.mjs'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'

const PORT = 4180
const base = `http://127.0.0.1:${PORT}/ai-learning-companion/`
const server = await serveDist(PORT)

let failures = 0
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`)
  if (!ok) failures++
}

try {
  const exe = process.env.CHROME_PATH || (existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined)
  const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] })
  for (const width of [390, 360]) {
    const ctx = await browser.newContext({ viewport: { width, height: 844 } })
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.route(/\/api\//, (route) => route.abort())

    await page.goto(base)
    await page.getByLabel('Your name').fill('Hauwa')
    await page.getByRole('button', { name: 'Start learning' }).click()
    await page.getByRole('heading', { level: 1 }).waitFor()
    check(`${width}: welcome and dashboard`, (await page.getByRole('heading', { level: 1 }).innerText()).includes('Hauwa'))

    const routes = ['roadmap', 'lesson/optimisation', 'quiz/lesson/optimisation', 'quiz/module/mathematics', 'tutor', 'resources', 'progress', 'settings', 'reflect', 'project/project-classical-ml', 'code']
    for (const route of routes) {
      await page.goto(base + route)
      await page.getByRole('heading', { level: 1 }).first().waitFor({ timeout: 15000 })
      const wide = await page.evaluate(() => document.documentElement.scrollWidth)
      check(`${width}: /${route} opens without sideways scrolling`, wide <= width, `scrollWidth ${wide}`)
    }

    await page.goto(base + 'settings')
    const settings = await page.locator('main').innerText()
    check(`${width}: settings shows V1.0`, settings.includes('V1.0'))

    // A quiz can be answered and saved.
    await page.goto(base + 'quiz/lesson/vectors')
    await page.getByPlaceholder('Type a number').fill('11')
    await page.getByRole('button', { name: 'Check answer' }).click()
    check(`${width}: quiz marks a correct maths answer`, (await page.getByText('Correct!').count()) > 0)

    // Tutor with the backend off shows the calm message.
    await page.goto(base + 'tutor')
    await page.getByPlaceholder('Ask the tutor…').fill('What is a vector?')
    await page.getByRole('button', { name: 'Send' }).click()
    await page.getByText('The tutor is waking up', { exact: true }).waitFor({ timeout: 20000 })
    check(`${width}: tutor fails calmly when the backend is off`, true)

    // Progress survives a reload.
    await page.reload()
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('ai-learning-companion:v1') || '{}'))
    check(`${width}: progress is saved on the device`, saved.name === 'Hauwa' && saved.version === 7)
    check(`${width}: no page errors`, errors.length === 0, errors.join(' | '))
    await ctx.close()
  }

  // Offline: after one online visit, the installed app opens without a network.
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const page = await ctx.newPage()
  await page.goto(base)
  await page.getByLabel('Your name').fill('Hauwa')
  await page.getByRole('button', { name: 'Start learning' }).click()
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await page.waitForTimeout(1500)
  await ctx.setOffline(true)
  await page.goto(base + 'roadmap').catch(() => {})
  const offlineOk = (await page.getByRole('heading', { name: 'My Roadmap' }).count()) > 0
  check('offline: roadmap opens from the cached app', offlineOk)
  await page.goto(base + 'lesson/decision-trees').catch(() => {})
  check('offline: a lesson with a diagram opens', (await page.getByRole('heading', { name: 'See it visually' }).count()) > 0)
  await ctx.setOffline(false)
  await ctx.close()
  await browser.close()
} catch (error) {
  console.error(error)
  failures++
} finally {
  server.close()
}
console.log(failures ? `\n${failures} check(s) failed` : '\nAll smoke checks passed')
process.exit(failures ? 1 : 0)
