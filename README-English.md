# Isle of Selection: Chronicle of Life

## Run locally

1. Extract the archive and open the game folder in a terminal.
2. Run `npm start` with Node.js 18 or later.
3. Open `http://localhost:3000/`.

English is the default on a fresh visit. The language button in the top bar switches between English and Simplified Chinese. The game remembers the last language used in that browser.

The three playable Chronicle of Life chapters are the Cambrian, Ordovician, and Silurian. The classic nine-seat match supports one to nine human players and fills empty seats with AI. The English rulebook is included as `Isle of Selection - Rulebook (EN).docx`.

## Maintain the English text

- `public/js/english-catalog.js` holds the added English copy. Exact entries pair a source phrase with its English wording. In patterns, `{v0}`, `{v1}`, and related placeholders are the values inserted by the original renderer.
- `public/js/english-presentation.js` applies the copy when the game renders. `public/css/english.css` controls English-specific wrapping and compact trait labels.
- Run `npm run build` after edits to rebuild the browser bundles. The original `public/js/i18n.js` still supplies the existing interface translations.

## Campaign names

Broad groups use familiar English labels such as trilobite, sea lily, green algae, and cyanobacteria. When the game identifies a species, the guide and story can use its binomial, with the genus alone on compact cards. Entries identified only to genus in the source use that genus. Generic entries such as the parasitic tubeworm and boring spionid keep descriptive names.

- *Myllokunmingia fengjiaoa* and *Omnidens amplus*. [The Cambrian Fossils of Chengjiang, China](https://www.wiley.com/en-cn/shop/general-introductory-earth-sciences/the-cambrian-fossils-of-chengjiang-china-the-flowering-of-early-animal-life-2nd-edition-p-9781118896266)
- *Helcionella*. [Helcionelloid molluscs from the lower Cambrian of southern Sweden](https://doi.org/10.1080/08912963.2023.2234393)
- *Pentecopterus decorahensis*. [Description of the Winneshiek eurypterid](https://doi.org/10.1186/s12862-015-0443-9)
- *Sacabambaspis janvieri*. [American Museum of Natural History specimen record](https://lbry-web-007.amnh.org/digital/index.php/items/show/39089), [The tail of the Ordovician fish Sacabambaspis](https://pmc.ncbi.nlm.nih.gov/articles/PMC2373808/)
- *Xiushanosteus mirabilis* and *Shenacanthus vermiformis*. [The oldest complete jawed vertebrates from the early Silurian of China](https://doi.org/10.1038/s41586-022-05136-8)
- *Tujiaaspis vividus*. [Galeaspid anatomy and the origin of vertebrate paired appendages](https://doi.org/10.1038/s41586-022-04897-6)
- *Xiushuiaspis* and *Sinogaleaspis*. [Study of the Silurian sinogaleaspid assemblage of Jiangxi](https://pmc.ncbi.nlm.nih.gov/articles/PMC7233274/)
- *Qilinyu rostrata*. [A Silurian maxillate placoderm illuminates jaw evolution](https://doi.org/10.1126/science.aah3764)
