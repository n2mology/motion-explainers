# Sources: "Let's recap on AI"

Every claim on screen and where it comes from, by slide. Facts were checked between 9 and 10 December 2026.
Grades: **S** = read on the source page itself, **SR** = a search result or secondary coverage only, **I** = an inference from S items.
Only S items appear on screen; estimates are labelled as estimates on screen. What is generated, stylised or drawn for the deck is said here and in the speaker notes, never on the slides.
The history entries (slides 2-10) are standard references: check page numbers before quoting them.
Product and company names appear as text only. No product logos are used anywhere in this showcase.

## How we got here (slides 1-11)

- **#opening** Slide 1. The research questions in the chat bar were written for this talk. The network and the brain are drawn.
- **#1943** Slide 2, "A neuron, as logic." McCulloch, W. S. & Pitts, W. (1943). *A logical calculus of the ideas immanent in nervous activity.* Bulletin of Mathematical Biophysics 5, 115–133. The threshold unit (fires when at least two inputs are on) is the paper's idea, drawn as a sketch.
- **#1956** Slide 3, the card. The Dartmouth Summer Research Project on Artificial Intelligence was held in 1956; the term comes from its 1955 proposal by McCarthy, Minsky, Rochester and Shannon.
- **#1958** Slide 3, "A machine learns to draw a line." Rosenblatt, F. (1958). *The perceptron: a probabilistic model for information storage and organization in the brain.* Psychological Review 65(6), 386–408. The points are generated for the slide; the line moves by the real perceptron update rule (w ← w + rate × label × x), computed live.
- **#1966** Slide 4, "A program that talks back." Weizenbaum, J. (1966). *ELIZA: a computer program for the study of natural language communication between man and machine.* Communications of the ACM 9(1), 36–45. Every line of the conversation ("Men are all alike." … "WHAT WOULD IT MEAN TO YOU IF YOU GOT SOME HELP") is quoted from the paper's sample conversation. The tile mechanism (key word, pronoun swap, reply template) follows the paper's keywords, decomposition and reassembly rules, simplified.
- **#winters** Slide 5. The hype curve is a schematic (its height is not data). Events: ELIZA's big promises (1966); the Lighthill Report, written July 1972, published 1973, for the UK Science Research Council; Japan's Fifth Generation project (ICOT, 1982); the expert-systems boom (XCON at DEC from 1980; over $1bn a year in corporate AI spending by 1985); the collapse of the AI (Lisp-machine) computer market (1987). Research line, primary papers: automatic differentiation (Linnainmaa, 1970); backprop first described (Werbos, 1974 thesis); neocognitron (Fukushima, Biological Cybernetics 1980); Hopfield network (PNAS 79, 1982); backprop published (Rumelhart, Hinton & Williams, Nature 323, 1986); a convolutional network reads digits (LeCun et al., Neural Computation 1, 1989); support vector machines (Boser, Guyon & Vapnik, COLT 1992). The 1970 and 1974 stones are standard history-of-backprop references. "Real capability", the coins, roots and frost are illustration.
- **#1986** Slide 6, "Hidden layers learn from their errors." Rumelhart, D. E., Hinton, G. E. & Williams, R. J. (1986). *Learning representations by back-propagating errors.* Nature 323, 533–536. The points are generated for the slide.
- **#1998** Slide 7, "Networks learn to read handwriting." LeCun, Y., Bottou, L., Bengio, Y. & Haffner, P. (1998). *Gradient-based learning applied to document recognition.* Proceedings of the IEEE 86(11), 2278–2324: "reading millions of checks per month in several banks across the United States" (introduction; NCR). The abstract says "several million checks per day", so the slide says only "millions". The digit, stroke and layer icons are a sketch.
- **#2012** Slide 8, "Deeper networks, trained on graphics chips." Krizhevsky, A., Sutskever, I. & Hinton, G. E. (2012). *ImageNet classification with deep convolutional neural networks.* NeurIPS 2012. Trained on two GPUs; won ILSVRC 2012 with a top-5 test error of 15.3% against 26.2% for the second-best entry (lower is better). "Edges, parts, objects" is the usual description of what successive layers respond to (Zeiler & Fergus, 2014). The input photo is "Orange tabby cat" by Leroy Skalstad via Pixabay, CC0 (Wikimedia Commons, File:Orange_tabby_cat-932269.jpg). The feature icons and the scanner are a sketch.
- **#2016** Slide 9. The board replays the real record of Game 2, Lee Sedol v AlphaGo, 10 March 2016: AlphaGo Black, 211 moves, Black wins by resignation (SGF from the CWI Go archive, media/go/game2.sgf; the moves of a public game are facts). Move 37 is B[oj]. "A 1 in 10,000 chance a human would play it": Google DeepMind, "In game two, it played Move 37 — a move that had a 1 in 10,000 chance of being used" (deepmind.google/research/alphago); it is the policy network's estimate. Match 4–1. How AlphaGo learned (Silver et al., Nature 529, 2016): a 13-layer policy network trained on 30 million positions from expert games (KGS), a value network that predicts the winner, and a tree search that looks ahead along the moves the policy network suggests. The search diagram is a sketch of that pipeline, not AlphaGo's real search.
- **#2020** Slide 10. The 3D model is AlphaFold DB entry AF-P69905-F1, model v6 (human haemoglobin subunit alpha, HBA1, UniProt P69905, 142 residues), from alphafold.ebi.ac.uk; © DeepMind Technologies Ltd, **CC BY 4.0** (credited on the slide). Cite Jumper, J. et al. (2021), *Highly accurate protein structure prediction with AlphaFold*, Nature 596, 583–589, and the AlphaFold DB paper (Varadi et al., Nucleic Acids Research 2024). Drawn as a cartoon of the model, coloured by its own per-residue confidence (pLDDT) on AlphaFold's scale; mean 98.06, 99.3% "very high". The sequence on screen is P69905's. On screen: "AlphaFold2's predictions rivalled experimental structures" (Jumper et al. 2021: "accuracy competitive with experimental structures in a majority of cases"; CASP organisers, Kryshtafovych et al., Proteins 2021: "rivaling the corresponding experimental ones in accuracy") and "the organisers called folding solved, at least for single proteins" (same paper: "a solution to the classical protein-folding problem, at least for single proteins").
- **#chat-2022-26** Slide 11. One chat window across five years; the interface is a schematic, not a screenshot, and the invented reference in the 2022 answer is the thing being illustrated. Dates and figures: Part A below. "100 million users in two months" is a UBS estimate from Similarweb data, labelled as an estimate on screen.

