---
title: "Transfer learning against training from scratch on 37 pet breeds"
courseProject: "Cat and Dog Breed Classification"
summary: "A small CNN trained from scratch against a fine-tuned ImageNet ResNet18 on the Oxford-IIIT Pet dataset, under the same split, stopping rule and checkpoint choice."
order: 4
featured: false
status: completed
course: "MSc capstone: Deep Learning Systems"
year: "2026"
role: "Solo build"
stack: ["Python", "PyTorch", "torchvision", "Jupyter"]
metrics:
  - value: "0.8940"
    label: "ResNet18 test accuracy"
  - value: "0.2044"
    label: "from-scratch test accuracy"
  - value: "37"
    label: "breeds"
  - value: "7,349"
    label: "images"
flow:
  - label: "Oxford-IIIT Pet"
    note: "37 breeds"
  - label: "Same split"
    note: "3,129 / 551 / 3,669"
  - label: "Two models"
    note: "scratch CNN, ResNet18"
  - label: "Early stopping"
    note: "patience 5"
  - label: "Per-breed test"
    note: "weakest 0.45"
links:
  - label: "Code on GitHub"
    href: "https://github.com/intend-dev/deep-learning-cat-and-dog-breed-classification"
    kind: repo
  - label: "Report (PDF)"
    href: "https://github.com/intend-dev/deep-learning-cat-and-dog-breed-classification/blob/main/module_summary.pdf"
    kind: docs
code: public
---

## Context

Telling `37` cat and dog breeds apart from a photo is a fine-grained task, and with about `3,000` training images it is a good test of how much pretraining is worth. This was the MSc capstone for Deep Learning Systems, peer-reviewed, and its code and report are public. I trained a small CNN from scratch, fine-tuned an ImageNet ResNet18, and compared them on the Oxford-IIIT Pet dataset.

## Constraint

The comparison had to be fair on the things I could control. Both models share one stratified split, one preprocessing pipeline, one loss, one optimiser, one scheduler, one stopping rule and one seed. The `3,669` official test images stay out of training and tuning, and each model is tested at its lowest-validation-loss checkpoint.

## What I built

- A stratified split of the `3,680` trainval images into `3,129` training and `551` validation images, with the `3,669` test images held out.
- A baseline CNN with two convolutional blocks (convolution, batch normalisation, ReLU, max pooling) and a dropout head that outputs `37` scores.
- A ResNet18 with ImageNet weights and a new `37`-way head, fine-tuned end to end with `1e-4` on the backbone and `1e-3` on the head.
- Adam, cross-entropy, `ReduceLROnPlateau`, a `30`-epoch limit and early stopping after `5` epochs without a better validation loss.
- Evaluation by overall accuracy, macro per-class accuracy, per-breed recall and a confusion matrix.

## Evidence

| Check | Result |
|---|---|
| Dataset | `37` breeds, `7,349` images |
| Test accuracy, scratch CNN vs ResNet18 | `0.2044` vs `0.8940` |
| Macro per-class accuracy | `0.2051` vs `0.8934` |
| Best validation loss | `2.5792` vs `0.2321` |
| ResNet18 test errors | `389` of `3,669` |
| Weakest breed (American Pit Bull Terrier) | `0.45` recall, from `0.05` |

ResNet18 beat the baseline by `0.6896` in accuracy. It reached its best validation loss at epoch `8` and stopped at epoch `13`. The baseline reached its best at epoch `27` and ran to the limit of `30`. Chance is about `2.7%`, so both models learned something, but only one learned it well.

ResNet18 improved recall for every breed in the ten weakest. Chihuahua went from `0.05` to `0.80`. American Pit Bull Terrier and Staffordshire Bull Terrier stayed lowest, and the confusion matrix shows them mistaken for visually similar breeds.

## What broke

ResNet18 ends at `1.0000` final training accuracy against `0.9274` validation accuracy. The baseline ends at `0.4203` against `0.2813`. Training images are augmented and validation images are not, so those gaps do not measure overfitting alone. I report them as recorded, not as a verdict.

The comparison confounds architecture and pretraining. The two networks differ in design, capacity and learning rate, so the gap cannot be credited to pretraining alone.

It is also one seed and one split. I did not repeat training or cross-validate, so run-to-run variability is unknown. The baseline is one small from-scratch model, not the best a from-scratch run could do.

Mixed breeds and animals outside the `37` labels were never evaluated.

## What I'd do next

- Compare pretrained and randomly initialised ResNet18 under matched settings, to isolate pretraining.
- Repeat training over several seeds, or cross-validate inside trainval, with the official test set kept apart.
- Test higher-resolution inputs, and a stronger regularised scratch baseline.
