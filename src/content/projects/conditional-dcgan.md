---
title: "A conditional GAN scored by a classifier that never saw a fake"
courseProject: "Conditional DCGAN on Fashion-MNIST"
summary: "A PyTorch conditional DCGAN that draws a garment of a requested class, scored by a classifier trained only on real images, a feature-space Fréchet distance and a three-seed spread."
order: 3
featured: true
status: completed
course: "MSc capstone: Generative AI Applications"
year: "2026"
role: "Solo build"
stack: ["Python", "PyTorch", "Jupyter", "Matplotlib"]
metrics:
  - value: "0.9008"
    label: "class agreement, generated"
  - value: "0.9074"
    label: "class agreement, real images"
  - value: "20.9619"
    label: "Fréchet distance (real vs real 1.3127)"
  - value: "0.0177"
    label: "spread across three seeds"
flow:
  - label: "Noise and label"
    note: "100 + 16 dimensions"
  - label: "Generator"
    note: "2,149,409 parameters"
  - label: "Discriminator"
    note: "label as a channel"
  - label: "Eval-mode generation"
    note: "BatchNorm fixed"
  - label: "Real-only classifier"
    note: "agreement, Fréchet, diversity"
links:
  - label: "Code on GitHub"
    href: "https://github.com/intend-dev/conditional-dcgan-fashion-mnist"
    kind: repo
  - label: "Report (PDF)"
    href: "https://github.com/intend-dev/conditional-dcgan-fashion-mnist/blob/main/module_summary.pdf"
    kind: docs
code: public
---

## Context

A generative model that draws a garment of a requested class is easy to demo and hard to judge, because a grid of pleasant pictures says little about whether the label controls the image. This was my MSc capstone for Generative AI Applications, which was peer-reviewed; its code and report are public.

## Constraint

Every claim had to be measured by something other than the generator. The check had to answer three questions: does the requested class show up, how far are the images from real ones, and how much do they vary. It also had to hold across seeds, with the test split used only after training.

## What I built

- A conditional DCGAN in PyTorch on Fashion-MNIST. The generator takes `100` noise dimensions and a `16`-dimensional label embedding, and has `2,149,409` parameters.
- A discriminator that receives the label as a second `28x28` input channel, so it judges the image and its requested class together.
- A small classifier trained on `50,000` real images only, with the `60,000`-image training set split by class so the test set stays untouched.
- Three measurements through that classifier: class agreement on `10,000` generated images, a Fréchet distance in its `128`-dimensional feature space, and an intra-class diversity ratio.
- Two extra seeds and a one-sided label-smoothing run, each trained for `50` epochs under the same configuration.

## Evidence

| Check | Result |
|---|---|
| Class agreement, generated | `0.9008` on `10,000` images |
| Class agreement, real test | `0.9074` (chance `0.10`) |
| Fréchet distance | `20.9619`, against `1.3127` real vs real |
| Intra-class diversity ratio | `0.87` |
| Spread across three seeds | `0.0177` |
| One-sided smoothing | `0.9100` agreement, `16.1506` Fréchet |
| T-shirt/top agreement | `0.75` generated, `0.81` real |

The real-vs-real distance gives the Fréchet number a scale. Without it, `20.9619` means nothing.

## What broke

Training-mode BatchNorm made the same noise and label produce different pixels depending on the other samples in the batch. Class agreement fell from `0.8830` with mixed-class batches to `0.1070` with single-class batches, and the maximum pixel difference between the two was `1.9997`. In eval mode every batch composition gave `0.8980`. I moved all generation to eval mode.

T-shirt/top is the weak class: `0.75` generated against `0.81` real, a gap larger than sampling noise. The classifier also misreads `0.19` of real T-shirt/top images, mostly as Shirt. The evidence cannot say whether the extra errors come from the generator or the classifier.

The Fréchet distance is measured in the evaluation classifier's own feature space. It is not comparable with Inception-based figures. The diversity ratio and the ablation were not repeated across seeds, so the one-sided result of `0.9100` is a lead, not a win: its gap is smaller than the `0.0177` seed spread.

## What I'd do next

Adopt one-sided smoothing with a fresh headline run over several seeds. Then add an auxiliary classifier head to the discriminator, aimed at the T-shirt/top and Shirt confusion.
