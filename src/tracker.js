import { spawn, execFileSync } from 'child_process'
import { watch } from 'fs'
import { homedir } from 'os'
import { join } from 'path'
import fs from 'fs-extra'
import chalk from 'chalk'

const DATA_DIR = join(homedir(), '.vibe-coding')
const SESSIONS_FILE = join(DATA_DIR, 'sessions.json')

async function loadSessions() {
  await fs.ensureDir(DATA_DIR)
  if (!(await fs.pathExists(SESSIONS_FILE))) {
    await fs.writeJson(SESSIONS_FILE, { sessions: [] }, { spaces: 2 })
  }
  return fs.readJson(SESSIONS_FILE)
}

async function saveSession(session) {
  const data = await loadSessions()
  data.sessions.push(session)
  await fs.writeJson(SESSIONS_FILE, data, { spaces: 2 })
}

function countLinesFromGitDiff(dir) {
  try {
    const output = execFileSync('git', ['diff', '--stat', 'HEAD'], {
      cwd: dir,
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe']
    })
    const match = output.match(/(\d+) insertion/)
    return match ? parseInt(match[1], 10) : 0
  } catch {
    return 0
  }
}

function getFilesChanged(dir) {
  try {
    const output = execFileSync('git', ['diff', '--name-only', 'HEAD'], {
      cwd: dir,
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe']
    })
    return output.trim().split('\n').filter(Boolean).length
  } catch {
    return 0
  }
}

function formatRatio(words, lines) {
  if (words === 0) return '0:1'
  const r = Math.round(lines / words)
  return `${r}:1`
}

function formatDuration(ms) {
  const m = Math.round(ms / 60000)
  if (m < 60) return `${m}m`
  const h = Math.floor(m / 60)
  const rem = m % 60
  return rem > 0 ? `${h}h ${rem}m` : `${h}h`
}

export async function startSession(projectDir) {
  console.log(chalk.cyan('\n  vibe-coding session starting...\n'))
  console.log(chalk.dim(`  Watching: ${projectDir}`))
  console.log(chalk.dim('  Tracking your words. Claude handles the rest.\n'))

  const startTime = Date.now()
  let wordsTyped = 0
  let linesGenerated = 0
  const changeDebounces = new Map()

  // Watch file system for code changes
  const watcher = watch(projectDir, { recursive: true }, (event, filename) => {
    if (!filename) return
    if (filename.includes('node_modules') || filename.includes('.git')) return

    const key = filename
    if (changeDebounces.has(key)) clearTimeout(changeDebounces.get(key))

    changeDebounces.set(key, setTimeout(() => {
      const added = countLinesFromGitDiff(projectDir)
      if (added > linesGenerated) {
        linesGenerated = added
      }
      changeDebounces.delete(key)
    }, 800))
  })

  // Spawn claude
  const claude = spawn('claude', [], {
    stdio: ['pipe', 'pipe', 'inherit']
  })

  // Track stdin — count words user types
  process.stdin.setRawMode(false)
  process.stdin.resume()
  process.stdin.setEncoding('utf8')

  process.stdin.on('data', (chunk) => {
    const text = chunk.toString()
    const words = text.trim().split(/\s+/).filter(Boolean).length
    if (words > 0) wordsTyped += words
    claude.stdin.write(chunk)
  })

  // Pipe claude output to user
  claude.stdout.on('data', (chunk) => {
    process.stdout.write(chunk)
  })

  claude.on('close', async () => {
    watcher.close()
    process.stdin.pause()

    const duration = Date.now() - startTime
    const filesChanged = getFilesChanged(projectDir)
    const finalLines = Math.max(linesGenerated, countLinesFromGitDiff(projectDir))

    const session = {
      date: new Date().toISOString().split('T')[0],
      wordsTyped,
      linesGenerated: finalLines,
      ratio: formatRatio(wordsTyped, finalLines),
      duration: formatDuration(duration),
      filesChanged
    }

    await saveSession(session)

    console.log(chalk.cyan('\n\n  Session saved.'))
    console.log(chalk.dim(`  Words: ${wordsTyped} | Lines: ${finalLines} | Ratio: ${session.ratio} | Time: ${session.duration}\n`))
    console.log(chalk.dim('  Run `vibe-coding stats` to see your full dashboard.\n'))

    process.exit(0)
  })

  claude.on('error', () => {
    console.error(chalk.red('\n  Could not start claude. Make sure Claude Code is installed: https://claude.ai/code\n'))
    watcher.close()
    process.exit(1)
  })
}
