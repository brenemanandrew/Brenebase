// Tests "From a picture" (look.mjs) through the running relay, with a stand-in LM Studio. Run: node pc/brene-relay/test/look.test.mjs
import http from 'node:http';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { clean, ASK, TRAITS } from '../look.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('ok   ' + m); } else { fail++; console.log('FAIL ' + m); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const listen = h => new Promise(r => { const s = http.createServer(h); s.listen(0, '127.0.0.1', () => r(s)); });
const body = req => new Promise(r => { let s = ''; req.on('data', c => s += c); req.on('end', () => r(s ? JSON.parse(s) : {})); });

// clean(): only listed values, near words matched, lists trimmed
const c = clean('<think>x</think>Here: {"hair_color":"Black","hair_length":"long","skin_tone":"pale","build":"hourglass figure","height":"short","bust":"huge","clothing_items":["Hoodie","skirt","heeled boots!"],"search_words":"goth, black, pale"}');
ok(c.hair_color === 'black' && c.hair_length === 'long' && c.skin_tone === 'pale', 'clean: plain values kept, any case');
ok(c.build === 'hourglass', 'clean: "hourglass figure" read as hourglass');
ok(c.bust === '', 'clean: a value not on the list is left out');
ok(c.clothing_items.join(',') === 'hoodie,skirt,heeled boots', 'clean: garment words lowercased and tidied');
ok(c.search_words.join(',') === 'goth,black,pale', 'clean: a comma list read as a list');
ok(Object.keys(TRAITS).every(k => ASK.includes(`"${k}"`)), 'the question names every trait');
ok(clean('no json here').hair_color === '', 'clean: no JSON gives empty traits');

// stand-in LM Studio: models list and the reader's answer
let hasVlm = true, answer = '', seen = null;
const lm = await listen(async (req, res) => {
  if (req.url === '/api/v0/models') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ data: [{ id: 'wizra-12b', type: 'llm', state: 'loaded' }, ...(hasVlm ? [{ id: 'qwen2.5-vl-7b-instruct', type: 'vlm', state: 'not-loaded' }] : [])] })); }
  const b = await body(req); seen = b;
  res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ choices: [{ message: { content: answer } }] }));
});
const PORT = 18900 + Math.floor(Math.random() * 50);
const relay = spawn(process.execPath, [path.join(HERE, '..', 'brene-relay.mjs'), '--port', String(PORT), '--lmstudio', `http://127.0.0.1:${lm.address().port}`, '--data', path.join(HERE, 'look-test-data.json')], { stdio: 'ignore' });
const post = async (p, o) => (await fetch(`http://127.0.0.1:${PORT}${p}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(o) })).json();
const get = async p => (await fetch(`http://127.0.0.1:${PORT}${p}`)).json();
try {
  for (let i = 0; i < 40; i++) { try { await get('/look/reader'); break; } catch { await sleep(100); } }
  let st = await get('/look/reader');
  ok(st.ready && st.model === 'qwen2.5-vl-7b-instruct', 'reader: the installed vision model is found');
  const pic = Buffer.alloc(3000, 7).toString('base64');
  answer = '{"hair_color":"black","hair_length":"long","skin_tone":"very pale","build":"curvy","height":"short","clothing_style":["goth"],"clothing_items":["skirt","boots"],"search_words":["goth","black"]}';
  let r = await post('/look/read', { image64: pic, mime: 'image/png' });
  ok(!r.error && r.traits.hair_color === 'black' && r.traits.skin_tone === 'very pale' && r.traits.height === 'short', 'read: traits come back');
  ok(seen && seen.model === 'qwen2.5-vl-7b-instruct' && seen.messages[0].content[1].image_url.url.startsWith('data:image/png;base64,'), 'read: the picture goes to the vision model as a data URL');
  ok(seen.ttl === 120, 'read: the reader is let go after 2 minutes');
  answer = 'I cannot see anyone.'; r = await post('/look/read', { image64: pic });
  ok(/could not make out a person/.test(r.error || ''), 'read: an answer with nothing usable says so');
  r = await post('/look/read', {}); ok(/No picture/.test(r.error || ''), 'read: no picture says so');
  const big = 'A'.repeat(5e6); answer = '{"hair_color":"red","hair_length":"short","build":"slim"}'; r = await post('/look/read', { image64: big });
  ok(!r.error && r.traits.hair_color === 'red', 'read: a 5 MB picture is accepted (the usual 1 MB limit does not apply here)');
  hasVlm = false; st = await get('/look/reader');
  ok(!st.ready && /PC tab/.test(st.note), 'reader: none installed says where to get one');
  r = await post('/look/read', { image64: pic }); ok(/PC tab/.test(r.error || ''), 'read: without a reader says where to get one');
} finally { relay.kill(); lm.close(); try { (await import('node:fs')).unlinkSync(path.join(HERE, 'look-test-data.json')); } catch { } }
console.log(`\nlook: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
