import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync('preview-dist/index.html','utf8');
const css=readFileSync('preview-dist/styles.css','utf8');
const js=readFileSync('preview-dist/main.js','utf8');
assert.match(html,/rda-photo-hero\.jpg/);
assert.doesNotMatch(html,/rda-[\w-]+\.svg|id="ring-host"/);
assert.doesNotMatch(js,/startRings|ringScene/);
assert.doesNotMatch(html,/ouro\s*18k|ouro amarelo|ouro branco|ouro rosé/i);
assert.doesNotMatch(js,/ouro\s*18k|ouro amarelo|ouro branco|ouro rosé/i);
assert.match(html,/data-material="moeda-antiga"/);
assert.match(html,/data-material="prata"/);
assert.equal((html.match(/class="product" data-category=/g)||[]).length,4);
for(const id of ['quote','motion-toggle','product-track','studio','personalizar'])assert.ok(html.includes('id="'+id+'"'),id);
assert.match(css,/prefers-reduced-motion/);
assert.match(js,/requestAnimationFrame/);
assert.match(js,/visibilitychange/);
assert.match(js,/wa\.me\/5511952070845/);
assert.ok(!html.includes('premium.js'));
assert.match(html,/id="site-menu"/);
assert.match(html,/id="menu-open"/);
assert.equal((html.match(/data-view="/g)||[]).length,7);
assert.match(js,/hashchange/);
console.log('Estrutura da vitrine, catálogo, orçamento e controles validados.');

// Single-element query helper must never be iterated as a collection.
assert.ok(!/(?<!\$)\$\([^;\n]*?\)\.forEach/.test(js),'Single-element selector used as array');
