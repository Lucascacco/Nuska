# Uso quotidiano

[← Indice](README.md) · [Composizione e maschere →](composizione.md)

## Aggiungere e organizzare i blocchi

Apri **Aggiungi effetto** e cerca per nome oppure scegli una categoria: Sorgenti, Composizione, Retini, Regolazioni, Effetti. La ricerca è utile anche quando un trattamento colore si trova fra le regolazioni. Puoi segnare elementi come preferiti. Il browser visivo aiuta a scegliere, ma il risultato finale dipende dalla tua immagine.

Ogni blocco può essere selezionato, disattivato, duplicato o eliminato. **Disattivare** conserva i parametri: è il modo più rapido per fare un confronto. **Duplicare** crea un’altra applicazione dello stesso trattamento, quindi il risultato può diventare molto più forte.

## Lavorare in Stack

La sequenza va dall’alto verso il basso. Trascina i blocchi o usa le frecce di riordino. Puoi usare più retini e più istanze dello stesso effetto, entro il limite di 32 blocchi per contenitore, 128 totali e 6 livelli di gruppi.

Una sorgente aggiunta allo Stack — per esempio Testo, Forma o Immagine — funziona come un livello sovrapposto al risultato precedente. Regola opacità e fusione per integrarla. Entra nel livello per elaborare quella sorgente separatamente.

**Ordine pratico di partenza:** regolazioni → deformazioni → retino → effetti di superficie → glow/grana. Non è una regola obbligatoria: spostare il glow prima del retino produce punti luminosi; metterlo dopo sfuma i punti già creati.

## Gruppi e livelli

Seleziona il primo blocco, poi **Maiusc + clic** sull’ultimo e premi **Raggruppa selezione**. L’intervallo mantiene l’ordine. **＋ Gruppo** crea invece un contenitore vuoto. Doppio clic sul gruppo o **Modifica contenuto** apre i blocchi interni; usa le briciole di navigazione per tornare allo Stack principale.

Un gruppo applica i suoi effetti all’ingresso. Un **livello** viene elaborato su trasparenza, poi composto sul risultato sottostante. Le nuove sorgenti diventano automaticamente livelli: entra nel livello per regolare la sorgente e aggiungere effetti locali. Un effetto fuori dal livello modifica tutta la composizione precedente.

Ogni gruppo ha opacità e maschera comuni. Il livello aggiunge il metodo di fusione. Usa **Salva preset gruppo** e **Importa gruppo** per riutilizzare il contenuto. Il preset include le maschere usate dal gruppo. All’importazione vengono copiate con nuovi identificativi, senza sovrascrivere quelle già presenti.

## Controlli rapidi

- Il campo **Nome blocco** rinomina senza modificare il trattamento.
- I pulsanti **＋** tra i blocchi inseriscono esattamente in quel punto.
- I campi numerici consentono valori precisi. ↺ riporta al valore presente all’apertura dell’Inspector; **Ripristina parametri blocco** usa i valori iniziali del programma.
- **Tieni premuto · senza questo blocco** confronta il risultato con il blocco escluso. Rilasciando, torna la composizione completa. Il confronto non viene salvato né esportato.
- Nel browser, **Look pronti** aggiunge un gruppo modificabile. Le miniature di effetti, regolazioni, retini e look mostrano l’intera composizione con l’inserimento nel punto scelto, a bassa risoluzione. Le regolazioni neutre possono apparire identiche alla composizione.

## Intensita, opacita e fusione

**Intensità** è specifica del trattamento: può aumentare spostamento, raggio, grana, iterazioni o quantizzazione. **Opacità** miscela il risultato del blocco con quello in ingresso. Per esempio, abbassare l’intensità di una deformazione riduce lo spostamento; abbassarne l’opacità può mostrare insieme il soggetto deformato e quello originale.

Alcuni effetti di rimappatura colore mostrano solo opacità; vecchi progetti possono conservare un controllo di dosaggio precedente. Materiali come Risograph e Cianotipia introducono una propria interpretazione cromatica: non aspettarti che tutti gli effetti mantengano i colori originali.

