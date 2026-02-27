import { Command } from 'commander'
import { startSession } from './tracker.js'
import { showStats } from './stats.js'
import { generateBadge } from './badge.js'

const program = new Command()

program
  .name('vibe-coding')
  .description('Type English. Ship code. Track the ratio.')
  .version('1.0.0')

program
  .command('start')
  .description('Start a tracked vibe coding session (wraps claude)')
  .option('-d, --dir <path>', 'Project directory to watch', process.cwd())
  .action(async (opts) => {
    await startSession(opts.dir)
  })

program
  .command('stats')
  .description('Show session stats and lifetime vibe score')
  .action(async () => {
    await showStats()
  })

program
  .command('badge')
  .description('Generate an SVG badge from your lifetime ratio')
  .action(async () => {
    await generateBadge()
  })

export function run() {
  program.parse(process.argv)

  if (!process.argv.slice(2).length) {
    program.outputHelp()
  }
}
