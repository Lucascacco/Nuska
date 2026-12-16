# Video / tempo

[← Catalogo effetti](effetti.md) · [Guida](README.md)

![1: Slit-scan temporale; 2: Time echo / scie; 3: Feedback / tunnel; 4: Motion extraction; 5: Optical-flow melting · blocchi](assets/video-tempo.png)

## 1. Slit-scan temporale

Compone fasce dell’immagine usando fotogrammi di istanti diversi. Memoria in frame determina il ritardo disponibile e Direzione l’orientamento delle fasce. Serve una sequenza con movimento; sul singolo frame viene saltato.

**Controlli disponibili:** Memoria in frame · Direzione °.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "frames": 12,
  "angle": 90
}
```

</details>

## 2. Time echo / scie

Combina il presente con fotogrammi precedenti, producendo scie. Memoria in frame ne limita la durata; Persistenza mantiene più a lungo il passato. Provalo su un soggetto che attraversa uno sfondo fermo, usando anteprima video.

**Controlli disponibili:** Memoria in frame · Persistenza.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "frames": 16,
  "decay": 95
}
```

</details>

## 3. Feedback / tunnel

Riutilizza ricorsivamente il risultato precedente con zoom e rotazione. Persistenza regola quanto rimane, Zoom per frame e Rotazione per frame creano tunnel o spirali. Gli effetti si accumulano nel tempo: valuta una clip, non un singolo frame.

**Controlli disponibili:** Persistenza · Zoom per frame % · Rotazione per frame °.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "decay": 80,
  "zoom": 102,
  "angle": 1
}
```

</details>

## 4. Motion extraction

Confronta la luminanza con il fotogramma precedente e attenua le zone ferme. Soglia movimento esclude variazioni piccole, Amplificazione rende visibili quelle rimaste. Non segmenta semanticamente oggetti e non è un sistema di tracking.

**Controlli disponibili:** Soglia movimento · Amplificazione.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "threshold": 1,
  "gain": 12
}
```

</details>

## 5. Optical-flow melting · blocchi

Stima spostamenti locali per blocchi e trascina il risultato precedente. Blocchi sul lato lungo controlla la suddivisione, Ricerca movimento la distanza esaminata e Persistenza l’accumulo. È una stima a blocchi, non optical flow denso o generazione di fotogrammi intermedi.

**Controlli disponibili:** Blocchi sul lato lungo · Ricerca movimento px · Persistenza.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "block": 30,
  "distance": 8,
  "decay": 90
}
```

</details>

[↑ Catalogo effetti](effetti.md)
