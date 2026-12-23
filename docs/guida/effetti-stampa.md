# Print

[← Effect catalog](effetti.md) · [Guide](README.md)

![1: Thermal printing / fax; 2: Tracing paper · haze; 3: Paper · surface and deformation; 4: Faded toner; 5: Scan · drag; 6: Risograph · three inks](assets/lilies-43-stampa-0.png)

![7: Paper and fibers; 8: Ink expansion; 9: Toner / Xerox; 10: Risograph · misregistration; 11: Offset print; 12: Engraving on wood](assets/lilies-43-stampa-1.png)

![13: Cyanotype; 14: Lithographic grain](assets/lilies-43-stampa-2.png)

## 1. Thermal printing / fax

Simulate a thermal head or fax. Adjust the threshold before adding worn lines and aged paper.

**Controls** Print profile · Print threshold · Ink expansion · Head wear · Aged paper · Seed.

<details>
<summary>Example settings</summary>

```json
{
  "profile": "Classic",
  "threshold": 55,
  "spread": 45,
  "wear": 30,
  "paper": 25,
  "seed": 42
}
```

</details>

## 2. Tracing paper · haze

Overlay a translucent paper veil. Reduce opacity if the original contrast disappears.

**Controls** Haze · Print contact · Sheet tint · Diffusion % · Paper fibers · Seed.

<details>
<summary>Example settings</summary>

```json
{
  "veil": 68,
  "contact": 58,
  "color": "#e7e4dd",
  "radius": 0.62,
  "fiber": 26,
  "seed": 42
}
```

</details>

## 3. Paper · surface and deformation

Distort the image with paper fibers. Adjust the surface scale to match the size of the print.

**Controls** Surface scale % · Paper relief · Distortion % · Fibers and grains · Paper warmth · Paper profile · Seed.

<details>
<summary>Example settings</summary>

```json
{
  "scale": 12,
  "relief": 40,
  "warp": 0.2,
  "grain": 35,
  "warmth": 25,
  "profile": "Undulating",
  "seed": 42
}
```

</details>

## 4. Faded toner

Break up ink coverage with faded patches. Start with dense type or high-contrast shapes.

**Controls** Paper color · Toner color · Toner wear · Toner grain · Patch scale % · Seed.

<details>
<summary>Example settings</summary>

```json
{
  "paperColor": "#ede6d4",
  "inkColor": "#323e41",
  "loss": 58,
  "grain": 56,
  "scale": 26,
  "seed": 42
}
```

</details>

## 5. Scan · drag

Drag a strip of the image like a moving scanner. Set the center and width before increasing drag.

**Controls** Drag % · Diffusion · Band center % · Band width % · Irregular lines · Scan profile · Angle ° · Seed.

<details>
<summary>Example settings</summary>

```json
{
  "distance": 9,
  "diffusion": 65,
  "position": 35,
  "width": 65,
  "irregularity": 65,
  "profile": "Soft",
  "angle": 0,
  "seed": 42
}
```

</details>

## 6. Risograph · three inks

Separate shadows, midtones and warm tones into three inks. Inspect individual plates and offset their registration.

**Controls** Paper color · Plate view · Shadow ink · Shadow coverage · Warm ink · Warm tone coverage · Midtone ink · Midtone coverage · Ink texture · Ink grain · Screen pitch % · Misregistration % · Seed.

<details>
<summary>Example settings</summary>

```json
{
  "paperColor": "#f3ead4",
  "plateView": "Composite",
  "shadowsColor": "#253962",
  "shadows": 94,
  "warmColor": "#df543a",
  "warm": 78,
  "midColor": "#deb050",
  "mid": 64,
  "texture": "Regular",
  "grain": 62,
  "screen": 0.95,
  "registration": 0.38,
  "seed": 42
}
```

</details>

## 7. Paper and fibers

Add paper texture and fibers. Place after the screen to keep the printed marks intact.

## 8. Ink expansion

Expand ink into surrounding paper. Use sparingly on dense patterns to preserve small gaps.

## 9. Toner / Xerox

Simulate a photocopy. Adjust toner color and wear to break up solid areas.

## 10. Risograph · misregistration

Offset ink layers to create registration errors along edges.

## 11. Offset print

Reproduce offset printing with a small color displacement. Compare fine type at 100%.

## 12. Engraving on wood

Carve contrasting marks into the image. Strong tonal separation makes the grain easier to see.

## 13. Cyanotype

Map dark tones to blue and highlights to pale paper for a photographic contact-print effect.

## 14. Lithographic grain

Add a granular lithographic texture. Start with broad midtones to see the variation.

[↑ Effect catalog](effetti.md)
