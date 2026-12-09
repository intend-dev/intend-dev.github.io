---
title: "A credit default model with a threshold set by error cost"
courseProject: "Credit Card Default Prediction"
summary: "Logistic regression against a tuned random forest on 30,000 credit-card clients, with the decision threshold chosen from the cost of a missed default instead of left at 0.5."
order: 2
featured: true
status: completed
course: "MSc capstone: Applied Machine Learning"
year: "2026"
role: "Solo build"
stack: ["Python", "scikit-learn", "pandas", "Jupyter"]
metrics:
  - value: "0.7799"
    label: "test ROC AUC"
  - value: "0.174"
    label: "cost-tuned threshold"
  - value: "3,347"
    label: "assumed cost units, down from 4,448"
  - value: "30,000"
    label: "clients"
flow:
  - label: "UCI dataset"
    note: "checksum recorded"
  - label: "Pipelines"
    note: "fit on training folds"
  - label: "Two models"
    note: "5-fold ROC AUC"
  - label: "Cost threshold"
    note: "missed default costs 5"
  - label: "Test and fairness"
    note: "by sex and education"
links:
  - label: "Code on GitHub"
    href: "https://github.com/intend-dev/applied-machine-learning-credit-card-default"
    kind: repo
  - label: "Report (PDF)"
    href: "https://github.com/intend-dev/applied-machine-learning-credit-card-default/blob/main/module_summary.pdf"
    kind: docs
code: public
---

## Context

A card issuer wants to know which clients will miss next month's payment. I built a default-risk model on the UCI Default of Credit Card Clients data: `30,000` clients from one Taiwanese issuer, six months of payment history from 2005. It was my capstone for Applied Machine Learning in the MSc in Artificial Intelligence, it was peer-reviewed, and its code and report are public.

## Constraint

Only `22.1%` of clients default. A model that always predicts "no default" already scores `0.7788` accuracy, so accuracy tells me nothing. I compared models by ROC AUC, kept the test set out of selection and tuning, and chose the decision threshold from the cost of each kind of error instead of leaving it at `0.5`.

## What I built

- A notebook that reads the UCI CSV, whose checksum the README records, and groups the undocumented education and marriage codes into the documented "others" categories instead of dropping rows.
- A stratified split of `24,000` training and `6,000` test rows. Each model is a pipeline that fits its preprocessing on training data only.
- Logistic regression against a random forest, compared in five-fold cross-validation. I tuned the forest over four settings.
- A threshold chosen on the training folds with `TunedThresholdClassifierCV`. A false alarm costs `1` unit and a missed defaulter costs `5`.
- Permutation importance, a duplicate check, and false-positive rates by sex and education.

## Evidence

| Check | Result |
|---|---|
| 5-fold ROC AUC | logistic `0.7266`, forest `0.7617`, tuned forest `0.7795` |
| Test ROC AUC, tuned forest | `0.7799` |
| Recall on test defaulters | `0.3632` at threshold `0.5`, `0.7159` at `0.174` |
| Assumed error cost, `6,000` test clients | `4,448` to `3,347` units |
| Test ROC AUC without `21` in-train duplicates | `0.7796` |
| False-positive rate by sex | men `0.3389`, women `0.2958` |

Lowering the threshold catches `950` of the `1,327` test defaulters instead of `482`. It costs `1,239` extra false alarms, which is `1,239` units. The extra catches save `2,340`, so the net is `1,101` units.

The most recent repayment status carries the model: shuffling it costs `0.0694` ROC AUC, about four times the next feature.

## What broke

At the standard threshold of `0.5`, recall was `0.3632`. The model missed most defaulters, and that is the number the cost-tuned threshold exists to fix. The fix is not free: precision falls from `0.6837` to `0.3939`, so fewer than half of the flagged clients default.

The cost ratio of one to five is my assumption, not a measured bank loss. A bank with different costs should choose its own threshold instead of reusing `0.174`.

The flags are uneven across groups, and I report the gap without mitigating it. The `0.3389` against `0.2958` difference does not show why it occurs.

`14` test rows have an exact twin in the training set, and I kept them. My duplicate check removes duplicates inside the training set only, so it does not touch those rows. The data is also one issuer in 2005, so the model says nothing certain about clients today.

## What I'd do next

- Remove duplicates before the split, or keep them together, and measure how much the `14` cross-set twins flatter the test score.
- Run a dedicated fairness audit: protected attributes and proxies, enough data for the smaller groups, and group-aware thresholds where justified and lawful.
- Validate on current data before anyone uses the model on real clients.