| Fusione | Risultato pratico |
| --- | --- |
| Normal | Miscela normale fra ingresso e risultato, secondo l’opacità. |
| Multiply | Tende a scurire; utile per segni o texture chiare con parti scure. |
| Screen | Tende a schiarire; utile per luce su fondi scuri. |
| Overlay | Aumenta contrasto combinando schiarimento e scurimento. |
| Soft light | Contrasto più morbido. |
| Difference | Evidenzia le differenze cromatiche, spesso con un risultato molto grafico. |

La [maschera](composizione.md#maschere) decide **dove** il blocco interviene; opacità e intensità decidono quanto e in quale modo.

## Regolazioni

| Blocco | Uso |
| --- | --- |
| Luminosità / Contrasto | Sposta i toni e ne aumenta o riduce la distanza. Prima del retino cambia la distribuzione dei punti. |
| Curve | Cinque valori di uscita: nero, ombre, mezzitoni, luci e bianco. La curva è RGB comune con interpolazione lineare, non curve separate per canale. |
| Saturazione | Riduce o aumenta il colore. Per una verifica tonale porta la saturazione al minimo. |
| Bilanciamento colore RGB | Corregge separatamente rosso, verde e blu. |
| Esposizione / Gamma | Esposizione modifica la luminosità generale; Gamma redistribuisce i mezzitoni. |

Gradient map, LUT, inversione, bicromia e posterizzazione sono descritti nel [catalogo Colore](effetti-colore.md) e nel [catalogo Luce/Digitale](effetti.md).

## Palette

La palette appartiene al **singolo retino**. Seleziona quel blocco nell’Inspector:

- **Bianco e nero:** usa nero e bianco.
- **Due colori:** usa i primi due colori della palette.
- **Palette personalizzata:** da 2 a 32 colori, aggiungibili e modificabili singolarmente.
- **Colore pieno RGB:** quantizza ciascun canale, con 2–16 livelli per canale; non usa una lista di colori HEX.

Apri **Palette · estrai, importa, esporta** per scegliere una palette pronta, estrarre fino a otto colori distinti dalla sorgente, oppure importare/esportare JSON e GPL. L’estrazione usa la sorgente principale, non la preview già elaborata; se l’immagine è uniforme possono mancare colori distinti sufficienti.

La palette non si applica al retino CMYK, che usa inchiostri propri, né ai colori ASCII, gestiti nella sezione ASCII. Per ricolorare l’intera composizione aggiungi una Gradient map nel punto desiderato della catena.

## Valutare l’anteprima

Usa Adatta per la composizione e il 100% per giudicare punti, grana e scanlines. Quando il browser riduce una trama fine, può comparire moiré: non equivale a una modifica del file. Il riferimento conclusivo è l’export visto al 100%.

La preview rapida è una **bozza**. **Verifica pixel finali** calcola alla scala di esportazione selezionata; **Dettaglio 100%** esegue la verifica e mostra un pixel del risultato per pixel fisico del display. Puoi scorrere il canvas per ispezionare l’immagine. Dopo una modifica si torna alla bozza, mantenendo l’ingombro del canvas. Non avviene un secondo render automatico.

Il ridimensionamento a schermo può ancora produrre moiré sulle trame fini. La verifica al 100% e l’export sono i riferimenti per i dettagli. Aumentare l’export a 2× o 4× aumenta memoria e tempo di elaborazione.

## Confrontare e conservare varianti

I pulsanti **Originale**, **Elaborato** e **Confronto** cambiano soltanto la visualizzazione. In Confronto sposta il cursore per dividere la vista fra sorgente e risultato. Questo confronto non modifica il file esportato.

Con **Cattura variante** conservi una miniatura e le impostazioni correnti, fino a otto proposte. Attendi una preview completa, cattura una variante, modifica i parametri e catturane un’altra. **Applica** ripristina le impostazioni di quella scheda; × la elimina. Assegna un nome nel campo della scheda. Le varianti sono incluse nel progetto `.dstudio` e nel recupero locale. Cambiando immagine principale vengono azzerate; i normali fotogrammi di anteprima video non le cancellano. Non confonderle con le quattro proposte del randomizzatore.

## Randomizzatore

In Stack usa la piccola icona del dado. Scegli le categorie e l’intensità, poi **Genera combinazioni** per ottenere quattro proposte o **Varia parametri** per esplorare alternative. I blocchi selezionati nei controlli di blocco vengono conservati. Scegli una miniatura e premi **Applica allo stack**: osservare le proposte non le applica. Puoi annullare il risultato con Ctrl+Z.
