# Superfici

[← Catalogo effetti](effetti.md) · [Guida](README.md)

![1: Luma Mesh / Rutt-Etra; 2: Bassorilievo / luce; 3: Vetrata / mosaico irregolare](assets/superfici.png)

## 1. Luma Mesh / Rutt-Etra

Trasforma la luminanza in un paesaggio di linee, punti o maglia. Densità controlla il dettaglio; Rilievo e Inclinazione definiscono l’apparente profondità. Non genera una mesh 3D esportabile.

**Controlli disponibili:** Disegno · Densità · Rilievo % · Inclinazione · Colore.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "mode": "lines",
  "density": 45,
  "height": 25,
  "tilt": 35,
  "color": "source"
}
```

</details>

## 2. Bassorilievo / luce

Interpreta le variazioni di luminosità come una superficie illuminata. Profondità aumenta il rilievo, Luce ne cambia la direzione e Morbidezza limita i dettagli minuti. Finitura può mantenere i colori sorgente oppure simulare carta, metallo o gesso.

**Controlli disponibili:** Profondità · Luce ° · Morbidezza · Finitura.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "depth": 5,
  "angle": -45,
  "softness": 2,
  "finish": "source"
}
```

</details>

## 3. Vetrata / mosaico irregolare

Semplifica l’immagine in tessere irregolari campionate dai colori originali. Densità varia la dimensione delle tessere, Irregolarità ne sposta i centri e Fuga crea separazioni scure. Riduci la densità per un mosaico più leggibile.

**Controlli disponibili:** Tessere sul lato lungo · Irregolarità · Fuga %.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "density": 18,
  "jitter": 80,
  "border": 10
}
```

</details>

[↑ Catalogo effetti](effetti.md)
