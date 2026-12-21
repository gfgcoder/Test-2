/* =====================================================================
   I LOVE YOU — in every language
   A wall of words zooms out, turns black & white and forms a portrait.
   Afterwards, move your cursor over it to light the words up in colour.

   Files:  index.html · style.css · script.js · assets/portrait_bw.jpg · assets/portrait_color.jpg
   Run:    open the folder in VS Code → right-click index.html → "Open with Live Server"

   Handy URL options:  index.html?dur=8     (seconds the zoom-out takes)
                       index.html?scale=0.7 (lower = lighter on slow computers)
   ===================================================================== */

/* ------------------------- settings ------------------------- */
const Q        = new URLSearchParams(location.search);
const DUR      = +Q.get('dur') || 8;                       // zoom-out length (seconds)
const USER_SCALE = +Q.get('scale') || 1;                   // render-resolution multiplier
const BW_SRC   = 'assets/portrait_bw.jpg';                 // light & dark of the portrait (background removed)
const COLOR_SRC= 'assets/portrait_color.jpg';              // the real photo, used for the colour spotlight

/* The photo is laid onto a "world" of 2592 x 3552 units. Words are FS units tall. */
const WW = 2592, WH = 3552;
const FS = 14, PITCH = 15, GAP = 7;
const MARGIN = 1700;                                       // extra words around the photo (fills any screen shape)
const HX = WW / 2, HY = 1010;                              // where the first big "I love you" sits (face)

const PHRASES = [
  ["English","I love you"],["Hindi","मुझे तुमसे प्यार है"],["Bengali","আমি তোমাকে ভালোবাসি"],
  ["Telugu","నేను నిన్ను ప్రేమిస్తున్నాను"],["Tamil","நான் உன்னை காதலிக்கிறேன்"],["Kannada","ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ"],
  ["Malayalam","ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു"],["Gujarati","હું તને પ્રેમ કરું છું"],["Marathi","माझं तुझ्यावर प्रेम आहे"],
  ["Punjabi","ਮੈਨੂੰ ਤੇਰੇ ਨਾਲ ਪਿਆਰ ਹੈ"],["Urdu","مجھے تم سے محبت ہے"],["Nepali","म तिमीलाई माया गर्छु"],["Sinhala","මම ඔබට ආදරෙයි"],
  ["Arabic","أحبك"],["Persian","دوستت دارم"],["Hebrew","אני אוהב אותך"],["Turkish","Seni seviyorum"],["Greek","Σ’ αγαπώ"],
  ["Russian","Я тебя люблю"],["Ukrainian","Я тебе кохаю"],["Bulgarian","Обичам те"],["Serbian","Волим те"],["Polish","Kocham cię"],
  ["Czech","Miluji tě"],["Slovak","Ľúbim ťa"],["Hungarian","Szeretlek"],["Romanian","Te iubesc"],["Croatian","Volim te"],
  ["German","Ich liebe dich"],["Dutch","Ik hou van je"],["Swedish","Jag älskar dig"],["Danish","Jeg elsker dig"],
  ["Norwegian","Jeg elsker deg"],["Finnish","Minä rakastan sinua"],["Icelandic","Ég elska þig"],["Irish","Tá grá agam duit"],
  ["Welsh","Rwy’n dy garu di"],["French","Je t’aime"],["Spanish","Te quiero"],["Portuguese","Eu te amo"],["Italian","Ti amo"],
  ["Catalan","T’estimo"],["Latin","Te amo"],["Basque","Maite zaitut"],["Albanian","Të dua"],["Latvian","Es tevi mīlu"],
  ["Lithuanian","Aš tave myliu"],["Estonian","Ma armastan sind"],["Maltese","Inħobbok"],["Afrikaans","Ek is lief vir jou"],
  ["Chinese","我爱你"],["Japanese","愛してる"],["Korean","사랑해"],["Thai","ฉันรักเธอ"],["Lao","ຂ້ອຍຮັກເຈົ້າ"],["Khmer","ខ្ញុំស្រលាញ់អ្នក"],
  ["Burmese","ချစ်တယ်"],["Vietnamese","Anh yêu em"],["Indonesian","Aku cinta kamu"],["Malay","Aku cintakan kamu"],["Filipino","Mahal kita"],
  ["Swahili","Nakupenda"],["Zulu","Ngiyakuthanda"],["Hausa","Ina son ka"],["Yoruba","Mo nifẹ rẹ"],["Amharic","እወድሃለሁ"],
  ["Hawaiian","Aloha au iā ʻoe"],["Maori","Aroha ana ahau ki a koe"],["Samoan","Ou te alofa ia te oe"],["Esperanto","Mi amas vin"],
  ["Georgian","მე შენ მიყვარხარ"],["Armenian","Ես քեզ սիրում եմ"],["Mongolian","Би чамд хайртай"],["Kazakh","Мен сені сүйемін"],
  ["Uzbek","Men seni sevaman"],["Azerbaijani","Mən səni sevirəm"],["Haitian Creole","Mwen renmen w"],["Luxembourgish","Ech hunn dech gär"]
];

