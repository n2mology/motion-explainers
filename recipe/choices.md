# Choices: shortlists for step 3

Step 3 (`skills/step-3-recommend/`) turns the person's material and rough target into one choice per row below. For each row, offer two or three options from here, mark one as the pick, and give a one-line reason tied to their audience, purpose, length or venue. When nothing in the material decides a row, use the default.

The options grow with the repo: formats come from `templates/INDEX.md`, styles from `styles/INDEX.md`, and modules from `modules/INDEX.md` when that folder exists. Read those indexes; don't offer something that isn't listed there.

## Format

| Option | Suits | Default when |
|---|---|---|
| Deck | A talk with a speaker: one build per click, speaker notes, a PDF and a single-file export | The material is for a talk, seminar, lecture or defence |
| Other formats in `templates/INDEX.md` | Read each line there for what it suits | The person will read it alone, or explore it, rather than hear it |

## Style

Pick from `styles/INDEX.md`. Match the room before the subject:

- **A scientific or academic room:** a calm style with a light background and a serif or neutral sans, such as an editorial or paper look. Default.
- **A public or student audience:** one bolder style with a single accent colour.
- **A projector in a lit room:** a light background. **A dark hall or a screen share:** dark is fine.

Offer at most three, each with the one line from the index that explains why.

## Pacing

| Option | What it means | Default when |
|---|---|---|
| Speaker-led | Each scene plays by itself as the slide lands; clicks only at natural breaks (recipe, step 2) | Default for talks |
| Click per point | One build per click, the speaker controls every reveal | Teaching with questions from the room; a nervous speaker who wants control |
| Self-running | Scenes advance by themselves (`data-auto`) | A kiosk, a looping screen, a file sent to read alone |

Length: about one scene per minute for a talk, fewer for a dense subject. 20 minutes is about 15 to 22 scenes.

## Figures

- **Redraw** a chart from its data as a moving build (bars grow, a line draws, a number counts). Default for any figure with fewer than about 50 data points.
- **Use the original image** when its detail is the point (a micrograph, a field photo, a structure). Register it with `npm run assets` and credit it.
- **Leave it out** when the speaker can say it in a sentence (recipe, P5).

Every figure on screen needs a dated source (recipe, step 3). If a figure has none, it doesn't go on screen.

## Diagrams for key terms

- **A small moving diagram** that behaves the way the thing works, with the definition in the notes. Default for the two or three terms the talk depends on.
- **A labelled still,** for terms the room already half knows.
- **Nothing on screen,** for terms the speaker defines in passing.

## Scene types and modules

- **Declarative builds** (`data-step`, `data-pop`, `data-draw`, `data-grow`, `data-count`, `data-wipe`, `data-type`, `data-dim`, plus `data-loop`). Default: most scenes need nothing else.
- **A module** from `modules/INDEX.md`, when one draws the thing the scene needs.
- **A custom scene** (`DECK.anim`, see the template's `js/scenes.js`), only when the idea needs motion the builds can't express. Name it as the riskiest piece and offer a probe (recipe, step 6).

## Fonts and sizes

- Use the fonts in `fonts/INDEX.md`; they ship with every project, so the talk looks the same on any computer. Default: a sans for text, a serif for headlines in a paper style, a mono for code or numbers in tables.
- Body text 26px or larger on the 1600×900 stage; nothing under 22px, including labels that move. A large hall: 30px body.

## Colours

- The chosen style's palette, unchanged. Default.
- One accent colour for the thing the talk is about, used the same way on every slide.
- Check colour pairs for colour-blind readers: don't let red against green carry a meaning alone; add a shape, a label or a pattern.
