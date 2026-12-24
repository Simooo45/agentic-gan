#!/usr/bin/env node
// Agentic GAN, before/after report. (c) 2026 Simone Elia, CC BY 4.0, https://github.com/Simooo45/agentic-gan
//
//   node report.mjs draw  pool.tsv [last-draw.tsv]   (one persona per type: type<TAB>name<TAB>description;
//                                                     with the last draw, only one seat changes)
//   node report.mjs blind old.tsv new.tsv audit.tsv key.tsv [--sample N]
//   node report.mjs pick  old.tsv new.tsv key.tsv "rule" votes.tsv... --kept kept.tsv --failed failed.tsv
//   node report.mjs build original.tsv final.tsv key.tsv "rule" votes.tsv...
//   node report.mjs --selftest
//
// blind: mixes old and new versions, unlabelled, into audit.tsv for fresh critics.
// pick: after a round, keeps the better version of each item and lists what still fails.
// build: prints the final before/after report as markdown, for the chat.
// Keep key.tsv away from the critics.
// Items: id<TAB>text (more columns are fine; a literal \n in the text is a line break).
import assert from 'node:assert'
import fs from 'node:fs'
import path from 'node:path'
import { gate, mean, parseRule, parseVotes, rows } from './gate.mjs'

const versions = (tsv) => new Map(rows(tsv).map(([id, ...rest]) => [id, rest.join('\t')]))

export function blind(original, final, sample = Infinity, random = Math.random) {
  const before = versions(original), after = versions(final)
  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  const ids = shuffle([...before.keys()].filter((id) => after.has(id))).slice(0, sample)
  // An untouched item is judged once and counted on both sides.
  const entries = shuffle(ids.flatMap((id) => before.get(id) === after.get(id)
    ? [{ id, side: 'both', text: before.get(id) }]
    : [{ id, side: 'before', text: before.get(id) }, { id, side: 'after', text: after.get(id) }]))
  return {
    audit: entries.map((e, i) => `x${i + 1}\t${e.text}\n`).join(''),
    key: entries.map((e, i) => `x${i + 1}\t${e.id}\t${e.side}\n`).join(''),
  }
}

export function compare(original, final, key, rule, votes) {
  const axes = parseRule(rule), before = versions(original), after = versions(final)
  const list = rows(key)
  const verdict = gate(list.map(([x]) => x).join('\n'), rule, votes)
  if (verdict.missing.length) throw new Error(`Missing votes for ${verdict.missing.join(' ')}: relaunch that critic`)
  const passed = new Set(verdict.passed.map((r) => r.split('\t')[0]))
  const byId = parseVotes(axes, votes)
  const items = new Map()
  for (const [x, id, side] of list) {
    const got = byId.get(x)
    const judged = {
      scores: axes.map((_, i) => mean(got.map((v) => v.scores[i]))),
      pass: passed.has(x),
      notes: got.filter((v) => v.note).map((v) => v.note),
    }
    if (!items.has(id)) items.set(id, { id })
    for (const s of side === 'both' ? ['before', 'after'] : [side])
      items.get(id)[s] = { ...judged, text: (s === 'before' ? before : after).get(id) }
  }
  const pairs = [...items.values()].map((p) => ({ ...p, delta: mean(p.after.scores) - mean(p.before.scores) }))
  if (!pairs.length) throw new Error('Nothing to compare')
  const side = (s) => ({
    pass: (100 * pairs.filter((p) => p[s].pass).length) / pairs.length,
    scores: axes.map((_, i) => mean(pairs.map((p) => p[s].scores[i]))),
  })
  return {
    axes: axes.map((a) => a.name), pairs, critics: verdict.critics,
    before: side('before'), after: side('after'),
    better: pairs.filter((p) => p.delta > 0).length,
    worse: pairs.filter((p) => p.delta < 0).length,
    dropped: [...before.keys()].filter((id) => !after.has(id)),
    added: [...after.keys()].filter((id) => !before.has(id)),
  }
}

/** One persona per type. Given the last jury, only one seat changes, so cycles stay comparable. */
export function draw(pool, last = '', random = Math.random) {
  const types = new Map()
  for (const [type, ...persona] of rows(pool)) types.set(type, [...(types.get(type) ?? []), persona.join('\t')])
  const any = (a) => a[Math.floor(random() * a.length)]
  const seats = new Map(rows(last).map(([type, ...persona]) => [type, persona.join('\t')]))
  const open = [...seats.keys()].filter((type) => types.get(type)?.some((p) => p !== seats.get(type)))
  const swap = any(open)
  return [...types].map(([type, all]) => {
    const seat = seats.get(type)
    if (type === swap) return `${type}\t${any(all.filter((p) => p !== seat))}\n`
    return `${type}\t${all.includes(seat) ? seat : any(all)}\n`
  }).join('')
}

/** After a round: a rewrite replaces the old version only if it does better. */
export function pick(previous, r) {
  const kept = versions(previous), failed = []
  for (const p of r.pairs) {
    const wins = p.after.pass === p.before.pass ? p.delta > 0 : p.after.pass
    const best = wins ? p.after : p.before
    kept.set(p.id, best.text)
    if (!best.pass)
      failed.push([p.id, best.text, r.axes.map((a, i) => `${a} ${best.scores[i].toFixed(1)}`).join(', '), best.notes.join('; '),
        wins ? '' : `rejected rewrite: ${p.after.text} (${p.after.notes.join('; ')})`].join('\t'))
  }
  const tsv = (lines) => lines.map((l) => `${l}\n`).join('')
  return { kept: tsv([...kept].map(([id, text]) => `${id}\t${text}`)), failed: tsv(failed) }
}

