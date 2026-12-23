# Digital

[← Effect catalog](effetti.md) · [Guide](README.md)

![1: JPEG glitch · byte corruption; 2: JPEG · compression and blocks; 3: CRT / phosphors; 4: Pixel Sorting; 5: Image rotting; 6: RGB separation](assets/lilies-43-digitale-0.png)

![7: Band shift; 8: Scanlines; 9: Procedural noise; 10: Grain](assets/lilies-43-digitale-1.png)

## 1. JPEG glitch · byte corruption

Corrupt compressed JPEG data. Start with a low byte count and change the seed for a different break pattern.

**Controls** JPEG encoding quality · Altered bytes · Seed.

<details>
<summary>Example settings</summary>

```json
{
  "quality": 70,
  "damage": 12,
  "seed": 42
}
```

</details>

## 2. JPEG · compression and blocks

Compress the picture into visible JPEG blocks. Lower quality gradually and vary the damaged area.

**Controls** JPEG Quality · Damaged blocks % · Color reduction.

<details>
<summary>Example settings</summary>

```json
{
  "quality": 25,
  "damage": 15,
  "chroma": 50
}
```

</details>

## 3. CRT / phosphors

Simulate phosphors, scanlines and screen curvature. Check the result at final size to avoid misleading moiré.

**Controls** CRT profile · CRT geometry · Phosphor mask (Diffuse) · Edge wear · Rows on the long side · Curve · Light diffusion.

<details>
<summary>Example settings</summary>

```json
{
  "profile": "Classic",
  "screen": "Original",
  "phosphor": 45,
  "peripheral": 0,
  "density": 90,
  "curve": 20,
  "bloom": 25
}
```

</details>

## 4. Pixel Sorting

Sort pixels within a brightness range. Narrow the thresholds to preserve more of the source.

<details>
<summary>Example settings</summary>

```json
{
  "axis": "horizontal",
  "low": 20,
  "high": 85,
  "reverse": false
}
```

</details>

## 5. Image rotting

Break areas into degraded blocks. Increase block size for larger patches and coverage for a wider spread.

<details>
<summary>Example settings</summary>

```json
{
  "block": 12,
  "decay": 50
}
```

</details>

## 6. RGB separation

Offset red, green and blue channels. A small shift creates a fine fringe at high-contrast edges.

## 7. Band shift

Shift horizontal bands sideways. Increase intensity for a more fragmented image.

## 8. Scanlines

Overlay horizontal display lines. Inspect the result at actual pixel size.

## 9. Procedural noise

Generate a repeatable noise field. Change the seed for a different distribution.

<details>
<summary>Example settings</summary>

```json
{
  "type": "Uniform",
  "channels": "Mono",
  "scale": 8,
  "octaves": 3,
  "seed": 42
}
```

</details>

## 10. Grain

Choose a film profile and tune grain size and roughness. Use per-frame motion for animated grain.

<details>
<summary>Example settings</summary>

```json
{
  "profile": "Color 400",
  "motion": "Fixed",
  "size": 1.4,
  "soft": 28,
  "rough": 32,
  "chroma": 16,
  "shadows": 90,
  "mids": 100,
  "highs": 55
}
```

</details>

[↑ Effect catalog](effetti.md)
