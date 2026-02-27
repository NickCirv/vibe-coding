import { homedir } from 'os'
import { join } from 'path'
import fs from 'fs-extra'
import chalk from 'chalk'

const SESSIONS_FILE = join(homedir(), '.vibe-coding', 'sessions.json')

function ratioColor(ratioStr) {
  const n = parseInt(ratioStr, 10)
  if (n >= 50) return chalk.green
  if (n >= 20) return chalk.yellow
  return chalk.white
}

function fmt(n) {
  return n.toLocaleString()
}

function computeLifetimeRatio(sessions) {
  const totalWords = sessions.reduce((a, s) => a + (s.wordsTyped || 0), 0)
  const totalLines = sessions.reduce((a, s) => a + (s.linesGenerated || 0), 0)
  if (totalWords === 0) return '0:1'
  return `${Math.round(totalLines / totalWords)}:1`
}

function estimateTimeSaved(totalLines) {
  // Average dev types ~40 lines/hour manually
  const hours = Math.round(totalLines / 40)
  return `~${fmt(hours)} hours`
}

function box(lines, width = 39) {
  const top = chalk.dim('╭' + '─'.repeat(width) + '╮')
  const bottom = chalk.dim('╰' + '─'.repeat(width) + '╯')
  const mid = chalk.dim('├' + '─'.repeat(width) + '┤')
  const row = (content) => chalk.dim('│') + content + chalk.dim('│')

  const pad = (str, len) => {
    const visible = str.replace(/\u001b\[[0-9;]*m/g, '')
    return str + ' '.repeat(Math.max(0, len - visible.length))
  }

  const formatted = lines.map((l) => {
    if (l === '---') return mid
    return row(pad('  ' + l, width))
  })

  return [top, ...formatted, bottom].join('\n')
}

export async function showStats() {
  let data = { sessions: [] }
  try {
    if (await fs.pathExists(SESSIONS_FILE)) {
      data = await fs.readJson(SESSIONS_FILE)
    }
  } catch {
    // no sessions yet
  }

  const sessions = data.sessions || []

  if (sessions.length === 0) {
    console.log(chalk.dim('\n  No sessions yet. Run `vibe-coding start` to begin.\n'))
    return
  }

  const latest = sessions[sessions.length - 1]
  const totalWords = sessions.reduce((a, s) => a + (s.wordsTyped || 0), 0)
  const totalLines = sessions.reduce((a, s) => a + (s.linesGenerated || 0), 0)
  const lifetimeRatio = computeLifetimeRatio(sessions)
  const lRatioN = parseInt(lifetimeRatio, 10)
  const latestRatioN = parseInt(latest.ratio, 10)

  const output = box([
    chalk.bold.white('VIBE CODING STATS'),
    '---',
    chalk.dim('Latest Session') + (latest.date ? chalk.dim('  ' + latest.date) : ''),
    `Words typed:        ${chalk.white(fmt(latest.wordsTyped || 0))}`,
    `Lines generated:    ${chalk.white(fmt(latest.linesGenerated || 0))}`,
    `Ratio:              ${ratioColor(latestRatioN)(latest.ratio)} ${latestRatioN >= 50 ? chalk.red('🔥') : ''}`.trim(),
    `Duration:           ${chalk.white(latest.duration || '—')}`,
    `Files changed:      ${chalk.white(fmt(latest.filesChanged || 0))}`,
    '---',
    chalk.dim('All Time'),
    `Total sessions:     ${chalk.white(fmt(sessions.length))}`,
    `Total words:        ${chalk.white(fmt(totalWords))}`,
    `Total lines:        ${chalk.white(fmt(totalLines))}`,
    `Lifetime ratio:     ${ratioColor(lRatioN)(lifetimeRatio)}`,
    `Time saved:         ${chalk.green(estimateTimeSaved(totalLines))}`,
  ])

  console.log('\n' + output + '\n')
}
