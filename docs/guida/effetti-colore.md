# Color

[← Effect catalog](effetti.md) · [Guide](README.md)

![1: Gradient map; 2: LUT .cube; 3: Inversion; 4: Bichromatic map; 5: Posterize](assets/lilies-43-colore.png)

## 1. Gradient map

Map brightness to a sequence of color stops. Slide the stops to control where colors meet.

<details>
<summary>Example settings</summary>

```json
{
  "stops": [
    {
      "position": 0,
      "color": "#171b38"
    },
    {
      "position": 50,
      "color": "#b44b80"
    },
    {
      "position": 100,
      "color": "#ffe6b5"
    }
  ],
  "reverse": false
}
```

</details>

## 2. LUT .cube

Load a 3D .cube lookup table. Place it before dithering to grade the source or after to recolor the print.

<details>
<summary>Example settings</summary>

```json
{
  "cube": "Demo LUT 2×2×2 (manifest)"
}
```

</details>

## 3. Inversion

Reverse the colors. Try it before dithering to exchange the roles of light and dark.

## 4. Bichromatic map

Replace the tonal range with two colors. Choose contrasting endpoints to retain legibility.

## 5. Posterize

Reduce the number of tonal steps. Smooth gradients reveal the resulting bands most clearly.

[↑ Effect catalog](effetti.md)
