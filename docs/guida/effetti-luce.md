# Luce

[← Catalogo effetti](effetti.md) · [Guida](README.md)

![1: Lente · morbidezza periferica; 2: Glow selettivo · colore sorgente; 3: Aberrazione cromatica radiale; 4: Sfocatura gaussiana; 5: Sfocatura direzionale; 6: Sfocatura di superficie; 7: Gradiente acido / Acid Gradient; 8: Neon Split; 9: Halation; 10: Anamorphic streaks; 11: Field blur · punti; 12: Glow; 13: Sfocatura; 14: Vignettatura](assets/luce.png)

## 1. Lente · morbidezza periferica

Sfoca progressivamente la periferia lungo raggi rispetto al centro ottico. Centro nitido conserva il soggetto; Sfocatura regola la distanza di campionamento, Dispersione la separazione cromatica. Usa nove campioni per pixel: a raggi estremi possono apparire copie dei contorni. Non è una simulazione completa di profondità di campo.

**Controlli disponibili:** Sfocatura % · Centro nitido % · Dispersione cromatica · Centro X % · Centro Y %.

<details>
<summary>Valori dell’esempio</summary>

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

## 2. Glow selettivo · colore sorgente

Diffonde luce soltanto dalle zone che superano la soglia di luminanza, conservandone il colore. Abbassa Soglia luminanza se non vedi aloni; Raggio controlla l’estensione ed Energia luce la luminosità. Utile dopo un retino colorato su fondo scuro.

**Controlli disponibili:** Soglia luminanza · Raggio % · Energia luce.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "threshold": 45,
  "radius": 5,
  "gain": 5
}
```

</details>

## 3. Aberrazione cromatica radiale

Separa rosso e blu lungo direzioni radiali rispetto al centro scelto. La separazione cresce verso i bordi; sposta Centro X/Y per cambiare il punto ottico. Parti da Separazione 2–3% e intensità 40.

**Controlli disponibili:** Separazione % · Centro X % · Centro Y %.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "distance": 3,
  "x": 50,
  "y": 50
}
```

</details>

## 4. Sfocatura gaussiana

Ammorbidisce i dettagli in tutte le direzioni. Prima del retino riduce la trama fine della sorgente, dopo il retino sfuma i bordi dei punti.

**Controlli disponibili:** Raggio %.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "radius": 2
}
```

</details>

## 5. Sfocatura direzionale

Allunga i dettagli lungo una direzione. Prova un angolo orizzontale su testo verticale e riduci l’opacità per conservare i contorni.

**Controlli disponibili:** Lunghezza % · Angolo °.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "radius": 3,
  "angle": 0
}
```

</details>

## 6. Sfocatura di superficie

Attenua le variazioni locali preservando i bordi più marcati. Utile prima di ridurre il numero di colori su una fotografia.

**Controlli disponibili:** Raggio massimo % · Scala superficie % · Contrasto mappa · Seed.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "radius": 1.2,
  "scale": 12,
  "contrast": 60,
  "seed": 42
}
```

</details>

## 7. Gradiente acido / Acid Gradient

Ricolora la gamma tonale con passaggi di colore accesi. Regola prima il contrasto per cambiare la distribuzione dei colori.

**Controlli disponibili:** Ombre · Mezzitoni · Luci · Posizione mezzitoni % · Contrasto mappa · Peso del campo % · Direzione campo ° · Dettaglio originale %.

<details>
<summary>Valori dell’esempio</summary>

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

Crea separazioni cromatiche luminose. Su fondo scuro, verifica che i tratti più fini rimangano leggibili alla scala finale.

**Controlli disponibili:** Profilo Neon · Colore A · Colore B · Direzione neon ° · Separazione % · Spessore contorno % · Soglia contorni · Intensità alone % · Raggio alone % · Oscuramento base %.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "mode": "Direzionale",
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

Crea aloni caldi intorno alle luci, ispirati alla diffusione nella pellicola. Soglia seleziona le alte luci, Raggio ne estende l’alone e Calore lo rende più rosso. Utile prima della grana, con intensità contenuta.

**Controlli disponibili:** Profilo alone · Soglia luci · Raggio % · Calore.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "profile": "Classico",
  "threshold": 70,
  "radius": 2,
  "warmth": 85
}
```

</details>

## 10. Anamorphic streaks

Allunga le alte luci in strisce direzionali con una dominante fredda. Soglia sceglie le sorgenti luminose, Lunghezza l’estensione e Angolo la direzione. Parti da una scena scura con piccoli punti luminosi.

**Controlli disponibili:** Soglia luci · Lunghezza % · Angolo °.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "threshold": 75,
  "length": 15,
  "angle": 0
}
```

</details>

## 11. Field blur · punti

Applica sfocatura locale attorno a punti modificabili. Ogni punto ha posizione, raggio e forza; puoi aggiungerne fino a 12. Utile per guidare lo sguardo o sfocare aree selezionate; non ricostruisce la profondità della scena.

<details>
<summary>Valori dell’esempio</summary>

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

Diffonde e schiarisce l’immagine con un bagliore generale. Intensità influenza diffusione e contributo luminoso. Se vuoi selezionare soltanto le alte luci usa Glow selettivo, che aggiunge una soglia esplicita.

## 13. Sfocatura

Sfoca uniformemente l’immagine con un filtro separabile. Intensità aumenta il raggio. Prima del retino semplifica i dettagli; dopo il retino ammorbidisce i punti, cambiando il carattere della trama.

## 14. Vignettatura

Scurisce progressivamente i bordi dell’immagine rispetto al centro. Intensità controlla la caduta luminosa. Usala verso la fine della catena, oppure prima del retino se vuoi che anche la vignettatura diventi trama.

[↑ Catalogo effetti](effetti.md)
