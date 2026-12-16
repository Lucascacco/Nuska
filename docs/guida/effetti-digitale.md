# Digitale

[← Catalogo effetti](effetti.md) · [Guida](README.md)

![1: JPEG glitch · byte corruption; 2: JPEG · compressione e blocchi; 3: CRT / fosfori; 4: Pixel sorting; 5: Image rotting; 6: Separazione RGB; 7: Spostamento bande; 8: Scanlines; 9: Rumore procedurale; 10: Grana](assets/digitale.png)

## 1. JPEG glitch · byte corruption

Ricodifica una copia in JPEG, modifica byte nei dati compressi e la decodifica. Qualità controlla la codifica, Byte alterati e intensità il numero delle modifiche; Seed la loro posizione. Non modifica il file sorgente. Header, tabelle, marker e byte stuffing sono preservati. Fino a quattro tentativi con danno ridotto; se falliscono resta il frame originale con avviso. L’aspetto dipende dal decoder del browser e dalla risoluzione: usa Pixel finali per giudicare l’export. Alpha ripristinato dalla sorgente. Distinto da Compressione JPEG simulata (jpegDamage); più lento, soprattutto in video.

**Controlli disponibili:** Qualità codifica JPEG · Byte alterati · Seed.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "quality": 70,
  "damage": 12,
  "seed": 42
}
```

</details>

## 2. JPEG · compressione e blocchi

Simula compressione mediante blocchi DCT 8×8, quantizzazione e danni ai blocchi. Qualità JPEG bassa produce artefatti più forti; Blocchi danneggiati aggiunge discontinuità e Riduzione cromatica attenua il colore. Non modifica né corrompe un file JPEG: funziona anche su PNG.

**Controlli disponibili:** Qualità JPEG · Blocchi danneggiati % · Riduzione cromatica.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "quality": 25,
  "damage": 15,
  "chroma": 50
}
```

</details>

## 3. CRT / fosfori

Simula righe, fosfori RGB e curvatura di un monitor. Densità varia le righe, Curvatura deforma lo schermo e Diffusione luce ammorbidisce il contrasto dei fosfori. Controlla il risultato al 100%: le trame fini cambiano percezione quando ridotte.

**Controlli disponibili:** Profilo CRT · Geometria CRT · Maschera fosfori (Diffuso) · Usura ai bordi · Righe sul lato lungo · Curvatura · Diffusione luce.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "profile": "Classico",
  "screen": "Originale",
  "phosphor": 45,
  "peripheral": 0,
  "density": 90,
  "curve": 20,
  "bloom": 25
}
```

</details>

## 4. Pixel sorting

Riordina i pixel per luminosità lungo righe o colonne entro le soglie scelte. Bassa/alta selezionano i toni coinvolti; Reverse inverte l’ordine. Intensità aumenta la lunghezza dei tratti ordinati: abbassala per interventi locali.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "axis": "horizontal",
  "low": 20,
  "high": 85,
  "reverse": false
}
```

</details>

## 5. Image rotting

Degrada l’immagine per blocchi, producendo corruzione visiva e perdita di informazione. Dimensione blocco definisce la scala, Decadimento la probabilità/forza del deterioramento. Il file originale resta invariato.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "block": 12,
  "decay": 50
}
```

</details>

## 6. Separazione RGB

Sposta i canali rosso e blu in direzioni orizzontali opposte, creando frange colorate. Intensità regola la separazione; usa valori bassi per un difetto ottico e alti per una scomposizione grafica. La variante radiale usa invece un centro ottico.

## 7. Spostamento bande

Sposta orizzontalmente alcune bande dell’immagine. Intensità aumenta l’ampiezza dello spostamento. È più essenziale di Analog Error: utile per tagli netti senza aggiungere rumore e numerosi difetti insieme.

## 8. Scanlines

Scurisce righe orizzontali periodiche. Intensità ne aumenta il contrasto; l’effetto non aggiunge curvatura o fosfori. Usalo dopo il retino e controlla la resa alla dimensione di esportazione.

## 9. Rumore procedurale

Perturba i colori dell’immagine con rumore uniforme, gaussiano, Perlin o cellulare. Mono usa lo stesso disturbo nei canali, RGB li differenzia; Scala e Ottave regolano la struttura. A differenza della sorgente Rumore, questo effetto modifica un’immagine in ingresso.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "type": "Uniforme",
  "channels": "Mono",
  "scale": 8,
  "octaves": 3,
  "seed": 42
}
```

</details>

## 10. Grana

Aggiunge grana classica o profili artistici Colore 50, 400, 800, Bianco e nero 400 e tirato. Nei profili puoi regolare dimensione, morbidezza, irregolarità, componente cromatica e risposta di ombre/mezzitoni/luci. Per fotogramma cambia il campione nel video; i nomi non indicano emulazioni certificate di pellicole commerciali.

<details>
<summary>Valori dell’esempio</summary>

```json
{
  "profile": "Colore 400",
  "motion": "Fissa",
  "size": 1.4,
  "soft": 28,
  "rough": 32,
  "chroma": 16,
  "shadows": 90,
  "mids": 100,
  "highs": 55
}
```

</details>

[↑ Catalogo effetti](effetti.md)