## The vocabulary explorer (slide 12)

The definitions in js/terms.js are plain explanations written for this talk. Dates inside them: transformer, 2017 (Vaswani, A. et al., *Attention is all you need*, NeurIPS 2017); MCP, an open standard Anthropic published in November 2024; "vibe coding", Andrej Karpathy, February 2025. "Trained on a large share of the public web" is the general description of how large language models are trained (e.g. Common Crawl in GPT-3, Brown et al. 2020).
The diagrams are sketches. The fake citation in the "hallucination" diagram ("Example et al. (2019)") is deliberately invented: it is the thing being illustrated.

## Now (slides 13-14) {#now}

- **#metr** Slide 13. METR's 50% time horizon: the length of task, in an expert's time, that a model completes half the time. Data **CC BY 4.0, METR**. GPT-2 to GPT-4 from Time Horizon 1.1 (metr.org/time-horizons, page dated 8 Sep 2026; media/metr/benchmark_results_1_1.yaml); GPT-4o onward from METR's Q4 2026 capability update (20 Nov 2026, TH1.1 and TH2 pooled; media/metr/). Doubling time about 3.6 months. The grey dots mix suites (TH1.0, TH1.1, Q4 2026) and are rough positions; the notes say so. Makers are marked by an initial in the dot. The six dated cards are A1, A5 and A6 below.
- **#swarm** Slide 14. The request was written for this talk. The workflow (subagents, each in its own context window) is what deep-research and coding agents do: A3. Citation accuracy, measured: A4.

