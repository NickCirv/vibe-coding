import { homedir } from 'os'
import { join } from 'path'
import { writeFileSync } from 'fs'
import fs from 'fs-extra'
import chalk from 'chalk'

const SESSIONS_FILE = join(homedir(), '.vibe-coding', 'sessions.json')

function computeLifetimeRatio(sessions) {
  const totalWords = sessions.reduce((a, s) => a + (s.wordsTyped || 0), 0)
  const totalLines = sessions.reduce((a, s) => a + (s.linesGenerated || 0), 0)
  if (totalWords === 0) return '0:1'
  return `${Math.round(totalLines / totalWords)}:1`
}

function ratioHex(ratioStr) {
  const n = parseInt(ratioStr, 10)
  if (n >= 50) return '#4c1'
  if (n >= 20) return '#dfb317'
  return '#9f9f9f'
}

function buildSvg(ratio) {
  const label = 'vibe ratio'
  const value = ratio
  const color = ratioHex(ratio)

  // Approximate text widths for shields.io-style badge
  const labelW = label.length * 6 + 10
  const valueW = value.length * 7 + 10
  const totalW = labelW + valueW

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="20" role="img" aria-label="${label}: ${value}">
  <title>${label}: ${value}</title>
  <linearGradient id="s" x2="0" y2="100%">
    <stop offset="0" stop-color="#bbb" stop-opacity=".1"/>
    <stop offset="1" stop-opacity=".1"/>
  </linearGradient>
  <clipPath id="r">
    <rect width="${totalW}" height="20" rx="3" fill="#fff"/>
  </clipPath>
  <g clip-path="url(#r)">
    <rect width="${labelW}" height="20" fill="#555"/>
    <rect x="${labelW}" width="${valueW}" height="20" fill="${color}"/>
    <rect width="${totalW}" height="20" fill="url(#s)"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="DejaVu Sans,Verdana,Geneva,sans-serif" font-size="110">
    <text x="${Math.round(labelW / 2 * 10)}" y="150" fill="#010101" fill-opacity=".3" transform="scale(.1)" textLength="${(labelW - 10) * 10}" lengthAdjust="spacing">${label}</text>
    <text x="${Math.round(labelW / 2 * 10)}" y="140" transform="scale(.1)" textLength="${(labelW - 10) * 10}" lengthAdjust="spacing">${label}</text>
    <text x="${Math.round((labelW + valueW / 2) * 10)}" y="150" fill="#010101" fill-opacity=".3" transform="scale(.1)" textLength="${(valueW - 10) * 10}" lengthAdjust="spacing">${value}</text>
    <text x="${Math.round((labelW + valueW / 2) * 10)}" y="140" transform="scale(.1)" textLength="${(valueW - 10) * 10}" lengthAdjust="spacing">${value}</text>
  </g>
</svg>`
}

export async function generateBadge() {
  let data = { sessions: [] }
  try {
    if (await fs.pathExists(SESSIONS_FILE)) {
      data = await fs.readJson(SESSIONS_FILE)
    }
  } catch {
    // use defaults
  }

  const sessions = data.sessions || []
  const ratio = sessions.length > 0 ? computeLifetimeRatio(sessions) : '0:1'

  const svg = buildSvg(ratio)
  const outPath = join(process.cwd(), 'vibe-badge.svg')

  writeFileSync(outPath, svg, 'utf8')

  console.log(chalk.green('\n  Badge generated: vibe-badge.svg'))
  console.log(chalk.dim(`  Vibe ratio: ${ratio}`))
  console.log(chalk.dim('\n  Add to your README:\n'))
  console.log(chalk.white('  ![Vibe Ratio](vibe-badge.svg)\n'))
}
