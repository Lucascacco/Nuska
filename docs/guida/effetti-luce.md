# Light

[← Effect catalog](effetti.md) · [Guide](README.md)

![1: Lens · peripheral softness; 2: Selective Glow · source color; 3: Radial chromatic aberration; 4: Gaussian blur; 5: Directional blur; 6: Surface embossing](assets/lilies-43-luce-0.png)

![7: Acid Gradient; 8: Neon Split; 9: Halation; 10: Anamorphic streaks; 11: Field blur · points; 12: Glow](assets/lilies-43-luce-1.png)

![13: Blur; 14: Vignette](assets/lilies-43-luce-2.png)

## 1. Lens · peripheral softness

Keep the center sharp while softening the perimeter. Reduce the sharp area for a stronger lens effect.

**Controls** Blur % · Sharp center % · Color dispersion · Center X % · Center Y %.

<details>
<summary>Example settings</summary>

```json
{
  "radius": 4,
  "clear": 35,
  "fringe": 20,
  "x": 50,
  "y": 50
}
```

</details>

## 2. Selective Glow · source color

Build a glow from bright source colors. Lower the threshold to include more of the image.

**Controls** Highlight threshold · Radius % · Energy.

<details>
<summary>Example settings</summary>

```json
{
  "threshold": 45,
  "radius": 5,
  "gain": 5
}
```

</details>

## 3. Radial chromatic aberration

Separate color channels toward the edges while keeping the optical center aligned.

**Controls** Separation % · Center X % · Center Y %.

<details>
<summary>Example settings</summary>

```json
{
  "distance": 3,
  "x": 50,
  "y": 50
}
```

</details>

## 4. Gaussian blur

Blur fine detail evenly. Use a small radius before dithering to remove high-frequency noise.

**Controls** Radius %.

<details>
<summary>Example settings</summary>

```json
{
  "radius": 2
}
```

</details>

## 5. Directional blur

Spread detail along an angle. Match the direction of movement for a streaked exposure.

**Controls** Length % · Angle °.

<details>
<summary>Example settings</summary>

```json
{
  "radius": 3,
  "angle": 0
}
```

</details>

## 6. Surface embossing

Soften surface texture while keeping stronger transitions. Compare fine detail at 100% zoom.

**Controls** Maximum radius % · Surface scale % · Map contrast · Seed.

<details>
<summary>Example settings</summary>

```json
{
  "radius": 1.2,
  "scale": 12,
  "contrast": 60,
  "seed": 42
}
```

</details>

## 7. Acid Gradient

Map shadows, midtones and highlights to a gradient. Move the midpoint to redistribute the colors.

**Controls** Shadows · Midtones · Highlights · Midtone position % · Map contrast · Field weight % · Field direction ° · Original detail %.

<details>
<summary>Example settings</summary>

```json
{
  "dark": "#30106a",
  "mid": "#adf52c",
  "light": "#ff5e88",
  "pivot": 48,
  "contrast": 24,
  "field": 35,
  "angle": 32,
  "detail": 62
}
```

</details>

## 8. Neon Split

Trace bright edges with displaced color. Adjust separation and halo strength independently.

**Controls** Neon profile · Color A · Color B · Direction ° · Separation % · Contour thickness % · Edge threshold · Glow intensity % · Halo radius % · Base darkness %.

<details>
<summary>Example settings</summary>

```json
{
  "mode": "Directional",
  "cyan": "#16eaff",
  "pink": "#ff2a92",
  "angle": 30,
  "separation": 1.2,
  "width": 0.35,
  "threshold": 18,
  "glow": 55,
  "radius": 1.4,
  "darken": 63
}
```

</details>

## 9. Halation

Spread warm light around bright edges. Raise the threshold to limit the effect to specular highlights.

**Controls** Halo profile · Highlight threshold · Radius % · Warmth.

<details>
<summary>Example settings</summary>

```json
{
  "profile": "Classic",
  "threshold": 70,
  "radius": 2,
  "warmth": 85
}
```

</details>

## 10. Anamorphic streaks

Pull highlights into long streaks. Adjust the angle and length to follow the composition.

**Controls** Highlight threshold · Length % · Angle °.

<details>
<summary>Example settings</summary>

```json
{
  "threshold": 75,
  "length": 15,
  "angle": 0
}
```

</details>

## 11. Field blur · points

Place up to twelve blur points on the canvas. Each point has its own radius and strength.

<details>
<summary>Example settings</summary>

```json
{
  "points": [
    {
      "x": 50,
      "y": 50,
      "radius": 40,
      "strength": 100
    }
  ]
}
```

</details>

## 12. Glow

Diffuse bright areas into nearby pixels. Apply after dithering to soften individual marks.

## 13. Blur

Soften the whole image. Before a screen this simplifies detail, after it softens the marks.

## 14. Vignette

Darken the edges of the frame to emphasize the center.

[↑ Effect catalog](effetti.md)
