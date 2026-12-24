<p align="center">
  <img src="assets/logo.svg" width="240" alt="Agentic GAN logo: a pencil and a magnifying glass chase each other around a page">
</p>

<h1 align="center">Agentic GAN</h1>

<p align="center"><em>One agent writes, a jury of different users judges, until the result is good enough for you.</em></p>

<p align="center">
  <img src="https://img.shields.io/github/license/Simooo45/agentic-gan?style=flat-square&color=111111&cacheSeconds=3600" alt="License">
  <img src="https://img.shields.io/badge/claude%20code-plugin-111111?style=flat-square" alt="Claude Code plugin">
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#what-a-run-looks-like">Example</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#you-decide-when-it-stops">Stopping</a>
</p>

When you ask an AI model to judge its own work, it usually likes it. **With
Agentic GAN, the author does not give the score.** Other agents, the critics, act
like your real users and judge every item. A different agent rewrites the items
that fail, and then new critics judge them again. These new critics have never
seen the text before. At the end, you can see in numbers what really got better.

I created it to fix a set of about 1,800 flashcards that people found confusing.
The first group of four critics rejected 968 of them.
[See the results](#real-results).

## Quick start

In Claude Code, send these as **two separate messages**:

```
/plugin marketplace add Simooo45/agentic-gan
```
```
/plugin install agentic-gan@agentic-gan
```

Then explain what is wrong:

> "These exam questions feel weak. Run an agentic GAN on them."

You need [Node.js](https://nodejs.org) to run the scripts. If you do not want to
use the plugin system, copy `skills/agentic-gan` into `~/.claude/skills/`.

## What a run looks like

*This is a short example of the conversation.*

> **You:** These 40 exam questions feel weak.
>
> **Claude:** Who answers them, and what is the problem? I suggest these critics:
> a student in a hurry, a strict teacher, and someone who did not study and just
> guesses. An item passes with an average of 7 and no score below 5. After how
> many cycles should I stop?
>
> **You:** Three.
>
> *...the agents work, and after every cycle you see how many items pass...*
>
> **Claude:** Here are the results before and after. Two questions still fail,
> and this is why. Do you want more cycles, do you want to keep them, or should I
> remove them?

## Real results

These are two real projects.
New agents scored the old and new texts together, without knowing which was
which. Both projects used an earlier version of the method.

**Flashcards.** About 1,800 cards, six cycles, 955 rewritten. Two new judges
checked 223 cards at the end. To pass, a card needed a good score for clarity and
a second score for how interesting it was.

| | Before | After |
|---|---|---|
| Cards that pass | 24% | 72% |
| Clarity (0-10) | 7.0 | 8.0 |

Not everything improved. The judges said 42 cards were worse than before, and I
restored 13 of them. Some cards were changed for a reason that the judges did not
score. For these 27 cards, the results did not improve: the pass rate went from
63% to 52%.

**Writing an article.** About 50 sections, scored only on writing style by three
new reviewers: a kind one, an editor and a strict one.

| | Before | After |
|---|---|---|
| Average score (1-10) | 5.5 | 8.3 |
| Sections with an average of 7 or more | 4% | 100% |

Every section got a higher score after the rewrite.

Remember that these judges are AI agents, not real readers. The numbers show what
a new group of AI judges thinks. Real people still need to confirm it.

## How it works

```mermaid
flowchart TD
    A[Interview and contract] --> B[Fresh critics judge]
    B --> C[Script applies the pass rule]
    C --> D{Threshold met<br>or cycle limit?}
    D -- no --> E[Writer rewrites what failed]
    E --> F[Scripted hard checks]
    F --> I[Fresh critics judge the rewrites against the old]
    I --> C
    D -- yes --> G[Held-out critic audits old vs new]
    G --> H[Before / after report in the chat]
```

1. **It asks you questions first.** Who reads the items, what is wrong, who the
   critics are, what score is enough, how many cycles to run and the cost.
   Nothing starts until you agree.
2. **It writes the rules before judging**, so nobody can change them later to
   make the results look better.
3. **Critics are people, not general ideas.** For example, "Giada, 23, on her
   third drink, reads the card once" instead of "judge clarity". You can also
   choose them from a larger list, so the group changes every cycle. In this way
   the writer cannot learn how to please the same four people.
4. **A script decides who passes.** The scores 9, 8 and 4 have an average of 7,
   but the item **still fails** if the minimum is 5. If one person is confused,
   some real users will be confused too.
5. **A new version must be better than the old one.** Usually the critics read
   both together, without knowing which is new. This is similar to real and
   generated data in a GAN.
6. **A critic that the writer never met** measures the final improvement.

## You decide when it stops

| You choose | What happens |
|---|---|
| A target score | It stops when the items reach it |
| A maximum number of cycles (1, 3, 5 or another number) | It stops there, even if some items still fail |
| No limit | It continues until the target. If it gets stuck, it tries a different method, then asks you |

When it stops at the limit, you still get the best version of each item, the
before/after report and a list of the items that fail. Only you can add more
cycles or lower the target.

> [!WARNING]
> Many agents read all the items in every cycle, so it can use a lot of tokens.
> A maximum number of cycles is the easiest way to control the cost.

## When to use it

Use it when the quality depends on taste or on the people who will read the work:
game cards, quiz questions, text in an app, product descriptions, names and
slogans, prompts, lessons, synthetic data, or one important document.

If a test, a type checker or a linter can tell you if something is correct, use
that instead. Also, AI judges are only a first filter. They do not check facts
unless you ask them to, and the real test is how people react to the result.

## What is in the repo

- [`SKILL.md`](skills/agentic-gan/SKILL.md): the complete method.
- [`gate.mjs`](skills/agentic-gan/scripts/gate.mjs): decides which items pass and
  shows if some scores are missing.
- [`report.mjs`](skills/agentic-gan/scripts/report.mjs): mixes old and new
  versions, keeps the better ones and writes the before/after report.

The scripts do not need other libraries. You can test them with:

```bash
node skills/agentic-gan/scripts/gate.mjs --selftest
```
```bash
node skills/agentic-gan/scripts/report.mjs --selftest
```

The design is based on the evaluator-optimizer method described in
[Building effective agents](https://www.anthropic.com/engineering/building-effective-agents),
and on the papers
[Self-Refine](https://arxiv.org/abs/2303.17651),
[Judging LLM-as-a-Judge](https://arxiv.org/abs/2306.05685) and
[Replacing Judges with Juries](https://arxiv.org/abs/2404.18796).

## License

[CC BY 4.0](LICENSE) (see [NOTICE](NOTICE)), (c) 2026
[Simone Elia](https://github.com/Simooo45). You can use it, change it and sell
what you create with it. Please keep the author's name, and say if you changed it:

> Agentic GAN by Simone Elia, https://github.com/Simooo45/agentic-gan, CC BY 4.0
