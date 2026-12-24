<p align="center">
  <img src="assets/logo.svg" width="240" alt="Agentic GAN logo: a pencil and a magnifying glass chase each other around a page">
</p>

<h1 align="center">Agentic GAN</h1>

<p align="center"><em>AI critics score your work, an AI writer fixes it, and new critics check again. Automatically.</em></p>

<p align="center">
  <img src="https://img.shields.io/github/license/Simooo45/agentic-gan?style=flat-square&color=111111&cacheSeconds=3600" alt="License">
  <img src="https://img.shields.io/badge/claude%20code-plugin-111111?style=flat-square" alt="Claude Code plugin">
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#what-you-can-use-it-on">Uses</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#real-results">Results</a> ·
  <a href="#cost-and-limits">Cost</a>
</p>

You ask an AI to make something better. It gives you a new version and says it is
great. Is it? AI judges can
[favour their own work](https://arxiv.org/abs/2306.05685). Code has tests to settle
the question. A name, a screen design or a prompt does not.

**Agentic GAN gives that work a jury, and acts on the verdict.** Several AI critics
score it, each playing a different person who matters for your work. A separate AI
writer improves what fails. New critics score the old and new versions, and the better
one stays.

**This is not just a review: the whole loop is automatic.** You say yes once. Then
the scores and comments go straight to the writer, and its new version goes straight
to new critics. You copy nothing. It stops when the work reaches your target, when it
gets stuck, or after the maximum number of cycles you set.

**It is optimised for [batch processing](#built-for-batches):** hundreds of items
improved in one run, not one chat for each.

It is a plugin for Claude Code, and a skill you can copy into
[Codex, Gemini CLI, GitHub Copilot or Cursor](#other-coding-agents).

| | "Make it better" | Agentic GAN |
|---|---|---|
| **Who judges?** | Often the same chat that made it | Critics that did not make it |
| **Who does the next round?** | You ask again, every time | It continues by itself |
| **What do you get?** | A different version | The best version, scores before and after, and a list of what still fails |

## Quick start

You need [Node.js](https://nodejs.org) for the scoring scripts.

### Claude Code

Send these commands as **two separate messages**:

```
/plugin marketplace add Simooo45/agentic-gan
```
```
/plugin install agentic-gan@agentic-gan
```

### Other coding agents

Download this repo and copy the folder `skills/agentic-gan` into:

- `~/.agents/skills/` for Codex, Gemini CLI and GitHub Copilot
- `~/.cursor/skills/` for Cursor
- `~/.claude/skills/` for Claude Code without the plugin

**The skill has only been run on Claude Code.** The other paths come from the
documentation of those tools.

### Your first run

Take one small thing you are not happy with, and say why:

> "The settings screen of my app feels confusing. Run Agentic GAN on it, one cycle."

The agent asks a few questions, then suggests the critics, the target score and the
number of cycles. Change what you want, then say yes.

## What you can use it on

Anything people can judge and a test cannot, from one item to a large set:

| Your work | What you could say |
|---|---|
| Designs, judged from screenshots | "These three screens look messy." |
| Names and slogans | "All the names I have for my app are boring." |
| Prompts | "This support prompt gives cold answers." |
| Invented test data | "These fake customers all look the same." |
| Questions, lessons, app text | "These exam questions feel weak." |
| One important document | "I am not convinced by this proposal." |

**Do not use it** when a test can tell you if the work is correct.

## Built for batches

In computing, a **batch** is a group of items that are processed together, in one run,
instead of one at a time. Here the items can be flashcards, quiz questions, product
descriptions or the sections of a long document.

Say you have 300 product descriptions. You do not paste them into a chat one by one.
You start one run, and each cycle works like this:

1. **Critics read the whole batch.** Each critic scores every item separately, in one
   session that can take a few hundred short items.
2. **The items are sorted by score.** Those that reach your target are finished. They
   are not touched again.
3. **The writer rewrites only the rest**, all together, so it can also see when too
   many items sound the same.
4. **New critics check the rewritten items** against the old ones. For each item, the
   better version stays.

So the batch gets smaller at every cycle, and so does the work. You do not need a new
group of critics for every item. At the end you get one report for the whole set, with
the items that still fail listed.

## How it works

<p align="center"><img src="assets/loop.svg" width="830" alt="You agree on the rules. Then an automatic loop: critics score, the writer improves, new critics compare old and new blind, and the best version stays. At the end, an outside check and a report."></p>

The loop stops at your target score or after your maximum number of cycles.

- **You set the target.** It is written down before anyone judges, and only you
  can lower it later.
- **Critics are new in every cycle.** Each one is a separate AI session with
  an empty memory, so nobody remembers the previous version. Most of the roles
  they play stay, but by default one is replaced each time.
- **An outside critic checks the result.** It was never on the jury. If nothing
  improved, the report says so.

### An example with scores

The work is the settings screen of a family app. One of the four critics plays
"Rosa, 71, afraid of pressing the wrong button". The target is an average of at
least 7, with no score below 5.

| | Other critics | Rosa | Average | Result |
|---|---|---|---|---|
| **Original screen** | 9, 8, 7 | **4** | 7 | **Fails.** Rosa cannot find how to turn off notifications |
| **Cycle 1:** the writer moves that setting to the top | 8, 8, 8 | **8** | 8 | **Passes.** It also beats the old screen, which the same new critics scored too |

The name comes from GANs, where one AI creates and another judges. Here, no model is
trained.

## Real results

Two projects so far: a set of flashcards and an article.
At the end, new critics scored the old and new versions together, without knowing
which was which.

**About 1,800 flashcards that people found confusing.** The first four critics
rejected 968 of them. In six cycles, 955 were rewritten. Then two new critics checked
223 cards for how clear and how interesting they were:

| Final check on 223 cards | Before | After |
|---|---|---|
| Cards that passed | 24% | 72% |
| Clarity (0-10) | 7.0 | 8.0 |

**An article with about 50 sections.** Three new critics scored only the writing
style, and every section improved:

| Final check on the article | Before | After |
|---|---|---|
| Average score (1-10) | 5.5 | 8.3 |
| Sections with an average of 7 or more | 4% | 100% |

## Cost and limits

> [!WARNING]
> Many AI sessions read your work in every cycle, so a run can use a lot of tokens. Start
> small and set a maximum number of cycles.

A small run with four critics needs one writer and:

- **1 cycle:** 9 critics (4 at the start, 4 in the cycle, 1 at the end).
- **3 cycles:** 17 critics (4 more for each extra cycle).

Long documents and large sets need more. You can also choose not to set a maximum. If
the work stops improving, the skill tries a different method, then asks you what to do.

Critics check facts only if you ask them to.

## What is in the repo

- [`SKILL.md`](skills/agentic-gan/SKILL.md): the complete method.
- [`gate.mjs`](skills/agentic-gan/scripts/gate.mjs): decides which items pass.
- [`report.mjs`](skills/agentic-gan/scripts/report.mjs): draws the critics for
  each cycle, hides which version is new, keeps the better one and writes the
  report.

To test the scripts:

```bash
node skills/agentic-gan/scripts/gate.mjs --selftest
node skills/agentic-gan/scripts/report.mjs --selftest
```

The design is based on the evaluator-optimizer method in
[Building effective agents](https://www.anthropic.com/engineering/building-effective-agents),
and on the papers
[Self-Refine](https://arxiv.org/abs/2303.17651),
[Judging LLM-as-a-Judge](https://arxiv.org/abs/2306.05685) and
[Replacing Judges with Juries](https://arxiv.org/abs/2404.18796).

## License

[CC BY 4.0](LICENSE) (see [NOTICE](NOTICE)), (c) 2026
[Simone Elia](https://github.com/Simooo45). You can use it, change it and sell
what you create with it. If you share the skill, credit me and say
if you changed it:

> Agentic GAN by Simone Elia, https://github.com/Simooo45/agentic-gan, CC BY 4.0
