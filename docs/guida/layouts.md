# Five editable page layouts

[Guide](README.md) · [Export](salvataggio.md)

Open a still image. Choose **+ Effect**, search for a layout below and press Enter. Keep it last in the stack for page-sized output. Select its row to change the paper, image fit and lettering in the Inspector. Save a full project to keep editing.

| Layout | First adjustment |
| --- | --- |
| Contact sheet | Set columns and rows, then vary Detail zoom to sample different areas of the same image. Turn Perforations off for plain film edges. |
| Zine cover | Set a masthead, subtitle and issue. Adjust the band and margins around the upright image. |
| Specimen card | Enter a collection, reference and title. Put each metadata field on its own line. |
| Fax | Clear optional details for a minimal header. Adjust Thermal printing and Scanlines independently. |
| Archival composition | Start with a 5 × 3 grid on ivory paper. Contain fits the entire image. Cover fills the cell by cropping. |

## Make a reproducible archive

![Archival composition with a 5 by 3 grid of lily variations](ui/archive.jpg)

1. Set **Seed** and **Variety %**. With the same input and settings, the same seed repeats the variations. Lower Variety for subtler differences.
2. Open **Archive cells**, choose a **Cell** and enable **Lock variation**. Click **Regenerate unlocked cells** to advance the seed for the remaining cells. A lock preserves that variation's seed and variety. Editing the source still affects it.
3. Set **Code prefix**, **First number** and **Number digits** for the sequence. Use **Cell code** to override one caption.
4. Choose **Choose cell image…** to embed a PNG, JPEG or WebP at up to 1024 px on its long side. It stays independent of seed changes. **Use stack image** restores the generated variation.
5. Check the 3:2 page with **Canvas → Check final pixels** and export a PNG. Keep a separate full project with the editable grid.