### A. How the tools grew
- A1 First reasoning model, 12 Sep 2024: o1 solved 83% of IMO qualifying-exam problems vs GPT-4o's 13%. https://openai.com/index/introducing-openai-o1-preview/ S
- A1 30 Sep 2026: Gemini 4 Argon raised its output limit to "1M tokens, up from the previous 64K" and can "generate hundreds of thousands of tokens in a single trajectory". https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-argon/ S
- A1 9 Nov 2026: Claude Fable 5.2 scored 74.2% on Humanity's Last Exam (with tools). OpenAI deep research scored 26.6% on 2 Feb 2025. https://www.anthropic.com/news/claude-fable-and-mythos-5-2 S
- A1 17 Nov 2026: GPT-6.2 Astra, "our new frontier model for your hardest projects". https://help.openai.com/en/articles/9624314-model-release-notes S
- A2 28 May 2020: GPT-3 had "n_ctx=2048 tokens". https://arxiv.org/abs/2005.14165 S
- A2 14 Mar 2023: GPT-4 had 8,192 tokens, and 32,768 in limited access. https://openai.com/index/gpt-4-research/ S
- A2 11 May 2023: Claude went from 9K to 100K. https://www.anthropic.com/news/100k-context-windows SR
- A2 15 Feb 2024: Gemini 1.5 Pro, up to 1M tokens. https://blog.google/technology/ai/google-gemini-next-generation-model-february-2024/ S
- A2 27 Jun 2024: Gemini 1.5 Pro opened 2M to developers. SR
- A2 5 Apr 2025: Llama 4 Scout, 10M tokens (open weights). https://ai.meta.com/blog/llama-4-multimodal-intelligence/ S
- A2 Dec 2026: current Claude models have 1M; Gemini 4 has 1M. https://platform.claude.com/docs/en/about-claude/models/overview S
- A3 Deep research launches: Gemini 11 Dec 2024 (S), OpenAI 2 Feb 2025 (S), Claude Research 15 Apr 2025 (S).
- A3 13 Jun 2025: Anthropic's multi-agent research system beat single-agent Opus 4 by 90.2% on an internal eval. https://www.anthropic.com/engineering/multi-agent-research-system S
- A3 9 Nov 2026: Fable 5.2 "coordinated over 1,000 subagents… for eight days" to build a prototype OS (Anthropic's own launch claim). https://www.anthropic.com/news/claude-fable-and-mythos-5-2 S
- A4 7 Sep 2023, Walters & Wilder: "55% of the GPT-3.5 citations but just 18% of the GPT-4 citations are fabricated". https://pmc.ncbi.nlm.nih.gov/articles/PMC10484980 S
- A4 3 Apr 2026: 3–13% of citation URLs hallucinated; deep research agents had higher rates. https://arxiv.org/abs/2604.03173 S
- A4 14 Sep 2026: across 26 LLMs on biomedical references, "55.4% of responses were fabricated"; the lowest was 10.2% (Claude Opus 4.8, which declined 52.1%). https://arxiv.org/abs/2609.14988 S
- A4 7 May 2026: papers containing a fabricated reference went from 1 in 2,828 (2023) to 1 in 277 (early 2026); STAT on a Lancet study. https://www.statnews.com/2026/05/07/lancet-study-finds-steep-rise-fraudulent-citations-academic-papers/ S (STAT)
- A5 19 Feb 2025: Google AI co-scientist. https://research.google/blog/accelerating-scientific-breakthroughs-with-an-ai-co-scientist/ S
- A5 20 Oct 2025: Claude for Life Sciences. https://www.anthropic.com/news/claude-for-life-sciences S
- A5 16 Apr 2026: GPT-Rosalind (biology and drug discovery). https://openai.com/index/introducing-gpt-rosalind/ S
- A5 28 Oct 2026: Anthropic AI for Science adds 20 institutions (NSF, the Crick, EMBL …). https://www.anthropic.com/news/ai-for-science-expands-foundations-research-institutions S
- A5 30 Oct 2026: GPT-6 Rosalind Research (OpenAI release notes). S
- A6 14 May 2025: AlphaEvolve multiplied 4×4 complex matrices with 48 multiplications. https://deepmind.google/discover/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/ S
- A6 21 Jul 2025: Gemini Deep Think scored 35/42 at the IMO, gold, officially graded (OpenAI claimed 35/42 on 19 Jul). DeepMind blog S
- A6 20–21 May 2026: an OpenAI model disproved Erdős's 1946 unit-distance conjecture; DeepMind resolved 9 of 353 open Erdős problems. https://openai.com/index/model-disproves-discrete-geometry-conjecture/ ; https://arxiv.org/abs/2605.22763 S
- A6 9 Nov 2026: "1,000 Fable 5.2 agents fully formalized [Fermat's Last Theorem] in just 30 hours" in Lean (Anthropic's own launch claim). https://www.anthropic.com/news/claude-fable-and-mythos-5-2 S

## The montage (slide 15) {#montage}

Every card, in date order, is an S item below: B1-B7, B9-B10, plus A4 (1 in 277 papers). The six creatures (mask, bug, clock at 85 seconds to midnight, monkey, badge, thundercloud) are decoration drawn for this deck.

- B1 1 Nov 2024: Big Sleep found an exploitable SQLite bug before release. https://projectzero.google/2024/10/from-naptime-to-big-sleep.html S
- B1 13 Nov 2025: Anthropic says a state-sponsored group it believes is Chinese used AI for "80-90% of the campaign". https://www.anthropic.com/news/disrupting-AI-espionage S
- B1 22 May 2026: Mythos Preview helped find "more than ten thousand high- or critical-severity vulnerabilities". https://www.anthropic.com/research/glasswing-initial-update S
- B1 11 May 2026: Google reported the first attacker zero-day "we believe was developed with AI". https://blog.google/innovation-and-ai/infrastructure-and-cloud/google-cloud/google-threat-intelligence-group-report/ S
- B2 17 May 2024: Arup lost HK$200 million (US$25.6M) in 15 transactions after a deepfake video call. https://fortune.com/europe/2024/05/17/arup-deepfake-fraud-scam-victim-hong-kong-25-million-cfo/ S
- B2 6 Nov 2026: SDNY charged 3 men over AI impersonation of CEOs and lawyers, "at least $129 million" (charges only). https://www.cyberscoop.com/ai-deepfakes-impersonate-ceo-lawyer-defraud-companies/ S
- B3 22 May 2025: Anthropic activated ASL-3 with Claude Opus 4. https://www.anthropic.com/news/activating-asl3-protections S
- B3 17 Jul 2025: OpenAI treated ChatGPT agent as "High capability in the Biological and Chemical domain". https://openai.com/index/chatgpt-agent-system-card S
- B3 9 Nov 2026: Mythos 5.2 is available only to vetted organizations, for dual-use cyber and bio work. https://www.anthropic.com/news/claude-fable-and-mythos-5-2 S
- B4 6 Oct 2026: Nvidia's record close of $239.24; Bloomberg headline "Near $6 Trillion". SR
- B4 20 Nov 2026: Nvidia fell 14% after a reported SEC accounting probe, about $491B lost in a day. https://www.fool.com/investing/2026/11/20/nvidia-stock-plunge-wipes-out-nearly-usd500-billion-in-one-day-as-sec-reportedly-probes-its-accounting/ S
- B4 23 Nov 2026: Huang "reinstated" as CEO (SEC 8-K press release). S. When and why he left: unconfirmed.
- B5 27 Jan 2026: Doomsday Clock at 85 seconds to midnight, the closest ever; the Bulletin cited nuclear risk, AI, bio and climate. https://thebulletin.org/2026/01/press-release-it-is-85-seconds-to-midnight/ S
- B6 22 Sep 2025: Nvidia "intends to invest up to $100 billion in OpenAI". https://nvidianews.nvidia.com/news/openai-and-nvidia-announce-strategic-partnership-to-deploy-10gw-of-nvidia-systems S
- B6 13 Oct 2026: IMF counted 14 circular AI deals, ~$300B equity + $650B debt for $1.4T in revenue commitments. https://www.imf.org/en/blogs/articles/2026/10/12/global-financial-markets-face-rising-risks-from-ai-bond-yields-and-cyberattacks S
- B6 26 Nov 2026: Bank of England: "AI-related equities fell sharply following the US midterm elections". https://www.bankofengland.co.uk/financial-stability-report/2026/november-2026 S
- B7 4 Aug 2025: PNAS study: suspected paper-mill output is "doubling every 1.5 years"; only 28.7% retracted (Retraction Watch). S
- B7 17 Apr 2025: one Sage journal reached 1,561 retractions in total (Retraction Watch). S
- B8 1 Jun 2026: TrendForce DRAM contract prices up "93% to 98% QoQ" in 1Q26, with 58–63% forecast for 2Q26. https://www.trendforce.com/presscenter/news/20260601-13070.html S
- B8 30 Sep 2026: 10–15% QoQ projected for 4Q26. https://www.trendforce.com/presscenter/news/20260930-13258.html S. Compounded 4Q25→4Q26 is about 3.8–4.3x for contract prices (I; it includes forecasts).
- B9 21 Jan 2025: Stargate, "$500 billion over the next four years". https://openai.com/index/announcing-the-stargate-project/ S
- B9 23 Jul 2025: US AI Action Plan, 90+ federal actions. SR
- B9 27 Aug 2025: China's "AI+" plan targets >70% use of agents and intelligent devices by 2027 and >90% by 2030. gov.cn S
- B9 29 Sep 2026: an executive order tells agencies to say "Super Intelligence" in place of "Artificial Intelligence". https://www.whitehouse.gov/fact-sheets/2026/09/fact-sheet-president-donald-j-trump-inaugurates-the-era-of-super-intelligence/ S
- B9 19 Nov 2026: BIS rule on remote access to advanced semiconductors. SR
- B10 13 Feb 2026, Amodei: "a country of geniuses in the data center in one to two years". https://www.dwarkesh.com/p/dario-amodei-2 S
- B10 26 Aug 2026, Altman on AGI: "not quite yet". https://time.com/article/2026/08/26/openai-sam-altman-interview/ S

## The quotes (slides 16-17) {#quotes}

Both are unattributed quotes that circulated in 2026, shown as quotes, not findings.

- **Slide 16 (RAM).** The quote's "4x" stays inside the quote. The road and its ghost buildings illustrate the quote; they are not data. What DRAM contract prices did: B8 (TrendForce: +93-98% QoQ in 1Q26, +58-63% forecast for 2Q26, +10-15% projected for 4Q26); compounded over 2026 that is roughly 4x for contract prices, partly forecast (I); retail is a different series. On the money: B6 (IMF).
- **Slide 17 (the race) {#race-2025}.** Bars: private AI investment per year, AI Index 2026 (Stanford HAI), Chapter 4, Fig. 4.2.11, Quid data (media/invest/aiindex2026_fig_4.2.11.csv). The report is **CC BY-ND 4.0**, so the chart is redrawn from the data, not copied. US 2013 $3.6bn, 2021 $86.9bn, 2025 $285.9bn; China 2021 $25.9bn (its peak), 2025 $12.4bn; one scale for both. Caveat on screen, from the same chapter: China's state guidance funds put an estimated $184bn into AI companies, 2000–2023, and are not in these figures. Public money and the labs' values: Part B below. The AGI line is a metaphor, not a date. Policy for questions: B9, B10.

### Part A: slide 11, the chat window, 2022-2026 {#chat-2022-26}
| Claim | Figure | Date | Grade | URL |
|---|---|---|---|---|
| ChatGPT launch, GPT-3.5 series | free research preview | 30 Nov 2022 | S | https://openai.com/index/chatgpt/ |
| 100 M users | ~2 months (UBS/Similarweb estimate) | 2 Feb 2023 | S | https://www.thestar.com.my/tech/tech-news/2023/02/02/chatgpt-sets-record-for-fastest-growing-user-base---analyst-note |
| Perplexity launch | 7 Dec 2022 | 4 Jan 2024 page | S (investor page) | https://www.ivp.com/content/perplexity-where-knowledge-begins/ |
| GPT-4 | in Plus | 14 Mar 2023 | S | https://openai.com/index/gpt-4-research/ |
| Claude (business access) / claude.ai public | US+UK | 14 Mar / 11 Jul 2023 | S | https://www.anthropic.com/news/introducing-claude ; https://www.anthropic.com/news/claude-2 |
| Bard | US+UK | 21 Mar 2023 | S | https://blog.google/technology/ai/try-bard/ |
| Plugins + browsing | — | 23 Mar 2023 | S | https://openai.com/index/chatgpt-plugins/ |
| Code Interpreter to all Plus | — | 6 Jul 2023 | S | https://help.openai.com/en/articles/6825453-chatgpt-release-notes |
| See/hear/speak (image input) | — | 25 Sep 2023 | S | https://openai.com/index/chatgpt-can-now-see-hear-and-speak/ |
| Custom GPTs | no code | 6 Nov 2023 | S | https://openai.com/index/introducing-gpts/ |
| Gemini model / Bard→Gemini | — | 6 Dec 2023 / 8 Feb 2024 | S | https://blog.google/technology/ai/google-gemini-ai/ ; https://blog.google/products/gemini/bard-gemini-advanced-app/ |
| Le Chat | beta | 26 Feb 2024 | S | https://mistral.ai/news/le-chat-mistral |
| GPT-4o voice | 232/320 ms | 13 May 2024 | S | https://openai.com/index/hello-gpt-4o/ |
| o1 | thinks before responding | 12 Sep 2024 | S | https://openai.com/index/introducing-openai-o1-preview/ |
| ChatGPT search | links to sources | 31 Oct 2024 | S | https://openai.com/index/introducing-chatgpt-search/ |
| DeepSeek #1 App Store | — | 27 Jan 2025 | S | https://www.macrumors.com/2025/01/27/deepseek-ai-app-top-app-store-ios/ |
| Deep research | — | 2 Feb 2025 | S | https://openai.com/index/introducing-deep-research/ |
| Memory of all past chats | — | 10 Apr 2025 | S | https://openai.com/index/memory-and-new-controls-for-chatgpt/ |
| Claude Code GA | — | 22 May 2025 | S | https://www.anthropic.com/news/claude-4 |
| ChatGPT agent | own virtual computer | 17 Jul 2025 | S | https://openai.com/index/introducing-chatgpt-agent/ |
| GPT-5 router | — | 7 Aug 2025 | S | https://openai.com/index/introducing-gpt-5/ |
| Claude Cowork | research preview | 12 Jan 2026 | S (blog) | https://simonwillison.net/2026/Jan/12/claude-cowork/ |
| Codex app / ChatGPT Work | — | 2 Feb / 9 Jul 2026 | S | https://help.openai.com/en/articles/6825453-chatgpt-release-notes |
| Claude Opus 5.5 | — | 22 Sep 2026 | S | https://www.anthropic.com/claude-opus-5-5 |
| GPT-6 in ChatGPT | — | 7 Oct 2026 | S | https://openai.com/index/gpt-6-for-everyone/ |
| Gemini 4 Argon in app | — | 13 Oct 2026 | S | https://blog.google/innovation-and-ai/products/gemini-app/gemini-4-argon-availability/ |

### Part B: slide 17, public money and the labs' values
| Claim | Figure | Date | Grade | URL |
|---|---|---|---|---|
| US federal AI R&D, FY2024 actual | ≈ $3.91 bn (sum of S table rows) | May 2026 doc | S/I | https://www.nitrd.gov/pubs/FY26-NITRD-Budget-Supplement.pdf |
| US federal AI R&D, FY2025 estimated | ≈ $4.19 bn (sum) | May 2026 doc | S/I | same |
| US federal AI R&D, FY2026 request | just over $2.8 bn | May 2026 doc | S | same |
| Genesis Mission commitments | > $5 bn | 22 Jul 2026 | S | https://www.whitehouse.gov/releases/2026/07/45502/ |
| China direct govt AI spending (estimate, OpenAI, an interested party) | $16.8-36.4 bn, 2025 | 15 Apr 2026 | S | https://openaiglobalaffairs.substack.com/p/compute-advantages |
| China public AI R&D (estimate, CSET) | $2.0-8.4 bn, 2018 | 2019 | S | https://cset.georgetown.edu/wp-content/uploads/Chinese-Public-AI-RD-Spending-Provisional-Findings-1.pdf |
| China govt VC into AI firms (cumulative) | $184 bn, 2000-2023 | AI Index 2026 | SR | AI Index 2026 ch. 4; SCCEI brief https://sccei.fsi.stanford.edu/node/37130 |
| National AI Industry Investment Fund | 60.06 bn yuan ($8.2 bn), one-off | 20 Jan 2025 | S | https://www.globaltimes.cn/page/202501/1327233.shtml |
| Big Fund III (chips) | 344 bn yuan ($47.5 bn), one-off | 27 May 2024 | S | https://www.thestar.com.my/business/business-news/2024/05/27/china-sets-up-third-fund-with-us475bil-to-boost-semiconductor-sector |
| Anthropic market cap | ≈ $1.63 trn | 3 Dec 2026 | S | https://www.thestar.com.my/tech/tech-news/2026/12/04/anthropic-hits-record-high-as-post-ipo-slump-fades |
| OpenAI post-money | $852 bn | 31 Mar 2026 | S | https://www.cnbc.com/2026/03/31/openai-funding-round-ipo.html |
| xAI (in SpaceX merger) | $250 bn | 3 Feb 2026 | S | https://www.cnbc.com/2026/02/03/musk-xai-spacex-biggest-merger-ever.html |
| Mistral | ≈ €21 bn ($24 bn) | 8 Sep 2026 | S | https://www.thestar.com.my/tech/tech-news/2026/09/08/french-ai-company-mistral-hits-24-billion-valuation-in-funding-round |
| DeepSeek post-money | > 350 bn yuan (≈ $52 bn) | 17 Jul 2026 | S | https://www.caixinglobal.com/2026-07-17/deepseek-reaches-52-billion-valuation-in-round-backed-by-tencent-catl-102465358.html |
| Moonshot AI | $35 bn | 30 Jul 2026 | S (citing Bloomberg) | https://technode.com/2026/07/30/moonshot-ai-reportedly-closes-3-5-billion-round-at-35-billion-valuation/ |
| Zhipu (IPO debut) | HK$55.5 bn (≈ $7.1 bn) | 8 Jan 2026 | S | https://www.caixinglobal.com/2026-01-08/chinas-zhipu-ai-jumps-in-hong-kong-debut-102401610.html |
| MiniMax (first-day close) | ≈ $13.7 bn | 9 Jan 2026 | S | https://www.asiafinancial.com/MiniMax-becomes-latest-china-tech-firm-to-make-bumper-market-debut |
| Zhipu, MiniMax Dec 2026 market cap | no verified figure | — | — | — |

## Close (slide 18)

The chat bar's request was written for this talk. The network is drawn.

<!-- assets:start (written by npm run assets) -->
## Pictures and media

| File | Credit | Licence | Source |
|---|---|---|---|
| media/photo/orange-tabby-cat-1200.jpg | Photo: Leroy Skalstad, via Pixabay | CC0 | <https://commons.wikimedia.org/wiki/File:Orange_tabby_cat-932269.jpg> |
<!-- assets:end -->
