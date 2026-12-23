# Analog

[← Effect catalog](effetti.md) · [Guide](README.md)

![1: Analog Error; 2: Damaged VHS; 3: TV static; 4: Composite signal · NTSC / PAL; 5: FM · video synthesizer; 6: Tracking / vertical hold](assets/lilies-43-analogico-0.png)

![7: Film · dust and transport; 8: Film · color response](assets/lilies-43-analogico-1.png)

## 1. Analog Error

Break horizontal sync to bend outlines. Raise color separation for fringes and adjust speed for motion.

**Controls** Sync loss · Color separation · Noise bands · Noise · Speed · Seed.

<details>
<summary>Example settings</summary>

```json
{
  "distortion": 70,
  "chroma": 75,
  "bands": 60,
  "noise": 35,
  "speed": 35,
  "seed": 42
}
```

</details>

## 2. Damaged VHS

Choose Worn tape for stronger tracking errors. Increase color bleed, then add tape wear to break up edges.

**Controls** VHS profile · Tracking · Color bleed · Tape wear · Noise · Speed · Seed.

<details>
<summary>Example settings</summary>

```json
{
  "profile": "Classic",
  "tracking": 55,
  "bleed": 65,
  "dropout": 45,
  "noise": 25,
  "speed": 35,
  "seed": 42
}
```

</details>

## 3. TV static

Mix static into the signal. Use Mono for common noise across channels or RGB for colored speckles.

**Controls** Density · Grain size · Interference · Color · Speed · Seed.

<details>
<summary>Example settings</summary>

```json
{
  "density": 85,
  "size": 2,
  "bands": 35,
  "color": "Mono",
  "speed": 35,
  "seed": 42
}
```

</details>

## 4. Composite signal · NTSC / PAL

Select NTSC or PAL. Reduce color bandwidth for softer edges and adjust delay to shift color relative to brightness.

**Controls** Signal profile · Standard · Color bandwidth loss · Color delay % · Luma/chroma crosstalk · Phase error · Edge ringing · Speed · Seed.

<details>
<summary>Example settings</summary>

```json
{
  "profile": "Classic",
  "standard": "NTSC",
  "bandwidth": 60,
  "delay": 0.6,
  "crosstalk": 45,
  "phase": 12,
  "ringing": 25,
  "speed": 25,
  "seed": 42
}
```

</details>

## 5. FM · video synthesizer

Modulate a carrier with image brightness. Change carrier cycles for line spacing and deviation for relief.

**Controls** Carrier cycles · FM Deviation · Phase ° · Scanning · Color · Speed · Seed.

<details>
<summary>Example settings</summary>

```json
{
  "frequency": 80,
  "drive": 65,
  "phase": 0,
  "axis": "X",
  "color": "source",
  "speed": 25,
  "seed": 42
}
```

</details>

## 6. Tracking / vertical hold

Place the torn band with the position control. Increase its shift or add vertical drift for a slipping picture.

**Controls** Tear position % · Tear height % · Tear shift % · Vertical flow % · Line jitter · Speed · Seed.

<details>
<summary>Example settings</summary>

```json
{
  "position": 75,
  "width": 12,
  "tear": 18,
  "roll": 8,
  "jitter": 20,
  "speed": 25,
  "seed": 42
}
```

</details>

## 7. Film · dust and transport

Add gate movement, dust, scratches and exposure flicker. Preview several frames to see transport instability.

**Controls** Frame instability · Exposure flicker · Dust · Vertical scratches · Speed · Seed.

<details>
<summary>Example settings</summary>

```json
{
  "weave": 20,
  "flicker": 15,
  "dust": 35,
  "scratches": 30,
  "speed": 25,
  "seed": 42
}
```

</details>

## 8. Film · color response

Choose a film response and adjust lifted blacks and highlight warmth. Compare against the original before adding grain.

**Controls** Response · Contrast curve · Lifted blacks · Highlight warmth.

<details>
<summary>Example settings</summary>

```json
{
  "profile": "Hot Negative",
  "contrast": 40,
  "fade": 12,
  "warmth": 25
}
```

</details>

[↑ Effect catalog](effetti.md)
