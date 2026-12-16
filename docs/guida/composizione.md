# Sorgenti, composizione e maschere

[← Indice](README.md) · [Retini e ASCII →](retini.md)

## Sorgenti disponibili

Una sorgente crea contenuto; un effetto modifica quello che riceve.

| Sorgente | Come usarla |
| --- | --- |
| Immagine | Carica un file per quel livello. Consente immagini diverse nello stesso stack; non confonderla con la sorgente principale importata dalla barra superiore. |
| Testo | Scrivi il contenuto, anche su più righe. Regola colore, dimensione, X/Y, rotazione, bordo, famiglia, peso, allineamento e interlinea. Le famiglie sono sans-serif, serif e monospace del sistema. |
| Forma | Scegli Cerchio, Rettangolo, Triangolo o Rombo. Colore, dimensione, X/Y, rotazione, bordo e larghezza relativa definiscono la sagoma. |
| Gradiente | Scegli due colori, orientamento e forma lineare o radiale. Utile come sfondo o sorgente da elaborare. |
| Colore solido | Riempie il frame con un colore uniforme. In Stack, con opacità piena e Normal, può coprire ciò che sta sotto. |
| Rumore | Genera un’immagine di rumore Uniforme, Gaussiano, Perlin o Cellulare, Mono/RGB. Scala controlla la dimensione; Ottave aggiunge dettaglio al Perlin; Seed cambia il campione. |

Per testo e forma, X/Y sono percentuali rispetto al frame. Puoi oltrepassare i bordi per ottenere elementi parzialmente fuori campo. Il contenuto viene comunque esportato entro le dimensioni del frame: spostarlo non allarga la tela.

**Rumore sorgente** produce una nuova immagine; **Rumore procedurale effetto** perturba i colori di un’immagine già presente. Usa il primo per costruire texture o livelli di composizione, il secondo per sporcare una fotografia.

## Combinare due immagini con effetti locali

1. Importa la foto principale: determina le dimensioni del frame.
2. Aggiungi una sorgente **Immagine**. Compare un livello: aprilo con **Modifica contenuto**.
3. Seleziona la sorgente interna e carica il secondo file.
4. Aggiungi **Trasforma** per posizione, scala, perno e rotazione; aggiungi gli effetti destinati soltanto a questa immagine.
5. Torna allo Stack principale e regola opacità, fusione e maschera del livello.

Il secondo livello viene composto sopra il risultato precedente, rispettando la trasparenza. Un’immagine opaca a pieno frame copre lo sfondo. Gli effetti dopo il livello, nello Stack principale, elaborano invece l’immagine composta.

Testo e forma seguono lo stesso flusso. Per esempio: livello Testo → testo interno → deformazione interna → torna al livello → fusione. La deformazione non coinvolge la foto sottostante.

**Trasforma** non cambia le dimensioni del file esportato. Le deformazioni Scala X/Y, Shear, Lente, Wave Warp, Pixel stretch, Displacement e Kaleidoscope offrono bordi clamp/repeat/mirror/transparent e campionamento linear/nearest. Linear ammorbidisce i passaggi; nearest conserva i pixel netti.

## Maschere

Una maschera è un’immagine di controllo: **bianco applica**, **nero conserva l’ingresso**, **grigio applica parzialmente**. Non è una seconda immagine da vedere nel risultato.

1. Apri **Assets → Maschere condivise** oppure **＋ Crea maschera** nell’Inspector.
2. Crea la maschera e scegli un componente.
3. Regola posizione, dimensioni, orientamento e soglie dove disponibili.
4. Assegna la maschera al blocco tramite **Maschera condivisa**. Anche un gruppo o livello può avere una maschera comune.
5. Inverti la maschera per scambiare zona protetta e zona elaborata. Aumenta la sfumatura se il bordo è troppo netto.

Per dipingere, imposta il componente Pennello/Immagine/Soggetto con centro 50/50, dimensioni 100/100 e angolo 0; poi usa il pennello e la cancellazione. **Vista B/N / overlay** alterna la maschera pura e la sovrapposizione sulla sorgente.

Una maschera condivisa può controllare più effetti. Cambiandola, cambiano tutte le assegnazioni che la usano. Le maschere condivise sono riferite alla sorgente principale e alle sue coordinate: non seguono automaticamente un soggetto deformato da un effetto a valle.

| Tipo | Uso tipico |
| --- | --- |
| Gradiente lineare | Transizione da un lato all’altro. |
| Radiale / ellittico | Isola un centro o una zona ovale. |
| A specchio | Seleziona una fascia con transizioni su entrambi i lati. |
| Cornice | Controlla bordi e periferia del frame. |
| Rumore morbido / Nuvole | Applicazione irregolare con transizioni organiche. |
| Blocchi casuali / Celle | Distribuzione a tasselli o macchie. |
| Luminosità | Seleziona una fascia tonale della sorgente. |
| Gamma cromatica | Seleziona un colore e una tolleranza. |
| Pennello | Disegna manualmente l’area. |
| Immagine B/N | Importa una maschera preparata altrove. |
| Soggetto assistito | Seleziona una regione a partire da un punto e dalla tolleranza, con modalità soggetto/sfondo; rifinisci col pennello. Non usa riconoscimento semantico AI. |

Puoi unire più componenti nella stessa maschera: **addizione** amplia, **sottrazione** esclude, **intersezione** mantiene la parte comune. Opacità globale, sfumatura ed espansione rifiniscono il risultato. Limiti: 16 maschere, fino a 6 componenti ciascuna.

## Esempio: sfocare soltanto i bordi

Aggiungi Sfocatura → crea una maschera radiale centrata → inverti la maschera → aumenta la sfumatura → regola raggio e intensità della sfocatura. Il soggetto centrale resta leggibile e la periferia si ammorbidisce. Se vuoi più zone indipendenti usa Field blur con diversi punti.
