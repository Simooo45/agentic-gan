#!/usr/bin/env node
// Agentic GAN, pass rule. (c) 2026 Simone Elia, CC BY 4.0, https://github.com/Simooo45/agentic-gan
//
//   node gate.mjs items.tsv "c:mean>=7,min>=5;d:mean>=5.5" votes1.tsv votes2.tsv ... [--out failed.tsv]
//   node gate.mjs --selftest
//
// Votes: id<TAB>score per axis, in the order of the rule<TAB>optional note.
// One critic's vote per id per file: a file is one critic's batch.
import assert from 'node:assert'
import fs from 'node:fs'
import path from 'node:path'

export const rows = (text) => text.split(/\r?\n/).filter((l) => l.trim()).map((l) => l.split('\t'))
export const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length

export function parseRule(rule) {
  return rule.split(';').map((part) => {
    const [name, conditions] = part.split(':')
    return {
      name: name.trim(),
      checks: conditions.split(',').map((c) => {
        const m = c.trim().match(/^(mean|min)>=(\d+(\.\d+)?)$/)
        if (!m) throw new Error(`Bad condition "${c}" (use mean>=N or min>=N)`)
        return { stat: m[1], at: Number(m[2]) }
      }),
    }
  })
}

/** id -> one { critic, scores, note } per critic vote. */
export function parseVotes(axes, votes) {
  const byId = new Map()
  for (const { critic, text } of votes)
    for (const [id, ...rest] of rows(text)) {
      const scores = axes.map((_, i) => Number(rest[i]))
      // A header or a malformed line is not a vote.
      if (axes.some((_, i) => !rest[i]?.trim()) || scores.some((s) => Number.isNaN(s) || s < 0 || s > 10)) continue
      if (!byId.has(id)) byId.set(id, [])
      byId.get(id).push({ critic, scores, note: rest[axes.length]?.trim() })
    }
  return byId
}

/** items: TSV text; votes: [{ critic, text }]. */
export function gate(items, rule, votes) {
  const axes = parseRule(rule)
  const byId = parseVotes(axes, votes)
  const expected = Math.max(0, ...[...byId.values()].map((v) => v.length))
  const passed = [], failed = [], missing = []
  for (const row of rows(items)) {
    const got = byId.get(row[0]) ?? []
    if (got.length < expected || !got.length) {
      missing.push(row[0])
      continue
    }
    let ok = true
    const summary = axes.map((axis, i) => {
      const values = got.map((v) => v.scores[i])
      const stats = { mean: mean(values), min: Math.min(...values) }
      ok &&= axis.checks.every((c) => stats[c.stat] >= c.at)
      return `${axis.name} ${stats.mean.toFixed(1)} (min ${stats.min})`
    })
    const notes = got.filter((v) => v.note).map((v) => `${v.critic}: ${v.note}`).join('; ')
    ;(ok ? passed : failed).push([...row, summary.join(', '), notes].join('\t'))
  }
  return { passed, failed, missing, critics: expected }
}

function selftest() {
  const votes = [
    { critic: 'a', text: 'id\tc\td\n1\t9\t8\n2\t9\t9\tfine\n3\t8\t8' },
    { critic: 'b', text: '1\t7\t6\n2\t4\t9\tlost me' },
  ]
  const r = gate('1\tone\n2\ttwo\n3\tthree', 'c:mean>=6,min>=5;d:mean>=5', votes)
  assert.equal(r.passed.length, 1)
  assert.equal(r.failed.length, 1) // mean 6.5 passes, the floor does not
  assert.match(r.failed[0], /b: lost me/)
  assert.deepEqual(r.missing, ['3'])
  console.log('ok')
}

function main(argv) {
  if (argv[0] === '--selftest') return selftest()
  const at = argv.indexOf('--out')
  const out = at >= 0 ? argv.splice(at, 2)[1] : null
  const [items, rule, ...files] = argv
  if (!files.length) throw new Error('Usage: gate.mjs items.tsv "rule" votes.tsv... [--out failed.tsv]')
  const votes = files.map((f) => ({ critic: path.basename(f, path.extname(f)), text: fs.readFileSync(f, 'utf8') }))
  const r = gate(fs.readFileSync(items, 'utf8'), rule, votes)
  const total = r.passed.length + r.failed.length
  console.log(`votes per item: ${r.critics}`)
  console.log(`passed ${r.passed.length}/${total} (${total ? Math.round((100 * r.passed.length) / total) : 0}%), failed ${r.failed.length}`)
  if (r.missing.length) console.log(`MISSING VOTES for ${r.missing.length} items: ${r.missing.slice(0, 20).join(' ')}`)
  if (out) fs.writeFileSync(out, r.failed.join('\n') + '\n')
  // Missing votes are not a result: do not let a script carry on as if they were.
  if (r.missing.length) process.exitCode = 1
}

// report.mjs imports the functions above: run the CLI only when called directly.
if (path.basename(process.argv[1] ?? '') === 'gate.mjs') main(process.argv.slice(2))
