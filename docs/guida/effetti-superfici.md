# Surfaces

[← Effect catalog](effetti.md) · [Guide](README.md)

![1: Luma Mesh / Rutt-Etra; 2: Bas-relief/light; 3: Stained glass / irregular mosaic](assets/lilies-43-superfici.png)

## 1. Luma Mesh / Rutt-Etra

Convert brightness into height. Switch between lines, dots and a mesh to compare the relief.

**Controls** Drawing · Density · Relief % · Inclination · Color.

<details>
<summary>Example settings</summary>

```json
{
  "mode": "lines",
  "density": 45,
  "height": 25,
  "tilt": 35,
  "color": "source"
}
```

</details>

## 2. Bas-relief/light

Light a relief derived from brightness. Rotate the light to reverse the apparent depth.

**Controls** Depth · Light ° · Softness · Finish.

<details>
<summary>Example settings</summary>

```json
{
  "depth": 5,
  "angle": -45,
  "softness": 2,
  "finish": "source"
}
```

</details>

## 3. Stained glass / irregular mosaic

Divide the image into irregular panes. Set tile count and gap width for a finer or heavier mosaic.

**Controls** Tiles on long edge · Irregularity · Gap %.

<details>
<summary>Example settings</summary>

```json
{
  "density": 18,
  "jitter": 80,
  "border": 10
}
```

</details>

[↑ Effect catalog](effetti.md)