const signed = (n, unit = '') => `${n > 0 ? '+' : ''}${n.toFixed(1)}${unit}`
const quote = (text) => text.replace(/\\n/g, '\n').replace(/\t/g, ' · ').split('\n').map((l) => `> ${l}`).join('\n')

export function markdown(r) {
  const metrics = [
    ['Pass rate', r.before.pass, r.after.pass, '%'],
    ...r.axes.map((name, i) => [name, r.before.scores[i], r.after.scores[i], '']),
  ]
  const version = (label, v) =>
    `${label} (${v.scores.map((s, i) => `${r.axes[i]} ${s.toFixed(1)}`).join(', ')})\n${quote(v.text)}${v.notes.length ? `\n\nCritics: ${v.notes.join('; ')}` : ''}`
  const section = (title, list) => (list.length
    ? [`### ${title}`, ...list.map((p) => `**${p.id}** ${signed(p.delta)}\n\n${version('Before', p.before)}\n\n${version('After', p.after)}`)]
    : [])
  const sorted = [...r.pairs].sort((x, y) => y.delta - x.delta)
  return [
    [
      `| Blind audit (${r.pairs.length} items, ${r.critics} critic votes each) | Before | After | Change |`,
      '|---|---|---|---|',
      ...metrics.map(([name, b, a, unit]) =>
        `| ${name} | ${b.toFixed(1)}${unit} | ${a.toFixed(1)}${unit} | ${signed(a - b, unit ? ' pt' : '')} |`),
    ].join('\n'),
    `Better ${r.better}, unchanged ${r.pairs.length - r.better - r.worse}, worse ${r.worse}. Dropped ${r.dropped.length}, added ${r.added.length} (not in the figures above).`,
    ...section('Biggest gains', sorted.filter((p) => p.delta > 0).slice(0, 3)),
    ...section('Got worse', sorted.filter((p) => p.delta < 0).reverse().slice(0, 5)),
  ].join('\n\n')
}

function selftest() {
  assert.equal(draw('pedant\tAda\nfun\tBo\nfun\tCy', '', () => 0.9), 'pedant\tAda\nfun\tCy\n')
  const two = 'a\tA1\na\tA2\nb\tB1\nb\tB2'
  assert.equal(draw(two, 'a\tA1\nb\tB1', () => 0), 'a\tA2\nb\tB1\n') // one seat changes, one stays
  const original = 'a\told <b>\nb\tsame\nc\tgone', final = 'a\tnew\nb\tsame'
  const { audit, key } = blind(original, final)
  assert.equal(rows(audit).length, 3) // a twice, b once
  const score = new Map([['old <b>', 4], ['new', 9], ['same', 8]])
  const text = rows(audit).map(([x, t]) => `${x}\t${score.get(t)}`).join('\n')
  const r = compare(original, final, key, 'c:mean>=7', [{ critic: 'h', text }])
  assert.equal(r.before.pass, 50)
  assert.equal(r.after.pass, 100)
  assert.deepEqual([r.before.scores[0], r.after.scores[0], r.better, r.worse], [6, 8.5, 1, 0])
  assert.deepEqual(r.dropped, ['c'])
  assert.match(markdown(r), /> old <b>/)
  assert.equal(pick(original, r).kept, 'a\tnew\nb\tsame\nc\tgone\n')
  assert.equal(pick(original, r).failed, '')
  const worse = compare(original, final, key, 'c:mean>=9', [{ critic: 'h', text: text.replace(/\t9/, '\t2') }])
  assert.match(pick(original, worse).kept, /a\told <b>/)
  assert.match(pick(original, worse).failed, /rejected rewrite: new/)
  assert.throws(() => compare(original, final, key, 'c:mean>=7', [{ critic: 'h', text: 'x1\t5' }]), /Missing/)
  console.log('ok')
}

function main([command, ...argv]) {
  if (command === '--selftest') return selftest()
  const flag = (name) => {
    const at = argv.indexOf(name)
    return at >= 0 ? argv.splice(at, 2)[1] : null
  }
  const sample = flag('--sample'), keptFile = flag('--kept'), failedFile = flag('--failed')
  const read = (f) => fs.readFileSync(f, 'utf8')
  if (command === 'draw' && (argv.length === 1 || argv.length === 2))
    return process.stdout.write(draw(read(argv[0]), argv[1] ? read(argv[1]) : ''))
  if (command === 'blind' && argv.length === 4) {
    const [original, final, auditFile, keyFile] = argv
    const { audit, key } = blind(read(original), read(final), sample ? Number(sample) : undefined)
    for (const f of [auditFile, keyFile]) fs.mkdirSync(path.dirname(f), { recursive: true })
    fs.writeFileSync(auditFile, audit)
    fs.writeFileSync(keyFile, key)
    return console.log(`${rows(audit).length} versions to judge`)
  }
  if ((command === 'build' || (command === 'pick' && keptFile && failedFile)) && argv.length >= 5) {
    const [original, final, key, rule, ...files] = argv
    const votes = files.map((f) => ({ critic: path.basename(f, path.extname(f)), text: read(f) }))
    const r = compare(read(original), read(final), read(key), rule, votes)
    if (command === 'build') return console.log(markdown(r))
    const { kept, failed } = pick(read(original), r)
    fs.writeFileSync(keptFile, kept)
    fs.writeFileSync(failedFile, failed)
    return console.log(`rewrites better ${r.better}, not better ${r.pairs.length - r.better}; still failing ${rows(failed).length}`)
  }
  throw new Error('Usage: see the top of report.mjs')
}

if (path.basename(process.argv[1] ?? '') === 'report.mjs') main(process.argv.slice(2))
