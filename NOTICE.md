# Licences and third-party software

## This repository

- **Code** (everything not listed below) is under the MIT licence in [`LICENSE`](LICENSE).
- **Showcase text and drawings** (the explainers in `showcase/`, once added) are under [Creative Commons Attribution 4.0 International](LICENSES/CC-BY-4.0.txt) (CC BY 4.0). Each showcase lists its own sources and credits in its `SOURCES.md`; third-party material it uses keeps its own licence.

## Software installed by `npm install` (not stored in this repository)

| Package | Licence | Notes |
|---|---|---|
| [GSAP](https://gsap.com) and its plugins | GSAP's own [Standard "no charge" licence](https://gsap.com/standard-license), **not MIT** | Fetched from npm by each user. A single-file export carries GSAP inside it; the tools keep GSAP's own licence header intact, and you must not remove it. The MIT licence of this repository does not cover GSAP. |
| [Reveal.js](https://revealjs.com) | MIT | Runs the deck format. |
| [three.js](https://threejs.org) | MIT | Draws `modules/protein`. Fetched from npm; the tools wrap it so it also runs from disk. |
| [playwright-core](https://playwright.dev) | Apache-2.0 | Used only by the tools that test and export, to drive a browser that is already installed. |

## Fonts (stored in this repository)

The fonts in `fonts/` (Inter, Source Serif 4, JetBrains Mono, Nunito, Caveat) are under the [SIL Open Font License 1.1](https://openfontlicense.org); each folder holds its `OFL.txt`. They may be bundled and shared with your projects and exports; they may not be sold on their own.

The protein module's demo data, `modules/protein/data/1mbn.pdb` (PDB entry 1MBN, trimmed), comes from the RCSB Protein Data Bank and is CC0.

`npm install` copies GSAP, Reveal.js and three.js into each project's `vendor/` folder, which git ignores, so a project also opens straight from disk.

## Your own work

Your projects are yours: this repository's licences don't apply to them. Only use pictures, data and text in them that you have the right to use, and credit your sources.
