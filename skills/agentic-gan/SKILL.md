---
name: agentic-gan
description: >
  Raise the quality of generated work with an adversarial loop of agents: a
  panel of critics with distinct real-audience personas judges every item, a
  separate writer rewrites what fails, fresh critics judge again, until a bar
  fixed in advance is met or the agreed number of rounds runs out. Use for large or subjective outputs where no
  deterministic test exists: game cards, quiz questions, UI copy, product
  descriptions, names and slogans, prompts, lesson material, synthetic data,
  a single important text. Trigger on "agentic GAN", "critics and rewriter",
  "judge panel", "iterate until it's good", "review them one by one with
  personas". Do not use when a test, type check or linter can decide pass or
  fail: run that instead.
license: CC-BY-4.0
metadata:
  author: Simone Elia (https://github.com/Simooo45)
---

# Agentic GAN

A generator and a jury play against each other. Nothing is trained: the name
borrows the shape of a GAN, not its maths. It is an evaluator-optimizer loop
with three things that are usually missing: several critics that stand for
real users, a pass rule written before anyone judges, and a final check by a
judge the writer never saw.

**The loop stops at the quality threshold or at the round limit, whichever comes
first.** The threshold is a score from the critics; the limit is how many rounds
of rewriting the user is willing to run. Agree on both before the first verdict.

**It can cost a lot of tokens, and it pays back in quality.** Every round
launches several agents that read everything. Say so to the user before the
first launch, with the number of items and agents, and after each round report
the pass rate so they can see what the tokens are buying.

**Every critic starts from an empty context, every time.** New agent for each
critic in each round: never a fork of this conversation, never a follow-up
message to a critic that already judged, never the writer of the text. Whoever
has already read or written it is biased: they remember what was meant and
stop seeing what is on the page. The one exception is resuming a critic that
was cut off before finishing.

**You are the orchestrator. You never judge and never write items.** You set
the bar, launch agents, run scripts on their files and report. An
orchestrator that "just fixes a few" mixes its own taste, and its own
leniency, into the result.

**After the go-ahead the loop runs by itself.** Judging, handing the verdicts to
the writer, the rewrite and the next judging follow one another without the user
carrying anything across. Show progress each round, but do not wait for a reply.
Stop to ask only for a decision that is theirs: a stall, or the round limit.

## Roles

| Role | How many | Sees | Never sees |
|---|---|---|---|
| Orchestrator | 1 (you) | everything | |
| Critic | 3-5 personas, drawn from a pool (or fixed) | the rubric and the items | other scores, authorship, whether an item was rewritten |
| Writer | 1 per batch, kept for the whole run | failed items, scores, critic notes, constraints, titles already taken | the critics' persona files |
| Held-out critic | 1, only at the end | the rubric and a sample | everything from the loop |

## Which agent you are

This works in any coding agent that reads `SKILL.md` skills. It needs three
things, whatever your tool calls them:

- **A fresh context for each critic.** A subagent or task tool is the usual way.
  Without one, start each critic as a new non-interactive run of your own command
  line tool, passing the critic instructions as the prompt.
- **A writer you can come back to.** Send it a follow-up, or resume its session.
  If you can do neither, start a new writer each round and hand it the history.
- **Node.js** for the scripts. Their paths are relative to this skill's folder.

If you cannot give a critic a fresh context at all, say so and stop: judging in
your own context is grading your own work.

## Start with an interview: guide, don't just launch

It works on anything that can be judged: text, names, questions, designs you can
screenshot, prompts, data, a whole document. So nothing about the audience, the
bar or the budget can be assumed. **Never launch agents before the user has
agreed on how this run works.** Go step by step, say in one or two plain
sentences why each choice matters, and let the user correct you.

First infer what you can (read the material, the project, what the user already
said) and propose it as a draft; ask only what you cannot infer. Use plain
conversation for open questions (audience, complaint, taste). Use a structured
choice tool, if you have one, only for small closed sets, with your
recommendation first.

1. **What.** Which items, how many, what one unit is, what must not change, and
   whether the files are edited in place or delivered beside the originals.
2. **For whom, and what is wrong.** The audience and the complaint in their
   words. Ask for one or two examples they love and one or two they hate: they
   anchor the rubric and become the calibration items.
3. **Jury.** Propose a pool of personas to draw from each cycle (see Critics),
   one line each, listed by name, and the rubric axes. Let the user change
   them: they know their audience. With a narrow audience or a small run,
   propose a fixed jury instead and say why.
4. **Threshold.** The score that ends the loop. Offer concrete options, for
   example strict (every item passes, mean 8), standard (every item passes,
   mean 7, floor 5, recommended), or quick (90% pass).
5. **Rounds.** Ask after how many cycles to stop, even if the threshold is not
   met. One cycle is one rewrite plus its judging; the first judging of the
   originals does not count. Offer 3 (recommended), 1, 5, or no limit, and a
   token or time budget if they prefer to cap that.
6. **Cost.** Say items, agents per round and models, and that it can take many
   tokens. With a round limit, give the worst case for the whole run. Ask which
   model writes and which judges, if the user cares.
7. **Leftovers.** What to do with items that never pass: drop, replace, or keep
   the best and list them.

End by showing the contract in a few lines and ask for the go-ahead. If the user
says to decide yourself, or nobody can answer, take the recommended options,
state them, and proceed.

## Before the first agent: write the contract

Put these in one short file (`contract.md`) in a scratch directory.

1. **Item.** What one unit is, its id, and the fields that must not change.
2. **Audience and complaint.** Who consumes it, where, in what state (on a
   phone, in a noisy room, mid-exam). Quote the user's complaint literally:
   it is the thing the loop has to make go away.
3. **Rubric.** 2 or 3 axes, 0-10, each with anchors ("9: ... 7: ... 5: ...
   3: ..."). Separate the axis the complaint is about from general quality,
   or a charming but unusable item passes on average.
4. **Hard gates.** What a script can check: length, required words, duplicates,
   schema, category balance. Never spend a critic on these.
5. **Pass rule.** For the complaint axis use both a mean and a floor
   (`mean >= 7` and no critic below 5): one confused persona is a confused
   user. For the other axes a mean is enough. Decide before reading scores,
   and do not move it to make the numbers look better.
6. **Threshold for the whole set.** What ends the loop, for example "every item
   passes" or "95% pass and no item below 6". Ask the user, or propose one and
   say it.
7. **Round limit.** The number of cycles agreed in the interview, or "none", and
   any budget.

## Critics

Two kinds of critic do two different jobs, and text benefits from both:

- **Scorers** give numbers on the rubric. They drive the gate and measure
  progress.
- **Hunters** give no score, only defects: `item | "exact quote" | problem in
  one line | serious/medium/light`. They are the richest material for the
  writer. A high score does not mean a text is clear.

For short items (cards, names, questions) scorers with a note are enough. For
long ones (chapters, pages) add 3 hunters, and make every critic open one unit
at a time: told to read everything at once, they see less. A defect reported by
two or more gets fixed for sure; a language error gets fixed even if one saw it.

Personas are people, not virtues. "Judge clarity" gives bland agreement;
"Giada, 23, third drink, reads the card once" gives a verdict. For each:
who they are, how much attention they give, what annoys them, what they love.

Cover different failure modes, typically: the distracted user, the pedant who
checks that it makes sense, the one who only cares whether it is delightful,
and the newcomer. If two personas would always agree, keep one.

### A rotating jury (persona pool)

A writer can learn the taste of a fixed jury. With a **pool**, the jury changes
a little from cycle to cycle, so a rewrite has to work for the audience and not
for four particular people. This is the default.

**Keep the pool only slightly larger than the jury, and keep an overlap.** Change
one seat per cycle: if the whole jury changes, you cannot tell whether a score
moved because of the text or because of the readers, and the writer chases a new
taste every time. For 4 seats, 5-6 personas are enough: one per type (distracted,
pedant, delight, newcomer) plus one or two spares. Write them in `pool.tsv` as
`type<TAB>name<TAB>who they are`, agree it with the user, then draw before each
judging, passing the last draw from the second time on:

```
node scripts/report.mjs draw pool.tsv > draw1.tsv
node scripts/report.mjs draw pool.tsv draw1.tsv > draw2.tsv
```

Take the draw as it comes: choosing by hand brings your taste back in. Old and
new versions in the same batch get the same drawn jury. Keep one persona out of
the pool for the final audit. Tell the writer the types, not the names.

It is not always worth it. With a narrow audience (one examiner, one kind of
reader) extra personas are invented noise, and a small run gains little: keep
the jury fixed and say so. With rotation, pass rates from different cycles come
from different people, so read the trend with care and take the gain from the
final audit.

Critic instructions, in every launch:

- Read the rubric, then the items. **Judge every item one by one. No scripts,
  no sampling, no filling in defaults.**
- Use the whole scale.
- Output one line per item: `id<TAB>score1<TAB>score2<TAB>note`. A note of at
  most 8 words, only for low scores.
- Reply with the number of lines written, nothing else.
- Do not open other files, do not search the web, do not fix the text in your
  head, do not give the benefit of the doubt.

Use a new scratch folder or new file names every round, so no critic can come
across earlier verdicts.

Keep each critic's batch to a few hundred short items (fewer if long) so the
last one gets the same attention as the first. Critics write files; they do
not send scores back through the conversation.

**Calibrate before scaling** when the run is large: slip in a few items the
user already likes and a few they reported as bad. If the jury does not
separate them, fix the rubric or the personas, then start.

## Writer

A different agent from any critic, on the strongest model available. Give it:
the failed items with scores and notes, the contract, the hard gates, the list
of everything already taken (to avoid duplicates), and this rule:

> Edit when the idea is good and badly said. When the idea itself is the
> problem, throw it away and write a new one. A clean rewrite beats a patched
> wreck.

Also tell it what passes: the bar, and who is on the jury in one line each.
Ask for variety explicitly (openings, structure, themes); writers left alone
converge on one winning template.

**Keep the same writer from the first rewrite to the last.** Launch it once and
send each new round of verdicts to that same agent (a follow-up message): it
knows what it changed and why, so it does not undo a good choice or retry a
rejected one. Tell it which version was kept and why the other lost. It still
never sees the critics' persona files. Critics are the opposite: new every time.

Start a new writer when the old one cannot be resumed, its context is nearly
full, or it is stuck (see the stall rule). Then hand the new one the history:
each version tried, why it was written, and how it was judged.

## The loop

```
round 1: fresh critics judge every original; gate.mjs finds what fails
repeat until the threshold is met or the round limit is reached:
    the same writer rewrites what failed
    run the hard gates
    fresh critics judge old and new versions, mixed and unlabelled
    report.mjs keeps the better one and lists what still fails
```

**Mixing old and new is the default, because it works in most cases**, like real
and generated samples in a GAN: scores from the same critic in the same batch
compare better than scores from two different rounds. It costs one extra read
per rewritten item.

It does not fit everywhere, so decide for this run and say what you chose. It
may be wrong when seeing one version spoils the judgment of the other (a long
document, a puzzle or a joke that works only the first time), when there is no
old version to compare with (items written from scratch), when the old one
cannot be shown or run any more, or when reading both costs more than it is
worth. Then give old and new to separate fresh critics with the same persona,
or judge only the new ones, and treat small differences as noise.

```
node scripts/report.mjs blind previous.tsv rewritten.tsv round2/items.tsv round2-key.tsv
node scripts/report.mjs pick previous.tsv rewritten.tsv round2-key.tsv "<pass rule>" round2/votes-*.tsv --kept kept.tsv --failed failed.tsv
```

`previous.tsv` is the current version of the items (the originals, then the last
`kept.tsv`); `rewritten.tsv` holds only the ids the writer changed. Critics get
`items.tsv` and the rubric, never the key.

- Aggregate with the scripts, not by eye.
- Work from the critics' original files, point by point, never from a summary:
  summaries lose findings.
- **Never replace a version with a worse one.** A rewrite wins only if it does
  better than the old version.
- Items that pass are frozen. Re-judging them only adds noise. A long text that
  was changed anywhere is judged again.
- Writers must see why the previous rewrite failed, not only the new notes.

### At the round limit

Stop, even if items still fail. Do not start "one last round" on your own. Keep
the best version of each item, then run the final audit and the report as usual:
the user still gets before vs after. Say that the limit ended the run and not
the threshold, list what still fails and why, and ask whether to run more
rounds (how many), accept the result, or drop the failures. Extending the limit
is their decision, like lowering the bar.

With no limit, the stall rule below is what keeps the loop from running forever.

**When it stalls** (an item failed twice, or a round passes under a quarter of
what it tried), change the method, not the threshold: rewrite that item from a
new concept, give the writer 3 candidates per item and let the jury pick, or use
a stronger writer (with the history, as above). If it still cannot pass, or the problem is in the source
material, tell the user and ask: drop it, keep the best version, or relax the
bar. Lowering the bar is their decision, never yours.

Keep a status file (round out of the limit, pass rate, what is open) so a run interrupted by
usage limits can be resumed. Re-launch or resume only what did not finish.

## Final audit: before vs after

The writer has been optimising for these critics, so their approval is weak
evidence, and round 1 against the last round is not a fair comparison. Measure
the gain with a **held-out persona** (more than one if the budget allows) that
reads old and new versions mixed and unlabelled. Where mixing does not fit (see
The loop), split `audit/items.tsv` into an old and a new batch using the key,
one fresh critic each, and say in the report that they were judged apart.

**Keep an untouched copy of the originals before the first rewrite**, as
`original.tsv` (`id<TAB>text`, a literal `\n` for line breaks). At the end put
the delivered versions in `final.tsv` with the same ids, then:

```
node scripts/report.mjs blind original.tsv final.tsv audit/items.tsv key.tsv
```

Add `--sample 200` for large sets. Give the held-out critic only the rubric and
`audit/items.tsv`, never `key.tsv` or the other files. Then:

```
node scripts/report.mjs build original.tsv final.tsv key.tsv "<pass rule>" audit/votes-*.tsv
```

## Report

**End by showing before vs after, in the chat.** Put what `report.mjs
build` prints in your reply, as it is: pass rate and every axis before and after,
items better, unchanged and worse, the biggest gains and whatever got worse with
the critics' notes. Do not turn it into an artifact, a web page or a file the
user has to open. Take the numbers from the script, never from memory, and do
not leave out the items that got worse. If the audit shows no
gain, say so: the loop has been gaming its jury.

Then add what the script does not print: rounds, agents used, the pass rate of each
round, and what was dropped or left below the bar, with the reason. Scores apply
to the version the critics read: if something was changed after the audit, say
it was not re-read. No "all fixed" without checking point by point.

Agent juries are a filter, not the audience: they do not check facts against
sources unless told to, and high, similar scores do not replace the user reading
it. The real test is people using it.

## Traps

| Trap | Countermeasure |
|---|---|
| The author grades its own work | writer and critics are always separate agents |
| Scores bunch around 6-7 | anchored scale, "use the whole scale", calibration items |
| Longer sounds better to a model judge | length limit as a hard gate |
| Critics agree on everything | different failure modes; merge clones |
| The bar drifts | pass rule in `contract.md`, written first |
| Silent gaps (agent skipped lines) | `gate.mjs` lists ids with missing votes |
| Every item ends up sounding alike | ask for variety, check repeated openings by script |
| A critic remembers the last round | new agent every time, new files |
| Endless rounds | agreed round limit; stall rule: change method, then ask the user |

## gate.mjs

```
node scripts/gate.mjs items.tsv "c:mean>=7,min>=5;d:mean>=5.5" votes-*.tsv --out failed.tsv
```

`items.tsv` starts with the id in the first column. Axis names in the rule
match the vote columns in order. Each votes file is one critic (or one
critic's batch named `anything-<critic>-anything.tsv`, or just distinct files
for distinct critics over the same items). Failed items are written with their
scores and notes, ready to hand to the writer. Items with fewer votes than the
most-voted item are reported: relaunch that critic.

## Sources

- Anthropic, [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents), evaluator-optimizer workflow
- Madaan et al., [Self-Refine](https://arxiv.org/abs/2303.17651)
- Zheng et al., [Judging LLM-as-a-Judge](https://arxiv.org/abs/2306.05685): position, verbosity and self-preference biases
- Verga et al., [Replacing Judges with Juries](https://arxiv.org/abs/2404.18796)
