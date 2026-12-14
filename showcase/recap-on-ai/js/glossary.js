/* 12 · the vocabulary globe, on the glossary module. The terms, their kinds and links live in js/terms.js
 * (slide 11's word pile uses them too); this file adds each term's looping diagram and hands them to the module.
 * Click a term to open it; Esc or empty space closes it; drag spins the globe. The section has data-noclick. */
(function () {
  'use strict';
  /* diagram per term: [template, labels]. Labels are short and come from the definitions in terms.js. */
  const DIAGRAM = {
    model: ['dials', ['turned during training, then fixed']],
    parameters: ['dials', ['billions of adjustable numbers']],
    training: ['dials', ['turned a little with each example']],
    inference: ['pipeline', ['question', 'fixed model', 'answer']],
    token: ['sequence', ['The', 'cell', 'div', 'ided', 'because']],
    prompt: ['detail', ['summarise this', 'methods, for a reviewer']],
    'system prompt': ['stack', ['your message', 'the chat so far', 'files you added', 'system prompt']],
    'context window': ['window', ['what it can see now']],
    temperature: ['spread', ['low', 'high', 'cells', 'samples', 'mice', 'plots']],
    hallucination: ['citation', ['shown by Example et al.', 'Journal of Results 12', 'not found']],
    'reasoning model': ['steps', ['step 1', 'step 2', 'check', 'answer']],
    transformer: ['attention', ['the', 'cell', 'copied', 'its', 'DNA']],
    embedding: ['clusters', ['enzymes', 'soils', 'statistics']],
    'vector database': ['clusters', ['enzymes', 'soils', 'statistics', 'query']],
    'retrieval (RAG)': ['lookup', ['your documents', 'context window']],
    'fine-tuning': ['dials', ['a few dials move for the new task']],
    LoRA: ['addon', ['frozen', 'small add-on']],
    quantization: ['shrink', ['16 bits each', '4 bits each']],
    distillation: ['shrink', ['large model', 'small model']],
    'open weights': ['transfer', ['published weights', 'your computer']],
    multimodal: ['merge', ['text', 'image', 'audio', 'model', 'reply']],
    'tool use': ['roundtrip', ['model', 'run_code()']],
    API: ['roundtrip', ['your code', 'model']],
    MCP: ['hub', ['MCP', 'files', 'database', 'search', 'calendar', 'lab instrument']],
    agent: ['loop', ['plan', 'act', 'check', 'try again']],
    subagent: ['tree', ['the task', 'find', 'read', 'summarise']],
    'deep research': ['tree', ['the question', 'source A', 'source B', 'source C']],
    'coding assistant': ['terminal', ['$ npm test', '! 2 tests fail', 'edit parser.js', '$ npm test', '+ all tests pass']],
    'vibe coding': ['terminal', ['> make me a plot app', 'writing 4 files', '+ it runs']],
    evals: ['checklist', ['dose units', 'cites a source', '!no invented strain', 'R script runs', 'plot axes labelled']],
    benchmark: ['checklist', ['exam questions', 'coding tasks', 'maths problems']],
    guardrails: ['gate', ['checks', 'normal request', 'unsafe request']],
    latency: ['stream', ['wait', 'tokens stream']],
  };

  DECK.anim('explorer', (sec) => {
    const groups = {};
    Object.entries(window.TERMKIND).forEach(([key, [label, color]]) => { groups[key] = { label, color }; });
    const terms = window.TERMS.map((t) => {
      const d = DIAGRAM[t.w];
      return { name: t.w, group: t.c, links: t.l, definition: t.def, diagram: d ? { template: d[0], labels: d[1] } : undefined };
    });
    const m = MODULES.glossary(sec.querySelector('.glossary'), { terms, groups, radius: 330, font: 'var(--sans)' });
    if (!sec.dataset.min) sec.dataset.min = m.min.join(',');
    const b = DECK.auto(sec, m.last);
    m.play(b.tl, (k) => DECK.at(b.tl, k));
    b.ambient = m.ambient;
    DECK.onEnter(sec, () => m.reset());
    return b;
  });
})();
