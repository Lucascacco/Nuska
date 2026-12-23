# Organic

[← Effect catalog](effetti.md) · [Guide](README.md)

![1: Reaction diffusion; 2: Cellular automata](assets/lilies-43-organico.png)

## 1. Reaction diffusion

Grow an organic pattern. More iterations develop larger structures and higher resolution increases render time.

**Controls** Iterations · Simulation resolution · Feed · Kill · Colors.

<details>
<summary>Example settings</summary>

```json
{
  "iterations": 250,
  "scale": 100,
  "feed": 0.036,
  "kill": 0.058,
  "color": "source"
}
```

</details>

## 2. Cellular automata

Evolve cells using a local rule. Change the generation count to explore the same starting image.

**Controls** Cells on the long side · Generations · Threshold · Rule · Colors.

<details>
<summary>Example settings</summary>

```json
{
  "cells": 70,
  "steps": 3,
  "threshold": 50,
  "rule": "life",
  "color": "source"
}
```

</details>

[↑ Effect catalog](effetti.md)
