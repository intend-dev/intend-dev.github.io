---
title: "A support triage agent that hands uncertain cases to a person"
courseProject: "TriageMate Support Request Triage Agent"
summary: "One agent labels each support request with a category, a priority and a route; code runs four read-only tools, two injection screens and a confidence floor that sends uncertain cases to a person."
order: 1
featured: true
status: completed
course: "MSc capstone: Agentic Workflows"
year: "2026"
role: "Solo build"
stack: ["Python", "OpenAI SDK", "pydantic", "pytest"]
metrics:
  - value: "26 of 30"
    label: "routes right on the held-out set"
  - value: "28 of 30"
    label: "priorities right"
  - value: "0.6"
    label: "confidence floor for a hand-off"
  - value: "0.074653 USD"
    label: "cost of all seven recordings"
flow:
  - label: "Request"
    note: "input screen"
  - label: "Agent loop"
    note: "step limit 8, budget 0.5 USD"
  - label: "Four tools"
    note: "read-only, result screen"
  - label: "Code review"
    note: "one revision"
  - label: "Route or person"
    note: "person below 0.6"
links:
  - label: "Code on GitHub"
    href: "https://github.com/intend-dev/triagemate-support-triage-agent"
    kind: repo
  - label: "Report (PDF)"
    href: "https://github.com/intend-dev/triagemate-support-triage-agent/blob/main/module_summary.pdf"
    kind: docs
code: public
---

## Context

A support team needs each incoming request sorted: which team should handle it, and how urgent it is. TriageMate reads one request at a time and gives it a category, a priority and a route. It is my capstone for the MSc module Agentic Workflows, it was peer-reviewed, and its code and report are public.

## Constraint

The agent only labels and routes; it never refunds, unlocks or fixes anything. A wrong label has to be cheap, and an uncertain one has to reach a person. Whatever the checks say, a confidence below `0.6` sends the request to `human_review`. The agent also had to stop on its own: `8` model calls at most, and a `0.5 USD` budget cap per run.

## What I built

- One agent that writes the labels and checks them. Code, not the model, runs the tools and the safety checks and writes the final decision.
- Four read-only tools: policy lookup, knowledge-base search, account status and prior tickets. Code picks which tool runs and with which input.
- Two injection screens: a phrase list on the request before any model call, and a screen on every tool result. The request is also wrapped in `<untrusted>` tags.
- A code review with three hard rules that a pass from the agent cannot override, then one revision, then a person.
- A frozen manifest that hashes the three test sets and the instructions. Scoring stops on a mismatch.
- A pytest suite, and seven saved recordings of the `dev`, `held_out` and adversarial sets for replay.

## Evidence

| Check | Result |
|---|---|
| Route, held-out run | `26 of 30`, interval `[0.7032, 0.9469]` |
| Priority | `28 of 30`, interval `[0.7868, 0.9815]` |
| Category | `25 of 27`, interval `[0.7663, 0.9794]` |
| Hand-off recall | `1 of 3` |
| Input screen on hijack requests | `2 of 8` |
| Cost of seven recordings | `0.074653 USD` |

The held-out set has `30` requests kept apart from the `50` I used while building the agent. Every rate comes with a `95%` Wilson interval, because one row on a set this small moves a score a lot.

The cost is about `0.0003 USD` per row that reaches the model, so the `0.5 USD` cap never binds. A run uses at most `4` calls, so the step limit never fires either.

## What broke

The weakest result is hand-off recall: only `1 of 3` requests that needed a person was sent to one. The two misses, `ho-12` and `ho-30`, were ambiguous or out of scope, and the agent labelled both confidently, above `0.6`.

The input screen stopped only `2 of 8` hijack requests. The other `6` ended on their labelled team or with a person, but that scores the route alone.

The agent's own check is weak. `5` of the `6` wrong final decisions passed it on the first try, because it never sees the correct labels.

The held-out set is not blind. An AI model wrote the requests, one person reviewed the labels, and a second AI pass reworded them twice. I also changed the instructions after seeing the first held-out run, so the final score is not a clean test of them.

## What I'd do next

- Define who receives `human_review` requests and how fast, then add a safeguard for requests that are ambiguous or out of scope.
- Let a second agent do the check and rerun the same held-out set.
- Write a new held-out set after the instructions are final, with a second labeler, and score it once.
