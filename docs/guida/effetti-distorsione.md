# Distortion

[← Effect catalog](effetti.md) · [Guide](README.md)

![1: Edge Warp · outline deformation; 2: Grid / Grid Split; 3: Reeded glass; 4: Scale X / Y; 5: Inclination / Shear; 6: Lens / Bulge and Pinch](assets/lilies-43-distorsione-0.png)

![7: Wave Warp; 8: Pixel stretch; 9: Displacement map; 10: Fresnel · refraction; 11: Liquid / melting; 12: Ribbed glass](assets/lilies-43-distorsione-1.png)

![13: Refraction of waves; 14: Vortex; 15: Mosaic](assets/lilies-43-distorsione-2.png)

## 1. Edge Warp · outline deformation

Displace pixels around detected edges. Try tangent mode to drag texture along contours.

**Controls** Shift % · Edge scale % · Direction · Edges.

<details>
<summary>Example settings</summary>

```json
{
  "distance": 8,
  "scale": 1,
  "direction": "Normal",
  "edge": "clamp"
}
```

</details>

## 2. Grid / Grid Split

Split the picture into tiles. Shift alternate rows or columns and set the gap color.

**Controls** Columns · Rows · X offset % · Y offset % · Scheme · Gap % · Gap finish · Gap color.

<details>
<summary>Example settings</summary>

```json
{
  "columns": 6,
  "rows": 5,
  "offsetX": 25,
  "offsetY": 12,
  "order": "Bands",
  "gap": 5,
  "finish": "Color",
  "tint": "#171a20"
}
```

</details>

## 3. Reeded glass

Refract strips through ribbed glass. Set the plate width first, then adjust refraction and reflections.

**Controls** Plate position % · Plate width % · Row angle · Row pitch % · Refraction % · Dispersion % · Softness % · Plate edges % · Doubling % · Reflections % · Irregularity %.

<details>
<summary>Example settings</summary>

```json
{
  "center": 51,
  "band": 48,
  "angle": 0,
  "pitch": 3.6,
  "bend": 37,
  "chroma": 9,
  "haze": 14,
  "seam": 9,
  "depth": 0,
  "reflection": 0,
  "variation": 0
}
```

</details>

## 4. Scale X / Y

Scale the two axes independently around a pivot. Use unequal values to stretch the subject.

**Controls** Pivot X % · Pivot Y % · Scale X % · Scale Y % · Edges · Sampling.

<details>
<summary>Example settings</summary>

```json
{
  "x": 50,
  "y": 50,
  "horizontal": 125,
  "vertical": 85,
  "edge": "clamp",
  "sampling": "linear"
}
```

</details>

## 5. Inclination / Shear

Shear the image along one axis. Move the pivot to keep a chosen edge in place.

**Controls** Pivot X % · Pivot Y % · Inclination ° · Axis · Edges · Sampling.

<details>
<summary>Example settings</summary>

```json
{
  "x": 50,
  "y": 50,
  "angle": 20,
  "axis": "X",
  "edge": "clamp",
  "sampling": "linear"
}
```

</details>

## 6. Lens / Bulge and Pinch

Expand or pinch a circular region. Position the center and set the radius before changing strength.

**Controls** Pivot X % · Pivot Y % · Radius (% of short edge) · Bulge · Edges · Sampling.

<details>
<summary>Example settings</summary>

```json
{
  "x": 50,
  "y": 50,
  "radius": 50,
  "strength": 65,
  "edge": "clamp",
  "sampling": "linear"
}
```

</details>

## 7. Wave Warp

Bend the image into waves. Cycles control repetition and phase shifts the wave along its path.

**Controls** Amplitude % · Cycle · Phase ° · Axis · Edges · Sampling.

<details>
<summary>Example settings</summary>

```json
{
  "amplitude": 8,
  "cycles": 3,
  "phase": 0,
  "axis": "X",
  "edge": "clamp",
  "sampling": "linear"
}
```

</details>

## 8. Pixel stretch

Sample a narrow strip and extend it across the image. Move the sample line to change the streak colors.

**Controls** Direction ° · Sample line % · Sample band % · Extension % · Edges · Sampling.

<details>
<summary>Example settings</summary>

```json
{
  "angle": 0,
  "position": 50,
  "width": 1,
  "reach": 100,
  "edge": "clamp",
  "sampling": "linear"
}
```

</details>

## 9. Displacement map

Use a map to shift image coordinates. Choose how pixels outside the frame are sampled.

**Controls** Shift X % · Shift Y % · Map repetition · Edges · Custom map · Sampling.

<details>
<summary>Example settings</summary>

```json
{
  "x": 8,
  "y": 8,
  "scale": 1,
  "edge": "clamp",
  "maskData": null,
  "sampling": "linear"
}
```

</details>

## 10. Fresnel · refraction

Refract the image through rings, parallel bands or a grayscale mask. Set frequency before adjusting depth.

<details>
<summary>Example settings</summary>

```json
{
  "mode": "circular",
  "frequency": 12,
  "angle": 0,
  "maskData": null
}
```

</details>

## 11. Liquid / melting

Warp pixels with a drip, wave or vortex. Choose the direction and adjust frequency for different scales.

<details>
<summary>Example settings</summary>

```json
{
  "mode": "melt",
  "frequency": 8,
  "angle": 90
}
```

</details>

## 12. Ribbed glass

Bend the image through parallel glass ridges. For a movable plate, try Reeded glass.

## 13. Refraction of waves

Refract pixels in ripples. Use straight lines in the source to judge the displacement.

## 14. Vortex

Twist the image around its center. Reduce opacity to mix in the original geometry.

## 15. Mosaic

Group neighboring pixels into larger color blocks. Place before a screen for a coarser source.

[↑ Effect catalog](effetti.md)
