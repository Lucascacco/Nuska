# Composizione

[← Catalogo effetti](effetti.md) · [Guida](README.md)

![1: Kaleidoscope; 2: Repeater](assets/composizione.png)

## 1. Kaleidoscope

Ripiega il contenuto in settori radiali speculari. Settori stabilisce le ripetizioni, Centro sceglie la zona da campionare, Rotazione e Zoom rifiniscono la composizione. Funziona bene con soggetti decentrati e dettagli contrastati.

**Controlli disponibili:** Settori · Rotazione ° · Zoom · Centro X % · Centro Y % · Bordi · Campionamento.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "sectors": 6,
  "angle": 0,
  "zoom": 1,
  "x": 50,
  "y": 50,
  "edge": "clamp",
  "sampling": "linear"
}
```

</details>

## 2. Repeater

Ripete l’immagine in griglia, specchio, cerchi concentrici, rotazione, disposizione radiale o spirale. Regola righe/colonne o numero copie secondo la modalità; Scala, Angolo e Spaziatura definiscono il ritmo. Il fondo può essere trasparente.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "mode": "grid",
  "columns": 3,
  "rows": 3,
  "count": 8,
  "scale": 80,
  "angle": 20,
  "gap": 5,
  "centerX": 50,
  "centerY": 50,
  "radius": 25,
  "background": "#101112",
  "transparent": false
}
```

</details>

[↑ Catalogo effetti](effetti.md)
