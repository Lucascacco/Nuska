# Video / time

[← Effect catalog](effetti.md) · [Guide](README.md)

![1: Time Slit-scan; 2: Time echo / trails; 3: Feedback / tunnel; 4: Motion extraction; 5: Optical-flow melting · blocks](assets/lilies-43-video-tempo.png)

## 1. Time Slit-scan

Combine strips from successive frames. Use a moving source and extend the frame history for deeper time offsets.

**Controls** Frame history · Direction °.

<details>
<summary>Example settings</summary>

```json
{
  "frames": 12,
  "angle": 90
}
```

</details>

## 2. Time echo / trails

Leave fading traces behind moving objects. Increase persistence for longer trails.

**Controls** Frame history · Persistence.

<details>
<summary>Example settings</summary>

```json
{
  "frames": 16,
  "decay": 95
}
```

</details>

## 3. Feedback / tunnel

Feed the previous frame back into the next. Small changes in zoom or rotation accumulate into a tunnel.

**Controls** Persistence · Zoom per frame % · Rotation per frame °.

<details>
<summary>Example settings</summary>

```json
{
  "decay": 80,
  "zoom": 102,
  "angle": 1
}
```

</details>

## 4. Motion extraction

Compare adjacent frames to reveal motion. Raise the threshold to reject noise.

**Controls** Motion threshold · Amplification.

<details>
<summary>Example settings</summary>

```json
{
  "threshold": 1,
  "gain": 12
}
```

</details>

## 5. Optical-flow melting · blocks

Estimate movement in blocks and smear pixels along it. Tune block size and search distance on a short preview.

**Controls** Blocks on long edge · Motion search px · Persistence.

<details>
<summary>Example settings</summary>

```json
{
  "block": 30,
  "distance": 8,
  "decay": 90
}
```

</details>

[↑ Effect catalog](effetti.md)
