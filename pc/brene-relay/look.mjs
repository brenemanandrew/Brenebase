// Brene relay: "From a picture" for the Character flow. A picture of how a character should look goes to the picture reader on
// this PC (a vision model in LM Studio, type "vlm"), which answers with a fixed set of traits. The plugin turns those into body and
// face sliders and library searches (skin, hair, clothes). Only plain looks are asked for; the picture never leaves this PC.
//   POST /look/read   { image64, mime }  ->  { traits, model, said }   (traits: see TRAITS below; unknown values come back as "")
//   GET  /look/reader                    ->  { ready, model, note }     (is a picture reader installed in LM Studio)

export const TRAITS = {
  hair_color: ['black', 'dark brown', 'brown', 'auburn', 'red', 'blonde', 'platinum', 'grey', 'white', 'pink', 'blue', 'purple', 'green', 'other'],
  hair_length: ['bald', 'buzz', 'short', 'chin', 'shoulder', 'long', 'very long'],
  hair_style: ['straight', 'wavy', 'curly', 'ponytail', 'bun', 'braids', 'pigtails', 'bob', 'pixie', 'bangs', 'messy', 'updo'],
  skin_tone: ['very pale', 'pale', 'fair', 'light tan', 'tan', 'olive', 'brown', 'dark brown', 'very dark'],
  eye_color: ['brown', 'hazel', 'green', 'blue', 'grey', 'amber', 'other'],
  build: ['petite', 'slim', 'athletic', 'average', 'curvy', 'hourglass', 'muscular', 'heavy'],
  height: ['short', 'average', 'tall'],
  bust: ['small', 'medium', 'large', 'very large'],
  waist: ['narrow', 'average', 'wide'],
  hips: ['narrow', 'average', 'wide'],
  age_look: ['young adult', 'twenties', 'thirties', 'forties', 'older'],
  face_shape: ['oval', 'round', 'heart', 'square', 'long'],
  lips: ['thin', 'average', 'full'],
  nose: ['small', 'average', 'large'],
  eyes_size: ['small', 'average', 'large'],
  makeup: ['none', 'natural', 'bold', 'goth', 'glam'],
};
export const LISTS = ['clothing_style', 'clothing_items', 'search_words'];

export const ASK = 'You help build a 3D character in a character creator. Look at the person in this picture and describe only how they look, '
  + 'as JSON with exactly these keys. For each key pick ONE value from its list, or "" if you cannot tell:\n'
  + Object.entries(TRAITS).map(([k, v]) => `  "${k}": ${v.map(x => `"${x}"`).join(' | ')}`).join('\n')
  + '\nand three lists of short lowercase words:\n'
  + '  "clothing_style": up to 4 words for the style (for example goth, casual, sporty, elegant, punk, office, fantasy)\n'
  + '  "clothing_items": up to 6 garments you see (for example hoodie, skirt, boots, jeans, dress, corset, jacket, stockings)\n'
  + '  "search_words": up to 6 single words someone would type to find matching hair, skin and clothes\n'
  + 'Answer with the JSON object only, no other text.';

// the model's answer as clean traits: only listed values, lists of short words, nothing else
export function clean(text) {
  let s = String(text || '').replace(/<think>[\s\S]*?<\/think>/g, '');
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  let j = {}; if (a >= 0 && b > a) { try { j = JSON.parse(s.slice(a, b + 1)); } catch { j = {}; } }
  const out = {};
  for (const [k, allowed] of Object.entries(TRAITS)) {
    const v = String(j[k] ?? '').toLowerCase().trim();
    out[k] = allowed.includes(v) ? v : (allowed.find(x => v && (v.includes(x) || x.includes(v))) || '');
  }
  for (const k of LISTS) {
    const arr = Array.isArray(j[k]) ? j[k] : typeof j[k] === 'string' ? j[k].split(/[,;]/) : [];
    out[k] = [...new Set(arr.map(x => String(x).toLowerCase().replace(/[^a-z0-9 -]/g, '').trim()).filter(x => x && x.length < 24))].slice(0, 6);
  }
  return out;
}
export const found = t => Object.keys(TRAITS).filter(k => t[k]).length + LISTS.reduce((n, k) => n + (t[k] || []).length, 0);

// the picture readers LM Studio has (downloaded or loaded), the loaded one first
async function readers(lm, f) {
  const r = await f(lm + '/api/v0/models', { signal: AbortSignal.timeout(5000) }).catch(() => null);
  if (!r || !r.ok) throw new Error('LM Studio is not running on this PC (' + lm + ')');
  const ms = ((await r.json().catch(() => ({}))).data || []).filter(m => m.type === 'vlm');
  return ms.sort((x, y) => (y.state === 'loaded') - (x.state === 'loaded'));
}

export async function readerState(lm, f = fetch) {
  try {
    const ms = await readers(lm, f);
    const want = process.env.VISION_MODEL;
    const m = want ? ms.find(x => x.id === want) || { id: want } : ms[0];
    return m ? { ready: true, model: m.id, note: '' } : { ready: false, model: '', note: 'No picture reader in LM Studio yet. On brenebase.fly.dev, PC tab, Picture reader: Get it.' };
  } catch (e) { return { ready: false, model: '', note: e.message }; }
}

export async function readLook({ lm, image64, mime, f = fetch }) {
  if (!image64 || typeof image64 !== 'string' || image64.length < 100) throw new Error('No picture came with the request');
  const st = await readerState(lm, f); if (!st.ready) throw new Error(st.note);
  const body = { model: st.model, max_tokens: 600, temperature: 0.1, ttl: 120,   // ttl: LM Studio lets the reader go 2 minutes after the last picture
    messages: [{ role: 'user', content: [{ type: 'text', text: ASK }, { type: 'image_url', image_url: { url: `data:${mime || 'image/jpeg'};base64,${image64}` } }] }] };
  const r = await f(lm + '/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(300000) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('The picture reader (' + st.model + ') could not read it: ' + JSON.stringify(d).slice(0, 160));
  const said = d.choices?.[0]?.message?.content || '';
  const traits = clean(said);
  if (found(traits) < 3) throw new Error('The picture reader could not make out a person in that picture. Try one where the whole person is clear.');
  return { traits, model: st.model, said: said.slice(0, 2000) };
}
