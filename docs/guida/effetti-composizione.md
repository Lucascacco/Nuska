# Composition

[← Effect catalog](effetti.md) · [Guide](README.md)

![1: Kaleidoscope; 2: Repeater](assets/lilies-43-composizione.png)

For editable pages, see [Contact sheet, Zine cover, Specimen card, Fax and Archival composition](layouts.md).

## 1. Kaleidoscope

Mirror a wedge around a center. Change the sector count and rotate the source for new symmetries.

**Controls** Sectors · Rotation ° · Zoom · Center X % · Center Y % · Edges · Sampling.

<details>
<summary>Example settings</summary>

```json
{
  "sectors": 6,
  "angle": 0,
  "zoom": 1,
  "x": 50,
  "y": 50,
  "edge": "clamp",
  "sampling": "linear"
}
```

</details>

## 2. Repeater

Layer repeated copies inside the canvas. Try a grid for regular layouts or a spiral for nested shapes.

<details>
<summary>Example settings</summary>

```json
{
  "mode": "grid",
  "columns": 3,
  "rows": 3,
  "count": 8,
  "scale": 80,
  "angle": 20,
  "gap": 5,
  "centerX": 50,
  "centerY": 50,
  "radius": 25,
  "background": "#101112",
  "transparent": false
}
```

</details>

[↑ Effect catalog](effetti.md)
