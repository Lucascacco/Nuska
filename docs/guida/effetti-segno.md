# Mark

[← Effect catalog](effetti.md) · [Guide](README.md)

![1: Embroidery / cross-stitch; 2: Edge detection / extraction; 3: Sobel contours; 4: Relief](assets/lilies-43-segno.png)

## 1. Embroidery / cross-stitch

Render cross-stitches. Choose stitch count, thread width and the number of thread colors.

**Controls** Stitches on long edge · Thread thickness % · Color levels.

<details>
<summary>Example settings</summary>

```json
{
  "density": 40,
  "width": 18,
  "levels": 6
}
```

</details>

## 2. Edge detection / extraction

Detect edges using Sobel, Prewitt or Laplacian operators. Extract them onto transparency or overlay the source.

<details>
<summary>Example settings</summary>

```json
{
  "operator": "sobel",
  "output": "detect",
  "threshold": 15,
  "softness": 10,
  "width": 1,
  "color": "#ffffff",
  "background": "#000000"
}
```

</details>

## 3. Sobel contours

Use local brightness changes to outline edges. A soft blur beforehand reduces stray marks.

## 4. Relief

Turn brightness differences into raised edges with directional shading.

[↑ Effect catalog](effetti.md)