const SANS  = '"Noto Sans","Nirmala UI","Segoe UI","Helvetica Neue","Noto Sans Telugu","Noto Sans Khmer","Noto Sans Myanmar","Noto Sans Lao","Noto Sans Ethiopic","Noto Sans CJK JP","Hiragino Sans","Microsoft YaHei","Malgun Gothic","Leelawadee UI",Arial,sans-serif';
const SERIF = 'Georgia,"Playfair Display","Times New Roman",serif';
const LATINISH = /^[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}\s’ʻ'.\-]+$/u;
PHRASES.forEach(p => { p.fam = LATINISH.test(p[1]) ? SERIF : SANS; });
const N = PHRASES.length;

const PAL   = [[255,226,130],[255,140,205],[205,160,255],[255,247,224]];   // gold, pink, lavender, cream
const PINK  = [255,135,200], CREAM = [255,243,205];
const rgb   = c => `rgb(${c[0]},${c[1]},${c[2]})`;

/* ------------------------- helpers ------------------------- */
const lerp   = (a,b,u) => a + (b-a)*u;
const clamp  = (x,a=0,b=1) => Math.min(b, Math.max(a, x));
const smooth = u => { u = clamp(u); return u*u*(3-2*u); };
const mk     = (w,h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function seeded(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ------------------------- canvases ------------------------- */
const view = document.getElementById('stage');
const ctx  = view.getContext('2d');
let W = 0, H = 0, DPR = 1, quality = USER_SCALE;
let wc, wx, tc, tx, bc, bx, sc, sx, fin, fx;           // words layer, tone layer, bloom, spotlight, finished frame

function sizeCanvases(){
  DPR = Math.min(window.devicePixelRatio || 1, 1.5) * quality;
  W = Math.max(320, Math.round(innerWidth  * DPR));
  H = Math.max(320, Math.round(innerHeight * DPR));
  view.width = W; view.height = H;
  wc = mk(W,H); wx = wc.getContext('2d');
  tc = mk(W,H); tx = tc.getContext('2d');
  sc = mk(W,H); sx = sc.getContext('2d');
  fin = mk(W,H); fx = fin.getContext('2d');
  bc = mk(Math.ceil(W/4), Math.ceil(H/4)); bx = bc.getContext('2d');
  S1 = Math.max(W/WW, H/WH*0.92);                      // final zoom: portrait fills the screen
  S0 = (W*0.058)/FS;                                   // start zoom: words about 60px tall
}
let S0 = 1, S1 = 1;

/* ------------------------- word layout ------------------------- */
const mctx = mk(4,4).getContext('2d');
const TW = PHRASES.map(p => { mctx.font = `600 100px ${p.fam}`; return mctx.measureText(p[1]).width / 100 * FS; });

const X0 = -MARGIN, X1 = WW + MARGIN, Y0 = -MARGIN, Y1 = WH + MARGIN;
const rows = [];
(function buildLayout(){
  const R = seeded(7);
  const nRows   = Math.ceil((Y1 - Y0) / PITCH);
  const heroRow = Math.round((HY - Y0) / PITCH);
  const pick = () => R() < 0.10 ? 0 : 1 + Math.floor(R() * (N-1));     // English appears a bit more often
  for (let r = 0; r < nRows; r++){
    const y = Y0 + r*PITCH + FS, words = [];
    if (r === heroRow){                                  // the first big "I love you" sits in the middle
      const x = HX - TW[0]/2;
      words.push({x, w:TW[0], pi:0, ci:3});
      for (let xr = x + TW[0] + GAP; xr < X1; ){ const pi = pick(), w = TW[pi]; words.push({x:xr, w, pi, ci:Math.floor(R()*4)}); xr += w + GAP; }
      for (let xl = x - GAP; xl > X0 - 200; ){ const pi = pick(), w = TW[pi]; xl -= w; words.push({x:xl, w, pi, ci:Math.floor(R()*4)}); xl -= GAP; }
      words.sort((a,b) => a.x - b.x);
    } else {
      for (let x = X0 - R()*400; x < X1; ){ const pi = pick(), w = TW[pi]; words.push({x, w, pi, ci:Math.floor(R()*4)}); x += w + GAP; }
    }
    rows.push({y, words});
  }
})();

/* ------------------------- pre-drawn words (sprites) ------------------------- */
const SIZES = [12, 24, 48];
const sprites = {};
function paintWord(c, pi, ci, size, x, y){
  const p = PHRASES[pi];
  c.font = `600 ${size}px ${p.fam}`; c.textBaseline = 'alphabetic';
  if (pi === 0){                                         // English: "I love" cream + "you" pink
    const a = 'I love ';
    c.fillStyle = rgb(CREAM); c.fillText(a, x, y);
    c.fillStyle = rgb(PINK);  c.fillText('you', x + c.measureText(a).width, y);
  } else { c.fillStyle = rgb(PAL[ci]); c.fillText(p[1], x, y); }
}
function getSprite(pi, ci, size){
  const key = pi*100000 + (pi === 0 ? 0 : ci)*1000 + size;
  if (sprites[key]) return sprites[key];
  const t = mk(4,4).getContext('2d'); t.font = `600 ${size}px ${PHRASES[pi].fam}`;
  const pad = Math.ceil(size*0.25), w = Math.ceil(t.measureText(PHRASES[pi][1]).width) + pad*2,
        h = Math.ceil(size*1.8),  base = Math.ceil(size*1.25);
  const c = mk(w,h); paintWord(c.getContext('2d'), pi, ci, size, pad, base);
  return sprites[key] = {c, pad, base};
}

/* ------------------------- camera ------------------------- */
function camera(t){
  const u = smooth(t / DUR);
  return { s: Math.exp(lerp(Math.log(S0), Math.log(S1), u)), cx: lerp(HX, WW/2, u), cy: lerp(HY, WH*0.5, u) };
}
/* 0 = colourful words … 1 = black & white portrait */
function formAmount(s){
  const hi = 3.4, lo = S1 * 1.35;
  return 1 - smooth((Math.log(s) - Math.log(lo)) / (Math.log(hi) - Math.log(lo)));
}

/* ------------------------- drawing the wall ------------------------- */
function renderWords(cx, cy, s){
  wx.globalCompositeOperation = 'source-over'; wx.globalAlpha = 1; wx.shadowBlur = 0;
  wx.setTransform(1,0,0,1,0,0); wx.fillStyle = '#000'; wx.fillRect(0,0,W,H);
  const sf = FS*s;                                       // word height on screen
  const vx0 = cx - W/2/s, vx1 = cx + W/2/s, vy0 = cy - H/2/s, vy1 = cy + H/2/s;
  const r0 = Math.max(0, Math.floor((vy0 - Y0)/PITCH) - 2), r1 = Math.min(rows.length-1, Math.ceil((vy1 - Y0)/PITCH) + 1);
  const vector = sf > 56;                                // close up: draw real text so it stays sharp
  const sz = sf <= 17 ? 12 : sf <= 34 ? 24 : 48;
  wx.imageSmoothingEnabled = true; wx.imageSmoothingQuality = 'high';
  for (let r = r0; r <= r1; r++){
    const row = rows[r], sy = (row.y - cy)*s + H/2;
    for (const w of row.words){
      if (w.x + w.w < vx0 || w.x > vx1) continue;
      const sx_ = (w.x - cx)*s + W/2;
      if (vector){
        wx.shadowColor = rgb(w.pi === 0 ? PINK : PAL[w.ci]); wx.shadowBlur = sf*0.22;
        wx.font = `600 ${sf}px ${PHRASES[w.pi].fam}`;
        if (w.pi === 0){
          const a = 'I love '; wx.fillStyle = rgb(CREAM); wx.fillText(a, sx_, sy);
          wx.fillStyle = rgb(PINK); wx.fillText('you', sx_ + wx.measureText(a).width, sy);
        } else { wx.fillStyle = rgb(PAL[w.ci]); wx.fillText(PHRASES[w.pi][1], sx_, sy); }
      } else {
        const sp = getSprite(w.pi, w.ci, sz), f = sf/sz;
        wx.drawImage(sp.c, sx_ - sp.pad*f, sy - sp.base*f, sp.c.width*f, sp.c.height*f);
      }
    }
  }
  wx.shadowBlur = 0;
}

let imgBW = null, imgColor = null;
function placePhoto(g, img, cx, cy, s){                  // draws the photo where it sits in the word world
  g.setTransform(s*WW/img.width, 0, 0, s*WH/img.height, W/2 - cx*s, H/2 - cy*s);
  g.drawImage(img, 0, 0);
  g.setTransform(1,0,0,1,0,0);
}

function renderAt(t){
  const {cx, cy, s} = camera(t), k = formAmount(s);
  renderWords(cx, cy, s);

  ctx.setTransform(1,0,0,1,0,0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  ctx.drawImage(wc, 0, 0);

  /* soft glow while the words are colourful */
  bx.setTransform(1,0,0,1,0,0); bx.globalCompositeOperation = 'copy'; bx.filter = 'blur(3px)';
  bx.drawImage(wc, 0, 0, bc.width, bc.height); bx.filter = 'none';
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = lerp(0.75, 0.28, k); ctx.drawImage(bc, 0, 0, W, H);

  if (k > 0.002 && imgBW){
    /* the portrait's light & dark, laid exactly where the photo sits in the wall */
    tx.setTransform(1,0,0,1,0,0); tx.globalCompositeOperation = 'source-over'; tx.fillStyle = 'rgb(16,16,16)'; tx.fillRect(0,0,W,H);
    tx.imageSmoothingEnabled = true; tx.imageSmoothingQuality = 'high';
    placePhoto(tx, imgBW, cx, cy, s);
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = k; ctx.drawImage(tc, 0, 0);        // words × portrait
    wx.setTransform(1,0,0,1,0,0); wx.globalCompositeOperation = 'copy'; wx.globalAlpha = 1; wx.drawImage(view, 0, 0);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k*1.15; ctx.drawImage(wc, 0, 0);    // brightness back up
    ctx.globalAlpha = k*0.35; ctx.drawImage(wc, 0, 0);
    ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = clamp(k*1.4); ctx.fillStyle = '#000'; ctx.fillRect(0,0,W,H);   // colour drains out
  }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  const g = ctx.createRadialGradient(W/2, H/2, Math.min(W,H)*0.3, W/2, H/2, Math.max(W,H)*0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const fi = 1 - smooth(t/0.5); if (fi > 0.001){ ctx.fillStyle = `rgba(0,0,0,${fi})`; ctx.fillRect(0,0,W,H); }
}

/* ------------------------- intro playback ------------------------- */
let phase = 'loading', t0 = 0;
const hud = document.getElementById('hud'), hint = document.getElementById('hint');

function play(){
  phase = 'intro'; t0 = performance.now(); frameTimes.length = 0;
  hud.classList.remove('show'); hint.classList.remove('gone');
  pointer.inside = false; spotA = 0; particles.length = 0;
  requestAnimationFrame(tick);
}
const frameTimes = [];
function tick(now){
  if (phase === 'intro'){
    const t = Math.min(DUR, (now - t0)/1000);
    const a = performance.now(); renderAt(t); frameTimes.push(performance.now() - a);
    adaptQuality();
    if (t >= DUR){ finish(); return; }
    requestAnimationFrame(tick);
  } else if (phase === 'idle'){
    idleFrame(now);
  }
}
/* if the computer is struggling, quietly draw at a lower resolution */
function adaptQuality(){
  if (frameTimes.length === 24){
    const avg = frameTimes.reduce((a,b) => a+b, 0) / frameTimes.length;
    if (avg > 55 && quality > 0.5){ quality = Math.max(0.5, quality*0.7); const el = (performance.now() - t0); sizeCanvases(); t0 = performance.now() - el; frameTimes.length = 0; }
  }
}
function finish(){
  renderAt(DUR);
  fx.setTransform(1,0,0,1,0,0); fx.globalCompositeOperation = 'copy'; fx.drawImage(view, 0, 0);   // keep the finished frame
  phase = 'idle'; hud.classList.add('show');
  lastIdle = performance.now(); idleFrame(lastIdle);
}

/* ------------------------- interaction: colour spotlight ------------------------- */
const pointer = { x:0, y:0, sx:0, sy:0, inside:false, moved:0 };
let spotA = 0, lastIdle = 0, lastSpawn = 0, hoverWord = null;
const particles = [];
const CAM_END = () => ({ cx: WW/2, cy: WH*0.5, s: S1 });

function setPointer(e){
  const r = view.getBoundingClientRect();
  pointer.x = (e.clientX - r.left) / r.width  * W;
  pointer.y = (e.clientY - r.top)  / r.height * H;
  pointer.inside = true; pointer.moved = performance.now();
  if (!pointer.init){ pointer.sx = pointer.x; pointer.sy = pointer.y; pointer.init = true; }
  hint.classList.add('gone');
  if (phase === 'idle') requestAnimationFrame(tick);
}
view.addEventListener('pointermove', setPointer);
view.addEventListener('pointerdown', setPointer);
view.addEventListener('pointerleave', () => { pointer.inside = false; if (phase === 'idle') requestAnimationFrame(tick); });
view.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') pointer.inside = false; });

function wordAt(px, py){                                  // which word is under the cursor?
  const {cx, cy, s} = CAM_END();
  const wx_ = (px - W/2)/s + cx, wy_ = (py - H/2)/s + cy;
  const r = Math.round((wy_ - FS*0.5 - Y0 - FS) / PITCH);
  const row = rows[r]; if (!row) return null;
  for (const w of row.words) if (wx_ >= w.x && wx_ <= w.x + w.w) return w;
  return null;
}

function idleFrame(now){
  const dt = Math.min(0.05, (now - lastIdle)/1000); lastIdle = now;
  pointer.sx = lerp(pointer.sx, pointer.x, 1 - Math.pow(0.0005, dt));
  pointer.sy = lerp(pointer.sy, pointer.y, 1 - Math.pow(0.0005, dt));
  spotA = clamp(spotA + (pointer.inside ? dt/0.35 : -dt/0.6));

  ctx.setTransform(1,0,0,1,0,0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  ctx.drawImage(fin, 0, 0);

  if (spotA > 0.01){
    const a = smooth(spotA), R = Math.min(W,H) * 0.17, x = pointer.sx, y = pointer.sy;
    const {cx, cy, s} = CAM_END();
    const mask = (inner) => { const g = sx.createRadialGradient(x, y, R*inner, x, y, R);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); return g; };

    /* 1) paint the real photo colours onto the words inside the circle */
    sx.setTransform(1,0,0,1,0,0); sx.globalCompositeOperation = 'source-over'; sx.globalAlpha = 1; sx.clearRect(0,0,W,H);
    sx.filter = 'saturate(1.9) brightness(1.15)'; placePhoto(sx, imgColor, cx, cy, s); sx.filter = 'none';
    sx.globalCompositeOperation = 'destination-in'; sx.fillStyle = mask(0.05); sx.fillRect(0,0,W,H);
    ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = a; ctx.drawImage(sc, 0, 0); ctx.drawImage(sc, 0, 0);

    /* 2) make the words glow brighter inside the circle */
    sx.globalCompositeOperation = 'source-over'; sx.clearRect(0,0,W,H); sx.drawImage(fin, 0, 0);
    sx.globalCompositeOperation = 'destination-in'; sx.fillStyle = mask(0.1); sx.fillRect(0,0,W,H);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a*0.9; ctx.drawImage(sc, 0, 0);

    /* 3) warm pink glow + white shine in the middle */
    let g = ctx.createRadialGradient(x, y, 0, x, y, R*1.15);
    g.addColorStop(0, 'rgba(255,170,150,0.38)'); g.addColorStop(0.5, 'rgba(255,110,160,0.16)'); g.addColorStop(1, 'rgba(255,90,150,0)');
    ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
    g = ctx.createRadialGradient(x, y, 0, x, y, R*0.35);
    g.addColorStop(0, 'rgba(255,235,225,0.30)'); g.addColorStop(1, 'rgba(255,235,225,0)');
    ctx.fillStyle = g; ctx.fillRect(0,0,W,H);

    /* 4) floating words that drift up from the cursor */
    if (pointer.inside && now - pointer.moved < 1200 && now - lastSpawn > 130){
      lastSpawn = now;
      const pi = Math.floor(Math.random()*N);
      particles.push({ x: x + (Math.random()-.5)*R*1.6, y: y + (Math.random()-.3)*R*0.9, vx:(Math.random()-.5)*10*DPR, vy:-(18+Math.random()*34)*DPR,
                       age:0, life:1.5+Math.random()*0.8, pi, size:(11+Math.random()*9)*DPR,
                       col: [[255,150,205],[255,232,160],[255,255,255],[224,184,255]][Math.floor(Math.random()*4)] });
    }
    hoverWord = pointer.inside ? wordAt(pointer.x, pointer.y) : null;
  } else hoverWord = null;

  /* floating words */
  ctx.globalCompositeOperation = 'lighter';
  for (let i = particles.length-1; i >= 0; i--){
    const p = particles[i]; p.age += dt; if (p.age > p.life){ particles.splice(i,1); continue; }
    p.x += p.vx*dt; p.y += p.vy*dt;
    ctx.globalAlpha = Math.pow(Math.sin(Math.PI * p.age/p.life), 0.8) * 0.9;
    ctx.font = `600 ${p.size}px ${PHRASES[p.pi].fam}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = rgb(p.col); ctx.shadowBlur = p.size*0.6; ctx.fillStyle = rgb(p.col);
    ctx.fillText(PHRASES[p.pi][1], p.x, p.y);
  }
  ctx.shadowBlur = 0; ctx.textAlign = 'left'; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';

  /* glowing cursor ring + tooltip with the language under the cursor */
  if (spotA > 0.01){
    const a = smooth(spotA), x = pointer.sx, y = pointer.sy, r = Math.min(W,H)*0.017 * (1 + 0.12*Math.sin(now/180));
    ctx.globalAlpha = a; ctx.lineWidth = 2*DPR; ctx.strokeStyle = 'rgb(255,160,205)'; ctx.shadowColor = 'rgb(255,120,190)'; ctx.shadowBlur = 12*DPR;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r*0.3, 0, Math.PI*2); ctx.fill(); ctx.shadowBlur = 0;
    if (hoverWord){
      const p = PHRASES[hoverWord.pi], lab = p[0].toUpperCase();
      const f1 = `${10*DPR}px ui-monospace, Menlo, Consolas, monospace`, f2 = `600 ${14*DPR}px ${p.fam}`;
      ctx.font = f1; const w1 = ctx.measureText(lab).width; ctx.font = f2; const w2 = ctx.measureText(p[1]).width;
      const bw = w1 + w2 + 34*DPR, bh = 28*DPR; let bx_ = x + 22*DPR, by_ = y + 26*DPR;
      if (bx_ + bw > W - 8) bx_ = x - bw - 22*DPR; if (by_ + bh > H - 8) by_ = y - bh - 26*DPR;
      ctx.fillStyle = 'rgba(12,10,18,0.86)'; ctx.strokeStyle = 'rgba(255,150,200,0.55)'; ctx.lineWidth = DPR;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx_, by_, bw, bh, 6*DPR) : ctx.rect(bx_, by_, bw, bh); ctx.fill(); ctx.stroke();
      ctx.textBaseline = 'middle'; ctx.font = f1; ctx.fillStyle = 'rgb(255,150,200)'; ctx.fillText(lab, bx_ + 11*DPR, by_ + bh/2);
      ctx.font = f2; ctx.fillStyle = '#fff'; ctx.fillText(p[1], bx_ + 23*DPR + w1, by_ + bh/2);
    }
    ctx.globalAlpha = 1;
  }

  if (spotA > 0.01 || particles.length || pointer.inside) requestAnimationFrame(tick);
}

/* ------------------------- buttons / keys / resize ------------------------- */
document.getElementById('replay').addEventListener('click', play);
addEventListener('keydown', e => { if (e.key === 'r' || e.key === 'R') play(); if (e.key === 'h' || e.key === 'H') hud.classList.toggle('show'); });
let resizeTimer;
addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { sizeCanvases(); if (phase === 'idle'){ renderAt(DUR); fx.globalCompositeOperation = 'copy'; fx.drawImage(view,0,0); idleFrame(performance.now()); } }, 150);
});

/* ------------------------- start ------------------------- */
function loadImage(src){ return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Could not load ' + src)); i.src = src; }); }

(async function init(){
  try {
    [imgBW, imgColor] = await Promise.all([loadImage(BW_SRC), loadImage(COLOR_SRC)]);
  } catch (err) {
    document.getElementById('loading').textContent = String(err.message) + ' — open this page through Live Server so the assets folder can load.';
    return;
  }
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  sizeCanvases();
  for (let pi = 0; pi < N; pi++) for (const sz of SIZES) for (let ci = 0; ci < (pi === 0 ? 1 : 4); ci++) getSprite(pi, ci, sz);   // warm-up
  document.getElementById('loading').remove();
  play();
})();

/* tiny hooks used for testing */
window.__renderAt = t => renderAt(t);
window.__finish = () => finish();
