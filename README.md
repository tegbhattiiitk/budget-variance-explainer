# Budget vs Actual Variance Explainer

A local tool that compares plan to actual by cost center and month,
reports a signed variance and a favorable/adverse direction, and shows
either the owner's own explanation or an explicit open question —
keeping the observed number and the explanation as two separate things,
never guessing the second from the first.

## Stack

Plain HTML/CSS/JS in the browser, served by a dependency-free Node `http`
server. No model, no paid API. The variance logic (`lib/variance.js`) is
a pure ES module imported unmodified by the UI and the Node test suite.

## Run it

```
node server.js
```

Opens `http://localhost:5080`.

## How it works

Variance = actual − budget. For an expense line, spending more than
planned (positive) is **adverse**; spending less (negative) is
**favorable**; exactly on budget is **on_budget**. The percentage
variance divides by budget, which is undefined — reported as `null`,
never `Infinity` — when budget is zero. A non-zero variance either shows
the owner's supplied note as its **explanation**, or, if none was
supplied, an explicit **open question** saying the cause isn't yet
known. The two are mutually exclusive and the tool never fabricates one
when the other is missing.

## Worked example (synthetic)

Five fictional cost-center/month rows:

- **Marketing, January**: budget $100, actual $120 → variance **+$20**,
  **adverse** — the brief's own acceptance example — with the owner's
  note ("ran an extra paid campaign...") shown as the explanation.
- **Facilities, January**: budget **$0**, actual $500 → variance
  **+$500** (an absolute number, since there's nothing to divide into),
  percentage **undefined** — the brief's other acceptance example —
  with an owner note explaining the unbudgeted repair.
- **Marketing, February** and **Sales, January** both underspend
  (favorable) but have no owner note, so each shows an explicit open
  question instead of a guessed reason.
- **Engineering, January**: exactly on budget, no variance, no question
  raised at all.

These are synthetic demo figures, not a real budget.

## Tests

```
node --test
```

7/7 passing, including both acceptance checks (expense 120 vs. budget
100 is +20 adverse; a zero budget gives an absolute variance and a null
percentage) plus a favorable-direction check, an on-budget-raises-no-
question check, an explanation-present case, an open-question-when-
missing case, and a check that the observed variance number is identical
regardless of whether an explanation was supplied.

## Scope and limits

One sign convention (higher actual spend = adverse) — a revenue line
where higher actual is favorable would need the comparison inverted,
which this version doesn't support. One owner note per cost-center/month
row, no multi-note history. The tool reports the observed change and
whatever explanation exists; it never infers a cause from the numbers
alone.

## Project structure

```
index.html, app.js      UI: cost-center table, variance, explanation/open-question column
lib/variance.js           variance, direction, and explanation/open-question logic
sample-data/budget.json  five fictional cost-center/month rows
server.js                 zero-dependency static file server
test/variance.test.js     node:test suite
```

## 60-second interview walkthrough

1. **Show the standard case** — $120 actual against a $100 budget: +$20,
   adverse, with the owner's own explanation attached.
2. **Show the edge case** — a cost center with zero budget and $500 of
   actual spend. The variance is still reported as an absolute number;
   the percentage is honestly undefined instead of a meaningless
   "infinite" figure.
3. **Show the honest gap** — two favorable variances with no owner note
   get an explicit open question, not a filled-in guess about why
   spending came in under plan.

The pitch: briefing a budget owner without guessing the cause means
showing them the number and, separately, exactly what's known and not
yet known about why — never collapsing the two into one invented story.
