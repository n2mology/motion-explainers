# Fonts

OFL fonts that ship with the starter, so a deck looks the same on Windows, macOS and Linux. Each folder holds one variable-weight woff2 (Latin characters) and the font's licence. `npm install` and `npm run new` copy this folder into a project's `vendor/fonts/`; a page links `vendor/fonts/fonts.css`.

| Family | Role | Weights | Folder |
|---|---|---|---|
| Inter | sans | 100-900 | `inter/` |
| Source Serif 4 | serif | 200-900 | `source-serif-4/` |
| JetBrains Mono | mono | 100-800 | `jetbrains-mono/` |
| Nunito | round | 200-1000 | `nunito/` |
| Caveat | hand | 400-700 | `caveat/` |

The deck template maps them to CSS variables: `--sans`, `--serif`, `--mono`, `--round`, `--hand`. `npm run fonts <name>` lists the font Chrome actually drew for every piece of text, so a missing or misspelt family shows up before the audience sees it.

**What the Latin subset leaves out.** None of the five has the subscript digits (₂, U+2080-2089) or Greek letters (α, μ, Δ); another font on the viewer's machine would draw them, so they look different everywhere and `npm run fonts` flags them. Use markup instead: `CO<sub>2</sub>` in HTML, `CO<tspan baseline-shift="sub" font-size="70%">2</tspan>` in SVG, and spell out a Greek letter or draw it. They do have superscript ² and ³, the degree sign, the micro sign (µ, U+00B5) and the minus sign (−).
