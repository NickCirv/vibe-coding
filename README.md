![Banner](banner.svg)

# vibe-coding

> Type English. Ship code. Track the ratio.

Stop counting lines of code written. Start counting lines of English typed.

## Quick Start

```bash
# Start a tracked vibe coding session
npx vibe-coding start

# Check your stats
npx vibe-coding stats

# Generate a badge for your README
npx vibe-coding badge
```

## Your Vibe Score

After each session, you get your typing-to-code ratio:

```
Words typed:     43
Lines generated: 2,847
Ratio:           66:1 🔥
```

That means for every word you typed, Claude generated 66 lines of production code.

## The Badge

Add to your README:

![Vibe Ratio](https://img.shields.io/badge/vibe_ratio-66:1-brightgreen)

```markdown
![Vibe Ratio](vibe-badge.svg)
```

## How It Works

`vibe-coding start` wraps a Claude Code session and tracks two things simultaneously:

1. **Words typed** — every line you send to Claude counts
2. **Lines generated** — watches the file system and reads `git diff --stat` after each change

At the end of the session, your stats are saved to `~/.vibe-coding/sessions.json`.

## What Counts

- **Words typed:** Your English instructions to Claude
- **Lines generated:** Actual code changes tracked via git diff
- **Time saved:** Estimated vs manual coding (~40 lines/hour baseline)

## Stats Dashboard

```
╭───────────────────────────────────────╮
│         VIBE CODING STATS             │
├───────────────────────────────────────┤
│  Latest Session  2026-02-27           │
│  Words typed:        43               │
│  Lines generated:    2,847            │
│  Ratio:              66:1 🔥          │
│  Duration:           47m              │
│  Files changed:      12               │
├───────────────────────────────────────┤
│  All Time                             │
│  Total sessions:     23               │
│  Total words:        891              │
│  Total lines:        47,293           │
│  Lifetime ratio:     53:1             │
│  Time saved:         ~1,182 hours     │
╰───────────────────────────────────────╯
```

## Ratio Scale

| Ratio | Rating |
|-------|--------|
| 50:1+ | Green — peak vibe |
| 20:1–49:1 | Yellow — solid |
| <20:1 | White — keep vibing |

## Requirements

- [Claude Code](https://claude.ai/code) installed (`claude` in PATH)
- Git repo in your project directory (for diff tracking)

## Related

- [100x-dev](https://github.com/NickCirv/100x-dev) — Full velocity dashboard
- [one-prompt-saas](https://github.com/NickCirv/one-prompt-saas) — Ultimate vibe coding flex

## License

MIT — NickCirv
