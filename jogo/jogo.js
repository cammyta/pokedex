/* Camaleão Online — protótipo da Scarlet Town (versão de teste, sem servidor) */
{
const $ = (id) => document.getElementById(id);
const T = 24;                       // tamanho do tile em pixels do mundo (40 px da arte do Gemini)
const MW = 29, MH = 22;             // Scarlet Town do Gemini: 29 x 22 tiles (40 px da imagem = 1 tile)
const cv = $("tela"), ctx = cv.getContext("2d");
let S = 3, VW = 0, VH = 0;          // escala e tamanho da tela em pixels do mundo

/* ---------------- utilidades ---------------- */
function rnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const R = rnd(7);
function hex2(h) { h = h.replace("#", ""); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
function tom(h, f) { const c = hex2(h).map((v) => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)))); return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join(""); }
function novoCv(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingEnabled = false; return [c, g]; }
function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function salvarLocal(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function lerLocal(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }

/* ---------------- catálogo do boneco ---------------- */
const PELES = [["Clara", "#ffe0c4"], ["Média", "#f1c19a"], ["Morena", "#c98d62"], ["Escura", "#8d5a3b"]];
const CABELOS = ["Espetado", "Longo", "Rabo de cavalo", "Black power", "Cacheado", "Tranças"];   // bonecos2/cabelo1..6.png
// rosto desenhado por cima do corpo (gerado junto com as folhas): olhos, boca, batom, bochecha e onde fica cada um em cada quadro
const ROSTO = {"cores":{"K":[24,20,28,1],"W":[255,255,255,1],"D":[78,56,92,1],"B":[60,38,40,1],"S":[90,40,40,0.28],"M":[96,30,42,1],"T":[236,118,132,1],"L":[138,48,58,0.82],"l":[138,48,58,0.45],"R":[255,110,130,0.42]},"olhos":[["Redondo",{"2":{"-1":[[0,0,"K"],[1,0,"K"],[0,1,"K"],[1,1,"K"],[0,2,"K"],[1,2,"K"],[1,0,"W"]],"1":[[0,0,"K"],[1,0,"K"],[0,1,"K"],[1,1,"K"],[0,2,"K"],[1,2,"K"],[1,0,"W"]]},"1":[[0,0,"K"],[0,1,"K"],[0,2,"K"]]}],["Brilhante",{"2":{"-1":[[0,-1,"K"],[1,-1,"K"],[0,0,"W"],[1,0,"K"],[0,1,"K"],[1,1,"K"],[0,2,"D"],[1,2,"D"]],"1":[[0,-1,"K"],[1,-1,"K"],[0,0,"W"],[1,0,"K"],[0,1,"K"],[1,1,"K"],[0,2,"D"],[1,2,"D"]]},"1":[[0,-1,"K"],[0,0,"K"],[0,1,"K"],[0,2,"D"]]}],["Feliz",{"2":{"-1":[[-1,2,"K"],[0,1,"K"],[1,1,"K"],[2,2,"K"]],"1":[[-1,2,"K"],[0,1,"K"],[1,1,"K"],[2,2,"K"]]},"1":[[0,1,"K"],[-1,2,"K"]]}],["Decidido",{"2":{"-1":[[-1,-3,"B"],[0,-3,"B"],[1,-2,"B"],[0,1,"K"],[1,1,"K"],[0,2,"K"],[1,2,"K"],[1,1,"W"]],"1":[[0,-2,"B"],[1,-3,"B"],[2,-3,"B"],[0,1,"K"],[1,1,"K"],[0,2,"K"],[1,2,"K"],[1,1,"W"]]},"1":[[0,-2,"B"],[1,-1,"B"],[0,1,"K"],[0,2,"K"]]}],["C\u00edlios",{"2":{"-1":[[-1,0,"K"],[0,0,"K"],[1,0,"K"],[0,1,"K"],[1,1,"K"],[0,2,"K"],[1,2,"K"],[1,0,"W"],[-1,-1,"l"]],"1":[[2,0,"K"],[0,0,"K"],[1,0,"K"],[0,1,"K"],[1,1,"K"],[0,2,"K"],[1,2,"K"],[1,0,"W"],[2,-1,"l"]]},"1":[[1,0,"K"],[0,0,"K"],[0,1,"K"],[0,2,"K"]]}],["Sonolento",{"2":{"-1":[[0,0,"S"],[1,0,"S"],[-1,1,"K"],[0,1,"K"],[1,1,"K"],[0,2,"K"],[1,2,"K"]],"1":[[0,0,"S"],[1,0,"S"],[0,1,"K"],[1,1,"K"],[2,1,"K"],[0,2,"K"],[1,2,"K"]]},"1":[[0,0,"S"],[0,1,"K"],[0,2,"K"]]}],["Piscadinha",{"2":{"-1":[[0,0,"K"],[1,0,"K"],[0,1,"K"],[1,1,"K"],[0,2,"K"],[1,2,"K"],[1,0,"W"]],"1":[[-1,2,"K"],[0,1,"K"],[1,1,"K"],[2,2,"K"]]},"1":[[0,1,"K"],[-1,2,"K"]]}]],"bocas":[["Sorriso",{"2":[[0,0,"L"],[1,0,"L"],[-1,-1,"l"],[2,-1,"l"]],"1":[[0,0,"L"]]}],["Sorris\u00e3o",{"2":[[-1,0,"M"],[0,0,"M"],[1,0,"M"],[2,0,"M"],[0,1,"T"],[1,1,"T"]],"1":[[0,0,"M"],[0,1,"T"]]}],["Neutra",{"2":[[0,0,"L"],[1,0,"L"]],"1":[[0,0,"L"]]}],["Gatinho",{"2":[[-1,0,"L"],[0,1,"L"],[1,1,"L"],[2,0,"L"]],"1":[[0,1,"L"],[1,0,"L"]]}],["Surpresa",{"2":[[0,0,"M"],[1,0,"M"],[0,1,"M"],[1,1,"M"]],"1":[[0,0,"M"],[0,1,"M"]]}],["L\u00edngua",{"2":[[0,0,"L"],[1,0,"L"],[1,1,"T"]],"1":[[0,0,"L"],[0,1,"T"]]}]],"batons":[["Natural",null],["Rosa",[235,92,140]],["Vermelho",[206,36,58]],["Vinho",[128,28,58]],["Coral",[246,112,92]],["Roxo",[132,62,164]],["Nude",[190,116,100]]],"bochechas":["Sem","Rosada"],"ancoras":{"f":[[[[27,23,2,-1],[35,23,2,1]],[31,28,2]],[[[27,23,2,-1],[35,23,2,1]],[31,28,2]],[[[27,23,2,-1],[35,23,2,1]],[31,28,2]],[[[27,23,2,-1],[35,23,2,1]],[31,28,2]],[[[27,23,2,-1],[35,23,2,1]],[31,28,2]],[[[27,23,2,-1],[35,23,2,1]],[31,28,2]],[[[27,23,2,-1],[35,23,2,1]],[31,28,2]],[[[27,23,2,-1],[35,23,2,1]],[31,28,2]],[[[27,23,2,-1],[35,23,2,1]],[31,28,2]]],"fd":[[[[33,23,2,-1],[40,23,1,1]],[38,28,1]],[[[33,23,2,-1],[40,23,1,1]],[38,28,1]],[[[33,23,2,-1],[40,23,1,1]],[38,28,1]],[[[33,23,2,-1],[40,23,1,1]],[38,28,1]],[[[33,23,2,-1],[40,23,1,1]],[38,28,1]],[[[33,23,2,-1],[40,23,1,1]],[38,28,1]],[[[33,23,2,-1],[40,23,1,1]],[38,28,1]],[[[33,23,2,-1],[40,23,1,1]],[38,28,1]],[[[33,23,2,-1],[40,23,1,1]],[38,28,1]]],"s":[[[[38,23,2,-1]],[42,28,1]],[[[38,23,2,-1]],[42,28,1]],[[[38,23,2,-1]],[42,28,1]],[[[38,23,2,-1]],[42,28,1]],[[[38,23,2,-1]],[42,28,1]],[[[38,23,2,-1]],[42,28,1]],[[[38,23,2,-1]],[42,28,1]],[[[38,23,2,-1]],[42,28,1]],[[[38,23,2,-1]],[42,28,1]]],"bd":[[[],null],[[],null],[[],null],[[],null],[[],null],[[],null],[[],null],[[],null],[[],null]],"b":[[[],null],[[],null],[[],null],[[],null],[[],null],[[],null],[[],null],[[],null],[[],null]]},"topo":{"f":[10,10,11,11,11,10,11,11,11],"fd":[10,10,11,11,11,10,11,11,11],"s":[10,10,11,11,11,10,11,11,11],"bd":[10,10,11,11,11,10,11,11,11],"b":[10,10,11,11,11,10,11,11,11]}};
const CORES_CABELO = [["Castanho", "#6b4128"], ["Preto", "#2b2633"], ["Loiro", "#f2cf5b"], ["Ruivo", "#d9572b"], ["Azul", "#4a7fe0"], ["Rosa", "#ee7fbf"], ["Verde", "#47b36a"], ["Branco", "#ecebf2"], ["Roxo", "#8a63d2"], ["Cinza", "#9aa3b5"]];
const CORES_ROUPA = [["Vermelho", "#d9443b"], ["Jeans", "#3d6db5"], ["Branco", "#f4f6fa"], ["Preto", "#3a3d48"], ["Azul-petróleo", "#2f9aa8"], ["Marinho", "#2e3f73"], ["Verde", "#4a8c3f"], ["Amarelo", "#f2c94a"], ["Laranja", "#f08a24"], ["Rosa", "#ee7fbf"], ["Roxo", "#7a4fd0"], ["Bege", "#d8bf86"], ["Marrom", "#8a5a34"], ["Cinza", "#9aa3b5"]];
const ROUPAS = [{ id: "jaqueta", nome: "Jaqueta, jeans e tênis", preco: 0, folha: "roupa_jaqueta" }];
const CHAPEUS = [{ id: "nenhum", nome: "Sem chapéu" }, { id: "bone", nome: "Boné", folha: "bone" }, { id: "natal", nome: "Gorro de Natal", natal: true }];
function completarLook(l) {
  const o = { pele: 1, cabelo: 0, corCabelo: 0, roupa: "jaqueta", corCamisa: 0, corShort: 1, corTenis: 2, chapeu: 1, corBone: 0, olhos: 0, boca: 0, batom: 0, bochecha: 0, ...l };
  o.cabelo = ((o.cabelo | 0) % CABELOS.length + CABELOS.length) % CABELOS.length; o.corCabelo %= CORES_CABELO.length; o.pele %= PELES.length;
  if (!ROUPAS.some((r) => r.id === o.roupa)) o.roupa = "jaqueta";
  if (typeof o.chapeu !== "number") o.chapeu = 0; o.chapeu %= CHAPEUS.length; o.corBone %= CORES_ROUPA.length;
  for (const [k, n] of [["olhos", ROSTO.olhos.length], ["boca", ROSTO.bocas.length], ["batom", ROSTO.batons.length], ["bochecha", ROSTO.bochechas.length]]) o[k] = (((o[k] | 0) % n) + n) % n;
  for (const k of ["corOlhos", "maqui"]) delete o[k];
  return o;
}
/* parceiros: sprites PMD (frame do Walk e do Idle; 8 linhas = 8 direções) */
/* Pokémon: dados da Pokédex de Ymmac (dados.js) + sprites PMD (sprites/NNNN-walk/idle.png) */
const POKES = {};
for (const k in YMMAC) { const d = YMMAC[k], a = ANIM_POKE[k]; POKES[k] = { ...d, n: String(d.n).padStart(4, "0"), w: a.w, i: a.i }; }
// Pokémon da live de fora de Ymmac: jogam igual, com o sprite do jogo principal (PokéAPI) no lugar da animação
const SPR_FORA = (n, sh) => "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/" + (sh ? "shiny/" : "") + (+n) + ".png";
if (typeof TODAS !== "undefined") for (const k in TODAS) if (!POKES[k]) { const d = TODAS[k]; POKES[k] = { ...d, n: String(d.n).padStart(4, "0"), fora: 1, w: [48, 48, [30, 30]], i: [48, 48, [30, 30]] }; }
function srcPoke(pk, sh) { return pk && pk.fora ? SPR_FORA(pk.n, sh) : "poke/" + (pk ? pk.n : "0000") + ".png"; }
function folhaFora(k) {   // monta uma folha 2x8 (2 quadros pulando, 8 direções) a partir do sprite parado
  const im = new Image(); im.crossOrigin = "anonymous";
  const fake = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = 96; c.height = 48 * 8; const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
    for (let r = 0; r < 8; r++) for (let f = 0; f < 2; f++) { g.save(); const esq = r >= 5 && r <= 7; if (esq) { g.translate(f * 48 + 48, 0); g.scale(-1, 1); g.drawImage(im, 0, 0, 96, 96, 0, r * 48 + (f ? 1 : 0), 48, 48); } else g.drawImage(im, 0, 0, 96, 96, f * 48, r * 48 + (f ? 1 : 0), 48, 48); g.restore(); }
    try { fake.src = c.toDataURL(); } catch (e) { fake.src = im.src; } };
  im.src = SPR_FORA(POKES[k].n); return fake;
}
const INICIAIS = ["rowlet", "litten", "popplio", "pikachu", "eevee", "clefairy"];
const COM_RETRATOS = new Set(["0722", "0725", "0728", "0025", "0133", "0035"]);
const IMG = new Proxy({}, { get(o, chave) { if (typeof chave === "string" && !(chave in o)) { const k = chave.replace(/(walk|idle)$/, ""), a = chave.slice(k.length); const im = new Image(); if (POKES[k] && POKES[k].fora) { o[chave] = folhaFora(k); return o[chave]; } if (POKES[k]) im.src = "sprites/" + POKES[k].n + "-" + a + ".png"; o[chave] = im; } return o[chave]; } });

/* ---------------- boneco (sprites do Gemini: manequim + camadas de roupa, cabelo e boné, recoloridas por máscara) ---------------- */
// todas as folhas: 9 colunas (parado + 8 quadros do passo) x 5 linhas (frente, diagonal frente, lado, diagonal costas, costas), células 64x64
// *_m.png = máscara: R/25 = classe (2 pele, 3 cabelo, 4 peça principal, 5 calça, 6 tênis, 7 boné), G = sombra (128 = tom médio)
const BW = 64, BH = 64;                 // tamanho nativo do sprite
const ESC_B = 0.8;                      // escala no mundo (o mapa tem 24 px por tile)
const CW = BW * ESC_B, CH = BH * ESC_B, PE = 62 * ESC_B;   // PE = altura do pé
const cacheBoneco = new Map(), cacheFolha = new Map(), FOLHAS = {};
for (const n of ["roupa_jaqueta", "bone", "cabelo1", "cabelo2", "cabelo3", "cabelo4", "cabelo5", "cabelo6"]) for (const s of ["", "_m"]) { const im = new Image(); im.src = "bonecos2/" + n + s + ".png"; FOLHAS[n + s] = im; }
{ const im = new Image(); im.src = "bonecos2/bone_corte.png"; FOLHAS.bone_corte = im; }
const VISTA8 = [["s", 1], ["fd", 1], ["f", 1], ["fd", -1], ["s", -1], ["bd", -1], ["b", 1], ["bd", 1]];   // leste, sudeste, sul, sudoeste, oeste, noroeste, norte, nordeste
const GIRO8 = [["f", 1], ["fd", 1], ["s", 1], ["bd", 1], ["b", 1], ["bd", -1], ["s", -1], ["fd", -1]];
function elipse(g, cx, cy, rx, ry, cor) {
  g.fillStyle = cor;
  for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / ((ry + 0.5) * (ry + 0.5))))); g.fillRect(cx - w, cy + y, w * 2, 1); }
}
/* contorno escuro e luz/sombra no estilo PMD (usado nos objetos do mapa) */
function estiloPMD(lc, forte) {
  const W = lc.width, H = lc.height, g = lc.getContext("2d"), d = g.getImageData(0, 0, W, H), a = d.data, o = new Uint8ClampedArray(a);
  const A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : a[(y * W + x) * 4 + 3] >= 200);
  const mud = (i, f) => { for (let k = 0; k < 3; k++) o[i + k] = f < 0 ? a[i + k] * (1 + f) : a[i + k] + (255 - a[i + k]) * f; };
  const luz = forte ? 0.16 : 0.22, sombra = forte ? -0.2 : -0.24;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    if (A(x, y)) {
      if (a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11 < 60) continue;
      if (!A(x, y - 1) || (!A(x - 1, y) && A(x, y + 1))) mud(i, luz);
      else if (!A(x, y + 1) || !A(x + 1, y)) mud(i, sombra);
      else if (!A(x + 2, y) || !A(x, y + 2)) mud(i, sombra / 2);
    } else {
      let mel = null, lm = 999;
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { if (A(x + dx, y + dy)) { const j = ((y + dy) * W + x + dx) * 4, l = a[j] + a[j + 1] + a[j + 2]; if (l < lm) { lm = l; mel = j; } } }
      if (mel !== null) { o[i] = a[mel] * 0.32 + 8; o[i + 1] = a[mel + 1] * 0.3 + 6; o[i + 2] = a[mel + 2] * 0.34 + 14; o[i + 3] = 255; }
    }
  }
  d.data.set(o); g.putImageData(d, 0, 0);
  return lc;
}
function folhasProntas() { return Object.values(FOLHAS).every((im) => im.complete && im.naturalWidth); }
// pinta a folha inteira com as cores do visual (uma vez por combinação de cores)
function folhaPintada(nome, cores) {
  const chave = nome + JSON.stringify(cores);
  if (cacheFolha.has(chave)) return cacheFolha.get(chave);
  const im = FOLHAS[nome], mk = FOLHAS[nome + "_m"], W = im.naturalWidth, H = im.naturalHeight;
  const [c, g] = novoCv(W, H); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, W, H), a = d.data;
  const [, gm] = novoCv(W, H); gm.drawImage(mk, 0, 0); const m = gm.getImageData(0, 0, W, H).data;
  const rgb = {}; for (const k in cores) rgb[k] = hex2(cores[k]);
  for (let i = 0; i < a.length; i += 4) {
    if (!a[i + 3] || !m[i + 3]) continue; const base = rgb[Math.round(m[i] / 25)]; if (!base) continue;
    const f = m[i + 1] / 128;
    for (let k = 0; k < 3; k++) a[i + k] = f < 1 ? base[k] * f : base[k] + (255 - base[k]) * Math.min(1, f - 1) * 0.65;
  }
  g.putImageData(d, 0, 0); cacheFolha.set(chave, c); return c;
}
const LINHA_VISTA = { f: 0, fd: 1, s: 2, bd: 3, b: 4 };
const QUADRO_ANDAR = [0, 1, 2, 3, 4, 5, 6, 7, 8, 0];   // quadro do jogo (0 parado, 1..8 andando, 9 respirando) -> coluna da folha
function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
// olhos, boca, batom e bochecha: carimbos de pixel nas âncoras daquele quadro (o mesmo desenho do gerador das folhas)
function desenharRosto(g, look, vista, col) {
  const an = ROSTO.ancoras[vista] && ROSTO.ancoras[vista][col]; if (!an) return;
  const [olhos, boca] = an, C = ROSTO.cores;
  const px = (x, y, c) => { g.globalAlpha = c[3]; g.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; g.fillRect(x, y, 1, 1); };
  const est = ROSTO.olhos[look.olhos][1];
  for (const [ex, ey, w, lado] of olhos) {
    const e = est[String(w)], pts = Array.isArray(e) ? e : e[String(lado)];
    for (const [dx, dy, k] of pts) px(ex + dx, ey + dy, C[k]);
    if (look.bochecha && w === 2) for (const dx of lado < 0 ? [-1, 0] : [1, 2]) px(ex + dx, ey + 4, C.R);
  }
  if (boca) {
    const [bx, by, w] = boca, bt = ROSTO.batons[look.batom][1];
    for (const [dx, dy, k] of ROSTO.bocas[look.boca][1][String(w)]) {
      let c = C[k]; if (bt && (k === "L" || k === "l")) c = [bt[0], bt[1], bt[2], k === "L" ? 1 : 0.75];
      px(bx + dx, by + dy, c);
    }
    if (bt && [0, 2, 5].includes(look.boca) && w === 2) for (const dx of [0, 1]) px(bx + dx, by + 1, [Math.min(255, bt[0] + 30), Math.min(255, bt[1] + 30), Math.min(255, bt[2] + 30), 0.85]);
  }
  g.globalAlpha = 1;
}
let cvCabelo = null;
function desenharBoneco(look, vista, quadro) {
  // vista: f frente, fd frente-diagonal, s lado, bd costas-diagonal, b costas (olhando para a direita; a esquerda é espelhada)
  look = completarLook(look);
  const [c, g] = novoCv(BW, BH);
  if (!folhasProntas()) return c;
  const chave = JSON.stringify(look) + vista + quadro;
  if (cacheBoneco.has(chave)) return cacheBoneco.get(chave);
  const pele = PELES[look.pele][1], roupa = ROUPAS.find((r) => r.id === look.roupa), cor = (i) => CORES_ROUPA[i][1];
  const col = QUADRO_ANDAR[quadro] || 0, sx = col * BW, sy = LINHA_VISTA[vista] * BH, chapeu = CHAPEUS[look.chapeu];
  g.drawImage(folhaPintada(roupa.folha, { 2: pele, 4: cor(look.corCamisa), 5: cor(look.corShort), 6: cor(look.corTenis) }), sx, sy, BW, BH, 0, 0, BW, BH);
  desenharRosto(g, look, vista, col);
  const cab = folhaPintada("cabelo" + (look.cabelo + 1), { 2: pele, 3: CORES_CABELO[look.corCabelo][1] });
  if (chapeu.folha) {   // o cabelo que ficaria acima do boné é cortado
    if (!cvCabelo) cvCabelo = novoCv(BW, BH);
    const [hc, hg] = cvCabelo; hg.globalCompositeOperation = "source-over"; hg.clearRect(0, 0, BW, BH);
    hg.drawImage(cab, sx, sy, BW, BH, 0, 0, BW, BH);
    hg.globalCompositeOperation = "destination-out"; hg.drawImage(FOLHAS.bone_corte, sx, sy, BW, BH, 0, 0, BW, BH); hg.globalCompositeOperation = "source-over";
    g.drawImage(hc, 0, 0);
    g.drawImage(folhaPintada(chapeu.folha, { 7: cor(look.corBone) }), sx, sy, BW, BH, 0, 0, BW, BH);
  } else g.drawImage(cab, sx, sy, BW, BH, 0, 0, BW, BH);
  if (chapeu.natal) desenharGorro(g, vista, col);
  if (cacheBoneco.size > 3000) cacheBoneco.clear();
  cacheBoneco.set(chave, c);
  return c;
}

/* ---------------- tiles do chão ---------------- */
// 0 grama, 1 grama escura, 2 flores, 3 terra, 4 pedra da praça, 5 água, 6 areia
const chao = new Uint8Array(MW * MH), solido = new Uint8Array(MW * MH);
const at = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH ? -1 : chao[y * MW + x]);
const livre = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH && !solido[y * MW + x];
function tileCv(tipo, sx, sy) {
  const [c, g] = novoCv(T, T), r = rnd(sx * 97 + sy * 131 + tipo * 7);
  const p = (x, y, w, h, cor) => { g.fillStyle = cor; g.fillRect(x, y, w, h); };
  if (tipo <= 2) {
    const base = tipo === 1 ? "#70bc56" : "#74c05a", esc_ = tom(base, -0.2), cla = tom(base, 0.22);
    p(0, 0, T, T, base);
    for (let i = 0; i < 12; i++) p(r() * 16 | 0, r() * 16 | 0, 1, 1, r() < 0.5 ? tom(base, -0.08) : tom(base, 0.08));
    for (let i = 0; i < 3; i++) {                                    // tufinhos de grama: luz em cima, sombra embaixo
      const x = 2 + r() * 12 | 0, y = 3 + r() * 10 | 0;
      p(x, y, 1, 1, cla); p(x - 1, y + 1, 1, 1, cla); p(x + 1, y + 1, 1, 1, tom(base, 0.1)); p(x - 1, y + 2, 3, 1, esc_); p(x + 2, y + 1, 1, 1, esc_);
    }
    if (tipo === 2) {
      const cs = [["#ff6f7f", "#c9394d"], ["#ffd84a", "#c99a1a"], ["#ffffff", "#b9c3d6"], ["#c59bff", "#8a5fd0"]];
      for (let i = 0; i < 3; i++) {
        const x = 3 + r() * 10 | 0, y = 3 + r() * 9 | 0, [co, ce] = cs[r() * 4 | 0];
        p(x, y + 2, 1, 2, "#3f7f34"); p(x - 1, y, 3, 2, ce); p(x - 1, y, 2, 1, co); p(x, y - 1, 1, 1, co); p(x, y, 1, 1, "#f5a623");
      }
    }
  } else if (tipo === 3) {
    p(0, 0, T, T, "#dcb77c");
    for (let i = 0; i < 14; i++) p(r() * 16 | 0, r() * 16 | 0, 1, 1, r() < 0.5 ? "#cfa86c" : "#e6c793");
    for (let i = 0; i < 3; i++) { const x = 1 + r() * 13 | 0, y = 1 + r() * 13 | 0; p(x, y, 2, 2, "#c9a26a"); p(x, y, 1, 1, "#f2dcaa"); p(x + 1, y + 1, 1, 1, "#9f7c4a"); p(x, y + 2, 2, 1, "rgba(120,90,50,.35)"); }
  } else if (tipo === 4) {
    const bases = ["#d9cdb0", "#d3c6a8", "#ddd2b8", "#d6caac"];
    for (let by = 0; by < T; by += 8) {
      const off = ((by / 8 + sy) % 2) * 4;
      for (let bx = -8 + off; bx < T; bx += 8) {
        const b = bases[r() * 4 | 0];
        p(bx, by, 8, 8, b); p(bx, by, 8, 1, tom(b, 0.35)); p(bx, by, 1, 8, tom(b, 0.22));
        p(bx, by + 7, 8, 1, tom(b, -0.22)); p(bx + 7, by, 1, 8, tom(b, -0.16));
        if (r() < 0.3) p(bx + 2 + (r() * 4 | 0), by + 3 + (r() * 2 | 0), 2, 1, tom(b, -0.08));
      }
    }
  }
  return c;
}
/* ---------------- objetos (árvores, prédios, decoração) ---------------- */
const objetos = [];
function arvoreCv(var_) {
  const [c, g] = novoCv(28, 34), r = rnd(var_ * 31 + 5);
  const verde = ["#3e8f3a", "#4a9e41", "#37803a"][var_ % 3];
  g.fillStyle = "rgba(0,0,0,.25)"; elipse(g, 14, 31, 9, 2, "rgba(0,0,0,.25)");
  g.fillStyle = "#6b4128"; g.fillRect(12, 20, 5, 11); g.fillStyle = "#8a5a34"; g.fillRect(12, 20, 2, 11);
  elipse(g, 14, 13, 13, 11, tom(verde, -0.35)); elipse(g, 14, 12, 12, 10, verde); elipse(g, 11, 9, 7, 5, tom(verde, 0.18)); elipse(g, 9, 7, 3, 2, tom(verde, 0.35));
  for (let i = 0; i < 18; i++) { const x = 4 + r() * 20 | 0, y = 4 + r() * 15 | 0; g.fillStyle = y < 10 ? tom(verde, 0.28) : tom(verde, -0.22); g.fillRect(x, y, 2, 1); g.fillStyle = tom(verde, -0.3); g.fillRect(x, y + 1, 2, 1); }
  return estiloPMD(c, true);
}
function predioCv(tipo) {
  const w = tipo === "centro" ? 96 : 80, h = tipo === "centro" ? 98 : 82;
  const [c, g] = novoCv(w, h); const p = (x, y, ww, hh, cor) => { g.fillStyle = cor; g.fillRect(x, y, ww, hh); };
  const telh = tipo === "centro" ? "#e0483e" : "#3f7fd6", telhE = tom(telh, -0.3), telhC = tom(telh, 0.3);
  const tetoH = tipo === "centro" ? 46 : 38;
  // paredes
  p(2, tetoH - 4, w - 4, h - tetoH + 4, "#5a4a3a"); p(3, tetoH - 4, w - 6, h - tetoH + 3, "#f4ecd8"); p(3, h - 7, w - 6, 6, "#c9bfa8"); p(3, h - 7, w - 6, 1, "#b0a58c");
  // telhado
  for (let y = 0; y < tetoH; y++) { const ins = Math.max(0, 6 - y); p(ins, y, w - ins * 2, 1, y % 6 === 5 ? telhE : telh); }
  p(6, 0, w - 12, 2, telhC); p(0, tetoH - 3, w, 3, telhE);
  for (let x = 8; x < w - 8; x += 10) p(x, 4, 1, tetoH - 8, tom(telh, -0.12));
  const porta = [w / 2 - 12, h - 30];
  // porta de vidro
  p(porta[0] - 2, porta[1] - 2, 28, 31, "#7c8494"); p(porta[0], porta[1], 24, 28, "#9ad8f5"); p(porta[0] + 11, porta[1], 2, 28, "#7c8494"); p(porta[0] + 2, porta[1] + 2, 3, 10, "#d6f1ff");
  // janelas
  for (const jx of [8, w - 26]) { p(jx, tetoH + 8, 18, 14, "#ffffff"); p(jx + 2, tetoH + 10, 14, 10, "#8fd0f0"); p(jx + 8, tetoH + 10, 2, 10, "#ffffff"); p(jx + 3, tetoH + 11, 3, 4, "#d6f1ff"); }
  if (tipo === "centro") {
    // placa redonda vermelha e branca
    elipse(g, w / 2, 24, 9, 8, "#5a4a3a"); elipse(g, w / 2, 24, 8, 7, "#ffffff"); p(w / 2 - 8, 17, 16, 7, "#e0483e"); p(w / 2 - 8, 23, 16, 2, "#5a4a3a"); elipse(g, w / 2, 24, 3, 2, "#5a4a3a"); elipse(g, w / 2, 24, 2, 1, "#ffffff");
  } else {
    // toldo listrado e placa
    for (let x = 6; x < w - 6; x += 8) { p(x, tetoH, 4, 6, "#ffffff"); p(x + 4, tetoH, 4, 6, "#3f7fd6"); }
    p(w / 2 - 14, 12, 28, 14, "#6b4128"); p(w / 2 - 13, 13, 26, 12, "#efc25a");
    g.fillStyle = "#6b4128"; g.font = "bold 11px monospace"; g.textAlign = "center"; g.fillText("LOJA", w / 2, 23);
  }
  return estiloPMD(c, true);
}
function muralCv() {
  const [c, g] = novoCv(34, 34); const p = (x, y, w, h, cor) => { g.fillStyle = cor; g.fillRect(x, y, w, h); };
  elipse(g, 17, 32, 14, 2, "rgba(0,0,0,.25)");
  p(4, 14, 3, 18, "#6b4128"); p(27, 14, 3, 18, "#6b4128");
  p(1, 2, 32, 22, "#5a3a22"); p(2, 3, 30, 20, "#a8743f"); p(2, 3, 30, 1, "#c99260");
  p(5, 6, 9, 11, "#fff8dc"); p(17, 5, 11, 8, "#ffffff"); p(18, 15, 8, 6, "#ffd0d6");
  p(6, 8, 6, 1, "#9a8a6a"); p(6, 10, 7, 1, "#9a8a6a"); p(6, 12, 5, 1, "#9a8a6a"); p(19, 7, 8, 1, "#9a8a6a"); p(19, 9, 6, 1, "#9a8a6a");
  p(9, 5, 2, 2, "#d9443b"); p(22, 4, 2, 2, "#3f7fd6");
  return estiloPMD(c, true);
}
function postePosteCv() {
  const [c, g] = novoCv(10, 34); const p = (x, y, w, h, cor) => { g.fillStyle = cor; g.fillRect(x, y, w, h); };
  elipse(g, 5, 32, 4, 1, "rgba(0,0,0,.25)"); p(4, 8, 2, 24, "#3b3b4f"); p(2, 30, 6, 2, "#3b3b4f"); p(1, 2, 8, 7, "#3b3b4f"); p(2, 3, 6, 5, "#ffe58a"); p(3, 3, 2, 2, "#fff6c8"); p(3, 0, 4, 2, "#3b3b4f");
  return estiloPMD(c, true);
}
function bancoCv() {
  const [c, g] = novoCv(30, 16); const p = (x, y, w, h, cor) => { g.fillStyle = cor; g.fillRect(x, y, w, h); };
  elipse(g, 15, 14, 13, 1, "rgba(0,0,0,.25)"); p(2, 0, 26, 4, "#8a5a34"); p(2, 0, 26, 1, "#b57a46"); p(2, 6, 26, 4, "#8a5a34"); p(2, 6, 26, 1, "#b57a46"); p(4, 10, 2, 4, "#3b3b4f"); p(24, 10, 2, 4, "#3b3b4f");
  return estiloPMD(c, true);
}

/* ---------------- montar a Scarlet Town ---------------- */
/* ---------------- Scarlet Town (arte do Gemini + mapa de colisão) ----------------
   # = não anda · . = anda · P = portal · C = porta do Centro Pokémon · L = porta da Loja */
const MASCARA = [
  "#############..##############",
  "#############.P##############",
  "#######...###.....#..########",
  "####....................#####",
  "####...######.....#####..####",
  "###...#######..#.######..####",
  "###...#######...#######..####",
  "####..#######...#######..####",
  "##....#####......######....##",
  "......####C.......L####....##",
  ".P...........###...........P.",
  "......#......###......#......",
  "##....####.........####....##",
  "###...####.........####....##",
  "##....####.#.#####...##.##.##",
  "##.##......#.#####...#..##.##",
  "##.##....##########.....##.##",
  "##.#.........###...........##",
  "##.........................##",
  "###......##############....##",
  "####.P.################P.####",
  "####...###############...####"
];
const MASCARA_ROTA3 = [
  "#############################",
  "#############################",
  "####...######################",
  "##......#.#...GGGG....#...###",
  "##..P.....#...GGGG....#.#.###",
  "##......................#.###",
  "##.GGGGG................#.###",
  "##.GGGGG......#...........###",
  "##.GGGGG......#....GGGGGG.###",
  "##.................GGGGGG####",
  "############.......GGGGGG####",
  "##..#...#................####",
  "##..#...#.......#######...###",
  "##....#................######",
  "##.........GGGGGGG...#...####",
  "#########..GGGGGGG.......####",
  "#########..GGGGGGG........###",
  "#########............#.....##",
  "#########.......#.#..#..P..##",
  "#########..#....#.#........##",
  "#############################",
  "#############################"
];
const MASCARA_ROTA5 = [
  "#############################",
  "#############################",
  "#############################",
  "#############################",
  "##...P...#...###GGGG..#..####",
  "##........GGG.##GGGG....#####",
  "###.......GGG.##........#####",
  "##..#####.....##..#......####",
  "###.#####.....#..........####",
  "###.#####.....#..........####",
  "##..######........GGG....####",
  "##................GGG......##",
  "##P...........#...GGG.....P##",
  "##......GGG................##",
  "###.....GGG......#.........##",
  "###.....GGG...#............##",
  "##............#..#......#..##",
  "##..........#.#..#......#..##",
  "##.#...#......#...#...#...###",
  "##.#..........#...#.......###",
  "#############################",
  "#############################"
];
const MASCARA_RANCHO = [
  "#############################",
  "#############################",
  "#############..##############",
  "#############........########",
  "###..P...###....#......######",
  "###......##.......##..A...###",
  "###........#######...########",
  "#######....#######..#.#######",
  "#######....#######.#..#######",
  "#........#.####....##.#######",
  "#........#HHHCHHH#....#######",
  "#######..#HHHYHHH#.#...D..###",
  "#######..#HHH.HHH#.#......###",
  "###......####.####.##########",
  "########.........############",
  "########..##.....#.##########",
  "#########.##...#......M.#..##",
  "########.F...........##.#..##",
  "###...##...#...........#..###",
  "#########.................###",
  "#############################",
  "#############################"
];
const MASCARA_CAVERNA = [
  "#############################",
  "#############################",
  "#############################",
  "#############################",
  "###....######..#.##.......###",
  "###.M#.###.F##...K...M#..####",
  "###..........######.......###",
  "###.......##..............###",
  "############...#######..#####",
  "########........###......####",
  "########.######.###.....#####",
  "########.######.........#####",
  "####M...###.............#####",
  "####....####.......##########",
  "#####...###.....#############",
  "#####...#.......########...##",
  "##.....#.........#####.#.M.##",
  "##.........................##",
  "###.##........P....##.....###",
  "############.....############",
  "#############################",
  "#############################"
];
/* Rota 1 (campo aberto + selva dos lagartos): E = chão em volta do poste caído e dos fios (só ali nasce o Helioptile) */
const MASCARA_ROTA1 = [
  "#############################",
  "#############################",
  "#############################",
  "###..........GGGGG.EE#EEEE###",
  "###.P....###.GGGGG.EEE#EEE###",
  "###......###.......EEEE##E###",
  "###................EEEEEEE###",
  "###GGGGG..................###",
  "###GGGGG..................###",
  "###GGGGG...........GGGGG..###",
  "###................GGGGG..###",
  "########...........GGGGG..###",
  "########...........GGGGG..###",
  "########..................###",
  "###..######.......GGGG....###",
  "###..######.......GGGG...####",
  "###########..............####",
  "############.........########",
  "#####...####.........########",
  "##############.P.############",
  "#############################",
  "#############################"
];
/* Rota 4 (deserto): L = lápide do cemitério (pisar nelas chama Pokémon Fantasma, a qualquer hora) */
const MASCARA_ROTA4 = [
  "#############################",
  "#############################",
  "#############################",
  "##.##.....#.#GGGG#.........##",
  "##......#.#..GGGGG..#...P..##",
  "##.#......................###",
  "##........................###",
  "##.GGGGG..................###",
  "##.GGGGG...................##",
  "##......##.........GGGGGG.###",
  "##.##...##.........GGGGGG.###",
  "##.###....#........GGGGGG..##",
  "##........................###",
  "##......................#.###",
  "##..........GGGGGG###########",
  "###.........GGGGGG#LL..L.L###",
  "###.........GGGGGG.LL.#L.L###",
  "##.................LL.#L.L###",
  "##.......#.........LL..L.L###",
  "##..P....#.#......#.......###",
  "##.........#......###########",
  "#############################"
];
/* G = matinho (vai ser a captura fora da live) · letras = estações de trabalho (veja ESTACOES_TIPO) */
const MAPAS = {
  central: { nome: "Scarlet Town", img: "mapas/cidade-central.png", mask: MASCARA, spawn: [14, 13], bots: 6, cidade: true,
    portais: {
      "14,1": { nome: "Rota 1 · Vila da Torre", ir: "rota1", chega: [15, 17] },
      "27,10": { nome: "Rota 2 · Porto Maré", msg: "A Rota 2 (praia) leva ao Porto Maré. Abre numa próxima fase." },
      "23,20": { nome: "Rota 3 · Vila Rancho", ir: "rota3", chega: [5, 5] },
      "5,20": { nome: "Rota 4 · Cidade das Ruínas", ir: "rota4", chega: [23, 6] },
      "1,10": { nome: "Rota 5 · Vila Montanha", ir: "rota5", chega: [25, 12] } },
    luzes: [[515, 215, 46], [637, 215, 46], [295, 320, 46], [860, 320, 46], [440, 590, 46], [705, 590, 46], [400, 300, 34], [330, 290, 26], [790, 310, 30], [575, 420, 40]] },
  rota3: { nome: "Rota 3", img: "mapas/rota-3.png", mask: MASCARA_ROTA3, spawn: [5, 5], bots: 2,
    portais: {
      "4,4": { nome: "Scarlet Town", ir: "central", chega: [22, 18] },
      "24,18": { nome: "Vila Rancho", ir: "rancho", chega: [6, 5] } },
    luzes: [] },
  rota1: { nome: "Rota 1", img: "mapas/rota-1.png", mask: MASCARA_ROTA1, spawn: [15, 17], bots: 2,
    portais: {
      "15,19": { nome: "Scarlet Town", ir: "central", chega: [14, 2] },
      "4,4": { nome: "Vila da Torre", msg: "A Vila da Torre abre numa próxima fase (a Torre dos Líderes está em manutenção)." } },
    luzes: [] },
  rota4: { nome: "Rota 4", img: "mapas/rota-4.png", mask: MASCARA_ROTA4, spawn: [23, 6], bots: 2,
    portais: {
      "24,4": { nome: "Scarlet Town", ir: "central", chega: [5, 19] },
      "4,19": { nome: "Cidade das Ruínas", msg: "A Cidade das Ruínas (quebra-cabeças) abre numa próxima fase." } },
    luzes: [[24 * 39.7, 15.5 * 39.3, 30], [20 * 39.7, 15.5 * 39.3, 22], [25.5 * 39.7, 17.5 * 39.3, 22]] },
  rota5: { nome: "Rota 5", img: "mapas/rota-5.png", mask: MASCARA_ROTA5, spawn: [25, 12], bots: 2,
    portais: {
      "26,12": { nome: "Scarlet Town", ir: "central", chega: [2, 11] },
      "2,12": { nome: "Vila Montanha", msg: "A Vila Montanha (minérios e vulcão) abre numa próxima fase." },
      "5,4": { nome: "Caverna", ir: "caverna", chega: [14, 17], semBrilho: true } },
    luzes: [[205, 150, 40]] },
  rancho: { nome: "Vila Rancho", img: "mapas/vila-rancho.png", mask: MASCARA_RANCHO, spawn: [6, 5], bots: 0, privado: true,
    fundo: { x: [18, 26], y: [16, 19], escada: [[17, 16], [17, 17], [17, 18], [18, 17]] },
    portais: { "5,4": { nome: "Rota 3", ir: "rota3", chega: [23, 17] } },
    estacoes: { C: "casa", Y: "horta", A: "apiario", D: "daycare", F: "forja", M: "pedreira" },
    luzes: [[450, 340, 30, "#ffd27a"], [220, 660, 50, "#ff9a40"], [240, 710, 30, "#ff9a40"], [655, 310, 20]] },
  caverna: { nome: "Caverna", img: "mapas/caverna.png", mask: MASCARA_CAVERNA, spawn: [14, 17], bots: 2, escuro: true,
    portais: { "14,18": { nome: "Rota 5", ir: "rota5", chega: [5, 5] } },
    estacoes: { F: "forja_lava", M: "mina", K: "cristais" },
    luzes: [[605, 180, 60, "#7ff0ff"], [710, 150, 70, "#c58bff"], [1060, 275, 70, "#ff7fb0"], [625, 330, 60, "#c58bff"], [330, 405, 70, "#7ff0ff"], [80, 475, 60, "#c58bff"],
      [460, 550, 70, "#a99bff"], [965, 430, 60, "#7ff0ff"], [870, 640, 70, "#c58bff"], [110, 740, 70, "#7ff0ff"], [1040, 740, 70, "#ff7fb0"], [340, 170, 70, "#ff8a3a"], [365, 215, 60, "#ff8a3a"],
      [465, 130, 60, "#ff9a40"], [195, 125, 40, "#ffd27a"], [955, 130, 40, "#ffd27a"], [975, 270, 40, "#ffd27a"], [345, 650, 40, "#ffd27a"], [965, 590, 40, "#ffd27a"], [575, 725, 60, "#8fd8ff"]] }
};
const IMG_MAPA = {}; for (const k in MAPAS) { const im = new Image(); im.src = MAPAS[k].img; im.onload = () => { if (k === mapaAtual) desenharChao(); }; IMG_MAPA[k] = im; }
let mapaAtual = "central", fundoImg = IMG_MAPA.central;
const PORTAIS = [], LUZES = [], ESTACOES = [], botsDoMapa = {};
const capim = new Uint8Array(MW * MH);
const ESC_IMG = 0.6;                                   // imagem 1152x864 -> mundo 691x518
function montarMapa(id) {
  const M = MAPAS[id]; mapaAtual = id; fundoImg = IMG_MAPA[id];
  solido.fill(1); capim.fill(0); PORTAIS.length = 0; LUZES.length = 0; objetos.length = 0; ESTACOES.length = 0;
  M.mask.forEach((linha, y) => [...linha].forEach((c, x) => {
    solido[y * MW + x] = c === "#" ? 1 : 0; capim[y * MW + x] = c === "G" ? 1 : c === "L" ? 2 : c === "E" ? 3 : 0;
    if (c === "P") PORTAIS.push({ x, y, ...M.portais[x + "," + y] });
    if (M.estacoes && M.estacoes[c]) ESTACOES.push({ id: id + ":" + x + "," + y, tipo: M.estacoes[c], x, y });
  }));
  if (M.cidade) {
    objetos.push({ tipo: "predio", nome: "Centro Pokémon", acao: "centro", x: 168, y: 210, ay: 106, w: 100, porta: [10, 9] });
    objetos.push({ tipo: "predio", nome: "Loja", acao: "loja", x: 420, y: 216, ay: 112, w: 108, porta: [18, 9] });
    objetos.push({ tipo: "mural", nome: "Mural de avisos", acao: "mural", x: 274, y: 186, ay: 48, w: 36, porta: [12, 8] });
  }
  for (const n of NPCS) if (n.mapa === id && npcAtivo(n)) solido[n.y0 * MW + n.x0] = 1;   // NPCs ficam parados
  for (const [x, y, r, cor] of M.luzes) LUZES.push([x * ESC_IMG, y * ESC_IMG, r, cor]);
  for (const pt of PORTAIS) if (!pt.semBrilho) LUZES.push([pt.x * T + T / 2, pt.y * T + T / 2, 40, "#8fd8ff"]);
  desenharChao();
}
/* ---------------- chão pré-desenhado ---------------- */
let chaoCv;
function desenharChao() {
  const [c, g] = novoCv(MW * T, MH * T); g.fillStyle = "#2f6b33"; g.fillRect(0, 0, MW * T, MH * T);
  if (fundoImg.complete && fundoImg.naturalWidth) { g.imageSmoothingEnabled = true; g.drawImage(fundoImg, 0, 0, fundoImg.naturalWidth * ESC_IMG, fundoImg.naturalHeight * ESC_IMG); }
  chaoCv = c;
}
/* ---------------- caminho (A*, 8 direções) ---------------- */
function caminho(sx, sy, ex, ey) {
  if (!livre(ex, ey)) return null;
  const k = (x, y) => y * MW + x, aberto = [[sx, sy]], g = new Map([[k(sx, sy), 0]]), veio = new Map(), f = new Map([[k(sx, sy), 0]]);
  const h = (x, y) => Math.max(Math.abs(x - ex), Math.abs(y - ey));
  let it = 0;
  while (aberto.length && it++ < 4000) {
    let bi = 0; for (let i = 1; i < aberto.length; i++) if (f.get(k(...aberto[i])) < f.get(k(...aberto[bi]))) bi = i;
    const [x, y] = aberto.splice(bi, 1)[0];
    if (x === ex && y === ey) { const out = [[x, y]]; let c = k(x, y); while (veio.has(c)) { c = veio.get(c); out.unshift([c % MW, (c / MW) | 0]); } return out; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = x + dx, ny = y + dy; if (!livre(nx, ny)) continue;
      if (dx && dy && (!livre(x + dx, y) || !livre(x, y + dy))) continue;
      const ng = g.get(k(x, y)) + (dx && dy ? 1.41 : 1);
      if (ng < (g.get(k(nx, ny)) ?? 1e9)) { g.set(k(nx, ny), ng); f.set(k(nx, ny), ng + h(nx, ny)); veio.set(k(nx, ny), k(x, y)); if (!aberto.some((a) => a[0] === nx && a[1] === ny)) aberto.push([nx, ny]); }
    }
  }
  return null;
}
function maisPerto(tx, ty) {
  for (let r = 0; r < 6; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (livre(tx + dx, ty + dy)) return [tx + dx, ty + dy];
  return null;
}

/* ---------------- personagens ---------------- */
const pessoas = [];
function novaPessoa(nome, look, parceiro, tx, ty, bot) {
  const p = { nome, look, parceiro, equipe: bot ? (nb() < 0.5 ? "sol" : "lua") : (conta && conta.equipe) || "", x: tx * T + T / 2, y: ty * T + T * 0.6, vista: "f", lado: 1, rota: [], andado: 0, movendo: false, fala: null, falaAte: 0, bot, trilha: [], pk: { x: tx * T + T / 2, y: ty * T + 26, d8: 0, t: 0, mov: false }, prox: 0 };
  pessoas.push(p); return p;
}
function andarPara(p, tx, ty) {
  const ini = [Math.floor(p.x / T), Math.floor(p.y / T)];
  const rt = caminho(ini[0], ini[1], tx, ty);
  if (rt) { rt.shift(); p.rota = rt; }
  return !!rt;
}
const VEL = 64;
function velDe(p) { return p === eu && typeof buffAndar === "function" ? VEL * (1 + buffAndar()) : VEL; }
function atualizarPessoa(p, dt) {
  p.movendo = false;
  let vx = 0, vy = 0;
  if (p === eu && !bat && teclas.size && document.activeElement !== $("chatIn") && $("painel").classList.contains("oculto")) {
    if (teclas.has("ArrowLeft") || teclas.has("a")) vx -= 1; if (teclas.has("ArrowRight") || teclas.has("d")) vx += 1;
    if (teclas.has("ArrowUp") || teclas.has("w")) vy -= 1; if (teclas.has("ArrowDown") || teclas.has("s")) vy += 1;
    if (vx || vy) { p.rota = []; acaoPendente = null; if (AUTO.on) { ligarAuto(false); addMsg("", "Auto Battle parou (você andou).", "sis"); } const n = Math.hypot(vx, vy), vel = velDe(p); vx = vx / n * vel * dt; vy = vy / n * vel * dt;
      if (livre(Math.floor((p.x + vx + Math.sign(vx) * 4) / T), Math.floor(p.y / T))) p.x += vx; else vx = 0;
      if (livre(Math.floor(p.x / T), Math.floor((p.y + vy + Math.sign(vy) * 2) / T))) p.y += vy; else vy = 0;
    }
  }
  if (p.remoto) [vx, vy] = moverRemoto(p, dt);
  if (!vx && !vy && p.rota.length) {
    const [tx, ty] = p.rota[0], gx = tx * T + T / 2, gy = ty * T + T * 0.6, dx = gx - p.x, dy = gy - p.y, d = Math.hypot(dx, dy), passo = velDe(p) * dt * (profundidade(p.x, p.y) === 0.5 ? 0.55 : 1);
    if (d <= passo) { p.x = gx; p.y = gy; p.rota.shift(); if (!p.rota.length && p === eu) chegou(); }
    else { vx = dx / d * passo; vy = dy / d * passo; p.x += vx; p.y += vy; }
  }
  if (vx || vy) {
    p.movendo = true; p.andado += Math.hypot(vx, vy);
    const sec = ((Math.round(Math.atan2(vy, vx) / (Math.PI / 4)) % 8) + 8) % 8;
    [p.vista, p.lado] = VISTA8[sec];
    const ult = p.trilha[p.trilha.length - 1];
    if (!ult || Math.hypot(ult[0] - p.x, ult[1] - p.y) > 1.5) { p.trilha.push([p.x, p.y]); if (p.trilha.length > 60) p.trilha.shift(); }
    if (p === eu) { p.amzPassos = (p.amzPassos || 0) + Math.hypot(vx, vy); if (p.amzPassos > 600) { p.amzPassos = 0; somarAmzP(timeLista()[0], 1); }   // andar junto
      checarPortal(); if (!AUTO.on) checarMato(); else { ligarAuto(false); addMsg("", "Auto Battle parou (você andou).", "sis"); } }
  }
  // parceiro segue a trilha ~20px atrás
  const pk = p.pk; let alvo = null, acc = 0;
  for (let i = p.trilha.length - 1; i > 0; i--) { acc += Math.hypot(p.trilha[i][0] - p.trilha[i - 1][0], p.trilha[i][1] - p.trilha[i - 1][1]); if (acc >= 20) { alvo = p.trilha[i - 1]; break; } }
  if (alvo) { const dx = alvo[0] - pk.x, dy = alvo[1] - pk.y, d = Math.hypot(dx, dy); pk.mov = d > 0.5; if (d > 0.5) { const s = Math.min(d, VEL * 1.15 * dt); pk.x += dx / d * s; pk.y += dy / d * s; const a = Math.atan2(dy, dx); pk.d8 = [2, 1, 0, 7, 6, 5, 4, 3][((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8]; } }
  else pk.mov = false;
  if (!pk.mov && !p.movendo) { /* olha na mesma direção do dono */ }
  pk.t += dt;
}

/* ---------------- jogadores de teste ---------------- */
const NOMES_BOT = ["lua_de_alola", "rowletzinho", "kecleon_fan", "treinadora_bia", "pipoca_shiny", "mestre_magikarp", "dudu_poke", "nina_eevee", "vulpix_azul", "joao_trainer", "sol_e_lua", "ana_pokedex"];
const FALAS = ["alguém troca um Litten?", "peguei um shiny na live ontem!!", "bora raid hoje?", "que roupa linda essa", "a fonte daqui é muito bonita", "to farmando ₽ pra comprar a coroa", "boa noite galera", "quem vai na live hoje?", "meu Pikachu ta nível 30 já", "alguém viu o Cammy por aí?", "esse mapa ficou lindo", "to com 4 apricorns sobrando", "sol ou lua?", "lua sempre", "equipe sol!!", "kkkkk", "o rancho novo vai ter Day Care?", "partiu Rota 1", "me add pra trocar depois", "vou pegar um Rowlet shiny um dia"];
const RESPOSTAS = ["oi @{n}!", "eae @{n}", "@{n} bem-vindo(a)!", "@{n} que parceiro fofo", "salve @{n}", "@{n} bora explorar"];
const nb = rnd(99);
function lookAleatorio() {
  const nc = () => nb() * CORES_ROUPA.length | 0;
  return { pele: nb() * 4 | 0, cabelo: nb() * CABELOS.length | 0, corCabelo: nb() * CORES_CABELO.length | 0, roupa: "jaqueta", corCamisa: nc(), corShort: nc(), corTenis: nc(), chapeu: nb() < 0.4 ? 1 : 0, corBone: nc(), olhos: nb() * 7 | 0, boca: nb() * 6 | 0, bochecha: nb() < 0.4 ? 1 : 0 };
}
function criarBots(n) {
  const kp = Object.keys(YMMAC).filter((k) => !Object.values(POKES).some((q) => q.evo.some(([e]) => e === k)));   // só formas básicas
  for (let i = 0; i < n; i++) {
    const nome = NOMES_BOT[(pessoas.length - (eu ? 1 : 0)) % NOMES_BOT.length] + (pessoas.length > 12 ? pessoas.length : "");
    let pos = null; for (let k = 0; !pos && k < 500; k++) { const x = 2 + nb() * 25 | 0, y = 3 + nb() * 16 | 0; if (livre(x, y) && !PORTAIS.some((pt) => pt.x === x && pt.y === y)) pos = [x, y]; } if (!pos) continue;
    const b = novaPessoa(nome, lookAleatorio(), kp[nb() * kp.length | 0], pos[0], pos[1], true);
    b.prox = performance.now() + 1500 + nb() * 6000;
  }
}
let proxAnuncioBot = performance.now() + 60000;
function pensarBots(agora) {
  if (!ON.ativo && agora > proxAnuncioBot && pessoas.some((p) => p.bot)) { proxAnuncioBot = agora + 90000 + Math.random() * 120000; const b = pessoas.filter((p) => p.bot)[Math.random() * pessoas.filter((p) => p.bot).length | 0], ks = regionaisDex(), k = ks[Math.random() * ks.length | 0], t = ["shiny", "forca", "carta"][Math.random() * 3 | 0];
    anunciar({ tipo: t, k, shiny: t === "shiny", forca: 100, nome: b.nome }); }
  for (const b of pessoas) {
    if (!b.bot || agora < b.prox) continue;
    if (!b.batalhando && nb() < 0.6 && !b.rota.length) { for (let i = 0; i < 10; i++) { const x = 2 + nb() * 25 | 0, y = 2 + nb() * 18 | 0; if (livre(x, y) && andarPara(b, x, y)) break; } }
    if (nb() < 0.22) falar(b, FALAS[nb() * FALAS.length | 0]);
    if (ROTAS_POKE[mapaAtual]) { if (b.batalhando) b.batalhando = false; else if (nb() < 0.25 && !b.rota.length) b.batalhando = true; }
    b.prox = agora + 3000 + nb() * 9000;
  }
}

/* ---------------- chat e balões ---------------- */
/* carinha a partir do texto (cópia fiel do overlay da live: core/poke.js) */
function emocaoDoTexto(t) {
    const orig = String(t || "").trim();
    const s = orig.toLowerCase();
    const so = s.replace(/[.!…\s]+$/g, "");               // mensagem sem pontuação no fim
    // palavra inteira (funciona com acento): p("ué") etc.
    const p = (lista) => new RegExp("(^|[^a-zà-ÿ0-9])(" + lista + ")(?=$|[^a-zà-ÿ0-9])").test(s);
    // emotes do canal
    if (/camyxany/.test(s) || /(^|[^a-zà-ÿ0-9])scat(?=$|[^a-zà-ÿ0-9])/.test(s)) return "Dizzy";   // CamyXany e "scat" = tonto
    if (/camychoro/.test(s)) return "Sad";
    // respostas de uma palavra só
    if (/^(sim+|siiim+|s{2,}|yes|sss+)$/.test(so)) return "Happy";
    if (/^(não|nao|n)$/.test(so) && orig === orig.toLowerCase()) return "Angry";   // "não" sozinho, minúsculo
    // emotes da Twitch / 7TV / BTTV mais comuns
    if (/\b(lul|lulw|omegalul|kekw|kek|4head|jebaited|kappa|keepo|pepelaugh|lmao|icant|xdd?)\b/.test(s)) return "Joyous";
    if (/\b(biblethump|sadge|pepehands|feelsbadman|notlikethis|residentsleeper|prayge)\b/.test(s)) return "Sad";
    if (/\b(swiftrage|dansgame|wutface|madge|pepega|babyrage|ragey)\b/.test(s)) return "Angry";
    if (/\b(pogchamp|pog|poggers|pogu|kreygasm|hypers|seemsgood|catjam|ez)\b/.test(s)) return "Happy";
    if (/\b(monkas|monkaw|panicbasket|wtf)\b/.test(s)) return "Worried";
    if (/\b(coolstorybob|zzz)\b/.test(s)) return "Sigh";
    // risada
    if (/(k{3,}|(ha){2,}|(he){2,}|(hi){2,}|(rs){2,}|(hue){2,}|(ka){3,}|(ks){2,}|(sk){2,}|(au(h)?){3,}|(ah){3,}|asuhas|😂|🤣|😆|😹|💀|\blol\b|\blmao\b|\brofl\b|\bxd\b)/.test(s)
        || p("morri|chorando de rir|rachei|me mijei|socorro kk")) return "Joyous";
    if (/\bblz\s*!/.test(s)) return "Joyous";
    if (/^OK\s*\?+$/.test(orig)) return "Angry";            // "OK?" em maiúsculo = bravo
    if (/(:\(|:'\(|:c\b|☹|🙁)/.test(s)) return "Sad";
    // GRITANDO EM MAIÚSCULAS (sem contar emotes/menções)
    const letras = orig.replace(/@\S+/g, "").replace(/[^A-Za-zÀ-ÿ]/g, "");
    if (letras.length >= 6 && letras === letras.toUpperCase() && letras !== letras.toLowerCase())
      return /!|\?/.test(orig) || /(nao|não|para|socorro|aaa)/.test(s) ? "Shouting" : "Angry";
    if (/^(NÃO|NAO)[!?.\s]*$/.test(orig)) return "Angry";
    // qualquer pergunta (termina com ?) = preocupado, como quem está se questionando: "oi?", "ok?", "sério?"
    if (/\?\s*$/.test(orig)) return "Worried";
    // gírias de chat brasileiro
    if (/(🤢|🤮|😖|😣|😫|🫣)/.test(s) || p("credo|cruzes|eca+|ecaa+|argh+|nojo|nojent[oa]|que nojo|deus me livre|dlivre|ui+|ai que dor|doeu|que horror|horrivel|horrível|bizarro|bizarra")) return "Pain";
    if (/(🙄|😒|😮‍💨|😑|😪|😔|😩)/.test(s) || p("suspiro|suspira|haja paciência|haja paciencia|paciência|paciencia|ai ai|aiai|ai ai ai ai|mimimi|lá vem|la vem|de novo não|de novo nao|de novo isso|sempre isso|aff+ mano|cansado disso|que fase|vida que segue|é isso|e isso ai|fazer oq|fzr o q|af+|af+s|af+e|aff+|afs|aff+s|ah+ff+|pff+|tédio|tedio|preguiça|preguica|sono|cansad[oa]|cansei|enfim|fazer o que|fzr oq|ok né|vish que preguiça")
        || /^(né|ne|aham|sei|tá bom|ta bom|tabom|hmpf|hunf)$/.test(so)) return "Sigh";
    if (/(😐|😶|🫥|🫠)/.test(s) || p("chocad[oa]|choquei|choque|passad[oa]|pass[ea]i|pasm[oa]|sem palavras|sem reação|sem reacao|travei|paralisei|congelei|bugad[oa]")) return "Stunned";
    if (/(🥹|🥲)/.test(s) || p("emocionei|emocionad[oa]|emocionante|me emocionei|quase chorei|que lindo|que linda|que fofo|que fofa|tocante|arrepiei|arrepiante")) return "Teary-Eyed";
    if (/(😭|😿|🥺)/.test(s) || p("vou chorar|quero chorar|vontade de chorar|choro|choros|chorar|chorei muito|chorei|tô mal|to mal|me acabei|desabei|aaa+ 😭|socorro chorei|chorando|tô chorando|to chorando|buá|bua+|snif|sniff")) return "Crying";
    if (p("vish|vixe|vix|ixi|ixe|ihh+|ih+|xii+|eita porra|deu ruim|f no chat|fudeu|lascou|ferrou|danou|ai meu deus|ai ai ai|mds do céu|mds do ceu")) return "Worried";
    if (p("oloco|o loco|olha só|olha so|caraca|caraio|uau|uou|wow|nossa senhora|jura|sério|serio|slk|sem limites|mano do céu|mano do ceu|pqp|que isso|q isso|oxe que|meu pai|minha nossa|ave maria|avemaria")) return "Surprised";
    if (/^(mano+|manoo+|magna)[!.\s]*$/i.test(orig) || p("porra|merda|bosta|lixo|morra|morre|desgraça|desgraca|desgraçado|desgraçada|fdp|cu|cacete|caralho|krl|droga|saco|que saco|palhaçada|palhacada|pqp mano|vsf|vtnc|tnc|aí não|ai nao|ai não|absurdo|sacanagem|roubado|roubo|injusto|que isso mano")) return "Angry";
    if (p("puts|putz|poxa|pô|po|que pena|sad|tristeza|triste demais|nãooo|naooo|aí que tristeza|deu ruim demais|coitad[oa]|tadinh[oa]|tadin")) return "Sad";
    if (p("top|show|massa|daora|da hora|dahora|irado|irada|brabo|braba|brabíssimo|foda|fodase|legal|uhul|uhu+|aee+|ae+|eba+|yay|boa|mitou|mito|lenda|craque|arrasou|arrasa|maravilh[oa]|amei demais|sensacional|pai tá on|pai ta on|mãe tá on|mae ta on|tá on|ta on")) return "Happy";
    if (p("partiu|simbora|bora lá|bora la|vamo que vamo|vamos que vamos|tamo junto|é agora|e agora vai|agora vai|tô dentro|to dentro|pra cima|pra cima deles")) return "Determined";
    // preocupado: perguntas de cuidado
    if (/(tudo bem|td bem|tá bem|ta bem|está bem|esta bem|tudo certo|vc tá bem|você tá bem)\s*\?/.test(s)
        || /(o que foi isso|oq foi isso|que foi isso|o que aconteceu|oq aconteceu|que houve|cadê|cade)\s*\??/.test(s)
        || /^gente\s*\?+$/.test(so + (s.endsWith("?") ? "?" : ""))) return "Worried";
    if (/(😭|😢|🥺|triste|chorei|chorando|nao+o+|rip\b|\bf\b|perdi|morreu|saudade)/.test(s)) return "Sad";
    if (/(raiva|odeio|ódio|😡|🤬|😠|maldit|irritad)/.test(s)) return "Angry";
    if (/(medo|socorro|tenso|😰|😨|😬|cuidado|ai ai|preocupad)/.test(s)) return "Worried";
    // feliz: inclui "amo", corações e agradecimentos
    if (/(❤|♥|💖|💗|💓|💞|💕|💘|💝|💜|💙|💚|💛|🧡|🤍|🖤|🤎|💟|❣|<3|😍|🥰|😘|☺|😊|🥹|🔥)/.test(s)
        || p("amo|te amo|amei|amando|adoro|adorei|lindo|linda|fofo|fofa|bora|vamo|vamos|gg|lets go|isso+|obrigad[oa]|valeu|vlw|feliz|perfeito|incrível|incrivel|demais")) return "Happy";
    // tonto / confuso
    if (/(😵|🤯|🤨|🤔|😵‍💫|\?\?\?+)/.test(s) || p("ué|ue|uai|oxi|oxe|oxente|hã|hein|hm+|ham|tonto|tonta|confuso|confusa|perdido|perdida|bugou|buguei")) return "Dizzy";
    if (/(\?\?|o que|oq|como assim|😮|😱|😳|caramba|nossa|eita|mds|meu deus)/.test(s)) return "Surprised";
    if (/(😤|bora vencer|foco|determinad|💪)/.test(s)) return "Determined";
    if (p("ok|okay|blz|beleza|certo|fechou|bele")) return "Determined";
    // inspirado: incentivo, ideia, brilho
    if (/(!{2,}|💡|✨|🌟|⭐|🙌|🚀)/.test(s) || p("você consegue|vc consegue|eu acredito|acredito em|acredita em|confia em|força|forca|tmj|ideia|inspirad[oa]|sonho|vai dar certo|vamos conseguir|é nós|e nois|é nois")) return "Inspired";
    return "Normal";
}


/* três chats: Mundo (todos os mapas), Cidade (quem está no mesmo mapa, com balão) e Live (chat da Twitch) */
let abaChat = "cidade";
const naoLidas = { mundo: 0, cidade: 0, live: 0 };
const lista = (aba) => document.querySelector(`#msgs [data-lista="${aba}"]`);
function pôrNaLista(aba, d) {
  const box = lista(aba); box.append(d); while (box.children.length > 60) box.firstChild.remove();
  if (aba === abaChat) $("msgs").scrollTop = $("msgs").scrollHeight;
  else { naoLidas[aba]++; const i = document.querySelector(`[data-aba="${aba}"] i`); i.textContent = naoLidas[aba] > 9 ? "9+" : naoLidas[aba]; i.classList.add("tem"); }
}
function trocarAba(aba) {
  abaChat = aba; naoLidas[aba] = 0;
  document.querySelectorAll("#chat [data-aba]").forEach((b) => { b.classList.toggle("on", b.dataset.aba === aba); b.setAttribute("aria-selected", b.dataset.aba === aba); });
  document.querySelector(`[data-aba="${aba}"] i`).classList.remove("tem");
  document.querySelectorAll("#msgs .cl").forEach((l) => l.classList.toggle("oculto", l.dataset.lista !== aba));
  const inp = $("chatIn"), live_ = aba === "live";
  inp.disabled = live_; $("chatBtn").disabled = live_;
  inp.placeholder = aba === "mundo" ? "Fale com todo mundo, de qualquer mapa..." : aba === "cidade" ? "Fale com quem está na cidade... (!sol ou !lua)" : "Só leitura: para falar na live, use a Twitch";
  $("msgs").scrollTop = $("msgs").scrollHeight;
}
document.querySelectorAll("#chat [data-aba]").forEach((b) => (b.onclick = () => trocarAba(b.dataset.aba)));
function addMsg(nome, texto, cls, aba) {
  const d = document.createElement("div"); d.className = "linha " + (cls || "");
  if (nome) { const b = document.createElement("b"); b.textContent = nome + ": "; d.append(b); }
  d.append(document.createTextNode(texto));
  pôrNaLista(aba || abaChat, d);
}
/* moderadores: nick verde no mapa, no chat e no perfil (para saberem a quem pedir ajuda). Na versão final a lista vem dos mods da Twitch */
const MODS = new Set(["treinadora_bia", "joao_trainer", "mariana_dex"]), COR_MOD = "#5ef08a";
function ehMod(p) { if (!p) return false; if (p === eu) return !!(conta && conta.mod); const lv = liveDe(p.nome); return lv ? !!lv.md : MODS.has(p.nome) || !!p.mod; }
function cartao(p, texto, extra) {
  const d = document.createElement("div"); d.className = "msg" + (p.equipe ? " " + p.equipe : "") + (p === eu ? " eu" : "") + (extra && extra.twitch ? " twitch" : "");
  d.innerHTML = '<div class="marca"></div><div class="av-caixa"><div class="av"><img class="pmd" alt=""></div><div class="encaixe"><img src="bolas/poke-ball.png" alt=""></div></div><div class="corpo"><div class="quem"><span class="nome"></span><span class="chip"></span><span class="onde"></span></div><div class="texto"></div></div>';
  const pk = POKES[p.parceiro] || POKES.rowlet;
  d.querySelector(".pmd").src = COM_RETRATOS.has(pk.n) ? "retratos/" + pk.n + "/" + emocaoDoTexto(texto) + ".png" : srcPoke(pk);
  d.querySelector(".nome").textContent = p.nome;
  { const bh = typeof bolhaUsada === "function" ? bolhaUsada(p) : ""; if (bh) d.classList.add("bolha-" + bh); }
  if (ehMod(p)) { const nm = d.querySelector(".nome"); nm.classList.add("mod"); nm.insertAdjacentHTML("afterend", '<span class="chip mod">Mod</span>'); }
  if (extra && extra.cor) d.style.setProperty("--cor", extra.cor);
  const chip = d.querySelector(".chip"); if (p.equipe) chip.textContent = p.equipe === "sol" ? "Sol" : "Lua"; else chip.remove();
  const onde = d.querySelector(".onde"); if (extra && extra.onde) onde.textContent = extra.onde; else onde.remove();
  d.querySelector(".texto").textContent = texto;
  return d;
}
function falar(p, texto) {                                   // fala na cidade: balão + aba Cidade
  p.fala = texto; p.falaAte = performance.now() + 4500 + texto.length * 60;
  pôrNaLista("cidade", cartao(p, texto));
}
function falarMundo(p, texto, onde) { pôrNaLista("mundo", cartao(p, texto, { onde })); }
$("chatForm").addEventListener("submit", (e) => {
  e.preventDefault(); const t = $("chatIn").value.trim(); if (!t || !eu || abaChat === "live") return;
  $("chatIn").value = ""; $("chatIn").blur();
  const eq = t.toLowerCase().match(/^!(sol|lua)\b/);
  if (eq) { conta.equipe = eu.equipe = eq[1]; salvar(); addMsg("", "Você entrou na Equipe " + (eq[1] === "sol" ? "Sol" : "Lua") + "!", "sis"); return; }
  if (ON.ativo && ON.ws && ON.ws.readyState === 1) { ON.ws.send(JSON.stringify({ t: "chat", txt: t, onde: abaChat === "mundo" ? "mundo" : "cidade" })); if (abaChat === "mundo") falarMundo(eu, t, MAPAS[mapaAtual].nome); else { falar(eu, t); amizadePorConversa(t); } return; }
  if (abaChat === "mundo") { falarMundo(eu, t, MAPAS[mapaAtual].nome); if (nb() < 0.5) setTimeout(() => { const [n, l] = remotoAleatorio(); falarMundo(n, RESPOSTAS[nb() * RESPOSTAS.length | 0].replace("{n}", eu.nome), l); }, 1500 + nb() * 2500); return; }
  falar(eu, t); amizadePorConversa(t);
  const bots = pessoas.filter((p) => p.bot); if (bots.length && nb() < 0.45) { const b = bots[nb() * bots.length | 0]; setTimeout(() => falar(b, RESPOSTAS[nb() * RESPOSTAS.length | 0].replace("{n}", eu.nome)), 1200 + nb() * 2000); }
});
/* jogadores de teste em outros mapas (aba Mundo) */
const LUGARES = ["Porto Maré", "Vila Rancho", "Rota 1", "Rota 2", "Vila da Torre", "Cidade das Ruínas", "Vila Montanha", "Rota 5"];
const NOMES_LONGE = ["ash_do_sertao", "mariana_dex", "cammy_fan", "shinyhunter_br", "biaqueen", "toddynho_pkmn", "vovo_do_pikachu", "lucas_ranger"];
const FALAS_MUNDO = ["alguém no Porto Maré pra pescar junto?", "achei um shiny na Rota 1!!", "quem quer trocar Eevee?", "to no rancho colhendo apricorn", "a raid já começou?", "venham pra Vila da Torre", "bom dia mundo", "alguém sabe onde vende chapéu de bruxa?", "consegui a coroa de ouro finalmente", "partiu ruínas"];
function remotoAleatorio() {
  const kp = Object.keys(YMMAC), n = NOMES_LONGE[nb() * NOMES_LONGE.length | 0];
  return [{ nome: n, parceiro: kp[n.length % kp.length], equipe: n.length % 2 ? "sol" : "lua" }, LUGARES[nb() * LUGARES.length | 0]];
}
const SO_TESTE = () => /[?&]teste\b/.test(location.search);   // bonecos de mentirinha (e a conversa deles) só no ambiente de teste
setInterval(() => { if (eu && SO_TESTE() && !ON.ativo && nb() < 0.5) { const [p, l] = remotoAleatorio(); falarMundo(p, FALAS_MUNDO[nb() * FALAS_MUNDO.length | 0], l); } }, 7000);

/* aba Live: lê o chat da Twitch do canal (sem login, como o overlay). Se não conectar (ex.: na prévia), mostra mensagens de teste. */
const CANAL = "canaldocamaleao";
let liveConectada = false;
function parceiroDoLogin(login) { const kp = INICIAIS; let h = 0; for (const c of login) h = (h * 31 + c.charCodeAt(0)) >>> 0; return kp[h % kp.length]; }
function msgLive(nome, login, texto, cor) { pôrNaLista("live", cartao({ nome, parceiro: parceiroDoLogin(login) }, texto, { twitch: true, cor })); }
function conectarLive() {
  let ws; try { ws = new WebSocket("wss://irc-ws.chat.twitch.tv:443"); } catch (e) { return liveDeTeste(); }
  const desiste = setTimeout(() => { if (!liveConectada) { try { ws.close(); } catch (e) {} liveDeTeste(); } }, 6000);
  ws.onopen = () => { ws.send("CAP REQ :twitch.tv/tags"); ws.send("PASS SCHMOOPIIE"); ws.send("NICK justinfan" + (10000 + Math.random() * 80000 | 0)); ws.send("JOIN #" + CANAL); };
  ws.onmessage = (ev) => String(ev.data).split("\r\n").forEach((l) => {
    if (l.startsWith("PING")) { ws.send("PONG :tmi.twitch.tv"); return; }
    if (/ 366 /.test(l) && !liveConectada) { liveConectada = true; clearTimeout(desiste); addMsg("", "Conectado ao chat da live (twitch.tv/" + CANAL + ").", "sis", "live"); }
    const m = l.match(/^@(\S+) :(\w+)!\S+ PRIVMSG #\S+ :(.*)$/); if (!m) return;
    const tags = Object.fromEntries(m[1].split(";").map((p) => [p.slice(0, p.indexOf("=")), p.slice(p.indexOf("=") + 1)]));
    msgLive(tags["display-name"] || m[2], m[2], m[3].replace(/^\u0001ACTION (.*)\u0001$/, "$1"), tags.color || "");
  });
  ws.onerror = () => {}; ws.onclose = () => { if (liveConectada) { liveConectada = false; setTimeout(conectarLive, 5000); } };
}
let liveTesteLigado = false;
function liveDeTeste() {
  if (liveTesteLigado) return; liveTesteLigado = true;
  addMsg("", "Prévia de teste: aqui o chat da Twitch não conecta, então aparecem mensagens de exemplo. No jogo publicado ele lê o chat de verdade.", "sis", "live");
  const ex = [["Quarty", "quarterao", "boa noite chat!!", "#8a63d2"], ["lua_de_alola", "lua_de_alola", "kkkkkk o Cammy errou de novo", "#ff6fa8"], ["mestre_magikarp", "mestre_magikarp", "bora raid!!", "#3f7fd6"], ["pipoca_shiny", "pipoca_shiny", "que pena :(", "#d9883b"], ["kecleon_fan", "kecleon_fan", "o shiny veio?", "#2f9a55"]];
  let i = 0; setInterval(() => { if (!live) return; const [n, l, t, c] = ex[i++ % ex.length]; msgLive(n, l, t, c); }, 6000);
}
conectarLive();

/* ---------------- estado do jogador (salvo no navegador, só no teste) ---------------- */
const CHAVE = "camaleao_online_teste";
let conta = lerLocal(CHAVE);
let eu = null, acaoPendente = null, modoHora = "auto", live = false;
function salvar() { if (conta) { salvarLocal(CHAVE, conta); try { if (BOX.pronta) agendarBox(); } catch (e) {} } }
function temItem(id) { return conta.itens.includes(id); }

/* ---------------- tela de login e criação ---------------- */
let lookTmp, parcTmp, giro = 0, modoEdicao = false;
const OPS = [
  ["Pele", "pele", () => PELES.length, (v) => PELES[v][0]],
  ["Cabelo", "cabelo", () => CABELOS.length, (v) => CABELOS[v]],
  ["Cor do cabelo", "corCabelo", () => CORES_CABELO.length, (v) => CORES_CABELO[v][0]],
  ["Olhos", "olhos", () => ROSTO.olhos.length, (v) => ROSTO.olhos[v][0]],
  ["Boca", "boca", () => ROSTO.bocas.length, (v) => ROSTO.bocas[v][0]],
  ["Batom", "batom", () => ROSTO.batons.length, (v) => ROSTO.batons[v][0]],
  ["Bochecha", "bochecha", () => ROSTO.bochechas.length, (v) => ROSTO.bochechas[v]],
  ["Jaqueta", "corCamisa", () => CORES_ROUPA.length, (v) => CORES_ROUPA[v][0]],
  ["Calça", "corShort", () => CORES_ROUPA.length, (v) => CORES_ROUPA[v][0]],
  ["Tênis", "corTenis", () => CORES_ROUPA.length, (v) => CORES_ROUPA[v][0]],
  ["Chapéu", "chapeu", () => CHAPEUS.length, (v) => CHAPEUS[v].nome],
  ["Cor do boné", "corBone", () => CORES_ROUPA.length, (v) => CORES_ROUPA[v][0]]
];
function rotuloItem(lista, id) { const it = lista.find((x) => x.id === id); const tem = !it.preco || (conta && temItem(id)); return [it.nome + (tem ? "" : " · " + it.preco + " ₽"), tem]; }
function montarCriacao() {
  $("ops").innerHTML = OPS.map(([rot, k]) => `<div class="op"><span>${rot}</span><button class="btn" data-k="${k}" data-d="-1" aria-label="${rot} anterior">&#9664;</button><div class="v" id="v_${k}"></div><button class="btn" data-k="${k}" data-d="1" aria-label="${rot} próximo">&#9654;</button></div>`).join("");
  $("parcs").innerHTML = INICIAIS.map((k) => [k, POKES[k]]).map(([k, pk]) => `<button data-p="${k}" aria-label="${pk.nome}"><div class="spr" style="${estiloSprite(k, 1.4)}"></div>${pk.nome}</button>`).join("");
  atualizarCriacao();
}
function estiloSprite(k, esc_) {
  if (POKES[k] && POKES[k].fora) return `width:${48 * esc_}px;height:${48 * esc_}px;background:url(${SPR_FORA(POKES[k].n)}) center/contain no-repeat;image-rendering:pixelated`;
  const pk = POKES[k], [fw, fh] = pk.i, im = IMG[k + "idle"];
  const sw = im.naturalWidth || fw * pk.i[2].length, sh = im.naturalHeight || fh * 8;
  return `width:${fw * esc_}px;height:${fh * esc_}px;background-image:url(sprites/${pk.n}-idle.png);background-size:${sw * esc_}px ${sh * esc_}px;background-position:0 0`;
}
function atualizarCriacao() {
  for (const [, k, , f] of OPS) { const el = $("v_" + k); el.textContent = f(lookTmp[k]); el.classList.remove("trava"); }
  for (const b of $("parcs").children) b.classList.toggle("sel", b.dataset.p === parcTmp);
  desenharPreview();
  const tr = $("comecar"); tr.disabled = false; tr.textContent = modoEdicao ? "Salvar visual" : "Começar aventura";
}
$("ops").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return; const k = b.dataset.k, d = +b.dataset.d;
  { const n = OPS.find((o) => o[1] === k)[2](); lookTmp[k] = (lookTmp[k] + d + n) % n;
    if (k === "chapeu") while (CHAPEUS[lookTmp.chapeu].natal && !(conta && (conta.itens || []).includes("gorro_natal"))) lookTmp.chapeu = (lookTmp.chapeu + d + n) % n; }
  atualizarCriacao();
});
$("parcs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { parcTmp = b.dataset.p; atualizarCriacao(); } });
$("girE").onclick = () => { giro--; atualizarCriacao(); };
$("girD").onclick = () => { giro++; atualizarCriacao(); };
function desenharPreview() {
  const g = $("prevCv").getContext("2d"); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 48, 64);
  const [v, l] = GIRO8[((giro % 8) + 8) % 8], q = 1 + ((performance.now() / 95 | 0) % 8);
  g.save(); if (l < 0) { g.translate(48, 0); g.scale(-1, 1); } g.drawImage(desenharBoneco(lookTmp, v, q), -8, 0); g.restore();
}
setInterval(() => { if (!$("criar").classList.contains("oculto")) desenharPreview(); }, 50);
function abrirCriacao(edicao) {
  modoEdicao = edicao;
  lookTmp = edicao ? completarLook(conta.look) : completarLook({});
  parcTmp = edicao ? conta.parceiro : "rowlet";
  $("criarTit").textContent = edicao ? "Personagem" : "Criar personagem";
  $("parcBloco").classList.toggle("oculto", edicao);
  $("login").classList.add("oculto"); $("criar").classList.remove("oculto"); montarCriacao();
}
$("entrar").onclick = () => {
  const n = $("nick").value.trim().replace(/[^\w]/g, "").slice(0, 25);
  if (!n) { $("nick").focus(); return; }
  conta = { nick: n, login: n.toLowerCase(), look: null, parceiro: "rowlet", dinheiro: 500, itens: [], mochila: { "Poké Ball": 10, "Great Ball": 3, "Mel": 1, "Apricorn azul": 2, "Oran Berry": 2 } };
  abrirCriacao(false);
};
$("nick").addEventListener("keydown", (e) => { if (e.key === "Enter") $("entrar").click(); });
$("entrarTw").onclick = () => irLoginTwitch();
$("btnRaid").onclick = () => atacarRaid();
$("btnAuto").onclick = () => ligarAuto(!AUTO.on);
$("autoBat").addEventListener("change", (e) => { if (e.target.id === "autoCatch") { conta.autoCatch = e.target.checked; salvar(); } });
$("autoBat").addEventListener("click", (e) => { if (e.target.closest("#autoDormir")) dormir(); });
(async () => {   // já logado na Twitch pela Pokédex do site? entra com o nick verificado
  if (!noSite()) { $("entrarTw").classList.add("oculto"); return; }
  const l = await loginTwitchSalvo(); if (!l) return;
  LIVE.verificado = true; LIVE.login = l; $("nick").value = l; $("nick").disabled = true; $("entrarTw").classList.add("oculto");
  $("loginNota").textContent = "Conectado com a Twitch como " + l + ".";
})();
$("comecar").onclick = () => {
  if (!conta) { $("criar").classList.add("oculto"); $("login").classList.remove("oculto"); return; }
  conta.look = { ...lookTmp }; if (!modoEdicao) conta.parceiro = parcTmp; salvar(); $("criar").classList.add("oculto");
  if (modoEdicao) { eu.look = conta.look; sincronizarParceiro(); atualizarInfo(); return; }
  entrarNoMundo();
};

/* ================= sincronia com a live (overlay USUM) =================
   O overlay publica os dados da live num Gist a cada 5 minutos enquanto o OBS está aberto (o mesmo que a Pokédex do site lê).
   O jogo lê esse arquivo: fitas, amizades, reputação, sub, mod, Pokémon da live, Dex da Live e as cartas dos álbuns das regiões.
   Login: o mesmo da Pokédex do site (Twitch). Hospedado junto do site (pasta jogo/), usa o login que já está salvo lá. */
const LIVE = { D: null, eu: null, em: null, erro: "", login: "", verificado: false };
const DONO_GIST = "cammyta", SITE_LIVE = "https://" + DONO_GIST + ".github.io/pokedex/", TWITCH_CLIENT_ID = "qfe3wqgnadh2rwi3ve7vkun6woub75";
async function idDoGist() {
  const g = window.CAMALEAO_GIST; if (g && !/^__/.test(g)) return g;
  try { const t = await (await fetch(SITE_LIVE + "?t=" + Date.now(), { cache: "no-store" })).text(); const m = /const GIST = "([0-9a-f]{20,})"/.exec(t); if (m) return m[1]; } catch (e) {}
  return null;
}
async function baixarLive() {
  const id = await idDoGist(); if (!id) { LIVE.erro = "sem endereço dos dados da live"; return null; }
  try { const r = await fetch(`https://gist.githubusercontent.com/${DONO_GIST}/${id}/raw/dados.json?t=${Date.now()}`, { cache: "no-store" }); if (r.ok) return JSON.parse(await r.text()); } catch (e) {}
  try { const r = await fetch("https://api.github.com/gists/" + id, { cache: "no-store" }); if (r.ok) { const g = await r.json(), f = g.files && g.files["dados.json"]; let txt = f && f.content; if (f && f.truncated) txt = await (await fetch(f.raw_url)).text(); return JSON.parse(txt || "{}"); } } catch (e) {}
  LIVE.erro = "não consegui baixar os dados da live agora"; return null;
}
function liveDe(nome) { const D = LIVE.D; if (!D || !D.t || !nome) return null; const l = String(nome).toLowerCase(); return D.t[l] || Object.values(D.t).find((u) => (u.n || "").toLowerCase() === l) || null; }
async function carregarLive() {
  const D = await baixarLive(); if (!D || !D.t) { atualizarSeloLive(); setTimeout(carregarLive, 60000); return; }
  LIVE.D = D; LIVE.em = D.em || null; LIVE.erro = ""; aplicarLive(); setTimeout(carregarLive, 5 * 60000);
}
function aplicarLive() {
  if (!conta) return; const u = liveDe(conta.login || conta.nick); LIVE.eu = u;
  if (u) {
    conta.sub = !!u.sb; conta.mod = !!u.md;
    for (const f of u.f || []) if (FITAS.some((x) => x.id === f)) { conta.fitasLive = conta.fitasLive || {}; conta.fitasLive[f] = 1; }
    salvar(); if (eu) atualizarInfo();
  }
  atualizarSeloLive();
}
function atualizarSeloLive() {
  const el = $("seloLive"); if (!el) return;
  if (LIVE.eu) el.innerHTML = `<i class="on"></i> Live sincronizada${LIVE.em ? " · " + quandoLive(LIVE.em) : ""}`;
  else if (LIVE.D) el.innerHTML = `<i></i> Seu nick ainda não aparece nos dados da live`;
  else el.innerHTML = `<i class="off"></i> ${LIVE.erro ? esc(LIVE.erro) : "conectando com a live..."}`;
  el.title = LIVE.verificado ? "Conta da Twitch verificada" : "Nick digitado (sem login da Twitch)";
}
function quandoLive(iso) { const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 2 ? "agora há pouco" : m < 60 ? "há " + m + " min" : m < 1440 ? "há " + Math.round(m / 60) + " h" : "em " + new Date(iso).toLocaleDateString("pt-BR"); }
/* reputação: a mesma conta da Pokédex do site */
const NIVEIS_REP = [{ min: -1e9, nome: "Encrenqueiro", cor: "#ff5f6d" }, { min: -50, nome: "Desconfiado", cor: "#ff9a6b" }, { min: 0, nome: "Neutro", cor: "#cfd3dc" }, { min: 50, nome: "Conhecido", cor: "#9fb8c9" }, { min: 150, nome: "Confiável", cor: "#ffd34d" },
  { min: 300, nome: "Respeitado", cor: "#4fe3d0" }, { min: 500, nome: "Admirado", cor: "#fff27a" }, { min: 750, nome: "Lenda do Chat", cor: "#7fb8ff" }, { min: 1000, nome: "Campeão", cor: "#ff7ad9" }];
function reputacaoLive(u) {
  const c = u.c || {}, ks = Object.keys(c), total = ks.reduce((a, k) => a + c[k][0], 0), shiny = ks.filter((k) => c[k][1]).length, fitas = (u.f || []).length, am = u.am || [], melhores = am.filter((a) => a[1] >= 5).length, DIA = 864e5, agora = Date.now();
  const partes = [["Conversa no chat", Math.min(150, Math.round(6 * Math.sqrt(u.ms || 0))), (u.ms || 0) + " mensagens"], ["Capturas", Math.min(150, Math.round(10 * Math.sqrt(total))), total + " capturas"], ["Trocas", Math.min(120, Math.round(20 * Math.sqrt(u.tr || 0))), (u.tr || 0) + " trocas"],
    ["Fitas", Math.min(150, 5 * fitas), fitas + " fitas"], ["Amizades", Math.min(300, am.reduce((t, a) => t + a[1] * 8, 0) + 20 * melhores), am.length + " amizades"], ["Shinies", Math.min(300, 30 * shiny), shiny + " shinies"]];
  const pos = partes.reduce((t, p) => t + p[1], 0); let menos = 0;
  if (u.ul) { const dias = Math.floor((agora - u.ul) / DIA); if (dias > 10) menos += Math.round(pos * Math.min(0.35, (dias - 10) * 0.01)); }
  (u.pu || []).forEach(([ts, ban, dur]) => { const peso = Math.pow(0.5, (agora - ts) / (30 * DIA)); menos += ban ? 250 * peso : (30 + Math.min(60, (dur || 0) / 60)) * peso; });
  const pts = u.rp ? u.rp[1] : Math.round(pos - menos); let i = 0; NIVEIS_REP.forEach((n, k) => { if (pts >= n.min) i = k; });   // u.rp = [total, mês, ano] (o overlay calcula)
  return { pts, nivel: NIVEIS_REP[i], prox: NIVEIS_REP[i + 1] || null, partes, total, shiny, especies: ks.length, ano: u.rp ? u.rp[2] : pts, tot: u.rp ? u.rp[0] : pts };
}
/* Twitch: usa o login da Pokédex do site (mesmo endereço). Fora do site, entra só com o nick. */
function noSite() { return /\.github\.io$/.test(location.hostname) && /\/jogo\//.test(location.pathname); }
async function loginTwitchSalvo() {
  let tok = null; try { tok = (JSON.parse(localStorage.getItem("pokedex_twitch") || "null") || {}).token; } catch (e) {}
  if (!tok) return null;
  try { const r = await fetch("https://id.twitch.tv/oauth2/validate", { headers: { Authorization: "OAuth " + tok } }); if (r.ok) return (await r.json()).login; } catch (e) {}
  return null;
}
function irLoginTwitch() {
  try { localStorage.setItem("pokedex_volta_url", JSON.stringify({ url: location.href, t: Date.now() })); } catch (e) {}
  const base = location.origin + location.pathname.replace(/jogo\/.*$/, ""), u = new URL("https://id.twitch.tv/oauth2/authorize");
  u.search = new URLSearchParams({ response_type: "token", client_id: TWITCH_CLIENT_ID, redirect_uri: base, scope: "chat:read chat:edit", state: Math.random().toString(36).slice(2) }).toString();
  location.href = u.toString();
}

/* ================= ONLINE (servidor do Camaleão Online) =================
   Liga sozinho quando existe jogo/servidor-config.js (o PUBLICAR-SERVIDOR.bat cria) e a pessoa entrou com a Twitch.
   - jogadores de verdade no mapa (posição, parceiro, chat), no lugar dos jogadores de teste;
   - Caixa da live: os Pokémon da live aparecem aqui e dá para equipar o parceiro da live pelo jogo (a fotinha muda lá);
   - captura no jogo entra na caixa da live; equipar pelo chat da live aparece aqui na hora;
   - avisos da live (Raid etc.) chegam no jogo. */
const ON = { ativo: false, ws: null, token: null, remotos: new Map(), estado: null, ultPos: "", ultEnvio: 0 };
function servidorUrl() { const c = window.CAMALEAO_SERVIDOR; return c && c.url ? c.url.replace(/\/+$/, "") : ""; }
async function ligarOnline() {
  const url = servidorUrl(), qs = new URLSearchParams(location.search).get("online");
  if (qs && qs.startsWith("teste:")) { ON.token = qs; LIVE.verificado = true; conta.login = qs.slice(6); }   // só para o servidor de teste local
  else { if (!url || !LIVE.verificado) return; try { ON.token = (JSON.parse(localStorage.getItem("pokedex_twitch") || "null") || {}).token; } catch (e) {} }
  if (!url) return;
  if (!ON.token) return;
  ON.ativo = true; for (const p of pessoas.filter((x) => x.bot)) pessoas.splice(pessoas.indexOf(p), 1); for (const k in botsDoMapa) delete botsDoMapa[k];
  conectarMundo(); puxarEstado(); buscarCartasServidor();
  addMsg("", "Você está online: quem aparece no mapa agora é gente de verdade da live!", "sis");
}
function conectarMundo() {
  const ws = new WebSocket(servidorUrl().replace(/^http/, "ws") + "/mundo?token=" + encodeURIComponent(ON.token)); ON.ws = ws;
  ws.onopen = () => { ON.ultPos = ""; enviarPos(true); };
  ws.onclose = () => { ON.ws = null; setTimeout(() => ON.ativo && conectarMundo(), 4000); };
  ws.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } receberOnline(m); };
  setInterval(() => { if (ON.ws && ON.ws.readyState === 1) ON.ws.send('{"t":"ping"}'); }, 60000);
}
function mapaRede() { return MAPAS[mapaAtual] && MAPAS[mapaAtual].privado ? mapaAtual + ":" + (conta.login || "") : mapaAtual; }   // o rancho é de cada um: ninguém mais entra no seu
function enviarPos(forcar) {
  if (!ON.ws || ON.ws.readyState !== 1 || !eu) return; const agora = performance.now();
  const k = mapaRede() + "|" + Math.round(eu.x) + "|" + Math.round(eu.y) + "|" + eu.vista;
  // economia de mensagens (plano grátis da Cloudflare): andando, manda a cada 0,45 s; ao parar, manda na hora; parado, só a cada 60 s
  const mexeu = k !== ON.ultPos, parou = !mexeu && ON.andandoEnv;
  if (!forcar && !parou && (mexeu ? agora - ON.ultEnvio < 450 : agora - ON.ultEnvio < 60000)) return;
  ON.andandoEnv = mexeu && !forcar ? true : false;
  ON.ultPos = k; ON.ultEnvio = agora;
  ON.ws.send(JSON.stringify({ t: "pos", parado: ON.andandoEnv ? 0 : 1, mapa: mapaRede(), x: Math.round(eu.x), y: Math.round(eu.y), vista: eu.vista, nome: conta.nick, look: conta.look, parceiro: conta.parceiro, sh: false, bolha: bolhaUsada(eu), pk: (() => { const q = timeLista()[0]; return q ? { ap: q.ap || "", hist: q.hist || "", amz: amizadeP(q), nv: q.nv, shiny: !!q.shiny } : null; })(), pf: { de: conta.perfil.de || "", g: conta.perfil.genero || "", fc: conta.perfil.fc || "", s: conta.perfil.sobre || "", nv: conta.nivel || 1, fd: conta.fundo || "", sub: !!conta.sub, t: timeLista().slice(0, 6).map((q) => [q.k, q.nv, !!q.shiny]) } }));
}
function receberOnline(m) {
  if (m.t === "ola") { for (const g of m.gente || []) receberOnline({ t: "pos", ...g }); return; }
  if (m.t === "pos") { if (m.login === (conta.login || "")) return; ON.remotos.set(m.login, m); atualizarRemoto(m); return; }
  if (m.t === "saiu") { ON.remotos.delete(m.login); const p = pessoas.find((x) => x.login === m.login); if (p) pessoas.splice(pessoas.indexOf(p), 1); return; }
  if (m.t === "chat") { const p = pessoas.find((x) => x.login === m.login) || { nome: m.nome, parceiro: "rowlet" }; if (m.login === conta.login) return;
    if (m.onde === "mundo") falarMundo(p, m.txt, (MAPAS[String(m.mapa || "").split(":")[0]] || {}).nome || ""); else if (p.x != null) falar(p, m.txt); return; }
  if (m.t === "parceiro" && m.login === conta.login) { const n = m.val && m.val.num, k = n && Object.keys(POKES).find((q) => +POKES[q].n === +n);
    toast("Seu parceiro na live agora é " + (k ? POKES[k].nome : n ? NATIONAL[n - 1] : "nenhum") + "."); if (ON.estado) ON.estado.parceiro = m.val; return; }
  if (m.t === "caixa") { puxarEstado(); return; }
  if (m.t === "troca") { if (m.feita) { toast("Troca feita com " + m.de + "!"); puxarEstado(); } else { toast("🔁 " + m.de + " te propôs uma troca! Abra Trocas."); recebido([{ nome: "Proposta de troca", q: 1 }], "de " + m.de, "Troca!"); } return; }
  if (m.t === "anuncio") { anunciar(m.ev || {}); return; }
  if (m.t === "carta") { buscarCartasServidor(); return; }
  if (m.t === "evento" && m.ev && m.ev.an) { anunciar({ ...m.ev.an, live: true }); return; }
  if (m.t === "evento") { const ev = m.ev || {}; if (ev.texto) { mostrarAviso(ev.texto); clearTimeout(ON.tAviso); ON.tAviso = setTimeout(() => mostrarAviso(""), 15000); addMsg("", "Live: " + ev.texto, "sis", "mundo"); }
    if (ev.tipo === "raid" && ev.raid) { ON.raidAte = Date.now() + 4 * 60000; $("btnRaid").classList.remove("oculto"); anunciar({ tipo: "raid", num: ev.num, texto: ev.texto }); } return; }
}
function atualizarRemoto(m) {
  let p = pessoas.find((x) => x.login === m.login);
  if (m.mapa !== mapaRede()) { if (p) pessoas.splice(pessoas.indexOf(p), 1); return; }
  const k = POKES[m.parceiro] ? m.parceiro : "rowlet";
  if (!p) { p = novaPessoa(m.nome || m.login, completarLook(m.look || {}), k, Math.floor(m.x / T), Math.floor(m.y / T), false); p.x = m.x; p.y = m.y; p.pk.x = m.x; p.pk.y = m.y + 14; p.login = m.login; p.remoto = true; }
  { const agora = performance.now(), ant = p.ultRec;   // prevê para onde a pessoa está indo até a próxima posição chegar
    let ax = m.x, ay = m.y;
    if (!m.parado && ant && agora - ant.t < 1200) { const dx = m.x - ant.x, dy = m.y - ant.y, d = Math.hypot(dx, dy); if (d > 0.5 && d < 60) { ax += dx * 0.6; ay += dy * 0.6; } }
    p.ultRec = { x: m.x, y: m.y, t: agora }; p.alvo = { x: ax, y: ay }; p.alvoVista = m.vista; } if (p.parceiro !== k) { p.parceiro = k; }
  if (m.look) p.look = completarLook(m.look); p.bolha = m.bolha || ""; p.pkInfo = m.pk || null; if (m.pf) { p.pfReal = m.pf; p.perfil = null; }
}
function moverRemoto(p, dt) {   // anda suave até a última posição recebida
  if (!p.alvo) return [0, 0]; const dx = p.alvo.x - p.x, dy = p.alvo.y - p.y, d = Math.hypot(dx, dy);
  const r0 = p.ultRec || p.alvo; if (Math.hypot(r0.x - p.x, r0.y - p.y) > 96) { p.x = r0.x; p.y = r0.y; return [0, 0]; }   // longe demais (porta, teletransporte): pula
  if (d < 0.6) return [0, 0]; const st = Math.min(d, VEL * 1.15 * dt), vx = dx / d * st, vy = dy / d * st; p.x += vx; p.y += vy; return [vx, vy];
}
async function srv(rota, corpo) {
  const r = await fetch(servidorUrl() + rota, corpo ? { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + ON.token }, body: JSON.stringify(corpo) } : { headers: { Authorization: "Bearer " + ON.token }, cache: "no-store" });
  if (!r.ok) throw new Error("servidor " + r.status); return r.json();
}
async function puxarEstado() { if (!ON.ativo) return; try { ON.estado = await srv("/estado"); aplicarInventarioLive(ON.estado); aplicarBoxServidor(ON.estado); if ($("pTit").textContent === "Centro Pokémon" && !$("painel").classList.contains("oculto")) painelCentro(); } catch (e) {} }
function chaveIndLive(x) { return (x.t != null ? x.t : "") + ":" + (x.iv || []).join("."); }
async function capturaParaLive(p) {   // a box inteira sincroniza (enviarBox); aqui só apressa
  agendarBox(600); return; const num = +POKES[p.k].n;
  const ind = { iv: p.iv.slice(), s: p.shiny ? 1 : 0, t: Date.now(), n: p.n, lv: p.nv, xp: 0, origem: "Camaleão Online" };
  try { await srv("/ops", { ops: [{ op: "put", login: conta.login, num, k: chaveIndLive(ind), ind }] }); p.naLive = 1; salvar(); } catch (e) { (conta.filaLive = conta.filaLive || []).push({ num, ind }); salvar(); }
}
async function equiparNaLive(num, shiny) {
  try { const r = await srv("/ops", { ops: [{ op: "doc", login: conta.login, chave: "parceiro", val: { num: +num, shiny: !!shiny, forma: "" } }] });
    if (r.res && r.res[0] && r.res[0].ok) toast("Pronto! Na live, seu parceiro agora é " + NATIONAL[num - 1] + ". A fotinha muda lá em instantes."); else toast("Não deu: " + ((r.res && r.res[0] && r.res[0].erro) || "tente de novo")); puxarEstado(); }
  catch (e) { toast("Sem conexão com o servidor agora."); }
}
let raidEspera = 0;
async function atacarRaid() {   // entra/ataca na Raid da live como se tivesse digitado !atacar no chat (o seu parceiro da live luta)
  if (Date.now() < raidEspera) return; raidEspera = Date.now() + 2600;
  if (Date.now() > (ON.raidAte || 0)) { $("btnRaid").classList.add("oculto"); return; }
  try { await srv("/acao", { cmd: "!atacar", nome: conta.nick }); toast("⚔️ Ataque enviado para a Raid da live!"); } catch (e) { toast("Sem conexão com o servidor agora."); }
}
function htmlCaixaLive() {
  return "";   // a Box agora é a mesma da live
  const st = ON.estado; if (!st) return '<h3>Caixa da live</h3><div class="exemplo">Carregando os seus Pokémon da live...</div>';
  const lista = Object.entries(st.p || {}).flatMap(([num, l]) => l.map((x) => [+num, x])).sort((a, b) => (b[1].lv || 0) - (a[1].lv || 0)), parc = st.parceiro;
  const HOME = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/";
  return `<h3>Caixa da live (${lista.length})</h3><p class="exemplo">Os mesmos Pokémon da live. Equipar aqui troca a fotinha do seu parceiro lá também.</p><div class="grade">${lista.slice(0, 120).map(([num, x]) => { const fz = forcaIV(x.iv), eP = parc && +parc.num === num && !!parc.shiny === !!x.s;
    return `<div class="card pk ${eP ? "ativo" : ""}"><div class="sb"><img src="${HOME}${x.s ? "shiny/" : ""}${num}.png" alt="" loading="lazy" style="width:56px;height:56px;object-fit:contain"></div><div class="nm">${esc(NATIONAL[num - 1] || "#" + num)}${x.s ? " ★" : ""}</div><div>Nv ${x.lv || "?"}</div>
      <div class="fz-lin"><span style="color:${corForca(fz)}">Força ${fz}%</span></div><button class="btn ${eP ? "" : "verde"}" data-eqlive="${num}" data-sh="${x.s ? 1 : 0}" ${eP ? "disabled" : ""}>${eP ? "Parceiro na live" : "Equipar na live"}</button></div>`; }).join("")}</div>`;
}

/* ================= Correio: cartas entre jogadores + novidades do jogo (patch notes) ================= */
const CARTAS_SISTEMA = [
  { id: "s-2026-12-07", de: "Equipe do Camaleão Online", tit: "Box única com a live, trocas e ranking", t: Date.UTC(2026, 11, 7, 1, 30),
    txt: "Chegou a maior mudança até agora:\n\n• A Box do jogo agora é a MESMA da live: capturou lá, aparece aqui; capturou, evoluiu ou deu apelido aqui, muda lá. Pokémon de qualquer região que você pegar na live também jogam aqui. Só o dinheiro (₽) é separado.\n• Com o servidor ligado a box de todo mundo começa do zero (as fitas e a reputação ficam). Quem tinha Pokémon ganha 50 Ultra Balls e 2 Master Balls. As amizades da live também recomeçam.\n• Trocas agora só aqui no jogo (botão Trocas): até 5 por dia, com quem você já tem 3 corações de amizade na live.\n• Na live: !cap captura e !atk ataca na Raid (mais rápido de digitar).\n• Ranking do servidor inteiro (botão Ranking): Pokémon, shinies, nível, horas de jogo, mensagens, subs dados, bits e reputação.\n• A reputação agora é do mês (zera todo dia 1) e do ano.\n• Subs: Auto Battle dormindo. Depois de 2 h jogando, clique em Dormir e feche o jogo: o time luta por até 8 h.\n• Toda segunda-feira um moço aparece no rancho com um ovo que ele nunca consegue chocar...\n• Cada Pokémon pode ter apelido e uma historinha (clique no Pokémon que anda atrás de alguém).\n• A Torre dos Líderes fechou para manutenção: ela vem para Ymmac, toda remodelada.\n• A cidade principal agora se chama Scarlet Town." },
  { id: "s-2026-12-06b", de: "Equipe do Camaleão Online", tit: "Day Care, Auto Battle e mais", t: Date.UTC(2026, 11, 7, 0, 40),
    txt: "Mais novidades:\n\n• Day Care no rancho: um macho e uma fêmea do mesmo grupo de ovo fazem um ovo (aparece em até 2 dias). O ovo choca em 24 h no seu time, ou em 12 h no ninho da Chocadeira ao lado de um Pokémon de Fogo com Flame Body (o Slugma aparece na Rota 5).\n• Todo Pokémon agora tem sexo e habilidade (veja em Ver status).\n• Botão 🌿 Pokémon daqui nas rotas: quem aparece, a chance e o horário. O relógio do jogo é o de verdade: tem Pokémon que só aparece de dia ou de noite.\n• Fim de semana: XP em dobro!\n• Subs: Auto Battle troca sozinho para o próximo do time e tem Auto-captura (até 10 de cada, só Poké Ball comum).\n• Forja mais difícil (principalmente Ultra Ball), pedras de evolução e itens de equipar que dão +20% no golpe do tipo. Bom para quem vende no Mercado!\n• Correio: mande cartas para os amigos." },
  { id: "s-2026-12-06c", de: "Equipe do Camaleão Online", tit: "Bolhas, cartas no perfil e broadcast", t: Date.UTC(2026, 11, 7, 0, 55),
    txt: "• As bolhas do chat da live chegaram no jogo, com as mesmas regras (o que você já ganhou lá aparece aqui). Escolha em Perfil > Bolhas. A bolha também enfeita o seu perfil.\n• Equipe até 4 cartas no seu perfil (Perfil > Cartas). Cada carta dá um bônus pequeno de 0,1% a 1%: dano de um tipo, XP, drop, dinheiro, ovo, horta ou captura. Cartas mais raras dão mais.\n• Vencer Pokémon selvagens agora dá um pouco de dinheiro.\n• Shiny, Força 100% e cartas encontradas aparecem na tela de todo mundo.\n• Nível de treinador vai até 999, com bônus a cada 100 níveis. O Mercado aceita 12 anúncios (15 no nível 50, 20 no 100)." },
  { id: "s-2026-12-06", de: "Equipe do Camaleão Online", tit: "Novidades de 06/12", t: Date.UTC(2026, 11, 6, 23),
    txt: "Oi, treinador(a)! Chegou muita coisa nova:\n\n• Todo Pokémon agora tem 4 golpes (aqui e na live).\n• Pokémon têm IV, Força e natureza, iguais aos da live. Toque em Ver status para ver tudo.\n• Mercado entre jogadores: você escolhe o preço do que vende e pode fazer pedidos de compra. 5% de taxa em cada venda.\n• Pokémon selvagens soltam itens nas batalhas e às vezes a carta deles. Complete o álbum de Ymmac para ganhar +5% de XP.\n• Costureira Lu na Scarlet Town: troca os drops por chapéus, acessórios e fundos de perfil.\n• Oran Berry na horta (colhe sempre 2) e 20 berries viram 1 Rare Candy na Forja.\n• Passe do Sub, Premier Ball e o brilho ao subir de nível.\n• As formas finais agora aparecem bem raramente nos matinhos.\n• Seus dados da live (fitas, amizades, reputação, sub, cartas) aparecem aqui.\n\nBoa aventura em Ymmac!" }
];
function correio() { conta.correio = conta.correio || { cartas: [], ultSrv: 0 }; return conta.correio; }
function cartasNaoLidas() { return correio().cartas.filter((c) => !c.lida).length; }
function atualizarSeloCorreio() { const b = document.querySelector('[data-abre="correio"]'); if (b) b.dataset.n = cartasNaoLidas() || ""; }
function receberCarta(c, silenciosa) {
  const cx = correio(); if (cx.cartas.some((x) => x.id === c.id)) return;
  cx.cartas.unshift({ ...c, lida: false }); if (cx.cartas.length > 100) cx.cartas.length = 100; salvar(); atualizarSeloCorreio();
  if (!silenciosa) recebido([{ nome: "Carta: " + (c.tit || "de " + c.de), q: 1 }], "de " + c.de, "Nova carta!");
}
function entregarCartasSistema() { for (const c of CARTAS_SISTEMA) receberCarta(c); }
async function buscarCartasServidor() {
  if (!ON.ativo) return; const cx = correio();
  try { const r = await srv("/cartas?desde=" + (cx.ultSrv || 0)); for (const c of r.cartas || []) { cx.ultSrv = Math.max(cx.ultSrv || 0, c.id); receberCarta({ id: "srv" + c.id, de: c.nome || c.de, login: c.de, tit: c.tit, txt: c.txt, t: c.t }); } salvar(); } catch (e) {}
}
let cartaAberta = null;
function painelCorreio(aba = "entrada", para = "") {
  const cx = correio(), ab = (k, t) => `<button data-co="${k}" class="${aba === k ? "on" : ""}">${t}</button>`;
  const abas = `<div class="abas-p">${ab("entrada", "Caixa de entrada" + (cartasNaoLidas() ? " (" + cartasNaoLidas() + ")" : ""))}${ab("escrever", "Escrever carta")}</div>`;
  let corpo;
  if (aba === "ler" && cartaAberta) { const c = cx.cartas.find((x) => x.id === cartaAberta); if (c && !c.lida) { c.lida = true; salvar(); atualizarSeloCorreio(); }
    corpo = c ? `<div class="carta-ler"><div class="carta-cab"><b>${esc(c.tit || "Carta de " + c.de)}</b><small>de ${esc(c.de)} · ${new Date(c.t).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</small></div><div class="carta-txt">${esc(c.txt).replace(/\n/g, "<br>")}</div>
      <div class="lin-acoes"><button class="btn" data-co="entrada">← Voltar</button>${c.login ? `<button class="btn verde" data-responder="${esc(c.login)}">Responder</button>` : ""}<button class="btn" data-apaga="${esc(c.id)}">Apagar</button></div></div>` : "";
    aba = "entrada";
  } else if (aba === "escrever") {
    corpo = `<form class="edita" id="fCarta"><label>Para (nick da Twitch)<input name="para" maxlength="25" value="${esc(para)}" placeholder="nick de quem vai receber" required></label>
      <label>Mensagem<textarea name="txt" maxlength="600" rows="6" placeholder="Escreva aqui (até 600 letras)" required></textarea></label>
      <button class="btn verde" type="submit">Enviar carta</button>${ON.ativo ? "" : '<div class="exemplo">Modo de teste: as cartas só chegam de verdade quando o servidor estiver ligado.</div>'}</form>`;
  } else corpo = cx.cartas.length ? `<div class="cartas">${cx.cartas.map((c) => `<button class="carta-l ${c.lida ? "" : "nova"}" data-carta="${esc(c.id)}"><i class="env"></i><span><b>${esc(c.tit || "Carta de " + c.de)}</b><small>de ${esc(c.de)} · ${new Date(c.t).toLocaleDateString("pt-BR")}</small></span>${c.lida ? "" : "<em>nova</em>"}</button>`).join("")}</div>` : '<div class="exemplo">Sua caixa de correio está vazia.</div>';
  abrirPainel("Correio", (corpo && corpo.startsWith('<div class="carta-ler"') ? "" : abas) + corpo);
  $("pCorpo").onclick = (e) => {
    const a = e.target.closest("[data-co]"); if (a) { painelCorreio(a.dataset.co); return; }
    const l = e.target.closest("[data-carta]"); if (l) { cartaAberta = l.dataset.carta; painelCorreio("ler"); return; }
    const r = e.target.closest("[data-responder]"); if (r) { painelCorreio("escrever", r.dataset.responder); return; }
    const d = e.target.closest("[data-apaga]"); if (d) { cx.cartas = cx.cartas.filter((x) => x.id !== d.dataset.apaga); salvar(); atualizarSeloCorreio(); painelCorreio("entrada"); }
  };
  const f = $("fCarta"); if (f) f.onsubmit = async (e) => { e.preventDefault(); const dd = new FormData(f), p = String(dd.get("para") || "").trim().replace(/^@/, ""), txt = String(dd.get("txt") || "").trim(); if (!p || !txt) return;
    if (ON.ativo) { try { const r = await srv("/carta", { para: p, txt, nome: conta.nick }); if (!r.ok) { toast("Não foi: " + (r.erro || "tente de novo")); return; } } catch (x) { toast("Sem conexão com o servidor agora."); return; } }
    else { const bot = pessoas.find((x) => x.bot && x.nome.toLowerCase() === p.toLowerCase()); if (bot) setTimeout(() => receberCarta({ id: "b" + Date.now(), de: bot.nome, login: bot.nome, tit: "", txt: ["Oi! Recebi sua carta :)", "Valeu pela mensagem! Bora trocar depois?", "Hahaha boa! Te vejo na live."][nb() * 3 | 0], t: Date.now() }), 15000); }
    toast("Carta enviada para " + p + "!"); painelCorreio("entrada"); };
}

/* ================= Auto Battle (só subs) =================
   Parado no mato alto, o time luta sozinho contra os Pokémon da rota. Não mostra a batalha: só o painelzinho com o que está acontecendo.
   XP 10% menor e chance de drop (e de carta) pela metade. Andar para o auto battle; se o time todo desmaiar, ele para. */
const AUTO = { on: false, prox: 0, v: 0, d: 0, xp: 0, drops: {}, cartas: 0, caps: 0, ult: "", atual: null };
const LIMITE_AUTOCATCH = 10;   // auto-captura: até 10 de cada espécie, só com Poké Ball comum
function qtdEspecie(k) { return conta.pokes.filter((p) => p.k === k).length; }
function podeAuto() { if (!eu || !conta || !conta.sub || bat) return false; const tx = Math.floor(eu.x / T), ty = Math.floor(eu.y / T); return !!ROTAS_POKE[mapaAtual] && !!capim[ty * MW + tx]; }
function ligarAuto(on) {
  if (on && !conta.sub) { toast("O Auto Battle é dos subs do canal."); return; }
  if (on && !podeAuto()) { toast("Fique parado no mato alto de uma rota para usar o Auto Battle."); return; }
  if (on && !timeLista().some((p) => p.hp > 0)) { toast("Seu time está desmaiado. Cure no Centro Pokémon."); return; }
  Object.assign(AUTO, { on, din: 0, prox: performance.now() + 2500, v: 0, d: 0, xp: 0, drops: {}, cartas: 0, caps: 0, ult: on ? "Procurando Pokémon no mato..." : "", atual: null });
  if (eu) eu.batalhando = on; atualizarAuto();
}
function rodadaAuto() {
  if (!AUTO.on) return;
  const mapaAtual_ = AUTO.sono ? AUTO.sonoMapa : mapaAtual;
  if (!AUTO.sono) { if (!podeAuto()) { ligarAuto(false); addMsg("", "Auto Battle parou (você saiu do mato).", "sis"); return; }
    if (performance.now() < AUTO.prox) return; AUTO.prox = performance.now() + 7000 + Math.random() * 4000; }
  const meu = timeLista().find((p) => p.hp > 0); if (!meu) { if (AUTO.sono) return; ligarAuto(false); addMsg("", "Auto Battle parou: o time todo desmaiou. Cure no Centro Pokémon.", "sis"); return; }
  if (AUTO.atual && AUTO.atual !== meu.uid && !AUTO.sono) addMsg("", `Auto Battle: entrou ${nomePoke(meu)} (o próximo do time).`, "sis");   // sempre na ordem do time
  AUTO.atual = meu.uid;
  let [k, , a, b] = sortearRota(ROTAS_POKE[mapaAtual_].mato), nv = a + (Math.random() * (b - a + 1) | 0), sel = { k, nv, iv: novoIV(), shiny: Math.random() < 1 / 512 };
  { const n = talvezNatal(k, nv, "mato"); if (n) { k = n.k; nv = n.nv; sel = { k, nv, iv: n.iv, shiny: n.shiny }; } }
  conta.dex.visto[k] = 1;
  const melhorTipo = Math.max(...POKES[meu.k].tipos.map((t) => efic(t, POKES[k].tipos))), contra = Math.max(...POKES[k].tipos.map((t) => efic(t, POKES[meu.k].tipos)));
  const forca = (p) => (stat(p, 1) + stat(p, 3) + stat(p, 5) + hpMax(p)) / 4;
  const chance = Math.max(0.08, Math.min(0.97, 0.5 + (forca(meu) - forca(sel)) / Math.max(20, forca(sel)) * 0.6 + (melhorTipo - 1) * 0.15 - (contra - 1) * 0.12));
  const dano = Math.round(hpMax(meu) * (0.06 + Math.random() * 0.3) * Math.max(0.4, Math.min(2, sel.nv / meu.nv)) * contra);
  meu.hp = Math.max(0, meu.hp - dano);
  if (Math.random() < chance && meu.hp > 0) {
    // auto-captura: enfraquece e joga uma Poké Ball comum (só se tiver menos de 10 dessa espécie)
    if (conta.autoCatch && qtdEspecie(k) < LIMITE_AUTOCATCH && (conta.mochila["Poké Ball"] || 0) > 0) {
      if (!--conta.mochila["Poké Ball"]) delete conta.mochila["Poké Ball"];
      const max = hpMax(sel), hp = max * 0.35, ch = Math.min(1, ((3 * max - 2 * hp) * POKES[k].cap) / (3 * max) / 255 * bonusCaptura());
      if (Math.random() < ch) {
        const np = novoPoke(k, nv, { bola: "Poké Ball", shiny: sel.shiny, iv: sel.iv, origem: "Auto-captura" }); conta.pokes.push(np); conta.dex.pego[k] = 1; capturaParaLive(np);
        AUTO.caps++; if (np.shiny || forcaIV(np.iv) >= 100) anunciar({ tipo: np.shiny ? "shiny" : "forca", k, shiny: !!np.shiny, forca: forcaIV(np.iv), nome: conta.nick }, true); const msgs = []; darXp(meu, Math.round(POKES[k].st.reduce((x, y) => x + y, 0) / 6 * nv / 4 * 0.9), msgs); ganharXpTreinador(6, msgs);
        AUTO.ult = `Capturou ${POKES[k].nome}${sel.shiny ? " ★" : ""} Nv ${nv} (${qtdEspecie(k)}/${LIMITE_AUTOCATCH})`; if (!AUTO.sono) { addMsg("", "Auto-captura: " + AUTO.ult + ". Foi para a Box.", "sis"); salvar(); atualizarAuto(); } return;
      }
      AUTO.ult = `${POKES[k].nome} escapou da Poké Ball`;
    }
    AUTO.v++; const msgs = [], base = Math.round(POKES[k].st.reduce((x, y) => x + y, 0) / 6 * nv / 4 * 0.9);   // XP 10% menor
    const antes = meu.nv; darXp(meu, base, msgs, true); AUTO.xp += Math.round(base * (1 + bonusXp()) + xpExtra30());
    const dd = diario(); dd.derrotas[mapaAtual_] = (dd.derrotas[mapaAtual_] || 0) + 1;
    { const g = Math.round(nv * 3 * (1 + buffCartas("dinheiro"))); conta.dinheiro += g; AUTO.din = (AUTO.din || 0) + g; atualizarInfo(); }   // auto battle: metade do dinheiro
    for (const d of sortearDrops(sel)) if (Math.random() < 0.5) { conta.mochila[d] = (conta.mochila[d] || 0) + 1; AUTO.drops[d] = (AUTO.drops[d] || 0) + 1; }   // drop pela metade
    if (Math.random() < cartaChance(sel) * 0.5) { AUTO.cartas++; if (!AUTO.sono) anunciar({ tipo: "carta", k, nome: conta.nick }, true); const nova = darCarta(k); if (nova && !AUTO.sono) addMsg("", "Auto Battle: caiu a carta de " + POKES[k].nome + " (nova no álbum)!", "sis"); }
    AUTO.ult = `${nomePoke(meu)} venceu ${POKES[k].nome}${sel.shiny ? " ★" : ""} Nv ${nv}`;
    if (!AUTO.sono) { for (const m of msgs.slice(1)) addMsg("", "Auto Battle: " + m, "sis"); if (meu.nv > antes) toast(nomePoke(meu) + " subiu para o nível " + meu.nv + "!"); }
  } else { AUTO.d++; if (meu.hp <= 0) { const prox = timeLista().find((p) => p.hp > 0); if (prox) AUTO.prox = performance.now() + 2500; } AUTO.ult = meu.hp > 0 ? `${POKES[k].nome} Nv ${nv} fugiu de ${nomePoke(meu)}` : `${nomePoke(meu)} desmaiou para ${POKES[k].nome} Nv ${nv}`; }
  if (!AUTO.sono) { salvar(); atualizarAuto(); }
}
function atualizarAuto() {
  const el = $("autoBat"), bt = $("btnAuto"); if (!el || !bt) return;
  bt.classList.toggle("oculto", !(conta && conta.sub && (AUTO.on || podeAuto())));
  bt.textContent = AUTO.on ? "⏹ Parar Auto Battle" : "⚔️ Auto Battle (sub)"; bt.classList.toggle("on", AUTO.on);
  el.classList.toggle("oculto", !AUTO.on); if (!AUTO.on) return;
  const t = timeLista(), drops = Object.entries(AUTO.drops).map(([n, q]) => `<span><img src="${iconeItem(n)}" alt="">${q}</span>`).join("");
  el.innerHTML = `<div class="ab-tit"><i class="ab-gira"></i> Auto Battle <small>XP −10% · drops ½${fimDeSemana() ? " · XP 2x fim de semana" : ""}</small></div><div class="ab-ult">${esc(AUTO.ult)}</div>
    <div class="ab-num"><span>✔ ${AUTO.v} vitórias</span><span>✖ ${AUTO.d}</span><span>+${AUTO.xp.toLocaleString("pt-BR")} XP</span>${AUTO.din ? `<span>+${AUTO.din.toLocaleString("pt-BR")} ₽</span>` : ""}${AUTO.caps ? `<span>🔴 ${AUTO.caps} capturas</span>` : ""}${AUTO.cartas ? `<span>🃏 ${AUTO.cartas}</span>` : ""}</div>
    <button class="btn ab-dormir" id="autoDormir" ${podeDormir() ? "" : "disabled"} title="Feche o jogo e o time continua lutando por até 8 h">😴 Dormir (até 8 h)${podeDormir() ? "" : ` <small>libera em ${Math.ceil((SONO_PRECISA - (conta.jogoNormal || 0)) / 60)} min de jogo</small>`}</button>
    <label class="ab-catch"><input type="checkbox" id="autoCatch" ${conta.autoCatch ? "checked" : ""}> Auto-captura <small>Poké Ball comum · até ${LIMITE_AUTOCATCH} de cada · você tem ${conta.mochila["Poké Ball"] || 0}</small></label>
    ${drops ? `<div class="ab-drops">${drops}</div>` : ""}<div class="ab-time">${t.map((p) => { const f = Math.max(0, p.hp / hpMax(p)); return `<span title="${esc(nomePoke(p))}"><b>${esc(nomePoke(p))}</b> Nv ${p.nv}<i style="width:${(f * 100).toFixed(0)}%;background:${f > 0.5 ? "#4ed36a" : f > 0.2 ? "#f3c63a" : "#e8533e"}"></i></span>`; }).join("")}</div>`;
}
setInterval(() => { try { rodadaAuto(); if (!AUTO.on) { const bt = $("btnAuto"); if (bt) bt.classList.toggle("oculto", !(conta && conta.sub && podeAuto())); } } catch (e) { console.error(e); } }, 1000);

/* ---------------- Pokémon da rota: quem aparece, chance, horário (os não descobertos ficam só a silhueta) ---------------- */
function painelRota() {
  const tab = ROTAS_POKE[mapaAtual]; if (!tab) { toast("Aqui não aparecem Pokémon selvagens."); return; }
  const h = horaAgora(), rel = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const secao = (tit, lista) => { if (!lista || !lista.length) return ""; const sempre = lista === tab.lapide, disp = sempre ? lista : disponiveis(lista), tot = disp.reduce((x, e) => x + e[1], 0);
    return `<h3>${tit}</h3><div class="rota-l">${lista.slice().sort((a, b) => b[1] - a[1]).map(([k, w, a, b]) => { const pk = POKES[k], viu = conta.dex.visto[k], pegou = conta.dex.pego[k], hr = sempre ? "sempre" : horarioDe(k), agora = disp.some((e) => e[0] === k);
      const pct = agora ? w / tot * 100 : 0;
      return `<div class="rota-i ${agora ? "" : "fora"}"><div class="rota-spr"><div class="spr ${viu ? "" : "silh"}" style="${estiloSprite(k, 1.2)}"></div></div><span><b>${viu ? pk.nome : "???"}${pegou ? ' <img class="pb" src="bolas/poke-ball.png" alt="">' : ""}</b><small>Nv ${a}–${b}</small></span>
        <span class="rota-h ${hr}">${hr === "noite" ? "🌙 só de noite" : hr === "dia" ? "☀️ só de dia" : "☀️🌙 sempre"}</span><span class="rota-pct">${agora ? (pct < 1 ? pct.toFixed(1) : Math.round(pct)) + "%" : "agora não"}</span></div>`; }).join("")}</div>`; };
  abrirPainel("Pokémon de " + (MAPAS[mapaAtual].nome || "aqui"), `<div class="lin-acoes"><span>Agora são <b>${rel}</b>: é <b>${h === "noite" ? "noite 🌙" : "dia ☀️"}</b> no jogo (o relógio do jogo é o de verdade).</span></div>
    ${fimDeSemana() ? '<div class="exemplo"><b>Fim de semana: XP em dobro!</b></div>' : ""}${eventoNatal() ? '<div class="exemplo natal-ev">🎄 <b>Evento de Natal (24 a 26/12):</b> Stantler e Jynx aparecem muito mais no mato (e o Delibird, bem de vez em quando), todos com Força de 80% a 100% e 2% de chance de shiny!</div>' : ""}
    ${secao("No mato alto", tab.mato)}${secao("No mato do poste caído ⚡", tab.eletrico)}${secao("Nas lápides do cemitério 🪦 (de dia ou de noite)", tab.lapide ? tab.lapide.map((x) => x) : null)}${secao("Na água (pescando)", tab.agua)}
    <div class="exemplo">Quem você ainda não encontrou aparece só a silhueta. A chance é de cada encontro, no horário de agora.</div>`);
}

/* ================= Day Care, ovos e chocadeira =================
   Até 2 Pokémon. Regras do jogo: mesmo grupo de ovo, macho e fêmea, nenhum do grupo "não põe ovo". O ovo é da forma bebê da mãe.
   Um ovo de cada vez: aparece entre 12 h e 2 dias depois. Para chocar: 24 h com o ovo no time;
   ou 12 h no ninho da Chocadeira, ao lado de um Pokémon de Fogo com a habilidade Flame Body. Guardado (fora do time e do ninho) não choca. */
const OVO_CHOCAR = 24 * 3600e3;
function dc() { conta.daycare = conta.daycare || {}; conta.ovos = conta.ovos || []; return conta.daycare; }
function ovosNoTime() { return (conta.ovos || []).filter((o) => o.onde === "time").length; }
function timeTemVaga() { return conta.time.length + ovosNoTime() < 6; }
function compat(a, b) {
  if (!a || !b) return "Coloque dois Pokémon.";
  const ga = POKES[a.k].ovo || [], gb = POKES[b.k].ovo || [];
  if (ga.includes("no-eggs") || gb.includes("no-eggs")) return "Um deles não põe ovo (bebês e lendários não põem).";
  if (!ga.some((g) => gb.includes(g))) return "Eles não são do mesmo grupo de ovo.";
  if (!a.sx || !b.sx) return "Pokémon sem sexo não põe ovo com esse par.";
  if (a.sx === b.sx) return "Precisa ser um macho e uma fêmea.";
  return "";
}
function temFlameBody(p) { return !!p && p.hab === "Flame Body" && POKES[p.k].tipos.includes("Fogo"); }
function taxaOvo(o) { const d = dc(), b = 1 + buffCartas("ovo"); return (o.onde === "time" ? 1 : o.onde === "ninho" && temFlameBody(pokeUid(d.ninho)) ? 2 : 0) * b; }
function progressoOvo(o) { return Math.min(OVO_CHOCAR, (o.acc || 0) + (Date.now() - (o.desde || Date.now())) * taxaOvo(o)); }
function moverOvo(o, onde) { o.acc = progressoOvo(o); o.desde = Date.now(); o.onde = onde; salvar(); }
function agendarOvo() { const d = dc(), a = pokeUid(d.a), b = pokeUid(d.b); d.ovoEm = !compat(a, b) && !d.ovoPronto ? Date.now() + (12 + Math.random() * 36) * 3600e3 / (1 + buffCartas("ovo")) : 0; }
function checarDaycare() {
  if (!conta || !conta.pokes) return; const d = dc();
  if (d.ovoEm && Date.now() >= d.ovoEm && !compat(pokeUid(d.a), pokeUid(d.b))) { d.ovoEm = 0; d.ovoPronto = 1; salvar(); addMsg("", "Day Care: apareceu um ovo! Vá buscar no rancho.", "sis"); toast("🥚 Apareceu um ovo no Day Care!"); }
  for (const o of conta.ovos.slice()) if (progressoOvo(o) >= OVO_CHOCAR) chocar(o);
}
function chocar(o) {
  conta.ovos = conta.ovos.filter((x) => x !== o);
  const p = novoPoke(o.k, 1, { iv: o.iv, shiny: o.shiny != null ? o.shiny : Math.random() < 1 / 512, origem: o.origem || "chocou de um ovo do Day Care", bola: "Poké Ball" }); p.hp = hpMax(p);
  conta.pokes.push(p); conta.dex.visto[o.k] = conta.dex.pego[o.k] = 1; if (timeTemVaga()) conta.time.push(p.uid); salvar(); capturaParaLive(p);
  recebido([{ poke: o.k, shiny: p.shiny, nv: 1 }], o.origem ? "chocou na hora!" : "chocou do ovo" + (o.onde === "ninho" ? " (na chocadeira)" : ""), "O ovo chocou!");
  addMsg("", `O ovo chocou: ${POKES[o.k].nome}${p.shiny ? " brilhante" : ""}!`, "sis");
  if (p.shiny) anunciar({ tipo: "chocou", k: o.k, shiny: true, nome: conta.nick }, true);
}
function htmlOvo(o, acoes) {
  const pr = progressoOvo(o) / OVO_CHOCAR, falta = (OVO_CHOCAR - progressoOvo(o)) / Math.max(1, taxaOvo(o)), h = Math.ceil(falta / 3600e3);
  return `<div class="card ovo"><div class="ovo-img ${pr > 0.75 ? "treme" : ""}"></div><div class="nm">Ovo</div><div class="exemplo" style="margin:0">${taxaOvo(o) ? `choca em ~${h} h` : "guardado: não choca"}</div>
    <div class="hp"><i style="width:${(pr * 100).toFixed(0)}%;background:#ffd84a"></i></div>${acoes || ""}</div>`;
}
function painelDaycare() {
  const d = dc(), a = pokeUid(d.a), b = pokeUid(d.b), ni = pokeUid(d.ninho), erro = compat(a, b);
  const slot = (p, q) => p ? cardPoke(p, `<button class="btn" data-dctira="${q}">Tirar</button>`) : `<div class="card vazio-dc"><div class="nm">Vazio</div><button class="btn verde" data-dcpor="${q}">Colocar</button></div>`;
  const noNinho = conta.ovos.filter((o) => o.onde === "ninho"), guardados = conta.ovos.filter((o) => o.onde === "guardado");
  const estado = !a || !b ? "Coloque um macho e uma fêmea do mesmo grupo de ovo." : erro ? "⚠️ " + erro : d.ovoPronto ? "🥚 Tem um ovo esperando você!" : "Eles estão se dando bem. O ovo aparece em até 2 dias.";
  abrirPainel("Day Care", `<p>${esc(estado)}</p><div class="grade">${slot(a, "a")}${slot(b, "b")}</div>
    ${d.ovoPronto ? `<div class="lin-acoes"><button class="btn verde" id="dcPega">Pegar o ovo</button><span class="exemplo" style="margin:0">${timeTemVaga() ? "vai para o seu time (é lá que ele choca, em 24 h)" : "seu time está cheio: o ovo fica guardado"}</span></div>` : ""}
    <h3>Chocadeira</h3><p class="exemplo" style="margin-top:0">Um Pokémon de Fogo com a habilidade <b>Flame Body</b> fica no ninho e choca os ovos ao lado dele na metade do tempo (12 h em vez de 24 h).</p>
    <div class="grade">${ni ? cardPoke(ni, `<div class="exemplo" style="margin:2px 0">${temFlameBody(ni) ? "🔥 aquecendo o ninho" : "⚠️ não tem Flame Body"}</div><button class="btn" data-dctira="ninho">Tirar</button>`) : `<div class="card vazio-dc"><div class="nm">Ninho vazio</div><button class="btn verde" data-dcpor="ninho">Colocar</button></div>`}
      ${noNinho.map((o) => htmlOvo(o, `<button class="btn" data-ovo="${o.id}" data-para="time" ${timeTemVaga() ? "" : "disabled"}>Levar no time</button>`)).join("")}</div>
    ${guardados.length ? `<h3>Ovos guardados</h3><div class="grade">${guardados.map((o) => htmlOvo(o, `<button class="btn" data-ovo="${o.id}" data-para="time" ${timeTemVaga() ? "" : "disabled"}>Levar no time</button>${ni ? `<button class="btn" data-ovo="${o.id}" data-para="ninho">Pôr no ninho</button>` : ""}`)).join("")}</div>` : ""}`);
  $("pCorpo").onclick = (e) => {
    const b2 = e.target.closest("button"); if (!b2 || b2.disabled) return;
    if (b2.dataset.dcpor) { escolherDaycare(b2.dataset.dcpor); return; }
    if (b2.dataset.dctira) { const q = b2.dataset.dctira; delete d[q]; if (q !== "ninho") { d.ovoEm = 0; agendarOvo(); } salvar(); painelDaycare(); return; }
    if (b2.id === "dcPega") { const m = [a, b].find((x) => x.sx === "f") || a, ivs = novoIV(), lado = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, 3);
      for (const i of lado) ivs[i] = (Math.random() < 0.5 ? a : b).iv[i];   // herda 3 IVs dos pais
      conta.ovos.push({ id: "o" + Date.now(), k: familia(m.k), iv: ivs, onde: timeTemVaga() ? "time" : "guardado", acc: 0, desde: Date.now() });
      d.ovoPronto = 0; agendarOvo(); salvar(); recebido([{ nome: "Ovo", q: 1 }], "do Day Care", "Pegou um ovo!"); painelDaycare(); return; }
    if (b2.dataset.ovo) { const o = conta.ovos.find((x) => x.id === b2.dataset.ovo); if (o) moverOvo(o, b2.dataset.para); painelDaycare(); }
  };
}
function escolherDaycare(q) {
  const livres = conta.pokes.filter((p) => !trabalhando(p.uid) && (q !== "ninho" || POKES[p.k].tipos.includes("Fogo")));
  abrirPainel(q === "ninho" ? "Quem fica no ninho?" : "Quem vai para o Day Care?", (q === "ninho" ? '<p class="exemplo">Só Pokémon de Fogo. Para chocar mais rápido, precisa ter a habilidade Flame Body.</p>' : "") +
    (livres.length ? `<div class="grade">${livres.map((p) => cardPoke(p, `<div class="exemplo" style="margin:2px 0">${esc((POKES[p.k].ovo || []).join(", ") || "-")}${q === "ninho" ? " · " + esc(p.hab || "") : ""}</div><button class="btn verde" data-esc="${p.uid}">Escolher</button>`)).join("")}</div>` : '<div class="exemplo">Nenhum Pokémon livre para isso.</div>'),
    `<button class="btn" id="dcVolta">← Voltar</button>`);
  $("dcVolta").onclick = () => painelDaycare();
  $("pCorpo").onclick = (e) => { const b = e.target.closest("[data-esc]"); if (!b) return; const d = dc(), u = +b.dataset.esc;
    conta.time = conta.time.filter((x) => x !== u); d[q] = u; if (q !== "ninho") agendarOvo(); sincronizarParceiro(); salvar(); painelDaycare(); };
}
setInterval(() => { try { checarDaycare(); } catch (e) {} }, 30000);

/* ================= Broadcast: shiny, Força 100% e cartas aparecem na tela de todo mundo ================= */
const filaAnuncio = []; let anunciando = false;
function anunciar(ev, enviar) {   // ev: { tipo: "shiny"|"forca"|"carta"|"chocou", k (espécie do jogo) ou num (National Dex), shiny, forca, nome, live }
  filaAnuncio.push(ev); if (!anunciando) proxAnuncio();
  if (enviar && ON.ativo && ON.ws && ON.ws.readyState === 1) ON.ws.send(JSON.stringify({ t: "anuncio", ev }));
}
function proxAnuncio() {
  const ev = filaAnuncio.shift(), el = $("broadcast"); if (!ev || !el) { anunciando = false; return; } anunciando = true;
  const pk = ev.k && POKES[ev.k], num = pk ? +pk.n : +ev.num, nomeP = pk ? pk.nome : NATIONAL[num - 1] || "Pokémon";
  const img = pk ? `${srcPoke(pk)}` : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${ev.shiny ? "shiny/" : ""}${num}.png`;
  const tit = ev.tipo === "raid" ? "⚔️ UMA RAID COMEÇOU NA LIVE!" : ev.tipo === "carta" ? "🃏 CARTA ENCONTRADA!" : ev.tipo === "forca" ? "💪 FORÇA 100%!" : ev.tipo === "chocou" ? "🥚✨ CHOCOU BRILHANTE!" : "✨ BRILHANTE!";
  const txt = ev.tipo === "raid" ? `Um <b>${esc(nomeP)}</b> muito forte apareceu! Toque em <b>⚔️ Atacar na Raid da live</b> para o seu parceiro da live lutar` : ev.tipo === "carta" ? `<b>${esc(ev.nome)}</b> encontrou a carta de <b>${esc(nomeP)}</b>` : ev.tipo === "chocou" ? `O ovo de <b>${esc(ev.nome)}</b> chocou um <b>${esc(nomeP)}</b> brilhante` :
    `<b>${esc(ev.nome)}</b> capturou ${ev.shiny ? "um" : "um"} <b>${esc(nomeP)}${ev.shiny ? " ★" : ""}</b>${ev.tipo === "forca" ? " com <b>Força 100%</b>" : ""}`;
  el.className = "bc-" + (ev.tipo || "shiny"); el.innerHTML = `<div class="bc-brilho"></div><div class="bc-img ${ev.tipo === "carta" ? "carta" : ""}"><img src="${img}" alt=""></div><div class="bc-txt"><div class="bc-tit">${tit}</div><div>${txt}</div>${ev.live ? '<small>na live</small>' : ""}</div>`;
  void el.offsetWidth; el.classList.add("on");
  setTimeout(() => { el.classList.remove("on"); el.classList.add("sai"); setTimeout(proxAnuncio, 500); }, ev.tipo === "raid" ? 9000 : 5200);
}

/* ================= Bolhas de chat (as mesmas da live, com as mesmas regras) =================
   Quem já ganhou na live, já tem aqui. O que dá para conquistar jogando também conta (Sub e 50 shiny capturados). */
const BOLHAS = { rancho: { n: "Rancho", ic: "🌱", como: "faça uma amizade perfeita no rancho da live (!rancho pikachu)" },
  cinefilo: { n: "Cinéfilo", ic: "🎬", como: "fique numa live de filme até o fim, conversando" },
  neon: { n: "Neon", ic: "✨", como: "capture 50 Pokémon shiny (live + jogo)" },
  raid: { n: "Raid", ic: "⚔️", como: "participe de 10 Raids" },
  dojo: { n: "Dojo", ic: "🥋", como: "complete 10 treinos no dojo do rancho da live" },
  sub: { n: "Sub", ic: "💜", como: "seja sub do canal" },
  bits: { n: "Bits", ic: "💎", como: "mande 200 bits no canal (somando tudo)" },
  torre: { n: "Torre de Alola", ic: "🗼", como: "vença a Torre dos Líderes de Alola inteira (a torre está fechada para manutenção: ela vem para Ymmac)" } };
function shinyCapturados() { const jogo = (conta.pokes || []).filter((p) => p.shiny).length + (conta.shinyAntes || 0), u = LIVE.eu, live = u ? Object.values(u.c || {}).reduce((a, e) => a + (e[1] || 0), 0) : 0; return jogo + live; }
function bolhasMinhas() {
  const tem = new Set(((LIVE.eu && LIVE.eu.bh) || [])[0] || []);
  if (conta.sub) tem.add("sub"); if (shinyCapturados() >= 50) tem.add("neon");
  return tem;
}
function bolhaUsada(p) {
  if (p === eu) { const t = bolhasMinhas(); return conta.bolha && t.has(conta.bolha) ? conta.bolha : ""; }
  if (p.bolha) return p.bolha; const lv = liveDe(p.nome); return lv && lv.bh && (lv.bh[0] || []).includes(lv.bh[1]) ? lv.bh[1] : "";
}
function htmlBolhas() {
  const t = bolhasMinhas();
  return `<p class="exemplo">As bolhas do chat são as mesmas da live, com as mesmas regras. O que você já ganhou lá aparece aqui. Toque numa que você tem para usar no chat do jogo.</p>
    <div class="bolhas-g"><button class="bolha-op ${!conta.bolha ? "on" : ""}" data-bolha=""><b>Equipe / normal</b><small>a bolha padrão (Sol, Lua ou sem equipe)</small></button>
    ${Object.entries(BOLHAS).map(([id, b]) => `<button class="bolha-op ${t.has(id) ? "" : "trava"} ${conta.bolha === id ? "on" : ""}" data-bolha="${id}" ${t.has(id) ? "" : "disabled"}><b>${b.ic} ${esc(b.n)}</b><small>${t.has(id) ? "conquistada" : "🔒 " + esc(b.como)}</small></button>`).join("")}</div>
    <div class="exemplo">Shiny capturados (live + jogo): <b>${shinyCapturados()}</b>/50</div>`;
}

/* ================= Cartas equipadas no perfil (4 espaços) =================
   Cada carta dá um efeito pequeno (0,1% a 1%), diferente para cada Pokémon e para cada pack (o mesmo Pokémon pode ter outro efeito em outro pack).
   Pack de Ymmac: dano do tipo, XP, drop, dinheiro depois da batalha, ovo mais rápido, horta/estações mais rápidas, captura. */
const DESCONTO_KECLEON = 0.10;
function descontoLoja() { return conta && cartasEquipadas().includes("kecleon") ? DESCONTO_KECLEON : 0; }
function precoLoja(pr) { return Math.round(pr * (1 - descontoLoja())); }
const EFEITOS_CARTA = { kecleon: "XP dos Pokémon e 10% de desconto na Loja", andar: "velocidade de andar (as 3 juntas: bem rápido!)", dano: "dano de golpes {t}", xp: "XP dos Pokémon", drop: "chance de drop", dinheiro: "dinheiro depois da batalha", ovo: "velocidade dos ovos (fazer e chocar)", horta: "velocidade da horta e das estações do rancho", captura: "chance de captura" };
/* 3 cartas de velocidade de andar (Pidgeot, Inteleon e Heliolisk): +15% cada; com as 3 equipadas o conjunto completo deixa bem rápido (+80%) */
const CARTAS_ANDAR = ["pidgeot", "inteleon", "heliolisk"];
function buffAndar() { if (!conta) return 0; const eq = cartasEquipadas(), n = CARTAS_ANDAR.filter((k) => eq.includes(k)).length; return n === 3 ? 0.8 : n * 0.15; }
function efeitoCarta(k, pack = "ymmac") {
  if (eh30(k)) return { tipo: "xp30", t: "", val: B30.xpDe(k.slice(4)) };
  if (pack === "ymmac" && CARTAS_ANDAR.includes(k)) return { tipo: "andar", t: "", val: 15 };
  if (pack === "ymmac" && k === "kecleon") return { tipo: "kecleon", t: "", val: 1 };   // o mascote do canal: +1% de XP e 10% de desconto na Loja
  const r = semente(pack + ":" + k), pk = POKES[k], tipos = ["dano", "dano", "xp", "drop", "dinheiro", "ovo", "horta", "captura"], tipo = tipos[r() * tipos.length | 0];
  const val = Math.round(Math.min(1, 0.1 + raridade(k) * 0.2 + r() * 0.15) * 10) / 10;   // 0,1% a 1%: mais raro, mais forte
  return { tipo, t: tipo === "dano" ? pk.tipos[r() * pk.tipos.length | 0] : "", val };
}
function textoEfeito(e) { if (e.tipo === "xp30") return "+" + e.val + " de XP por batalha"; return "+" + e.val.toLocaleString("pt-BR") + "% " + EFEITOS_CARTA[e.tipo].replace("{t}", "de " + (e.t || "")); }
/* Cartas do Booster 30 anos (abertas na live com pontos do canal ou bits; o servidor guarda a pasta).
   Equipadas no perfil, cada uma dá de 30 a 50 de XP extra por batalha vencida (mais rara, mais XP). Ids no equipamento: "30c:<id>". */
const B30 = window.BOOSTER30;
function cartas30() {   // a pasta vem do servidor; guarda uma cópia na conta para funcionar sem internet
  const s = ON && ON.estado && ON.estado.cartas30;
  if (s && conta) { const c = {}; for (const k in s) if (!k.startsWith("_") && B30.CARTAS[k]) c[k] = s[k]; conta.c30 = c; conta.c30ab = s._ab || 0; }
  return (conta && conta.c30) || {};
}
const eh30 = (k) => typeof k === "string" && k.startsWith("30c:");
function xpExtra30() { return conta ? cartasEquipadas().filter(eh30).reduce((a, k) => a + B30.xpDe(k.slice(4)), 0) : 0; }
function cartasEquipadas() { const c30 = cartas30(); conta.cartasEq = (conta.cartasEq || []).filter((k) => k && (eh30(k) ? c30[k.slice(4)] : (conta.cartas || {})[k])); return conta.cartasEq; }
function buffCartas(tipo, t) { return cartasEquipadas().reduce((a, k) => { const e = efeitoCarta(k); return a + (e.tipo === tipo && (!t || e.t === t) ? e.val / 100 : 0); }, 0); }
function htmlCartasEq() {
  const c30 = cartas30(), eq = cartasEquipadas(), tem = Object.keys(conta.cartas || {}).filter((k) => POKES[k] && conta.cartas[k] > 0).sort((a, b) => POKES[a].r - POKES[b].r)
    .concat(B30.ORDEM.filter((id) => c30[id]).sort((a, b) => B30.RAR[B30.CARTAS[b].rar].ordem - B30.RAR[B30.CARTAS[a].rar].ordem).map((id) => "30c:" + id));
  const imgC = (k) => eh30(k) ? `<img class="c30" src="${esc(B30.CARTAS[k.slice(4)].img)}" alt="" loading="lazy">` : `<img src="${srcPoke(POKES[k])}" alt="">`, nomeC = (k) => eh30(k) ? B30.CARTAS[k.slice(4)].nome : POKES[k].nome;
  const chipC = (k) => eh30(k) ? `<span class="chip rar" style="--c:${B30.RAR[B30.CARTAS[k.slice(4)].rar].cor}">30 anos · ${B30.RAR[B30.CARTAS[k.slice(4)].rar].nome}</span>` : chipRaridade(k);
  const slot = (i) => { const k = eq[i]; return k ? `<div class="ceq on">${imgC(k)}<b>${esc(nomeC(k))}</b><small>${esc(textoEfeito(efeitoCarta(k)))}</small><button class="btn" data-tirac="${i}">Tirar</button></div>` : `<div class="ceq"><div class="ceq-v">+</div><small>espaço livre</small></div>`; };
  return `<p class="exemplo">Equipe até 4 cartas do seu álbum. Cada uma dá um bônus pequeno para a sua conta (de 0,1% a 1%). Cartas mais raras dão mais. As cartas do <b>Booster 30 anos</b> dão de <b>30 a 50 de XP extra</b> por batalha vencida.</p>
    <div class="ceqs">${[0, 1, 2, 3].map(slot).join("")}</div>
    <h3>Suas cartas (${tem.length})</h3>${tem.length ? `<div class="ceq-lista">${tem.map((k) => { const e = efeitoCarta(k), usada = eq.includes(k);
      return `<button class="ceq-i ${usada ? "usada" : ""}" data-eqc="${k}" ${usada || eq.length >= 4 ? "disabled" : ""}>${imgC(k)}<span><b>${esc(nomeC(k))}</b> ${chipC(k)}<small>${esc(textoEfeito(e))}</small></span>${usada ? "<em>equipada</em>" : ""}</button>`; }).join("")}</div>` : '<div class="exemplo">Você ainda não tem cartas. Elas caem dos Pokémon selvagens e saem do Booster 30 anos da live.</div>'}`;
}

/* ---------- Pasta do Booster 30 anos ---------- */
function htmlPasta30() {
  const c = cartas30(), tem = Object.keys(c).length, rep = Object.values(c).reduce((a, v) => a + Math.max(0, v - 1), 0), eq = conta.cartasEq || [];
  const secoes = [["Set principal", B30.ORDEM.filter((id) => /^\d/.test(id))], ["Mew RGB", B30.POOL.rgb], ["Coleção Clássica", B30.POOL.classica]];
  const carta = (id) => { const k = B30.CARTAS[id], r = B30.RAR[k.rar], q = c[id] || 0, usada = eq.includes("30c:" + id);
    return q ? `<button class="c30i tem ${usada ? "usada" : ""}" data-c30="${id}" style="--c:${r.cor}" title="${esc(k.nome)} · ${esc(r.nome)}"><img src="${esc(k.img)}" alt="${esc(k.nome)}" loading="lazy" onerror="if(!this.dataset.w){this.dataset.w=1;this.src='${esc(k.web)}'}else this.parentNode.classList.add('semimg')"><span class="nm">${esc(k.nome)}</span>${q > 1 ? `<i>×${q}</i>` : ""}${usada ? "<em>equipada</em>" : ""}</button>`
      : `<div class="c30i" style="--c:${r.cor}"><span class="n">${esc(k.num)}</span><small>${esc(r.nome)}</small></div>`; };
  return `<div class="lin-acoes"><button class="btn" data-album="">← Álbuns</button><b>Booster 30 anos (30th Celebration)</b></div>
    <div class="dexres"><div><b>${tem}</b> cartas na pasta</div><div><b>${B30.TOTAL}</b> no set</div><div><b>${rep}</b> repetidas</div><div><b>${conta.c30ab || 0}</b> boosters abertos</div></div>
    <div class="barra"><i style="width:${(tem / B30.TOTAL * 100).toFixed(1)}%"></i></div>
    <p class="exemplo">Na live, resgate <b>Booster 30 anos</b> (300 pontos do canal) ou mande <b>7 bits</b> para abrir um booster na tela. Cada pack tem 5 cartas, com as chances de um booster americano: 1 Pikachu sempre, Double Rare 1 em 4, Illustration Rare 1 em 5, Coleção Clássica 1 em 10, Special Illustration Rare 1 em 20, Futuristic Rare 1 em 100 e o Mew RGB, raríssimo.
      Clique numa carta para ver e equipar: equipada no perfil, ela dá de <b>30 a 50 de XP extra</b> por batalha vencida.</p>
    ${secoes.map(([t, ids]) => `<h3>${t} <small>${ids.filter((id) => c[id]).length}/${ids.length}</small></h3><div class="c30lista">${ids.map(carta).join("")}</div>`).join("")}`;
}
function verCarta30(id) {
  const k = B30.CARTAS[id], r = B30.RAR[k.rar], q = cartas30()[id] || 0, eq = cartasEquipadas(), usada = eq.includes("30c:" + id);
  const d = document.createElement("div"); d.className = "c30zoom";
  d.innerHTML = `<div class="c30z" style="--c:${r.cor}"><img src="${esc(k.img)}" alt="" onerror="this.style.display='none'"><b>${esc(k.nome)}</b><small>${esc(k.num)} · ${esc(r.nome)}${q > 1 ? ` · ${q} na pasta` : ""}</small>
    <span>Equipada: <b>+${r.xp} de XP</b> por batalha vencida</span>
    <div class="lin-acoes">${usada ? '<button class="btn" data-z="tirar">Tirar do perfil</button>' : `<button class="btn verde" data-z="eq" ${eq.length >= 4 ? "disabled" : ""}>${eq.length >= 4 ? "Os 4 espaços estão ocupados" : "Equipar no perfil"}</button>`}<button class="btn" data-z="x">Fechar</button></div></div>`;
  d.onclick = (e) => { const b = e.target.closest("[data-z]"); if (e.target === d || (b && b.dataset.z === "x")) { d.remove(); return; } if (!b) return;
    const lista = cartasEquipadas();
    if (b.dataset.z === "eq" && lista.length < 4) { lista.push("30c:" + id); toast(k.nome + " equipada: +" + r.xp + " de XP por batalha"); }
    if (b.dataset.z === "tirar") lista.splice(lista.indexOf("30c:" + id), 1);
    salvar(); d.remove(); painelDex("cartas"); };
  document.body.appendChild(d);
}

/* ================= Inventário unificado com a live =================
   Bolas (compradas com pontos do canal, forjadas) e itens do rancho da live são os MESMOS do jogo: ganhou ou gastou num, muda no outro.
   Vai para o servidor como "+N / −N" (nunca o valor inteiro), então uma compra na live e um gasto aqui ao mesmo tempo não se apagam. */
const ITENS_LIVE = {"essencia":"Essência","mel":"Mel","hiper-mel":"Hiper Mel","tm":"TM Aleatória","slot-golpe":"Slot de Golpe","tm-escolha":"TM","hm":"HM","charcoal":"Carvão","mystic-water":"Água Mística","miracle-seed":"Semente Milagrosa","magnet":"Ímã","never-melt-ice":"Gelo Eterno","black-belt":"Faixa Preta","poison-barb":"Ferrão Venenoso","soft-sand":"Areia Macia","sharp-beak":"Bico Afiado","twisted-spoon":"Colher Torta","silver-powder":"Pó Prateado","rock-incense":"Incenso de Pedra","spell-tag":"Selo Maldito","dragon-fang":"Presa de Dragão","black-glasses":"Óculos Escuros","iron-plate":"Placa de Ferro","pixie-plate":"Placa Fada","silk-scarf":"Lenço de Seda","red-apricorn":"Apricorn Vermelho","blue-apricorn":"Apricorn Azul","yellow-apricorn":"Apricorn Amarelo","green-apricorn":"Apricorn Verde","pink-apricorn":"Apricorn Rosa","white-apricorn":"Apricorn Branco","black-apricorn":"Apricorn Preto","hard-stone":"Minério","stardust":"Pó Estelar","star-piece":"Pedaço de Estrela","fire-stone":"Pedra do Fogo","water-stone":"Pedra da Água","thunder-stone":"Pedra do Trovão","leaf-stone":"Pedra da Folha","moon-stone":"Pedra da Lua","sun-stone":"Pedra do Sol","shiny-stone":"Pedra Brilhante","dusk-stone":"Pedra do Anoitecer","dawn-stone":"Pedra da Alvorada","ice-stone":"Pedra do Gelo","metal-coat":"Revestimento Metálico","kings-rock":"Pedra do Rei","dragon-scale":"Escama de Dragão","up-grade":"Up-Grade","dubious-disc":"Disco Duvidoso","electirizer":"Eletrizador","magmarizer":"Magmarizador","protector":"Protetor","reaper-cloth":"Manto Ceifador","prism-scale":"Escama Prisma","deep-sea-tooth":"Dente Abissal","deep-sea-scale":"Escama Abissal","razor-claw":"Garra Afiada","razor-fang":"Presa Afiada","oval-stone":"Pedra Oval","sachet":"Sachê","whipped-dream":"Chantilly","linking-cord":"Cordão de Troca","gracidea":"Gracídea","red-nectar":"Néctar Vermelho","yellow-nectar":"Néctar Amarelo","pink-nectar":"Néctar Rosa","purple-nectar":"Néctar Roxo","rotom-catalog":"Catálogo Rotom","griseous-orb":"Orbe Grisalho","reveal-glass":"Espelho da Verdade","prison-bottle":"Garrafa Prisão"};
let _mapaLive = null;
/* Pokébolas de Horda: só servem na Horda de Unova da live (não capturam aqui no jogo). Bem mais baratas, pagas com ₽ da Horda
   (que vem de derrotar inimigos na Horda e de soltar Pokémon na live). Os mesmos preços do overlay (core/rancho.js). */
const BOLAS_HORDA = { "poke-ball": { n: "Poké Ball", p: 5, d: "a básica" }, "great-ball": { n: "Great Ball", p: 15, d: "1,5x de chance" }, "ultra-ball": { n: "Ultra Ball", p: 30, d: "2x de chance" },
  "quick-ball": { n: "Quick Ball", p: 20, d: "2,5x em quem caiu rápido" }, "dusk-ball": { n: "Dusk Ball", p: 20, d: "2,5x em caverna e à noite" }, "net-ball": { n: "Net Ball", p: 20, d: "2,5x em Água e Inseto" },
  "dream-ball": { n: "Dream Ball", p: 20, d: "2,5x em Psíquico e Fada" } };
const ehDaHorda = (k) => k === "₽ da Horda" || / de Horda$/.test(k) || /^Horda equipada: /.test(k);
function mapaLive() { if (_mapaLive) return _mapaLive; const m = {};
  for (const b of ["Great", "Ultra", "Master", "Quick", "Timer", "Repeat", "Nest", "Net", "Dive", "Dusk", "Dream", "Beast", "Safari", "Sport", "Luxury", "Heal", "Cherish", "Level", "Lure", "Moon", "Friend", "Love", "Heavy", "Fast"]) m[b + " Ball"] = ["mochila", b.toLowerCase()];
  const cor = { vermelha: "red", azul: "blue", amarela: "yellow", verde: "green", rosa: "pink", preta: "black", branca: "white" };
  for (const [c, en] of Object.entries(cor)) m["Apricorn " + c] = ["itens", en + "-apricorn"];
  Object.assign(m, { "Essência": ["itens", "essencia"], Mel: ["itens", "mel"], "Hiper Mel": ["itens", "hiper-mel"], "Minério": ["itens", "hard-stone"], "Pó Estelar": ["itens", "stardust"],
    "Pedra do Fogo": ["itens", "fire-stone"], "Pedra da Água": ["itens", "water-stone"], "Pedra do Trovão": ["itens", "thunder-stone"], "Pedra da Lua": ["itens", "moon-stone"] });
  const held = { Normal: "silk-scarf", Fogo: "charcoal", "Água": "mystic-water", Grama: "miracle-seed", "Elétrico": "magnet", Gelo: "never-melt-ice", Lutador: "black-belt", Venenoso: "poison-barb", Terra: "soft-sand", Voador: "sharp-beak",
    "Psíquico": "twisted-spoon", Inseto: "silver-powder", Pedra: "rock-incense", Fantasma: "spell-tag", "Dragão": "dragon-fang", Sombrio: "black-glasses", "Aço": "iron-plate", Fada: "pixie-plate" };
  for (const [t, id] of Object.entries(held)) m[ITEM_DO_TIPO[t]] = ["itens", id];
  // Horda de Unova (live de Black e White): ₽ da Horda, Pokébolas de Horda e qual está equipada (ficam nos itens do rancho da live)
  m["₽ da Horda"] = ["itens", "horda-din"]; m["TM"] = ["itens", "tm-escolha"]; m["HM"] = ["itens", "hm"];
  for (const [id, b] of Object.entries(BOLAS_HORDA)) { m[b.n + " de Horda"] = ["itens", "horda-b-" + id]; m["Horda equipada: " + b.n] = ["itens", "horda-eq-" + id]; }
  return (_mapaLive = m); }
function idParaJogo(k) { mapaLive(); if (!idParaJogo.m) idParaJogo.m = Object.fromEntries(Object.entries(_mapaLive).map(([n, [c, id]]) => [c + ":" + id, n])); return idParaJogo.m[k]; }
let invAplicando = false; const filaInv = [];
function instalarMochila() {
  if (!conta || !conta.mochila || conta.mochila.__proxy) return;
  const bruta = conta.mochila;
  conta.mochila = new Proxy(bruta, {
    get(t, k) { return k === "__proxy" ? true : t[k]; },
    set(t, k, v) { const m = mapaLive()[k]; if (m && ON.ativo && !invAplicando) { const dq = (+v || 0) - (+t[k] || 0); if (dq) filaInv.push({ op: "item", login: conta.login, chave: m[0], item: m[1], q: dq }); } t[k] = v; return true; },
    deleteProperty(t, k) { const m = mapaLive()[k]; if (m && ON.ativo && !invAplicando && t[k]) filaInv.push({ op: "item", login: conta.login, chave: m[0], item: m[1], q: -t[k] }); delete t[k]; return true; }
  });
}
async function enviarInv() {
  if (!ON.ativo || !filaInv.length) return; const ops = filaInv.splice(0, 200);
  try { const r = await srv("/ops", { ops }); if ((r.res || []).some((x) => !x.ok)) puxarEstado(); } catch (e) { filaInv.unshift(...ops); }
}
setInterval(enviarInv, 1500);
function aplicarInventarioLive(st) {   // o servidor tem o valor certo: o jogo copia
  if (!st || !conta) return; instalarMochila();
  if (!conta.invMigrado) {   // primeira vez online: o que já estava no jogo vai somar na live (uma vez só)
    for (const [n, [c, id]] of Object.entries(mapaLive())) { const q = +(conta.mochila[n] || 0); if (q > 0) filaInv.push({ op: "item", login: conta.login, chave: c, item: id, q: Math.min(q, 50) }); }
    conta.invMigrado = 1; salvar(); setTimeout(() => puxarEstado(), 4000); return;
  }
  invAplicando = true;
  try {
    for (const [n, [c, id]] of Object.entries(mapaLive())) { const v = +((st[c] || {})[id] || 0); if (v > 0) conta.mochila[n] = v; else delete conta.mochila[n]; }
    conta.itensLive = Object.fromEntries(Object.entries(st.itens || {}).filter(([id, v]) => id !== "_v" && v > 0 && !idParaJogo("itens:" + id)));
  } finally { invAplicando = false; }
  salvar(); atualizarInfo();
}

/* ================= História do Pokémon: apelido, uma historinha de até 140 letras e a amizade com o treinador =================
   Clique no Pokémon que anda atrás de alguém (ou no time do perfil) para ver. A amizade sobe batalhando, subindo de nível e andando junto. */
const HIST_MAX = 140, AMZ_MAX = 255;
function amizadeP(p) { return Math.max(0, Math.min(AMZ_MAX, p.amz || 0)); }
function somarAmzP(p, n) { if (p) p.amz = Math.min(AMZ_MAX, (p.amz || 0) + n); }
function coracoesP(a) { const n = Math.round(a / AMZ_MAX * 5); return `<span class="cors-p" title="${a}/${AMZ_MAX}">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span>`; }
function textoAmz(a) { return a >= 220 ? "Inseparáveis!" : a >= 160 ? "Melhores amigos" : a >= 100 ? "Muito amigos" : a >= 50 ? "Amigos" : a >= 15 ? "Se conhecendo" : "Acabaram de se conhecer"; }
function pokeDoAmigo(pessoa) {   // o parceiro que anda atrás da pessoa
  if (pessoa === eu) return timeLista()[0] || null;
  if (pessoa.pkInfo) return { k: pessoa.parceiro, ...pessoa.pkInfo };
  let h = 5; for (const c of pessoa.nome + pessoa.parceiro) h = (h * 33 + c.charCodeAt(0)) >>> 0; const r = rnd(h);
  const hs = ["Achei no mato numa noite de chuva. Desde então não sai do meu lado.", "Ganhei de presente numa troca na live. Melhor troca da vida!", "Foi o meu primeiro Pokémon. Treinamos juntos todo dia.", "Ele roubou meu lanche no rancho e eu adotei.", ""];
  return { k: pessoa.parceiro, ap: "", hist: hs[r() * hs.length | 0], amz: r() * 255 | 0, nv: 5 + (r() * 40 | 0) };
}
function painelPokeAmigo(pessoa, p) {
  p = p || pokeDoAmigo(pessoa); if (!p || !POKES[p.k]) return;
  const meu = pessoa === eu && pokeUid(p.uid) === p, a = amizadeP(p), pk = POKES[p.k];
  abrirPainel((p.ap || pk.nome) + (pessoa === eu ? "" : " de " + pessoa.nome), `<div class="hist">
    <div class="hist-topo"><div class="hist-spr"><div class="spr" style="${estiloSprite(p.k, 2.4)}"></div></div><div>
      <div class="hist-nome">${esc(p.ap || pk.nome)}${p.shiny ? " ★" : ""}${p.ap ? ` <small>(${esc(pk.nome)})</small>` : ""}</div>
      ${p.nv ? `<div>Nv ${p.nv} · ${pk.tipos.join("/")}</div>` : ""}<div class="hist-amz">${coracoesP(a)} <b>${textoAmz(a)}</b></div><small>amizade com ${esc(pessoa.nome)}</small></div></div>
    ${meu ? `<form class="edita" id="fHist"><label>Apelido<input name="ap" maxlength="12" value="${esc(p.ap || "")}" placeholder="${esc(pk.nome)}"></label>
      <label>História (até ${HIST_MAX} letras)<textarea name="hist" maxlength="${HIST_MAX}" rows="3" placeholder="Conte um pouquinho da história dele...">${esc(p.hist || "")}</textarea></label>
      <div class="hist-cont"><span id="histN">${(p.hist || "").length}</span>/${HIST_MAX}</div><button class="btn verde" type="submit">Salvar</button></form>
      <div class="exemplo">A amizade sobe batalhando junto, subindo de nível e andando com ele como parceiro.</div>`
    : `<div class="hist-txt">${p.hist ? "“" + esc(p.hist) + "”" : "<i>Sem história ainda.</i>"}</div>`}</div>`);
  const f = $("fHist"); if (f) { const ta = f.querySelector("textarea"); ta.oninput = () => { $("histN").textContent = ta.value.length; };
    f.onsubmit = (e) => { e.preventDefault(); const d = new FormData(f); p.ap = String(d.get("ap") || "").trim().slice(0, 12); p.hist = String(d.get("hist") || "").trim().slice(0, HIST_MAX); salvar(); sincronizarParceiro(); if (ON.ativo) enviarPos(true); toast("História salva!"); painelPokeAmigo(pessoa, p); }; }
}

/* ================= Box única com a live =================
   Com o servidor ligado, a Box do jogo É a caixa da live: capturou lá, aparece aqui; capturou, evoluiu, deu apelido ou
   soltou aqui, muda lá. Só o dinheiro do jogo (₽) é separado. O time (até 6) continua sendo escolha do jogo; o primeiro
   do time vira o parceiro da live. No dia em que o servidor for ligado a box de todo mundo é resetada (o overlay faz). */
const KN = {}; for (const k in POKES) if (!KN[+POKES[k].n] || POKES[k].r) KN[+POKES[k].n] = k;
const BOX = { snap: {}, pronta: false, t: 0, ultLider: "" };
function sigPoke(p) { return p.k + "|" + JSON.stringify(mudDe(p)); }
function mudDe(p) { return { lv: p.nv, a: p.ap || "", hi: p.item || "", jg: { sx: p.sx, hab: p.hab, h: p.hist || "", amz: p.amz || 0, b: p.bola || "Poké Ball", x: p.xp || 0, nv: p.nv, o: (p.origem || "").slice(0, 60) } }; }
function pokeDoInd(num, x, velho) {
  const k = KN[num]; if (!k) return null; const jg = x.jg || {}, key = x._k || chaveIndLive(x);
  const p = velho || { uid: (conta.seq = (conta.seq || 0) + 1) };
  Object.assign(p, { k, nv: x.lv || 5, shiny: !!x.s, iv: (x.iv || []).slice(), n: x.n != null ? x.n : 0, ap: x.a || "", lk: num + "|" + key, t: x.t,
    lm: ["m", "m2", "m3", "m4"].map((c) => x[c] || ""), tp: x.tp || "", usum: !x.tp && x.origem !== "Camaleão Online" && !(jg.o && !/na live/.test(jg.o)), hist: jg.h || "", amz: jg.amz || 0, bola: jg.b || p.bola || "Poké Ball", item: x.hi || "", origem: jg.o || x.origem || (x.tr ? "troca com " + x.tr.de : "capturado na live") });
  if (jg.sx != null) p.sx = jg.sx; else if (p.sx == null) p.sx = sortearSexo(k);
  if (jg.hab != null) p.hab = jg.hab; else if (p.hab == null) p.hab = sortearHab(k);
  if (!velho || velho.nvSrv !== p.nv) p.xp = jg.nv === p.nv ? jg.x || 0 : 0; p.nvSrv = p.nv;
  if (p.hp == null || p.hp > hpMax(p)) p.hp = hpMax(p);
  return p;
}
function aplicarBoxServidor(st) {
  if (!st || !conta || !conta.login) return;
  if (!st.reset) { BOX.pronta = false; return; }                  // o overlay ainda não fez o reset: a box espera
  if (conta.resetBox !== st.reset.t) {                              // reset: todo mundo começa do zero (fitas e reputação ficam)
    conta.pokes = []; conta.time = []; conta.ovos = []; conta.daycare = {}; conta.resetBox = st.reset.t; BOX.snap = {}; conta.iniDado = 0;
    addMsg("", "A Box foi resetada: agora ela é a mesma da live. Quem tinha Pokémon ganhou 50 Ultra Balls e 2 Master Balls!", "sis");
  }
  const srvMap = new Map();
  for (const [num, l] of Object.entries(st.p || {})) for (const x of l) srvMap.set(+num + "|" + (x._k || chaveIndLive(x)), [+num, x]);
  const locais = new Map(conta.pokes.filter((p) => p.lk).map((p) => [p.lk, p])), fora = new Set();
  for (const [lk, p] of locais) {
    const s = srvMap.get(lk);
    if (!s) { if (BOX.snap[lk] != null || !BOX.pronta) fora.add(p.uid); continue; }    // soltaram/trocaram lá
    if (BOX.snap[lk] != null && sigPoke(p) !== BOX.snap[lk]) continue;                // mudança daqui ainda indo para o servidor
    pokeDoInd(s[0], s[1], p); BOX.snap[lk] = s[1].jg ? sigPoke(p) : "";
  }
  for (const [lk, [num, x]] of srvMap) if (!locais.has(lk)) { const p = pokeDoInd(num, x); if (!p) continue; conta.pokes.push(p); BOX.snap[lk] = x.jg ? sigPoke(p) : ""; if (POKES[p.k].r) conta.dex.visto[p.k] = conta.dex.pego[p.k] = 1; }
  if (fora.size) { conta.pokes = conta.pokes.filter((p) => !fora.has(p.uid)); conta.time = conta.time.filter((u) => !fora.has(u)); for (const u of fora) for (const lk in BOX.snap) if (!srvMap.has(lk)) delete BOX.snap[lk];
    const d = conta.daycare || {}; for (const q of ["a", "b", "ninho"]) if (fora.has(d[q])) delete d[q]; }
  limparBrindes(false);
  conta.time = conta.time.filter((u) => pokeUid(u));
  if (!conta.time.length && conta.pokes.length) conta.time.push(conta.pokes[0].uid);
  if (conta.iniDado === 0 || !conta.pokes.length) {   // depois do reset: só o inicial escolhido (ele entra na live também); o resto se captura
    const ini = novoPoke(POKES[conta.parceiro] ? conta.parceiro : "rowlet", 6, { bola: "Poké Ball", origem: "inicial do Camaleão Online" }); conta.pokes.push(ini); conta.time.unshift(ini.uid); conta.iniDado = 1;
  }
  BOX.pronta = true; sincronizarParceiro(); salvar(); atualizarInfo(); agendarBox(800);
}
function agendarBox(ms) { if (!ON.ativo || !BOX.pronta) return; clearTimeout(BOX.t); BOX.t = setTimeout(enviarBox, ms == null ? 2500 : ms); }
async function enviarBox() {
  if (!ON.ativo || !BOX.pronta || BOX.indo) return; const ops = [], depois = [];
  for (const p of conta.pokes) {
    if (!POKES[p.k]) continue; const numAgora = +POKES[p.k].n;
    if (!p.lk) {   // novo (capturou, chocou, ganhou de NPC, comprou no Mercado)
      const m = mudDe(p); p.t = p.t || Date.now();
      const ind = { iv: p.iv.slice(), s: p.shiny ? 1 : 0, t: p.t, n: p.n, lv: p.nv, xp: 0, origem: "Camaleão Online", jg: m.jg }; if (p.ap) ind.a = p.ap; if (p.item) ind.hi = p.item;
      const k = chaveIndLive(ind); p.lk = numAgora + "|" + k; ops.push({ op: "put", login: conta.login, num: numAgora, k, ind: { ...ind, _v: 1 } }); depois.push([p.lk, sigPoke(p)]);
      if (p.shiny || forcaIV(p.iv) >= 100) {} continue;
    }
    const [n0, ...resto] = p.lk.split("|"), k = resto.join("|");
    if (+n0 !== numAgora) { ops.push({ op: "evo", login: conta.login, num: +n0, k, para: numAgora, mud: mudDe(p) }); delete BOX.snap[p.lk]; p.lk = numAgora + "|" + k; depois.push([p.lk, sigPoke(p)]); continue; }
    const sg = sigPoke(p); if (BOX.snap[p.lk] !== sg) { ops.push({ op: "upd", login: conta.login, num: numAgora, k, mud: mudDe(p) }); depois.push([p.lk, sg]); }
  }
  const tem = new Set(conta.pokes.map((p) => p.lk));
  for (const lk of Object.keys(BOX.snap)) if (!tem.has(lk)) { const [n0, ...r] = lk.split("|"); ops.push({ op: "del", login: conta.login, num: +n0, k: r.join("|") }); delete BOX.snap[lk]; }
  // parceiro da live = primeiro do time (só quando muda aqui)
  const lider = timeLista()[0];
  if (lider && lider.lk) { const lp = lider.lk.split("|")[0] + (lider.shiny ? "s" : ""); if (lp !== BOX.ultLider) { BOX.ultLider = lp; const pa = ON.estado && ON.estado.parceiro;
    if (!pa || +pa.num !== +POKES[lider.k].n || !!pa.shiny !== !!lider.shiny) ops.push({ op: "doc", login: conta.login, chave: "parceiro", val: { num: +POKES[lider.k].n, shiny: !!lider.shiny, forma: "" } }); } }
  salvar();
  if (!ops.length) return; BOX.indo = true;
  try { const r = await srv("/ops", { ops }); (r.res || []).forEach((x, i) => { if (!x.ok && ops[i].op !== "doc") puxarEstado(); });
    for (const [lk, sg] of depois) BOX.snap[lk] = sg; }
  catch (e) { setTimeout(() => agendarBox(), 8000); }
  finally { BOX.indo = false; }
}
setInterval(() => { if (ON.ativo && BOX.pronta) enviarBox(); }, 15000);
setInterval(() => { if (ON.ativo) puxarEstado(); }, 180000);   // as mudanças chegam na hora pelo aviso "caixa"; isto é só uma garantia

/* ================= Trocas entre jogadores (só aqui no jogo) =================
   Até 5 por dia, e só com quem você já tem 3 corações de amizade na live. Quem recebe a proposta escolhe o que dá em troca. */
const TROCA = { lista: [], amigos: [], hoje: 0, limite: 5, para: "", aceitar: null };
async function painelTrocas() {
  if (!ON.ativo) { abrirPainel("Trocas", '<div class="exemplo">As trocas acontecem pelo servidor do Camaleão Online. Entre com a Twitch (pelo site) para trocar com os amigos da live.</div>'); return; }
  abrirPainel("Trocas", '<div class="exemplo">Carregando...</div>');
  try { const [a, b] = await Promise.all([srv("/amigos"), srv("/trocas")]); TROCA.amigos = a.amigos || []; TROCA.lista = b.trocas || []; TROCA.hoje = b.hoje || 0; TROCA.limite = b.limite || 5; }
  catch (e) { abrirPainel("Trocas", '<div class="exemplo">Sem conexão com o servidor agora.</div>'); return; }
  desenharTrocas();
}
function miniInd(num, x) { if (!x) return `<span class="exemplo">Pokémon #${num}</span>`; const k = KN[num], fz = forcaIV(x.iv);
  return `<div class="tr-pk">${k ? `<div class="spr" style="${estiloSprite(k, 1)}"></div>` : ""}<div><b>${esc(x.a || (k ? POKES[k].nome : NATIONAL[num - 1]))}${x.s ? " ★" : ""}</b><small>Nv ${x.lv || "?"} · <span style="color:${corForca(fz)}">Força ${fz}%</span></small></div></div>`; }
function podeDar(p) { return p.lk && !trabalhando(p.uid) && !(conta.time.length === 1 && conta.time[0] === p.uid); }
function desenharTrocas() {
  const eu_ = conta.login, rec = TROCA.lista.filter((t) => t.para === eu_ && t.estado === "aberta"), env = TROCA.lista.filter((t) => t.de === eu_ && t.estado === "aberta"),
    hist = TROCA.lista.filter((t) => t.estado !== "aberta").slice(0, 8), amigos3 = TROCA.amigos.filter((a) => a[1] >= 3), resta = Math.max(0, TROCA.limite - TROCA.hoje);
  const nomeDe = (l) => esc((liveDe(l) || {}).n || l);
  let html = `<div class="tr-topo"><b>Trocas hoje: ${TROCA.hoje}/${TROCA.limite}</b><span class="exemplo" style="margin:0">Só com quem já tem 3 corações de amizade na live (${coracoesLive(3)}). As trocas pelo chat da live acabaram.</span></div>`;
  if (TROCA.aceitar) {
    const t = TROCA.aceitar, meus = conta.pokes.filter(podeDar);
    html += `<h3>O que você dá para ${nomeDe(t.de)} em troca?</h3>${miniInd(t.dnum, t.dind)}<div class="grade">${meus.map((p) => cardPoke(p, `<button class="btn verde" data-traceita="${p.uid}">Dar este</button>`)).join("") || '<div class="exemplo">Nenhum Pokémon livre para trocar.</div>'}</div><button class="btn" data-trvolta="1">Voltar</button>`;
  } else if (TROCA.para) {
    const meus = conta.pokes.filter(podeDar);
    html += `<h3>Oferecer para ${nomeDe(TROCA.para)}</h3><label class="tr-msg">Recado (opcional)<input id="trMsg" maxlength="100" placeholder="ex: troca pelo seu Eevee?"></label><div class="grade">${meus.map((p) => cardPoke(p, `<button class="btn verde" data-tropor="${p.uid}">Oferecer</button>`)).join("") || '<div class="exemplo">Nenhum Pokémon livre para trocar.</div>'}</div><button class="btn" data-trvolta="1">Voltar</button>`;
  } else {
    html += `<h3>Propostas para você (${rec.length})</h3>${rec.length ? rec.map((t) => `<div class="tr-lin"><span><b>${nomeDe(t.de)}</b> oferece:</span>${miniInd(t.dnum, t.dind)}${t.msg ? `<i>“${esc(t.msg)}”</i>` : ""}<span class="dupla"><button class="btn verde" data-tracc="${t.id}" ${resta ? "" : "disabled"}>Escolher o que dar</button><button class="btn" data-trrec="${t.id}">Recusar</button></span></div>`).join("") : '<div class="exemplo">Nenhuma proposta esperando.</div>'}
      <h3>Propor troca</h3>${amigos3.length ? `<div class="tr-amigos">${amigos3.map(([l, nv]) => `<button class="btn" data-trpara="${esc(l)}" ${resta ? "" : "disabled"}>${nomeDe(l)} ${coracoesLive(nv)}</button>`).join("")}</div>` : '<div class="exemplo">Você ainda não tem amigos com 3 corações. A amizade sobe conversando com a pessoa no chat da live.</div>'}
      ${env.length ? `<h3>Enviadas</h3>${env.map((t) => `<div class="tr-lin"><span>para <b>${nomeDe(t.para)}</b>:</span>${miniInd(t.dnum, t.dind)}<button class="btn" data-trcan="${t.id}">Cancelar</button></div>`).join("")}` : ""}
      ${hist.length ? `<h3>Últimas</h3><div class="lista">${hist.map((t) => `<div><span>${t.de === eu_ ? "para " + nomeDe(t.para) : "de " + nomeDe(t.de)}</span><b>${{ feita: "✔ feita", recusada: "recusada", cancelada: "cancelada", venceu: "venceu" }[t.estado] || t.estado}</b></div>`).join("")}</div>` : ""}`;
  }
  abrirPainel("Trocas", `<div class="trocas">${html}</div>`);
  $("pCorpo").onclick = async (e) => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.trvolta) { TROCA.para = ""; TROCA.aceitar = null; desenharTrocas(); return; }
    if (d.trpara) { TROCA.para = d.trpara; desenharTrocas(); return; }
    if (d.tracc) { TROCA.aceitar = TROCA.lista.find((t) => t.id === +d.tracc); desenharTrocas(); return; }
    const acao = async (corpo, ok) => { b.disabled = true; try { const r = await srv("/troca", corpo); if (!r.ok) { toast(r.erro || "Não deu."); b.disabled = false; return; } ok(r); } catch (x) { toast("Sem conexão com o servidor agora."); b.disabled = false; } };
    if (d.tropor) { const p = pokeUid(+d.tropor), [num, ...k] = p.lk.split("|"); await acao({ acao: "propor", para: TROCA.para, num: +num, k: k.join("|"), msg: ($("trMsg") || {}).value || "" }, () => { toast("Proposta enviada para " + TROCA.para + "!"); TROCA.para = ""; painelTrocas(); }); return; }
    if (d.traceita) { const p = pokeUid(+d.traceita), t = TROCA.aceitar, [num, ...k] = p.lk.split("|");
      await acao({ acao: "aceitar", id: t.id, num: +num, k: k.join("|") }, (r) => { TROCA.aceitar = null; const kk = KN[r.recebi.num]; recebido([{ poke: kk, nv: (t.dind || {}).lv, shiny: !!(t.dind || {}).s }], "troca com " + t.de, "Troca feita!"); puxarEstado(); painelTrocas(); }); return; }
    if (d.trrec) await acao({ acao: "recusar", id: +d.trrec }, () => painelTrocas());
    if (d.trcan) await acao({ acao: "cancelar", id: +d.trcan }, () => painelTrocas());
  };
}
function coracoesLive(n) { return `<span class="cors-l">${"♥".repeat(n)}<s>${"♥".repeat(Math.max(0, 5 - n))}</s></span>`; }

/* ================= Ranking (no perfil): Pokémon, shinies, nível, horas, mensagens, subs dados, bits, reputação ================= */
const RANK_CAT = [["pk", "Pokémon", "🔴"], ["sh", "Shinies", "★"], ["nv", "Nível", "⭐"], ["h", "Horas de jogo", "⏱"], ["ms", "Mensagens na live", "💬"], ["pr", "Subs dados", "🎁"], ["bt", "Bits", "💎"], ["rm", "Reputação do mês", "🏅"], ["ra", "Reputação do ano", "🏆"]];
const RANK = { srv: null, t: 0 };
async function dadosRanking() {
  if (ON.ativo && Date.now() - RANK.t > 60e3) { try { RANK.srv = (await srv("/ranking")).por || {}; RANK.t = Date.now(); } catch (e) {} }
  const por = {}, o = (l) => por[l] || (por[l] = { nome: l });
  for (const [l, u] of Object.entries((LIVE.D && LIVE.D.t) || {})) { const x = o(l); x.nome = u.n || l; x.ms = u.ms || 0; x.pr = u.pr || 0; x.bt = u.bt || 0;
    if (u.rp) { x.rm = u.rp[1]; x.ra = u.rp[2]; } else { const r = reputacaoLive(u); x.rm = x.ra = r.pts; }
    if (!RANK.srv) { const c = u.c || {}; x.pk = Object.values(c).reduce((a, e) => a + e[0], 0); x.sh = Object.values(c).reduce((a, e) => a + (e[1] || 0), 0); } }
  for (const [l, v] of Object.entries(RANK.srv || {})) Object.assign(o(l), { pk: v.pk, sh: v.sh, nv: v.nv, h: v.h }, v.nome ? { nome: (por[l] && por[l].nome !== l ? por[l].nome : v.nome) } : {});
  const me = o((conta.login || conta.nick || "eu").toLowerCase()); me.nome = conta.nick; me.pk = conta.pokes.length; me.sh = conta.pokes.filter((p) => p.shiny).length; me.nv = conta.nivel || 1; me.h = Math.round((conta.segJogo || 0) / 360) / 10;
  return por;
}
async function painelRanking() {
  abrirPainel("Ranking do servidor", '<div class="exemplo">Montando o ranking...</div>');
  const h = await htmlRanking(); abrirPainel("Ranking do servidor", h);
}
async function htmlRanking() {
  const por = await dadosRanking(), l = (conta.login || conta.nick || "eu").toLowerCase(), L = Object.entries(por);
  const fmt = (c, v) => c === "h" ? (v || 0).toLocaleString("pt-BR") + " h" : (v || 0).toLocaleString("pt-BR");
  return `<div class="rank-p">${RANK_CAT.map(([c, nome, ic]) => { const ord = L.filter(([, x]) => (x[c] || 0) > 0).sort((a, b) => (b[1][c] || 0) - (a[1][c] || 0)), pos = ord.findIndex(([q]) => q === l);
    return `<div class="rk-c"><div class="rk-t">${ic} ${nome}<span title="a sua posição">${pos >= 0 ? "você: #" + (pos + 1) : "—"}</span></div><ol>${ord.slice(0, 10).map(([q, x], i) => `<li class="${q === l ? "eu" : ""}"><b>${i + 1}.</b> ${esc(x.nome || q)}<em>${fmt(c, x[c])}</em></li>`).join("") || "<li><i>ninguém ainda</i></li>"}</ol></div>`; }).join("")}</div>
    <div class="exemplo">A reputação do mês zera todo dia 1; a do ano, em 1º de janeiro.${ON.ativo ? "" : " Fora do servidor, o ranking mostra só os dados da live e os seus."}</div>`;
}
// horas jogadas (contam só com o jogo na tela) e o nível vão para o ranking
setInterval(() => { if (conta && eu && document.visibilityState === "visible" && !conta.dormir) { conta.segJogo = (conta.segJogo || 0) + 10; conta.jogoNormal = (conta.jogoNormal || 0) + 10; } }, 10000);
setInterval(() => { if (ON.ativo && conta) srv("/ops", { ops: [{ op: "jogo", login: conta.login, nv: conta.nivel || 1, h: (conta.segJogo || 0) / 3600, nome: conta.nick }] }).catch(() => {}); }, 300000);

/* ================= Auto Battle dormindo (subs) =================
   Na tela do Auto Battle, "Dormir": dá para fechar o jogo que o time continua lutando por até 8 h.
   Só libera depois de 2 h jogando normalmente (o contador zera a cada soneca). Mesmas regras do Auto Battle (XP −10%, drops ½);
   se o time desmaiar, ele descansa e volta a lutar. */
const SONO_MAX = 8 * 3600e3, SONO_PRECISA = 2 * 3600;
function podeDormir() { return conta && conta.sub && (conta.jogoNormal || 0) >= SONO_PRECISA; }
function dormir() {
  if (!conta.sub) { toast("O Auto Battle dormindo é dos subs."); return; }
  if (!podeDormir()) { toast(`Libera depois de 2 h jogando normalmente (faltam ${Math.ceil((SONO_PRECISA - (conta.jogoNormal || 0)) / 60)} min).`); return; }
  if (!ROTAS_POKE[mapaAtual]) { toast("Fique no mato alto de uma rota para dormir com o Auto Battle."); return; }
  conta.dormir = { ini: Date.now(), mapa: mapaAtual, x: eu.x, y: eu.y }; conta.jogoNormal = 0; ligarAuto(false); salvar(); mostrarSono();
}
function mostrarSono() {
  let el = $("sono"); if (!el) { el = document.createElement("div"); el.id = "sono"; document.body.appendChild(el); }
  const d = conta.dormir, fim = d.ini + SONO_MAX, falta = Math.max(0, fim - Date.now());
  el.innerHTML = `<div class="sono-box"><div class="sono-z">Z<span>z</span><i>z</i></div><h2>Seu time está lutando enquanto você dorme</h2><p>Pode fechar o jogo. O Auto Battle continua em ${esc(MAPAS[d.mapa] ? MAPAS[d.mapa].nome : d.mapa)} por até 8 horas${falta ? ` (até ${new Date(fim).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })})` : ""}.</p><button class="btn verde" id="acordar">☀️ Acordar</button></div>`;
  el.classList.remove("oculto"); $("acordar").onclick = acordar;
}
function acordar() {
  const d = conta.dormir; if (!d) return; if (!ROTAS_POKE[d.mapa]) { delete conta.dormir; salvar(); const el = $("sono"); if (el) el.classList.add("oculto"); return; } const seg = Math.min(SONO_MAX, Date.now() - d.ini) / 1000, rodadas = Math.floor(seg / 9);
  const antes = { din: conta.dinheiro, nv: conta.nivel, caps: conta.pokes.length, moch: { ...conta.mochila } };
  const mapaSalvo = mapaAtual; Object.assign(AUTO, { on: true, sono: true, sonoMapa: d.mapa, din: 0, v: 0, d: 0, xp: 0, drops: {}, cartas: 0, caps: 0, atual: null });
  let descanso = 0;
  try { for (let i = 0; i < rodadas; i++) { if (descanso > 0) { descanso--; continue; } if (!timeLista().some((p) => p.hp > 0)) { curarTime(); descanso = 40; continue; } rodadaAuto(); } }
  finally { AUTO.on = false; AUTO.sono = false; }
  delete conta.dormir; curarTime(); salvar(); atualizarInfo(); const el = $("sono"); if (el) el.classList.add("oculto");
  const drops = Object.entries(AUTO.drops).map(([n, q]) => ({ nome: n, q }));
  abrirPainel("Bom dia! ☀️", `<p class="fala">Você dormiu ${Math.floor(seg / 3600)} h ${Math.round(seg % 3600 / 60)} min e o seu time não parou:</p>
    <div class="pinfo"><div><span>Vitórias</span><b>${AUTO.v}</b></div><div><span>XP</span><b>+${AUTO.xp.toLocaleString("pt-BR")}</b></div><div><span>Dinheiro</span><b>+${(AUTO.din || 0).toLocaleString("pt-BR")} ₽</b></div><div><span>Capturas</span><b>${AUTO.caps}</b></div><div><span>Cartas</span><b>${AUTO.cartas}</b></div></div>
    ${drops.length ? `<h3>Drops</h3><div class="ab-drops">${drops.map((x) => `<span><img src="${iconeItem(x.nome)}" alt="">${x.q}</span>`).join("")}</div>` : ""}<div class="exemplo">A próxima soneca libera depois de mais 2 h jogando normalmente.</div>`);
  agendarBox(500);
}

/* ================= O moço do ovo (toda segunda-feira no rancho) ================= */
const OVOS_SEGUNDA = ["azurill", "riolu", "poliwag", "eevee", "dratini"];
function semanaAtual() { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toISOString().slice(0, 10); }
function falarOvoSegunda(n) {
  const e = npcEstado(n); e.tem = e.tem || [];
  if (OVOS_SEGUNDA.every((k) => e.tem.includes(k))) {
    if (!e.pory) { e.pory = 1; salvar();
      dialogo(n, ["EU CONSEGUI! Chocou o meu primeiro ovo!!", "Olha só que lindo... é um... é um...", "...Porygon?", "01000101 01110101 00100000 01110011 01101111 01110101... 0x50 0x4F 0x52 0x59 0x47 0x4F 0x4E... carregando... 87%... ERRO 404: chocadeira não encontrada.", "...", "Eu acho que o problema era eu mesmo."]); return; }
    dialogo(n, ["Bip bup... digo, oi! O Porygon e eu estamos ótimos.", "Os ovos? Ah... acho que eles só chocam com quem é de carne e osso."]); return;
  }
  if (e.semana === semanaAtual()) { dialogo(n, ["Já te dei o ovo desta semana...", "Volta segunda que vem. Quem sabe eu acho outro aqui no bolso."]); return; }
  const falta = OVOS_SEGUNDA.filter((k) => !e.tem.includes(k)), k = falta[Math.random() * falta.length | 0];
  dialogo(n, ["Oi... pode me ajudar?", "Eu tô com esse ovo faz muuuito tempo. Esquento, converso, canto pra ele... e nada. Nunca consigo chocar.", "Fica com ele? Quem sabe com você..."], () => {
    if (e.semana === semanaAtual()) return; e.semana = semanaAtual(); e.tem.push(k);
    const o = { id: "seg" + Date.now(), k, iv: novoIV(), onde: "time", acc: 0, desde: Date.now(), shiny: Math.random() < 0.10, origem: "ovo do moço da segunda-feira" };
    conta.ovos = conta.ovos || []; conta.ovos.push(o); chocar(o);
    setTimeout(() => dialogo(n, ["...ELE CHOCOU NA SUA MÃO?!", "Na hora?! Eu fiquei anos com ele!", "Tá... tá tudo bem. Volta segunda que vem, eu tenho mais."]), 1800);
  });
}

/* ---------------- entrar no mundo ---------------- */
function entrarNoMundo() {
  for (const id of ["info", "mini", "chat", "teste"]) $(id).classList.remove("oculto");
  if (noSite() && !/[?&]teste\b/.test(location.search)) $("teste").classList.add("oculto");   // no site o ambiente de teste só aparece com ?teste
  const iniciais = pessoas.filter((p) => p.bot);
  prepararConta();
  pessoas.length = 0; eu = novaPessoa(conta.nick, conta.look, conta.parceiro, 14, 13, false); pessoas.push(...iniciais); sincronizarParceiro();
  if (!iniciais.length && SO_TESTE()) criarBots(6);
  atualizarInfo(); setTimeout(() => darFita("ymmac"), 1500); setTimeout(checarDaycare, 4000); setTimeout(() => { entregarCartasSistema(); atualizarSeloCorreio(); }, 3200); if (!conta.login) conta.login = conta.nick.toLowerCase(); instalarMochila(); carregarLive().then(() => ligarOnline());
  addMsg("", "Bem-vindo(a) à Scarlet Town! Clique no chão para andar, clique nos prédios para entrar.", "sis");
  if (conta.dormir) mostrarSono();   // voltou da soneca do Auto Battle
  if (!servidorUrl()) addMsg("", "Isto é um teste: os outros jogadores são de mentirinha.", "sis");
  mostrarAviso(live ? "AO VIVO agora na Twitch: Raid às 21h!" : "");
}
function atualizarInfo() {
  { const br = $("btnRota"), x2 = $("seloXp2"); if (br) br.classList.toggle("oculto", !ROTAS_POKE[mapaAtual]); if (x2) x2.classList.toggle("oculto", !fimDeSemana()); }
  $("infoNome").textContent = conta.nick; $("infoDin").textContent = conta.dinheiro.toLocaleString("pt-BR") + " ₽";
  $("infoParc").textContent = POKES[conta.parceiro].nome; if (conta.nivel) { $("infoNv").textContent = conta.nivel; $("infoXp").style.width = (conta.nivel >= NIVEL_MAX ? 100 : conta.xpT / xpTreinadorPara(conta.nivel) * 100).toFixed(0) + "%"; } $("infoMapa").textContent = nomeMapa(); $("miniTit").textContent = nomeMapa();
}

/* ---------------- painéis ---------------- */
function abrirPainel(tit, html, rodape) {
  estAberta = null;
  $("pTit").textContent = tit; $("pCorpo").innerHTML = html;
  const rd = $("pRod"); rd.innerHTML = rodape || ""; rd.style.display = rodape ? "flex" : "none";
  $("painel").classList.remove("oculto"); $("painel").classList.toggle("npc", !!rodape);
}
function fecharPainel() { $("painel").classList.add("oculto"); estAberta = null; }
$("pX").onclick = fecharPainel;
function painelMural() {
  abrirPainel("Mural de avisos", `<h3>${live ? "A live está no ar!" : "Live desligada"}</h3>
    <p>${live ? "Corre para a Twitch: a captura grande e a Raid acontecem lá. Tudo que você pegar na live aparece na sua Box aqui." : "Quando a live ligar, o aviso aparece aqui e lá em cima da tela. Na live tem mais Pokémon, shiny e Raid."}</p>
    <h3>Novidades</h3><div class="lista"><div><span>Scarlet Town aberta (teste)</span><b>agora</b></div><div><span>Rota 1 e Rancho</span><b>próximas fases</b></div><div><span>Trocas na Union Room</span><b>depois</b></div></div>`);
}
const DIALOGO = ["Oi! Eu sou o Guia da Scarlet Town.", "Clique no chão para andar. Clique num prédio ou numa pessoa e você vai até lá sozinho, igual no Ragnarok.", "No Centro Pokémon fica a sua Box: lá você escolhe quem anda com você.", "Na Loja você gasta os ₽ que ganha jogando em roupas e chapéus.", "Os portais azuis levam para os outros mapas. Eles abrem nas próximas fases!", "Para falar com o pessoal, aperte Enter e digite. Boa aventura!"];
function painelGuia(i = 0) {
  abrirPainel("[Guia]", `<p>${esc(DIALOGO[i])}</p>`, i < DIALOGO.length - 1 ? `<button class="btn" id="dlgP">Próximo</button>` : `<button class="btn" id="dlgP">Fechar</button>`);
  $("dlgP").onclick = () => (i < DIALOGO.length - 1 ? painelGuia(i + 1) : fecharPainel());
}
const MUNDO = [["Scarlet Town", "você está aqui · Box, Loja, Union Room", 1], ["Rota 1", "campos", 0], ["Vila da Torre", "Torre dos Líderes (fechada para manutenção)", 0], ["Rota 2", "praia", 0], ["Porto Maré", "pesca e Água", 0], ["Rota 3", "bosque", 0], ["Vila Rancho", "horta, forja, Day Care", 0], ["Rota 4", "deserto", 0], ["Cidade das Ruínas", "quebra-cabeças", 0], ["Rota 5", "caverna e neve", 0], ["Vila Montanha", "minérios e vulcão", 0]];
const ROTULOS_MUNDO = [["Scarlet Town", 50, 60, "cid"], ["Vila da Torre", 53, 3, "cid"], ["Porto Maré", 84, 27, "cid"], ["Vila Rancho", 72, 90, "cid"], ["Cidade das Ruínas", 30, 92, "cid"], ["Vila Montanha", 18, 22, "cid"],
  ["Rota 1", 47, 25, "rota"], ["Rota 2", 66, 41, "rota"], ["Rota 3", 61, 68, "rota"], ["Rota 4", 39, 67, "rota"], ["Rota 5", 31, 40, "rota"]];
const PONTAS = [["Vila da Torre", "#8a63d2", "Rota 1"], ["Porto Maré", "#3f7fd6", "Rota 2"], ["Vila Rancho", "#d9883b", "Rota 3"], ["Cidade das Ruínas", "#c9a24a", "Rota 4"], ["Vila Montanha", "#9aa3b5", "Rota 5"]];
function desenharEstrela() {
  const cvE = $("estrela"); if (!cvE) return; const g = cvE.getContext("2d"), W = 320, H = 230, cx = 160, cy = 122, RO = 98, RI = 42, t0 = performance.now();
  const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? RI : RO; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  const forma = (esc_) => { g.beginPath(); pts.forEach(([x, y], i) => { const X = cx + (x - cx) * esc_, Y = cy + (y - cy) * esc_; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
  const quadro = () => {
    if (!$("estrela")) return; const t = (performance.now() - t0) / 1000;
    g.imageSmoothingEnabled = false; g.fillStyle = "#3f8fd0"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#6fb0e6"; for (let i = 0; i < 40; i++) { const x = (i * 53 + t * 6) % W, y = (i * 37) % H; g.fillRect(x | 0, y, 4, 1); }
    forma(1.09); g.fillStyle = "#ecd8a0"; g.fill(); forma(1.0); g.fillStyle = "#2d5e2a"; g.fill(); forma(0.97); g.fillStyle = "#74c05a"; g.fill();
    // cada ponta com o seu terreno
    const decor = [["#5aa04a", "▲"], ["#ecd8a0", "~"], ["#4a8c3f", "♣"], ["#e0c27a", "∴"], ["#d9dee8", "▲"]];
    for (let i = 0; i < 5; i++) {
      const [x, y] = pts[i * 2], [nome, cor, rota] = PONTAS[i], mx = cx + (x - cx) * 0.55, my = cy + (y - cy) * 0.55;
      g.strokeStyle = "#7a5a32"; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(x, y); g.stroke();
      g.strokeStyle = "#e3c58a"; g.lineWidth = 3; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(cx, cy); g.lineTo(x, y); g.stroke(); g.setLineDash([]);
      g.fillStyle = decor[i][0]; g.font = "10px sans-serif"; g.textAlign = "center"; g.fillText(decor[i][1], mx + (i % 2 ? 9 : -9), my + 3);
      const bx = Math.round(x - 8), by = Math.round(y - 8);
      g.fillStyle = "#2a2140"; g.fillRect(bx - 1, by - 1, 18, 18); g.fillStyle = "#f4ecd8"; g.fillRect(bx, by + 6, 16, 10); g.fillStyle = cor; g.fillRect(bx, by, 16, 7); g.fillStyle = tom(cor, 0.35); g.fillRect(bx, by, 16, 2);
      const ty = y < cy ? by - 4 : by + 27; texto2(g, nome, x, ty, "#fff"); texto2(g, rota, mx, my - 6, "#ffe9a0", 9);
    }
    g.fillStyle = "#2a2140"; g.fillRect(cx - 13, cy - 13, 26, 26); g.fillStyle = "#f4ecd8"; g.fillRect(cx - 12, cy - 3, 24, 14); g.fillStyle = "#e0483e"; g.fillRect(cx - 12, cy - 12, 24, 10); g.fillStyle = "#f2766d"; g.fillRect(cx - 12, cy - 12, 24, 2);
    texto2(g, "Scarlet Town", cx, cy + 26, "#fff");
    if ((t * 2 | 0) % 2) { g.strokeStyle = "#ffd84a"; g.lineWidth = 2; g.strokeRect(cx - 16, cy - 16, 32, 32); }
    requestAnimationFrame(quadro);
  };
  quadro();
}
function texto2(g, t, x, y, cor, tam) { g.font = `600 ${tam || 10}px "Pixelify Sans", sans-serif`; g.textAlign = "center"; g.lineWidth = 3; g.strokeStyle = "#1d2433"; g.strokeText(t, x, y); g.fillStyle = cor; g.fillText(t, x, y); }
const ABRIR = {
  trocas: () => painelTrocas(),
  ranking: () => painelRanking(),
  personagem: () => abrirCriacao(true),
  mochila: () => painelMochila(),
  perfil: () => painelPerfil(eu),
  dex: () => painelDex(),
  fitas: () => painelFitas(),
  rota: () => painelRota(),
  correio: () => painelCorreio("entrada"),
  passe: () => painelPasse(),
  mercado: () => { itemAberto = null; painelMercado("comprar"); },
  time: () => painelCentro(),
  mundo: () => { abrirPainel("Mapa-múndi", `<div class="estrela"><img src="mapas/mapa-mundi-estrela.png" alt="Mapa da ilha em forma de estrela">${ROTULOS_MUNDO.map(([n, x, y, k]) => `<span class="${k}" style="left:${x}%;top:${y}%">${n}</span>`).join("")}<i class="aqui" style="left:50%;top:50.5%"></i></div><div class="mundo" style="margin-top:10px">${MUNDO.map(([n, d, a]) => `<div class="${a ? "aqui" : ""}"><b>${n}</b>${a ? d : d + "<br>em breve"}</div>`).join("")}</div>`); },
  ajuda: () => abrirPainel("Como jogar", `<div class="lista"><div><span>Andar</span><b>clique no chão · WASD ou setas</b></div><div><span>Achar Pokémon</span><b>ande no mato alto das rotas</b></div><div><span>Pescar</span><b>clique na água de uma rota</b></div><div><span>Batalhar e capturar</span><b>Lutar para enfraquecer, Bolsa para jogar a bola</b></div><div><span>Ver alguém</span><b>clique na pessoa</b></div><div><span>Curar e trocar o time</span><b>Centro Pokémon ou botão Time</b></div><div><span>Comprar</span><b>Loja (bolas, sementes, fundos)</b></div><div><span>Forjar bolas</span><b>forja do rancho e da caverna</b></div><div><span>Falar</span><b>Enter</b></div><div><span>Fechar janela</span><b>Esc</b></div></div>
    <h3>Nível de treinador</h3><p>Cada nível que seus Pokémon sobem dá XP para você (até o nível 100). Quanto maior o nível, mais fácil capturar e mais XP seus Pokémon ganham: +5% no começo, até +15% no nível 100.</p>
    <h3>Bolas de Johto</h3><div class="lista">${Object.entries(BOLAS).filter(([, b]) => b.johto).map(([n, b]) => `<div><span><img class="pb" src="${imgBola(n)}" alt=""> ${n}</span><b>${b.txt}</b></div>`).join("")}</div><div class="exemplo">Subs usam as bolas de Johto à vontade. Quem não é sub forja no rancho.</div>`)
};
document.querySelectorAll("[data-abre]").forEach((b) => (b.onclick = () => ABRIR[b.dataset.abre]()));


/* ================= RPG: time, batalha, captura, pesca, nível, perfil, Pokédex ================= */
// Rota 4: o cemitério (pisar nas lápides) só tem Fantasma; e mais Sombrios no mato à noite
if (ROTAS_POKE.rota4) {
  ROTAS_POKE.rota4.lapide = [["gastly", 26, 8, 14], ["duskull", 20, 8, 14], ["shuppet", 20, 8, 14], ["litwick", 14, 8, 14], ["misdreavus", 10, 9, 14], ["sandygast", 10, 8, 14], ["yamask", 12, 8, 14], ["haunter", 2, 25, 30], ["cofagrigus", 0.8, 34, 39], ["gengar", 0.3, 40, 45]];
  ROTAS_POKE.rota4.mato.push(["murkrow", 10, 7, 12], ["zorua", 6, 8, 12], ["nickit", 10, 6, 11]);
}
// Rota 1: o Helioptile (o lagarto elétrico de Kalos) só nasce no mato perto do poste caído
if (ROTAS_POKE.rota1) {
  const el = ROTAS_POKE.rota1.mato.filter((x) => x[0] === "helioptile" || x[0] === "heliolisk");
  ROTAS_POKE.rota1.mato = ROTAS_POKE.rota1.mato.filter((x) => !el.includes(x));
  ROTAS_POKE.rota1.eletrico = [["helioptile", 70, 3, 7], ["kecleon", 15, 3, 7], ...el.filter((x) => x[0] === "heliolisk")];
}
ROTAS_POKE.rancho = { nome: "Vila Rancho · laguinho", mato: [], agua: [["poliwag", 50, 5, 10], ["psyduck", 30, 5, 10], ["wooper", 20, 5, 10]] };
const TIPOS_COR = { Normal: "#a8a77a", Fogo: "#ee8130", "Água": "#6390f0", Grama: "#7ac74c", "Elétrico": "#f7d02c", Gelo: "#96d9d6", Lutador: "#c22e28", Venenoso: "#a33ea1", Terra: "#e2bf65", Voador: "#a98ff3", "Psíquico": "#f95587", Inseto: "#a6b91a", Pedra: "#b6a136", Fantasma: "#735797", "Dragão": "#6f35fc", Sombrio: "#705746", "Aço": "#b7b7ce", Fada: "#d685ad" };
const EFIC = {   // atacante: [super efetivo, pouco efetivo, sem efeito]
  Normal: [[], ["Pedra", "Aço"], ["Fantasma"]], Fogo: [["Grama", "Gelo", "Inseto", "Aço"], ["Fogo", "Água", "Pedra", "Dragão"], []],
  "Água": [["Fogo", "Terra", "Pedra"], ["Água", "Grama", "Dragão"], []], Grama: [["Água", "Terra", "Pedra"], ["Fogo", "Grama", "Venenoso", "Voador", "Inseto", "Dragão", "Aço"], []],
  "Elétrico": [["Água", "Voador"], ["Elétrico", "Grama", "Dragão"], ["Terra"]], Gelo: [["Grama", "Terra", "Voador", "Dragão"], ["Fogo", "Água", "Gelo", "Aço"], []],
  Lutador: [["Normal", "Gelo", "Pedra", "Sombrio", "Aço"], ["Venenoso", "Voador", "Psíquico", "Inseto", "Fada"], ["Fantasma"]], Venenoso: [["Grama", "Fada"], ["Venenoso", "Terra", "Pedra", "Fantasma"], ["Aço"]],
  Terra: [["Fogo", "Elétrico", "Venenoso", "Pedra", "Aço"], ["Grama", "Inseto"], ["Voador"]], Voador: [["Grama", "Lutador", "Inseto"], ["Elétrico", "Pedra", "Aço"], []],
  "Psíquico": [["Lutador", "Venenoso"], ["Psíquico", "Aço"], ["Sombrio"]], Inseto: [["Grama", "Psíquico", "Sombrio"], ["Fogo", "Lutador", "Venenoso", "Voador", "Fantasma", "Aço", "Fada"], []],
  Pedra: [["Fogo", "Gelo", "Voador", "Inseto"], ["Lutador", "Terra", "Aço"], []], Fantasma: [["Psíquico", "Fantasma"], ["Sombrio"], ["Normal"]],
  "Dragão": [["Dragão"], ["Aço"], ["Fada"]], Sombrio: [["Psíquico", "Fantasma"], ["Lutador", "Sombrio", "Fada"], []],
  "Aço": [["Gelo", "Pedra", "Fada"], ["Fogo", "Água", "Elétrico", "Aço"], []], Fada: [["Lutador", "Dragão", "Sombrio"], ["Fogo", "Venenoso", "Aço"], []]
};
function efic(tipo, alvo) { let m = 1; const [s, p, i] = EFIC[tipo]; for (const t of alvo) m *= i.includes(t) ? 0 : s.includes(t) ? 2 : p.includes(t) ? 0.5 : 1; return m; }
const GOLPES = {
  Normal: [["Investida", 40], ["Golpe Rápido", 55]], Fogo: [["Brasa", 40], ["Lança-chamas", 80]], "Água": [["Jato d'Água", 40], ["Hidro Pulso", 75]],
  Grama: [["Folha Navalha", 45], ["Bomba de Semente", 80]], "Elétrico": [["Choque do Trovão", 40], ["Faísca", 70]], Gelo: [["Neve em Pó", 40], ["Raio de Gelo", 80]],
  Lutador: [["Golpe de Karatê", 50], ["Soco Dinâmico", 80]], Venenoso: [["Ferrão Venenoso", 40], ["Bomba de Lodo", 80]], Terra: [["Tapa de Lama", 40], ["Escavar", 80]],
  Voador: [["Bicada", 40], ["Ataque Aéreo", 70]], "Psíquico": [["Confusão", 50], ["Psíquico", 80]], Inseto: [["Picada", 40], ["Tesoura X", 70]],
  Pedra: [["Lançar Rochas", 50], ["Deslize de Pedras", 75]], Fantasma: [["Lambida", 40], ["Bola Sombria", 80]], "Dragão": [["Fúria do Dragão", 50], ["Pulso do Dragão", 80]],
  Sombrio: [["Mordida", 50], ["Triturar", 80]], "Aço": [["Garra de Metal", 50], ["Cabeça de Ferro", 80]], Fada: [["Voz Encantadora", 40], ["Brilho Mágico", 80]]
};
function golpesDe(p) {          // todo Pokémon tem 4 golpes
  const t = POKES[p.k].tipos.filter((x) => x !== "Normal"), g = [];
  for (const ty of t) for (const [n, pod] of GOLPES[ty]) g.push([n, pod, ty]);
  const extras = [["Investida", 40, "Normal"], ["Golpe Rápido", 55, "Normal"], ["Pancada Corporal", 85, "Normal"], ["Mordida", 60, "Sombrio"]];
  for (const x of extras) if (g.length < 4) g.push(x);
  return g.slice(0, 4);
}
const APRICORNS = ["vermelha", "azul", "amarela", "verde", "rosa", "preta", "branca"];
const BOLAS = {
  "Poké Ball": { img: "poke", m: 1, txt: "A bola de sempre." },
  "Great Ball": { img: "great", m: 1.5, txt: "1,5x mais chance." },
  "Ultra Ball": { img: "ultra", m: 2, txt: "2x mais chance." },
  "Level Ball": { img: "level", johto: "vermelha", txt: "2x se o seu Pokémon tem nível maior que o selvagem.", f: (b) => (b.meu.nv > b.sel.nv ? 2 : 1) },
  "Lure Ball": { img: "lure", johto: "azul", txt: "2x em Pokémon fisgado na pesca.", f: (b) => (b.origem === "pesca" ? 2 : 1) },
  "Moon Ball": { img: "moon", johto: "amarela", txt: "2x à noite e contra Fada ou Psíquico.", f: (b) => (periodo() === "noite" || POKES[b.sel.k].tipos.some((t) => t === "Fada" || t === "Psíquico") ? 2 : 1) },
  "Friend Ball": { img: "friend", johto: "verde", txt: "Chance normal, mas quem entra nela ganha +10% de XP para sempre.", f: () => 1 },
  "Love Ball": { img: "love", johto: "rosa", txt: "2x se for da mesma família do seu Pokémon em campo.", f: (b) => (familia(b.sel.k) === familia(b.meu.k) ? 2 : 1) },
  "Heavy Ball": { img: "heavy", johto: "preta", txt: "1,5x contra Pedra, Aço e Terra.", f: (b) => (POKES[b.sel.k].tipos.some((t) => ["Pedra", "Aço", "Terra"].includes(t)) ? 1.5 : 1) },
  // compradas na live com pontos do canal (vêm da mochila da live pela sincronia; gastar aqui gasta lá)
  "Master Ball": { img: "master", live: 1, m: 255, txt: "Nunca falha." },
  "Quick Ball": { img: "quick", live: 1, txt: "5x se jogar nos primeiros 10 segundos da batalha.", f: (b) => (performance.now() - b.t0 < 10000 ? 5 : 1) },
  "Timer Ball": { img: "timer", live: 1, txt: "Quanto mais longa a batalha, mais forte (até 4x).", f: (b) => Math.min(4, 1 + (performance.now() - b.t0) / 15000) },
  "Repeat Ball": { img: "repeat", live: 1, txt: "3,5x se você já capturou essa espécie.", f: (b) => (conta.dex.pego[b.sel.k] ? 3.5 : 1) },
  "Nest Ball": { img: "nest", live: 1, txt: "3x em Pokémon que ainda não evoluíram.", f: (b) => (familia(b.sel.k) === b.sel.k ? 3 : 1) },
  "Net Ball": { img: "net", live: 1, txt: "3,5x em Água ou Inseto.", f: (b) => (POKES[b.sel.k].tipos.some((t) => t === "Água" || t === "Inseto") ? 3.5 : 1) },
  "Dive Ball": { img: "dive", live: 1, txt: "3,5x em Água.", f: (b) => (POKES[b.sel.k].tipos.includes("Água") ? 3.5 : 1) },
  "Dusk Ball": { img: "dusk", live: 1, txt: "3x de noite.", f: () => (periodo() === "noite" ? 3 : 1) },
  "Dream Ball": { img: "dream", live: 1, txt: "4x em Psíquico ou Fada (na live também).", f: (b) => (POKES[b.sel.k].tipos.some((t) => t === "Psíquico" || t === "Fada") ? 4 : 1) },
  "Beast Ball": { img: "beast", live: 1, m: 0.1, txt: "Feita para Ultra Beasts: nos outros é bem fraca." },
  "Safari Ball": { img: "safari", live: 1, m: 1.5, txt: "1,5x a chance." },
  "Sport Ball": { img: "sport", live: 1, m: 1.5, txt: "1,5x a chance." },
  "Luxury Ball": { img: "luxury", live: 1, m: 1, txt: "Chance normal (na live vale 2 pontos para a equipe)." },
  "Heal Ball": { img: "heal", live: 1, m: 1, txt: "Chance normal; o Pokémon chega curado." },
  "Cherish Ball": { img: "cherish", live: 1, m: 1, txt: "Chance normal. Bola de colecionador." },
  "Premier Ball": { img: "premier", m: 1, txt: "A bola do Passe do Sub. Chance igual à da Poké Ball, mas com o charme vermelho." },
  "Fast Ball": { img: "fast", johto: "branca", txt: "2x contra Elétrico e Voador.", f: (b) => (POKES[b.sel.k].tipos.some((t) => t === "Elétrico" || t === "Voador") ? 2 : 1) }
};
/* mochila da live: { great: 2, master: 1 } (id do overlay). Com o servidor, gastar no jogo gasta na live também */
function idLive(n) { return n.replace(/ Ball$/, "").toLowerCase(); }
function mochilaLive() { return (ON.estado && ON.estado.mochila) || (LIVE.eu && LIVE.eu.b) || {}; }
function qtdLive(n) { return 0; }   // as bolas da live agora entram direto na mochila (inventário unificado)
function imgBola(n) { return "bolas/" + (BOLAS[n] || BOLAS["Poké Ball"]).img + "-ball.png"; }
function familia(k) { let f = k; for (let i = 0; i < 3; i++) { const pai = Object.keys(POKES).find((q) => POKES[q].evo.some(([e]) => e === f)); if (!pai) break; f = pai; } return f; }

/* ---------- Pokémon da conta ---------- */
/* status como na live: 6 IVs (0 a 31), Força = soma / 186, natureza */
const NATUREZAS = ["Hardy", "Lonely", "Brave", "Adamant", "Naughty", "Bold", "Docile", "Relaxed", "Impish", "Lax", "Timid", "Hasty", "Serious", "Jolly", "Naive", "Modest", "Mild", "Quiet", "Bashful", "Rash", "Calm", "Gentle", "Sassy", "Careful", "Quirky"];
const NOMES_ST = ["PS", "Ataque", "Defesa", "Atq. Esp.", "Def. Esp.", "Velocidade"];
function novoIV() { return Array.from({ length: 6 }, () => Math.floor(Math.random() * 32)); }
function forcaIV(iv) { return Math.round(((iv || []).reduce((a, b) => a + b, 0) / 186) * 100); }
function notaForca(f) { return f >= 100 ? "Perfeito ✦" : f >= 90 ? "Incrível" : f >= 75 ? "Ótimo" : f >= 50 ? "Bom" : f >= 25 ? "Razoável" : "Fraco"; }
function corForca(f) { return f >= 90 ? "#ffd84a" : f >= 75 ? "#6fe08a" : f >= 50 ? "#7fc4ff" : f >= 25 ? "#c9b6ff" : "#ff8a8a"; }
function ivDe(p, i) { return p.iv ? p.iv[i] : 15; }
function hpMax(p) { return Math.floor((2 * POKES[p.k].st[0] + ivDe(p, 0)) * p.nv / 100) + p.nv + 10; }
function stat(p, i) { return Math.floor((2 * POKES[p.k].st[i] + ivDe(p, i)) * p.nv / 100) + 5; }
/* raridade pela taxa de captura da espécie (+ evoluções valem mais) */
const RARIDADES = [["Comum", "#a9b4c8"], ["Incomum", "#6fe08a"], ["Rara", "#7fc4ff"], ["Muito rara", "#c98bff"], ["Raríssima", "#ffd84a"]];
function raridade(k) { const c = POKES[k].cap || 120; let r = c >= 190 ? 0 : c >= 120 ? 1 : c >= 75 ? 2 : c >= 30 ? 3 : 4; r = Math.min(4, r + (estagio(k) - 1)); return r; }
function chipRaridade(k) { const [n, c] = RARIDADES[raridade(k)]; return `<span class="chip rar" style="--c:${c}">${n}</span>`; }
function valorSugerido(p) { const base = [120, 260, 600, 1400, 4000][raridade(p.k)], f = forcaIV(p.iv);
  return Math.round(base * (1 + p.nv / 25) * (0.5 + 2.5 * (f / 100) ** 2) * (p.shiny ? 10 : 1) / 10) * 10; }
function xpPara(nv) { return Math.max(8, Math.round(((nv + 1) ** 3 - nv ** 3) * 0.8)); }
function sortearSexo(k) { const g = POKES[k].gen; return g == null || g < 0 ? "" : Math.random() * 8 < g ? "f" : "m"; }
function sortearHab(k) { const h = POKES[k].hab || [], n = h.filter((x) => !x[1]), o = h.filter((x) => x[1]); if (o.length && Math.random() < 0.05) return o[0][0]; return n.length ? n[Math.random() * n.length | 0][0] : ""; }
function novoPoke(k, nv, extra) { conta.seq = (conta.seq || 0) + 1; const p = { uid: conta.seq, k, nv, xp: 0, shiny: false, ap: "", bola: "Poké Ball", iv: novoIV(), n: Math.random() * 25 | 0, sx: sortearSexo(k), hab: sortearHab(k), ...extra }; if (!p.iv) p.iv = novoIV(); p.hp = hpMax(p); return p; }
const simbSexo = (p) => (p.sx === "m" ? '<span class="sx m">♂</span>' : p.sx === "f" ? '<span class="sx f">♀</span>' : "");
function pokeUid(u) { return conta.pokes.find((p) => p.uid === u); }
function nomePoke(p) { return p.ap || POKES[p.k].nome; }
function timeLista() { return conta.time.map(pokeUid).filter(Boolean); }
function sincronizarParceiro() { const t = timeLista(); if (t.length) conta.parceiro = t[0].k; if (eu) eu.parceiro = conta.parceiro; if (eu) eu.time = timeLista().map((p) => [p.k, p.nv]); }
function limparBrindes(soLocais) {   // tira os Pokémon de brinde que contas antigas ganhavam (uid 2 a 6): agora é só o inicial
  if (conta.limpouBrinde || !conta.pokes) return false;
  const sai = new Set(conta.pokes.filter((p) => p.uid >= 2 && p.uid <= 6 && (!p.origem || p.origem === "Camaleão Online") && (!soLocais || !p.lk)).map((p) => p.uid));
  if (sai.size) { conta.pokes = conta.pokes.filter((p) => !sai.has(p.uid)); conta.time = (conta.time || []).filter((u) => !sai.has(u)); const d = conta.daycare || {}; for (const q of ["a", "b", "ninho"]) if (sai.has(d[q])) delete d[q]; }
  if (!soLocais) conta.limpouBrinde = 1; return sai.size > 0;
}
function prepararConta() {
  for (const p of conta.pokes || []) { if (!p.iv) { p.iv = novoIV(); p.hp = Math.min(p.hp, hpMax(p)); } if (p.n == null) p.n = Math.random() * 25 | 0; if (p.sx == null) p.sx = sortearSexo(p.k); if (p.hab == null) p.hab = sortearHab(p.k); }   // os de antes ganham IV e natureza (uma vez só)
  if (!conta.pokes) {
    conta.pokes = []; conta.time = [];
    const ini = novoPoke(conta.parceiro || "rowlet", 6, { bola: "Poké Ball" }); conta.pokes.push(ini); conta.time.push(ini.uid);
    conta.iniDado = 1; conta.limpouBrinde = 1;   // só o inicial escolhido: o resto se captura (aqui ou na live)
  }
  limparBrindes(true); if (conta.time && !conta.time.length && conta.pokes.length) conta.time.push(conta.pokes[0].uid);
  conta.nivel = conta.nivel || 1; conta.xpT = conta.xpT || 0;
  conta.dex = conta.dex || { visto: {}, pego: {} };
  for (const p of conta.pokes) { conta.dex.visto[p.k] = 1; conta.dex.pego[p.k] = 1; }
  conta.perfil = conta.perfil || { de: "", genero: "", fc: "", sobre: "" };
  conta.fundos = conta.fundos || ["classico"]; conta.fundo = conta.fundo || "classico";
  conta.sub = !!conta.sub;
  conta.mochila = conta.mochila || {};
  if (!conta.mochila["Vara Velha"]) conta.mochila["Vara Velha"] = 1;
  for (const [k, v] of [["Poké Ball", 10], ["Great Ball", 3]]) if (conta.mochila[k] == null) conta.mochila[k] = v;
  if (conta.estacoes) for (const id in conta.estacoes) if (conta.estacoes[id].box != null) delete conta.estacoes[id];   // formato antigo
  sincronizarParceiro(); salvar();
}

/* ---------- nível do treinador ---------- */
/* nível de treinador até 999: até o 100 é tranquilo; depois fica bem mais difícil (o 999 leva anos jogando muito) */
const NIVEL_MAX = 999;
function xpTreinadorPara(nv) { return nv < 100 ? 20 + nv * 5 : Math.round(525 + 0.3 * Math.pow(nv - 100, 1.5)); }
function centenas() { return Math.max(0, Math.floor((conta.nivel || 1) / 100) - 1); }   // cada 100 níveis depois do 100 (200, 300... 900)
function limiteAnuncios() { const n = conta.nivel || 1; return n >= 100 ? 20 : n >= 50 ? 15 : 12; }
function bonusXp() { return (conta && conta.cartasEq ? buffCartas("xp") + buffCartas("kecleon") : 0) + 0.05 + (Math.min(100, conta.nivel) - 1) / 99 * 0.10 + centenas() * 0.02 + (conta.cartas && albumCompleto() ? 0.05 : 0) + (amuletoAtivo() ? 0.10 : 0); }           // 5% no nível 1 até 15% no 100
function bonusCaptura() { return 1 + Math.min(100, conta.nivel) / 400 + centenas() * 0.02 + buffCartas("captura"); }   // +2% a cada 100 níveis depois do 100                      // até +25% de chance no 100
function ganharXpTreinador(q, msgs) {
  if (conta.nivel >= NIVEL_MAX) return;
  conta.xpT += q;
  while (conta.nivel < NIVEL_MAX && conta.xpT >= xpTreinadorPara(conta.nivel)) { conta.xpT -= xpTreinadorPara(conta.nivel); conta.nivel++; msgs.push("Você subiu para o nível " + conta.nivel + " de treinador!"); if (eu) { eu.subiuAte = performance.now() + 2600; eu.subiuNv = conta.nivel; } }
  atualizarInfo();
}
function darXp(p, base, msgs, batalha) {
  let q = Math.round((base * (1 + bonusXp()) + (batalha ? xpExtra30() : 0)) * (p.bola === "Friend Ball" ? 1.1 : 1) * (fimDeSemana() ? 2 : 1));   // fim de semana: XP em dobro · cartas 30 anos: XP extra por batalha
  msgs.push(nomePoke(p) + " ganhou " + q + " de XP.");
  while (q > 0 && p.nv < 100) {
    const falta = xpPara(p.nv) - p.xp;
    if (q >= falta) {
      q -= falta; p.xp = 0; const hpAntes = hpMax(p); p.nv++; somarAmzP(p, 2); p.hp = Math.min(hpMax(p), p.hp + hpMax(p) - hpAntes);
      msgs.push(nomePoke(p) + " subiu para o nível " + p.nv + "!"); ganharXpTreinador(10, msgs);
      const ev = POKES[p.k].evo.find(([, nv]) => p.nv >= nv);
      if (ev) { const antes = nomePoke(p); p.k = ev[0]; conta.dex.visto[p.k] = conta.dex.pego[p.k] = 1; msgs.push("O quê? " + antes + " evoluiu para " + POKES[p.k].nome + "!"); }
    } else { p.xp += q; q = 0; }
  }
  sincronizarParceiro();
}

/* ---------- encontros ---------- */
/* horário dos Pokémon (relógio de verdade): Fantasma e Sombrio só de noite; Inseto só de dia; o resto, sempre */
function horarioDe(k) { const t = POKES[k].tipos; return t.some((x) => x === "Fantasma" || x === "Sombrio") ? "noite" : t.includes("Inseto") ? "dia" : "sempre"; }
function horaAgora() { return periodo() === "noite" ? "noite" : "dia"; }
function disponiveis(lista) { const h = horaAgora(), l = lista.filter(([k]) => { const x = horarioDe(k); return x === "sempre" || x === h; }); return l.length ? l : lista; }
function sortearRota(lista) { return sortearPeso(disponiveis(lista)); }
function fimDeSemana() { const d = new Date().getDay(); return d === 0 || d === 6; }
function sortearPeso(lista) { let tot = lista.reduce((s, x) => s + x[1], 0), r = Math.random() * tot; for (const x of lista) { if ((r -= x[1]) < 0) return x; } return lista[0]; }
let semEncontroAte = 0, ultimoTile = "";
function checarMato() {
  if (bat || !eu || trocando) return;
  const tx = Math.floor(eu.x / T), ty = Math.floor(eu.y / T), chave = tx + "," + ty;
  if (chave === ultimoTile) return; ultimoTile = chave;
  const tab = ROTAS_POKE[mapaAtual]; if (!tab || !capim[ty * MW + tx] || performance.now() < semEncontroAte) return;
  if (capim[ty * MW + tx] === 3 && tab.eletrico) {   // mato do poste caído (fios soltando faísca)
    if (Math.random() < 0.16) { const [k, , a, b] = sortearRota(tab.eletrico); iniciarBatalha(k, a + (Math.random() * (b - a + 1) | 0), "mato"); } return; }
  if (capim[ty * MW + tx] === 2 && tab.lapide) {   // lápide do cemitério: fantasma, de dia ou de noite
    if (Math.random() < 0.3) { const [k, , a, b] = sortearPeso(tab.lapide); iniciarBatalha(k, a + (Math.random() * (b - a + 1) | 0), "mato"); } return; }
  if (Math.random() < 0.14) { const [k, , a, b] = sortearRota(tab.mato); iniciarBatalha(k, a + (Math.random() * (b - a + 1) | 0), "mato"); }
}

/* ---------- tela de batalha ---------- */
let bat = null;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
/* Evento de Natal: de 24 a 26 de dezembro o Stantler aparece bem mais em todos os matinhos, com Força de 80% a 100% e 2% de shiny */
function eventoNatal() { const d = new Date(); return (d.getMonth() === 11 && d.getDate() >= 24 && d.getDate() <= 26) || modoNatalTeste; }
let modoNatalTeste = false;
function ivNaFaixa(min, max) { const alvo = Math.round((min + Math.random() * (max - min)) / 100 * 186), iv = [0, 0, 0, 0, 0, 0]; let falta = alvo; while (falta > 0) { const i = Math.random() * 6 | 0; if (iv[i] < 31) { iv[i]++; falta--; } } return iv; }
// Stantler e Jynx: bem mais comuns; Delibird: bem mais raro. Todos com Força de 80% a 100% e 2% de shiny
function talvezNatal(k, nv, origem) {
  if (origem !== "mato" || !eventoNatal() || Math.random() >= 0.35) return null;
  const r = Math.random(), qual = r < 0.46 ? "stantler" : r < 0.92 ? "jynx" : "delibird";
  return { k: qual, nv: Math.max(8, nv + 4), iv: ivNaFaixa(80, 100), shiny: Math.random() < 0.02 };
}
function iniciarBatalha(k, nv, origem, treinador) {
  { const n = !treinador && talvezNatal(k, nv, origem); if (n) { k = n.k; nv = n.nv; treinador = null; iniciarBatalha.extra = n; } else iniciarBatalha.extra = null; }
  // selvagens se adaptam ao seu time: nunca passam de 2 níveis acima do seu Pokémon mais forte
  if (!treinador && (origem === "mato" || origem === "pesca") && !(iniciarBatalha.extra)) { const ref = Math.max(1, ...timeLista().map((p) => p.nv || 1)); nv = Math.max(2, Math.min(nv, ref + 2)); }
  const meu = timeLista().find((p) => p.hp > 0);
  if (!meu) { toast("Seu time está sem energia. Cure no Centro Pokémon da Scarlet Town."); semEncontroAte = performance.now() + 4000; return; }
  const sel = { k, nv, iv: novoIV(), shiny: treinador && treinador.shiny != null ? treinador.shiny : Math.random() < 1 / 256 };
  if (iniciarBatalha.extra) { sel.iv = iniciarBatalha.extra.iv; sel.shiny = iniciarBatalha.extra.shiny; } sel.hp = hpMax(sel);
  conta.dex.visto[k] = 1; salvar();
  bat = { sel, meu, origem, treinador, ocupado: true, t0: performance.now() };
  if (origem === "pesca") diario().pescas++;
  eu.rota = []; teclas.clear(); eu.batalhando = true; acaoPendente = null;
  const tema = origem === "pesca" ? "agua" : ["rota5", "rota4", "caverna"].includes(mapaAtual) || POKES[k].tipos.some((t) => t === "Pedra" || t === "Terra") ? "pedra" : "grama";
  transicaoBatalha(tema, () => abrirTelaBatalha(k, sel, origem));
}
/* transição antes da batalha: dois flashes, riscos que fecham a tela e partículas do lugar (bolhas, grama ou pedras) */
function transicaoBatalha(tema, pronto) {
  const c = $("trans"), g = c.getContext("2d"), W = (c.width = innerWidth), H = (c.height = innerHeight), t0 = performance.now(), DUR = 1050;
  c.classList.remove("oculto"); c.style.opacity = 1;
  const cor = { agua: ["#bfe9ff", "#4fa8f0", "#1d4f9e"], grama: ["#b8f07a", "#4caf50", "#2a6e2e"], pedra: ["#d8c9a8", "#9a8a6a", "#5a4e3c"] }[tema];
  const parts = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: H + Math.random() * H * 0.6, v: 0.5 + Math.random() * 1.2, r: 4 + Math.random() * (tema === "pedra" ? 18 : 14), a: Math.random() * 6.28, w: (Math.random() - 0.5) * 0.08, d: Math.random() }));
  const riscos = Array.from({ length: 18 }, (_, i) => ({ y: (i + Math.random() * 0.6) / 18 * H, atraso: Math.random() * 0.25, esq: i % 2 === 0 }));
  let fez = false;
  function quadro(agora) {
    const p = (agora - t0) / DUR; g.clearRect(0, 0, W, H);
    if (p < 0.22) { const f = Math.floor(p / 0.055) % 2; g.fillStyle = f ? "rgba(255,255,255,.85)" : "rgba(0,0,0,.25)"; g.fillRect(0, 0, W, H); }   // flashes
    else {
      const q = (p - 0.22) / 0.78;
      // riscos: faixas que entram dos lados e fecham a tela
      for (const r of riscos) { const k = Math.min(1, Math.max(0, (q - r.atraso) / 0.6)), e = k * k * (3 - 2 * k), w = e * W * 1.05, h = H / 18 + 2;
        g.fillStyle = "#0c0a24"; if (r.esq) g.fillRect(0, r.y - 1, w, h); else g.fillRect(W - w, r.y - 1, w, h);
        g.fillStyle = cor[1]; if (r.esq) g.fillRect(w - 10, r.y - 1, 10, h); else g.fillRect(W - w, r.y - 1, 10, h); }
      // partículas do lugar subindo pela tela
      for (const o of parts) {
        const y = o.y - q * H * 1.5 * o.v, x = o.x + Math.sin(q * 8 + o.d * 6) * 18; if (y < -40) continue; o.a += o.w;
        g.save(); g.translate(x, y); g.rotate(o.a);
        if (tema === "agua") { g.strokeStyle = cor[0]; g.lineWidth = 2; g.fillStyle = "rgba(191,233,255,.25)"; g.beginPath(); g.arc(0, 0, o.r, 0, 6.28); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.fillRect(-o.r * 0.45, -o.r * 0.5, o.r * 0.3, o.r * 0.3); }
        else if (tema === "grama") { g.fillStyle = cor[(o.d * 3) | 0]; g.beginPath(); g.moveTo(0, -o.r * 1.6); g.quadraticCurveTo(o.r * 0.6, 0, 0, o.r * 0.8); g.quadraticCurveTo(-o.r * 0.6, 0, 0, -o.r * 1.6); g.fill(); g.strokeStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.moveTo(0, -o.r * 1.2); g.lineTo(0, o.r * 0.6); g.stroke(); }
        else { g.fillStyle = cor[(o.d * 3) | 0]; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28, rr = o.r * (0.7 + ((k * 7 + o.d * 10) % 3) * 0.15); g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.fillStyle = "rgba(255,255,255,.3)"; g.fillRect(-o.r * 0.4, -o.r * 0.4, o.r * 0.35, o.r * 0.25); }
        g.restore();
      }
    }
    if (p < 1) requestAnimationFrame(quadro);
    else if (!fez) { fez = true; pronto(); c.style.opacity = 0; setTimeout(() => c.classList.add("oculto"), 320); }
  }
  requestAnimationFrame(quadro);
}
function abrirTelaBatalha(k, sel, origem) {
  if (!bat) return; bat.ocupado = false;
  $("batalha").classList.remove("oculto"); $("batalha").classList.toggle("noite", periodo() === "noite"); $("batalha").style.setProperty("--mapa", `url(${MAPAS[mapaAtual].img})`); $("batalha").dataset.lugar = origem;
  atualizarBat(); menuBat("raiz");
  falaBat(bat.treinador ? bat.treinador.nome + " mandou " + POKES[k].nome + (sel.shiny ? " brilhante" : "") + " (Nv " + sel.nv + ")!" : (sel.shiny ? "Um " + POKES[k].nome + " brilhante" : "Um " + POKES[k].nome + " selvagem") + " apareceu!");
  if (bat.treinador) $("bMenu").querySelector("[data-b=fugir]").textContent = "Desistir";
}
function barraHp(p) { const f = Math.max(0, p.hp / hpMax(p)); return `<div class="hp"><span>HP</span><i style="width:${(f * 100).toFixed(1)}%;background:${f > 0.5 ? "#4ed36a" : f > 0.2 ? "#f3c63a" : "#e8533e"}"></i></div>`; }
function caixaBat(p, meu) {
  const pk = POKES[p.k];
  return `<div class="topo"><b>${esc(meu ? nomePoke(p) : pk.nome)}</b>${p.shiny ? '<span class="shiny">★</span>' : ""}<span>Nv ${p.nv}</span></div>${barraHp(p)}
    ${meu ? `<div class="num">${Math.max(0, p.hp)}/${hpMax(p)}</div><div class="xp"><i style="width:${(p.xp / xpPara(p.nv) * 100).toFixed(0)}%"></i></div>` : `<div class="tipos">${pk.tipos.map((t) => `<em style="background:${TIPOS_COR[t]}">${t}</em>`).join("")}${conta.dex.pego[p.k] ? ' <img src="bolas/poke-ball.png" alt="já capturado" title="Você já tem">' : ""}</div>`}`;
}
function atualizarBat() { if (!bat) return; $("bCaixaSel").innerHTML = caixaBat(bat.sel, false); $("bCaixaMeu").innerHTML = caixaBat(bat.meu, true); }
function falaBat(t) { $("bMsg").textContent = t; }
async function falas(lista, ms = 1100) { for (const t of lista) { falaBat(t); await espera(ms); } }
function menuBat(qual) {
  const m = $("bMenu"); if (!bat) return;
  if (qual === "raiz") m.innerHTML = `<button class="btn verm" data-b="lutar">Lutar</button><button class="btn amar" data-b="bolsa">Bolsa</button><button class="btn verde" data-b="poke">Pokémon</button><button class="btn azul" data-b="fugir">${bat.treinador ? "Desistir" : "Fugir"}</button>`;
  else if (qual === "lutar") m.innerHTML = golpesDe(bat.meu).map((g, i) => `<button class="btn golpe" data-g="${i}" style="--c:${TIPOS_COR[g[2]]}"><b>${esc(g[0])}</b><small>${g[2]} · poder ${g[1]}</small></button>`).join("") + `<button class="btn voltar" data-b="raiz">Voltar</button>`;
  else if (qual === "bolsa") {
    const tem = Object.keys(BOLAS).filter((n) => (conta.mochila[n] || 0) > 0 || (conta.sub && BOLAS[n].johto)), daLive = Object.keys(BOLAS).filter((n) => qtdLive(n) > 0);
    m.innerHTML = (tem.length || daLive.length ? tem.map((n) => { const ilim = conta.sub && BOLAS[n].johto; return `<button class="btn bola" data-bola="${esc(n)}" title="${esc(BOLAS[n].txt)}"><img src="${imgBola(n)}" alt=""><b>${n}</b><small>${ilim ? "sub · infinita" : "x" + conta.mochila[n]}</small></button>`; }).join("")
      + daLive.map((n) => `<button class="btn bola live" data-bola="${esc(n)}" data-live="1" title="${esc(BOLAS[n].txt)}"><img src="${imgBola(n)}" alt=""><b>${n}</b><small>da live · x${qtdLive(n)}</small></button>`).join("") : `<div class="vazio">Sem Pokébolas. Compre na Loja ou forje no rancho.</div>`) + `<button class="btn voltar" data-b="raiz">Voltar</button>`;
  } else if (qual === "poke") m.innerHTML = timeLista().map((p) => `<button class="btn bola" data-troca="${p.uid}" ${p === bat.meu || p.hp <= 0 ? "disabled" : ""}><span class="spr" style="${estiloSprite(p.k, 0.7)}"></span><b>${esc(nomePoke(p))}</b><small>Nv ${p.nv} · ${Math.max(0, p.hp)}/${hpMax(p)}</small></button>`).join("") + `<button class="btn voltar" data-b="raiz">Voltar</button>`;
}
$("bMenu").addEventListener("click", async (e) => {
  if (!bat || bat.ocupado) return;
  const b = e.target.closest("button"); if (!b || b.disabled) return;
  if (b.dataset.b === "fugir") { bat.ocupado = true; await falas([bat.treinador ? "Você desistiu da batalha." : "Você fugiu em segurança!"], 800); fimBatalha(); return; }
  if (b.dataset.b) { menuBat(b.dataset.b); return; }
  if (b.dataset.g != null) return turno({ golpe: golpesDe(bat.meu)[+b.dataset.g] });
  if (b.dataset.bola) { if (bat.treinador) { falaBat("Não dá para capturar o Pokémon de outro treinador!"); return; } return turno({ bola: b.dataset.bola, live: b.dataset.live === "1" }); }
  if (b.dataset.troca) return turno({ troca: +b.dataset.troca });
});
function dano(at, df, g) {
  const A = Math.max(stat(at, 1), stat(at, 3)), D = (stat(df, 2) + stat(df, 4)) / 2, e = efic(g[2], POKES[df.k].tipos);
  const crit = Math.random() < 1 / 16;
  const item = (at.item && TIPO_DO_ITEM[at.item] === g[2] ? 1.2 : 1) * (at.uid && pokeUid(at.uid) === at ? 1 + buffCartas("dano", g[2]) : 1);   // item de equipar do tipo do golpe: +20%
  return [Math.max(e ? 1 : 0, Math.floor(((2 * at.nv / 5 + 2) * g[1] * A / D / 50 + 2) * e * item * (POKES[at.k].tipos.includes(g[2]) ? 1.5 : 1) * (0.85 + Math.random() * 0.15) * (crit ? 1.5 : 1))), e, crit];
}
async function atacar(at, df, g, meuLado) {
  const nomeAt = meuLado ? nomePoke(at) : POKES[at.k].nome + (bat.treinador ? " do " + bat.treinador.nome : " selvagem");
  falaBat(nomeAt + " usou " + g[0] + "!");
  const el = $(meuLado ? "bSpMeu" : "bSpSel"); el.classList.remove("ataca"); void el.offsetWidth; el.classList.add("ataca");
  await espera(650);
  const [d, e, crit] = dano(at, df, g); df.hp = Math.max(0, df.hp - d);
  const alvo = $(meuLado ? "bSpSel" : "bSpMeu"); alvo.classList.remove("leva"); void alvo.offsetWidth; if (d) alvo.classList.add("leva");
  atualizarBat(); await espera(500);
  const ex = []; if (crit) ex.push("Um golpe crítico!"); if (e > 1) ex.push("É super efetivo!"); else if (e === 0) ex.push("Não teve efeito..."); else if (e < 1) ex.push("Não é muito efetivo...");
  if (ex.length) await falas(ex, 900);
}
function golpeSelvagem() { const g = golpesDe(bat.sel); return g[Math.random() * g.length | 0]; }
async function turno(acao) {
  bat.ocupado = true; $("bMenu").classList.add("trava");
  const { sel } = bat;
  if (acao.troca) {
    const novo = pokeUid(acao.troca); await falas(["Volte, " + nomePoke(bat.meu) + "!"], 700); bat.meu = novo; desenharBat(true); atualizarBat(); await falas(["Vai, " + nomePoke(novo) + "!"], 800);
    await atacar(sel, bat.meu, golpeSelvagem(), false); return depoisDoTurno();
  }
  if (acao.bola) return jogarBola(acao.bola, acao.live);
  const meuPrimeiro = stat(bat.meu, 5) >= stat(sel, 5);
  const ordem = meuPrimeiro ? [[bat.meu, sel, acao.golpe, true], [sel, bat.meu, golpeSelvagem(), false]] : [[sel, bat.meu, golpeSelvagem(), false], [bat.meu, sel, acao.golpe, true]];
  for (const [a, d, g, m] of ordem) { if (a.hp <= 0 || d.hp <= 0) break; await atacar(a, d, g, m); if (d.hp <= 0) break; }
  return depoisDoTurno();
}
async function depoisDoTurno() {
  const { sel, meu } = bat;
  if (sel.hp <= 0) {
    const tr = bat.treinador; $("bSpSel").classList.add("desmaia"); await falas([POKES[sel.k].nome + (tr ? " do " + tr.nome : " selvagem") + " desmaiou!"], 900);
    if (!tr) { const dd = diario(); dd.derrotas[mapaAtual] = (dd.derrotas[mapaAtual] || 0) + 1; }
    const msgs = []; somarAmzP(meu, 1); darXp(meu, Math.round(POKES[sel.k].st.reduce((a, b) => a + b, 0) / 6 * sel.nv / 4), msgs, true);
    const drops = tr ? [] : sortearDrops(sel); for (const d of drops) conta.mochila[d] = (conta.mochila[d] || 0) + 1;
    if (!tr) { const g = Math.round(sel.nv * 6 * (1 + buffCartas("dinheiro"))); conta.dinheiro += g; msgs.push("Você ganhou " + g + " ₽."); atualizarInfo(); }
    let carta = null; if (!tr && Math.random() < cartaChance(sel)) { carta = sel.k; setTimeout(() => anunciar({ tipo: "carta", k: sel.k, nome: conta.nick }, true), 1500); const nova = darCarta(sel.k); msgs.push(POKES[sel.k].nome + " deixou cair a carta dele!" + (nova ? " (nova no álbum)" : "")); }
    if (drops.length) msgs.push(POKES[sel.k].nome + " deixou cair: " + drops.join(", ") + ".");
    salvar();
    atualizarBat(); await falas(msgs, 1000); fimBatalha();
    if (drops.length || carta) recebido([...agrupar(drops), ...(carta ? [{ nome: "Carta de " + POKES[carta].nome, q: 1, carta: carta }] : [])], "drop de " + POKES[sel.k].nome + " selvagem", "Drop!"); if (tr && tr.npc) { premioNatal.sh = !!sel.shiny; (tr.npc.tipo === "rosa" ? escolherTrocaRosa(tr.npc) : premioNatal(tr.npc)); } return;
  }
  if (meu.hp <= 0) {
    $("bSpMeu").classList.add("desmaia"); await falas([nomePoke(meu) + " desmaiou!"], 900);
    const prox = timeLista().find((p) => p.hp > 0);
    if (!prox) { await falas(["Você não tem mais Pokémon em condição de lutar...", "Você correu de volta e o time foi curado."], 1300); curarTime(); fimBatalha(); return; }
    bat.meu = prox; $("bSpMeu").classList.remove("desmaia"); desenharBat(true); atualizarBat(); await falas(["Vai, " + nomePoke(prox) + "!"], 900);
  }
  salvar(); bat.ocupado = false; $("bMenu").classList.remove("trava"); menuBat("raiz"); falaBat("O que " + nomePoke(bat.meu) + " vai fazer?");
}
async function jogarBola(nome, live) {
  const b = BOLAS[nome], ilim = conta.sub && b.johto;
  if (live) {   // bola comprada na live: gasta no servidor primeiro (a live fica sabendo na hora)
    let ok = false; try { const r = await srv("/ops", { ops: [{ op: "gasta", login: conta.login, chave: "mochila", item: idLive(nome) }] }); ok = !!(r.res && r.res[0] && r.res[0].ok); if (ok && ON.estado && ON.estado.mochila) ON.estado.mochila[idLive(nome)] = r.res[0].resta; } catch (e) {}
    if (!ok) { falaBat("Não deu para usar a " + nome + " da live agora."); bat.ocupado = false; $("bMenu").classList.remove("trava"); menuBat("raiz"); return; }
  } else if (!ilim) { conta.mochila[nome]--; if (conta.mochila[nome] <= 0) delete conta.mochila[nome]; }
  const { sel } = bat, max = hpMax(sel);
  const mult = (b.m || 1) * (b.f ? b.f(bat) : 1);
  const chance = Math.min(1, Math.min(1, ((3 * max - 2 * sel.hp) * POKES[sel.k].cap * mult) / (3 * max) / 255) * bonusCaptura());
  falaBat("Você jogou uma " + nome + "!");
  const voa = $("bBola"); voa.src = imgBola(nome); voa.className = "voando"; await espera(700);
  $("bSpSel").classList.add("dentro"); voa.className = "parada";
  const pega = Math.random() < chance, balancos = pega ? 3 : (Math.random() < chance ** 0.5 ? 2 : Math.random() < 0.5 ? 1 : 0);
  for (let i = 0; i < balancos; i++) { voa.className = "parada"; void voa.offsetWidth; voa.className = "parada balanca"; await espera(750); }
  if (pega) {
    voa.className = "parada presa";
    const p = novoPoke(sel.k, sel.nv, { bola: nome, shiny: sel.shiny, iv: sel.iv }); p.hp = sel.hp; conta.pokes.push(p); conta.dex.pego[sel.k] = 1;
    const noTime = timeTemVaga(); if (noTime) conta.time.push(p.uid);
    const msgs = []; ganharXpTreinador(6, msgs); sincronizarParceiro(); salvar(); recebido([{ poke: sel.k, shiny: sel.shiny, nv: sel.nv }], "numa " + nome, "Capturou!"); capturaParaLive(p);
    if (sel.shiny || forcaIV(p.iv) >= 100) anunciar({ tipo: sel.shiny ? "shiny" : "forca", k: sel.k, shiny: !!sel.shiny, forca: forcaIV(p.iv), nome: conta.nick }, true);
    await falas(["Pronto! " + POKES[sel.k].nome + " foi capturado!", noTime ? POKES[sel.k].nome + " entrou no seu time." : POKES[sel.k].nome + " foi para a sua Box.", ...msgs], 1200);
    addMsg("", "Você capturou " + POKES[sel.k].nome + (sel.shiny ? " brilhante" : "") + " com uma " + nome + ".", "sis", "cidade");
    if (sel.shiny) falarMundo(eu, "peguei um " + POKES[sel.k].nome + " shiny!!", nomeMapa());
    fimBatalha(); return;
  }
  voa.className = "escapou"; $("bSpSel").classList.remove("dentro");
  await falas([["Ah, não! Ele escapou!", "Quase! Foi por pouco!", "Argh! Parecia que ia dar!", "Droga! Tão perto!"][balancos]], 1000);
  voa.className = "";
  await atacar(sel, bat.meu, golpeSelvagem(), false); return depoisDoTurno();
}
function fimBatalha() {
  $("batalha").classList.add("oculto"); for (const id of ["bSpSel", "bSpMeu"]) $(id).className = "bsp"; $("bBola").className = "";
  bat = null; if (eu) eu.batalhando = false; semEncontroAte = performance.now() + 2500; $("bMenu").classList.remove("trava"); atualizarInfo();
}
function curarTime() { for (const p of conta.pokes) p.hp = hpMax(p); salvar(); }
function quadroDe(k, a, t) { const [fw, fh, durs] = POKES[k][a], tot = durs.reduce((s, x) => s + x, 0); let tick = (t * 60) % tot, f = 0; while (tick >= durs[f]) { tick -= durs[f]; f++; } return [f, fw, fh]; }
function desenharBat(forcar) {
  if (!bat) return; const t = performance.now() / 1000;
  for (const [id, p, linha] of [["bSpSel", bat.sel, 7], ["bSpMeu", bat.meu, 3]]) {
    const cvb = $(id + "C"), im = IMG[p.k + "idle"]; if (!im.complete || !im.naturalWidth) continue;
    const [f, fw, fh] = quadroDe(p.k, "i", t); if (cvb.width !== fw || cvb.height !== fh) { cvb.width = fw; cvb.height = fh; }
    const g = cvb.getContext("2d"); g.imageSmoothingEnabled = false; g.clearRect(0, 0, fw, fh); g.drawImage(im, f * fw, linha * fh, fw, fh, 0, 0, fw, fh);
    if (p.shiny) { g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(255,220,80,.25)"; g.fillRect(0, 0, fw, fh); g.globalCompositeOperation = "source-over"; }
    const z = innerWidth < 700 ? 3 : 4; cvb.style.width = fw * z + "px"; cvb.style.height = fh * z + "px";
  }
}

/* ---------- pesca ---------- */
let amostraCv = null;
function ehAgua(tx, ty) {
  if (livre(tx, ty) || PORTAIS.some((p) => Math.abs(p.x - tx) <= 1 && Math.abs(p.y - ty) <= 1)) return false;
  if (!fundoImg.complete || !fundoImg.naturalWidth) return false;
  if (!amostraCv || amostraCv.src !== fundoImg.src) { const [c, g] = novoCv(fundoImg.naturalWidth, fundoImg.naturalHeight); g.drawImage(fundoImg, 0, 0); amostraCv = { src: fundoImg.src, g }; }
  const x = Math.round((tx + 0.5) * T / ESC_IMG), y = Math.round((ty + 0.5) * T / ESC_IMG);
  if (x < 0 || y < 0 || x >= fundoImg.naturalWidth || y >= fundoImg.naturalHeight) return false;
  const [r, g, b] = amostraCv.g.getImageData(x, y, 1, 1).data;
  return b > 150 && b > r + 45 && b > g - 10;
}
let pesca = null;
function pescar(tx, ty) {
  if (!conta.mochila["Vara Velha"] && !conta.mochila["Vara Boa"]) { toast("Você precisa de uma vara. Tem na Loja."); return; }
  const tab = ROTAS_POKE[mapaAtual]; if (!tab || !tab.agua) { toast("Nada belisca por aqui."); return; }
  eu.vista = ty < Math.floor(eu.y / T) ? "b" : ty > Math.floor(eu.y / T) ? "f" : "s"; eu.lado = tx < Math.floor(eu.x / T) ? -1 : 1;
  const boa = !!conta.mochila["Vara Boa"]; pesca = { tx, ty, ini: performance.now(), mordida: performance.now() + (boa ? 1000 : 1800) + Math.random() * (boa ? 2200 : 3800), ok: false, boa };
  abrirPainel("Pescando", `<div class="pesca"><div class="agua"><i class="boia" id="boia"></i></div><p id="pescaTxt">Você jogou a linha... espere a boia afundar.</p><button class="btn verde" id="puxar">Puxar!</button></div>`);
  $("puxar").onclick = () => {
    if (!pesca) return; const agora = performance.now();
    if (agora < pesca.mordida) { $("pescaTxt").textContent = "Cedo demais! O peixe fugiu."; pesca = null; setTimeout(fecharPainel, 1100); return; }
    if (agora > pesca.mordida + 1100) { $("pescaTxt").textContent = "Tarde demais... escapou."; pesca = null; setTimeout(fecharPainel, 1100); return; }
    const [k, , a, b] = sortearRota(tab.agua), extra = pesca.boa ? 3 : 0; pesca = null; fecharPainel(); iniciarBatalha(k, a + extra + (Math.random() * (b - a + 1) | 0), "pesca");
  };
  const tic = setInterval(() => {
    if (!pesca || $("painel").classList.contains("oculto")) { clearInterval(tic); pesca = null; return; }
    const agora = performance.now();
    if (agora >= pesca.mordida && agora < pesca.mordida + 1100) { $("boia").classList.add("afunda"); $("pescaTxt").textContent = "Mordeu! Puxa!"; }
    else if (agora >= pesca.mordida + 1100) { $("boia").classList.remove("afunda"); $("pescaTxt").textContent = "Escapou... tente de novo."; clearInterval(tic); pesca = null; setTimeout(fecharPainel, 1100); }
  }, 60);
}

/* ---------- perfil ---------- */
const FUNDOS = {
  classico: { nome: "Clássico", preco: 0, css: "linear-gradient(140deg,#3a2d8f,#1b1446)" },
  sol: { nome: "Equipe Sol", preco: 0, equipe: "sol", css: "linear-gradient(110deg,rgba(255,150,60,.85),rgba(255,111,168,.45) 45%,#241646 80%)" },
  lua: { nome: "Equipe Lua", preco: 0, equipe: "lua", css: "linear-gradient(110deg,rgba(130,110,255,.9),rgba(87,198,255,.4) 45%,#16124a 80%)" },
  neon: { nome: "Neon", preco: 1500, css: "radial-gradient(circle at 20% 20%,#ff4fd8 0,transparent 40%),radial-gradient(circle at 80% 70%,#2ef0ff 0,transparent 45%),#140a2e" },
  rancho: { nome: "Rancho", preco: 1200, css: "linear-gradient(#ffd98a,#f3a95b 45%,#7fbf5a 46%,#4e8f3c)" },
  raid: { nome: "Raid", preco: 2000, css: "repeating-linear-gradient(135deg,#5a1020 0 14px,#3a0a16 14px 28px),#3a0a16" },
  cinefilo: { nome: "Cinéfilo", preco: 1500, css: "linear-gradient(#1a1a1a,#3a1010),repeating-linear-gradient(90deg,#fff 0 6px,transparent 6px 14px)" },
  dojo: { nome: "Dojo", preco: 1200, css: "linear-gradient(#f2e3c4,#d9b77e)" },
  estrelas: { nome: "Céu estrelado", preco: 2500, css: "radial-gradient(1.5px 1.5px at 20% 30%,#fff,transparent),radial-gradient(1.5px 1.5px at 70% 20%,#fff,transparent),radial-gradient(2px 2px at 45% 70%,#fff,transparent),radial-gradient(1px 1px at 85% 60%,#fff,transparent),linear-gradient(#0b1a4a,#2b1d6b)" },
  mar: { nome: "Fundo do Mar", preco: 0, css: "radial-gradient(circle at 20% 80%,rgba(120,220,255,.35),transparent 40%),linear-gradient(180deg,#1a6fb0,#0a2a5a 70%,#061838)" },
  vulcao: { nome: "Vulcão", preco: 0, css: "radial-gradient(circle at 70% 90%,rgba(255,180,60,.6),transparent 45%),linear-gradient(160deg,#3a0e0e,#8a2a10 60%,#ff7a2a)" },
  dragao: { nome: "Céu de Dragão", preco: 0, css: "radial-gradient(circle at 80% 20%,rgba(255,240,200,.5),transparent 30%),linear-gradient(160deg,#2a1a6a,#6f35fc 55%,#ffb070)" },
  sub: { nome: "Sub (estrelinhas)", preco: 0, sub: true, css: "radial-gradient(2px 2px at 25% 35%,#ffe27a,transparent),radial-gradient(2px 2px at 75% 25%,#ffe27a,transparent),radial-gradient(2px 2px at 60% 75%,#ffe27a,transparent),linear-gradient(120deg,#6b3fd6,#2c1a6e)" }
};
const CIDADES_BR = ["São Paulo, SP", "Recife, PE", "Belo Horizonte, MG", "Curitiba, PR", "Salvador, BA", "Porto Alegre, RS", "Fortaleza, CE", "Manaus, AM", "Goiânia, GO", "Rio de Janeiro, RJ", "Belém, PA", "Floripa, SC"];
function perfilDe(p) {
  if (p === eu) return { ...conta.perfil, nivel: conta.nivel, fundo: conta.fundo, time: timeLista().map((q) => [q.k, q.nv, q.shiny]), rep: conta.rep || { msgs: 0, caps: 0, raids: 0, checkins: 0 }, sub: conta.sub, eu: true };
  if (p.remoto) {   // jogador de verdade: só o que a pessoa preencheu, nada inventado
    const f = p.pfReal || {}, t = Array.isArray(f.t) && f.t.length ? f.t.filter((x) => POKES[x[0]]) : [[p.parceiro, (p.pkInfo || {}).nv || 5, !!(p.pkInfo || {}).shiny]];
    return { de: f.de || "", genero: f.g || "", fc: f.fc || "", sobre: f.s || "", nivel: f.nv || 1, fundo: FUNDOS[f.fd] ? f.fd : "classico", time: t, rep: { msgs: 0, caps: 0, raids: 0, checkins: 0 }, sub: !!f.sub, real: true };
  }
  if (!p.perfil) {
    let h = 0; for (const c of p.nome) h = (h * 31 + c.charCodeAt(0)) >>> 0; const r = rnd(h), ks = Object.keys(POKES).filter((k) => POKES[k].r);
    const n = 1 + (r() * 6 | 0), time = [[p.parceiro, 5 + (r() * 40 | 0), r() < 0.08]]; for (let i = 1; i < n; i++) time.push([ks[r() * ks.length | 0], 3 + (r() * 45 | 0), r() < 0.04]);
    const fk = Object.keys(FUNDOS);
    p.perfil = { de: CIDADES_BR[r() * CIDADES_BR.length | 0], genero: ["Menino", "Menina", "Não-binário", "Prefiro não dizer"][r() * 4 | 0], fc: "SW-" + [0, 0, 0].map(() => String(1000 + (r() * 9000 | 0))).join("-"),
      sobre: ["shiny hunter nas horas vagas", "time lua sempre", "colecionando Apricorns", "quero o Charizard!!", "pescador oficial do Porto Maré", "jogo desde o Gold"][r() * 6 | 0],
      nivel: 1 + (r() * 60 | 0), fundo: p.equipe || fk[r() * fk.length | 0], time, rep: { msgs: r() * 4000 | 0, caps: r() * 300 | 0, raids: r() * 40 | 0, checkins: r() * 90 | 0 }, sub: r() < 0.3 };
  }
  return p.perfil;
}
function htmlBonusConta() {
  const n = conta.nivel || 1, c = centenas(), prox = n < 100 ? 100 : n >= NIVEL_MAX ? 0 : (Math.floor(n / 100) + 1) * 100;
  return `<h3>Bônus da conta <small>(nível ${n} de ${NIVEL_MAX})</small></h3><div class="pinfo">
    <div><span>XP dos Pokémon</span><b>+${Math.round(bonusXp() * 100)}%</b></div><div><span>Chance de captura</span><b>+${Math.round((bonusCaptura() - 1) * 100)}%</b></div>
    <div><span>Chance de drop</span><b>+${c * 5}%</b></div><div><span>Coisas à venda no Mercado</span><b>${limiteAnuncios()}</b></div></div>
    ${xpExtra30() ? `<div class="pinfo"><div><span>XP extra por batalha (cartas 30 anos)</span><b>+${xpExtra30()}</b></div></div>` : ""}
    ${cartasEquipadas().length ? `<div class="exemplo">Cartas equipadas: ${cartasEquipadas().map((k) => esc((eh30(k) ? B30.CARTAS[k.slice(4)].nome : POKES[k].nome) + " (" + textoEfeito(efeitoCarta(k)) + ")")).join(" · ")}</div>` : ""}
    <div class="exemplo">${prox ? `No nível ${prox}: ${prox === 100 ? "XP +15%, captura +25% e 20 coisas no Mercado" : "+2% de XP, +2% de captura e +5% de drop"}. Depois do 100, cada nível fica bem mais difícil.` : "Nível máximo! Você é uma lenda de Ymmac."}</div>`;
}
function htmlRepLive(p, pf) {
  const u = p === eu ? LIVE.eu : liveDe(p.nome);
  if (u) { const r = reputacaoLive(u), n = r.nivel, ini = Math.max(n.min, -100), fim = r.prox ? r.prox.min : n.min + 1, pct = r.prox ? Math.max(3, Math.min(100, (r.pts - ini) / (fim - ini) * 100)) : 100;
    return `<h3>Reputação do mês <span class="rep" style="color:${n.cor}">${esc(n.nome)} · ${r.pts} pts</span></h3><div class="exemplo" style="margin:-4px 0 6px">No ano: <b>${r.ano}</b> pts · total: <b>${r.tot}</b> pts · zera todo dia 1</div><div class="barra"><i style="width:${pct.toFixed(0)}%;background:${n.cor}"></i></div>
      <div class="pinfo">${r.partes.map(([t, v, d]) => `<div><span>${t}</span><b>+${v}</b><small>${esc(d)}</small></div>`).join("")}</div>
      <h3>Na live</h3><div class="pinfo"><div><span>Pokémon capturados</span><b>${r.total}</b></div><div><span>Espécies</span><b>${r.especies}</b></div><div><span>Shinies</span><b>${r.shiny}</b></div><div><span>Fitas</span><b>${(u.f || []).length}</b></div></div>
      <div class="exemplo">Dados da live${LIVE.em ? ", atualizados " + quandoLive(LIVE.em) : ""}.</div>`; }
  return `<h3>Reputação na live <span class="rep">${estrelasRep(pf.rep)}</span></h3>
      <div class="pinfo"><div><span>Mensagens no chat</span><b>${pf.rep.msgs.toLocaleString("pt-BR")}</b></div><div><span>Capturas na live</span><b>${pf.rep.caps}</b></div><div><span>Raids</span><b>${pf.rep.raids}</b></div><div><span>Check-ins</span><b>${pf.rep.checkins}</b></div></div>
      ${pf.eu ? `<div class="exemplo">${LIVE.D ? "Seu nick ainda não aparece nos dados da live. Mande uma mensagem no chat da live e espere uns minutos." : "Conectando com os dados da live..."}</div>` : pf.real ? '<div class="exemplo">Essa pessoa ainda não aparece nos dados da live.</div>' : '<div class="exemplo">Jogador de teste (números de exemplo).</div>'}`;
}
function estrelasRep(rep) { const s = Math.min(5, Math.max(1, Math.round(Math.log10(1 + rep.msgs / 10 + rep.caps + rep.raids * 5 + rep.checkins * 2)))); return "★★★★★".slice(0, s) + "☆☆☆☆☆".slice(0, 5 - s); }
function painelPerfil(p, aba = "perfil") {
  const pf = perfilDe(p), fundo = FUNDOS[pf.fundo] || FUNDOS.classico;
  const [c, g] = novoCv(48, 64); g.drawImage(desenharBoneco(p.look, "f", 0), -8, 0);
  const abas = `<div class="abas-p"><button data-pa="perfil" class="${aba === "perfil" ? "on" : ""}">Perfil</button><button data-pa="time" class="${aba === "time" ? "on" : ""}">Time</button><button data-pa="fitas" class="${aba === "fitas" ? "on" : ""}">Fitas</button>${pf.eu ? `<button data-pa="bolhas" class="${aba === "bolhas" ? "on" : ""}">Bolhas</button><button data-pa="cartas" class="${aba === "cartas" ? "on" : ""}">Cartas</button>` : ""}${pf.eu ? `<button data-pa="amigos" class="${aba === "amigos" ? "on" : ""}">Amigos</button>` : ""}${pf.eu ? `<button data-pa="editar" class="${aba === "editar" ? "on" : ""}">Editar</button>` : ""}</div>`;
  const bhP = bolhaUsada(p), ceqTopo = p === eu && cartasEquipadas().length ? `<div class="ptopo-cartas">${cartasEquipadas().map((k) => eh30(k) ? `<img class="c30" src="${esc(B30.CARTAS[k.slice(4)].img)}" alt="" title="${esc(B30.CARTAS[k.slice(4)].nome + ": " + textoEfeito(efeitoCarta(k)))}">` : `<img src="${srcPoke(POKES[k])}" alt="" title="${esc(POKES[k].nome + ": " + textoEfeito(efeitoCarta(k)))}">`).join("")}</div>` : "";
  const topo = `<div class="perfil-topo ${bhP ? "pbolha pb-" + bhP : ""}" style="background:${fundo.css}">${bhP ? `<span class="pb-selo">${BOLHAS[bhP].ic} ${esc(BOLHAS[bhP].n)}</span>` : ""}${ceqTopo}<img class="boneco" src="${c.toDataURL()}" alt=""><div><div class="pn"${ehMod(p) ? ` style="color:${COR_MOD}"` : ""}>${esc(p.nome)}${ehMod(p) ? ' <span class="chip mod">Moderador</span>' : ""}${pf.sub ? ' <span class="chip sub">Sub</span>' : ""}${p.equipe ? ` <span class="chip ${p.equipe}">${p.equipe === "sol" ? "Sol" : "Lua"}</span>` : ""}</div><div class="pnv">Treinador nível ${pf.nivel}</div><div class="pcorpo">${esc(pf.sobre || "")}</div></div></div>`;
  let corpo;
  if (aba === "fitas") corpo = htmlEstojo(fitasDe(p), false);
  else if (aba === "time") corpo = `<div class="time6">${[0, 1, 2, 3, 4, 5].map((i) => { const t = pf.time[i]; return t ? `<div class="slot" data-hist="${i}" title="Ver a história"><div class="spr" style="${estiloSprite(t[0], 1.3)}"></div><b>${POKES[t[0]].nome}${t[2] ? " ★" : ""}</b><small>Nv ${t[1]}</small></div>` : `<div class="slot vazio">vazio</div>`; }).join("")}</div>`;
  else if (aba === "editar") corpo = `<form class="edita" id="fPerfil"><label>De onde você é<input name="de" maxlength="40" value="${esc(conta.perfil.de)}"></label>
      <label>Gênero<select name="genero"><option value="">—</option>${["Menino", "Menina", "Não-binário", "Prefiro não dizer"].map((o) => `<option ${o === conta.perfil.genero ? "selected" : ""}>${o}</option>`).join("")}</select></label>
      <label>Friend code<input name="fc" maxlength="20" placeholder="SW-1234-5678-9012" value="${esc(conta.perfil.fc)}"></label>
      <label>Sobre você<input name="sobre" maxlength="60" value="${esc(conta.perfil.sobre)}"></label>
      <div class="fundos">${Object.entries(FUNDOS).filter(([k, f]) => conta.fundos.includes(k) || (f.equipe && f.equipe === conta.equipe) || (f.sub && conta.sub)).map(([k, f]) => `<button type="button" data-fundo="${k}" class="${conta.fundo === k ? "on" : ""}" style="background:${f.css}"><span>${f.nome}</span></button>`).join("")}</div>
      <div class="exemplo">Mais fundos na Loja. Equipe Sol/Lua aparece para quem é da equipe; o de estrelinhas é dos subs.</div>
      <button class="btn verde" type="submit">Salvar perfil</button></form>`;
  else corpo = `<div class="pinfo"><div><span>De onde</span><b>${esc(pf.de || "—")}</b></div><div><span>Gênero</span><b>${esc(pf.genero || "—")}</b></div><div><span>Friend code</span><b>${esc(pf.fc || "—")}</b></div><div><span>Pokémon no time</span><b>${pf.time.length}</b></div></div>
      ${pf.eu ? htmlBonusConta() : ""}${htmlRepLive(p, pf)}`;
  if (aba === "amigos") corpo = htmlAmigos();
  if (aba === "bolhas") corpo = htmlBolhas();
  if (aba === "cartas") corpo = htmlCartasEq();
  abrirPainel("Perfil de " + p.nome, topo + acoesSociais(p) + abas + corpo); ligarSociais(p);
  $("pCorpo").onclick = (e) => {
    const a = e.target.closest("[data-pa]"); if (a) { painelPerfil(p, a.dataset.pa); return; }
    const hs = e.target.closest("[data-hist]"); if (hs) { const i = +hs.dataset.hist; if (p === eu) painelPokeAmigo(eu, timeLista()[i]); else if (i === 0) painelPokeAmigo(p); return; }
    const ec = e.target.closest("[data-eqc]"); if (ec && !ec.disabled) { const eq = cartasEquipadas(); if (eq.length < 4) { eq.push(ec.dataset.eqc); salvar(); } painelPerfil(p, "cartas"); return; }
    const tc = e.target.closest("[data-tirac]"); if (tc) { cartasEquipadas().splice(+tc.dataset.tirac, 1); salvar(); painelPerfil(p, "cartas"); return; }
    const bb = e.target.closest("[data-bolha]"); if (bb && !bb.disabled) { conta.bolha = bb.dataset.bolha; salvar(); if (ON.ativo) enviarPos(true); toast(conta.bolha ? "Bolha " + BOLHAS[conta.bolha].n + " no seu chat!" : "Bolha normal."); painelPerfil(p, "bolhas"); return; }
    const f = e.target.closest("[data-fundo]"); if (f) { conta.fundo = f.dataset.fundo; salvar(); painelPerfil(p, "editar"); }
  };
  const fp = $("fPerfil"); if (fp) fp.onsubmit = (e) => { e.preventDefault(); const d = new FormData(fp); for (const k of ["de", "genero", "fc", "sobre"]) conta.perfil[k] = String(d.get(k) || "").slice(0, 60); salvar(); try { enviarPos(true); } catch (x) {} toast("Perfil salvo."); painelPerfil(p, "perfil"); };
}


/* ---------- estojo de fitas (as mesmas do overlay da live + a exclusiva do jogo) ---------- */
const FITAS = [{"id": "ymmac", "nome": "Fita Aventura de Ymmac", "grupo": "Camaleão Online", "como": "Entrar no Camaleão Online e começar a aventura em Ymmac (exclusiva do jogo)"}, {"id": "training", "nome": "Fita Treino", "grupo": "Tempo de live", "como": "Assistir 1 hora de live"}, {"id": "effort", "nome": "Fita Esforço", "grupo": "Tempo de live", "como": "Assistir 10 horas de live"}, {"id": "skillful-battler", "nome": "Fita Batalhador Hábil", "grupo": "Tempo de live", "como": "Assistir 50 horas de live"}, {"id": "expert-battler", "nome": "Fita Batalhador Expert", "grupo": "Tempo de live", "como": "Assistir 100 horas de live"}, {"id": "master-rank", "nome": "Fita Classe Mestre", "grupo": "Tempo de live", "como": "Assistir 500 horas de live"}, {"id": "gorgeous", "nome": "Fita Deslumbrante", "grupo": "Sub", "como": "Ser sub do canal (1 mês)"}, {"id": "royal", "nome": "Fita Real", "grupo": "Sub", "como": "2 meses de sub"}, {"id": "gorgeous-royal", "nome": "Fita Real Deslumbrante", "grupo": "Sub", "como": "10 meses de sub"}, {"id": "legend", "nome": "Fita Lenda", "grupo": "Sub", "como": "24 meses de sub"}, {"id": "special", "nome": "Fita Especial", "grupo": "Apoio", "como": "Dar 1 sub de presente"}, {"id": "wishing", "nome": "Fita Desejo", "grupo": "Apoio", "como": "Dar 10 subs de presente"}, {"id": "souvenir", "nome": "Fita Lembrança", "grupo": "Apoio", "como": "Mandar bits pela primeira vez"}, {"id": "tower-master", "nome": "Fita Mestre da Torre", "grupo": "Apoio", "como": "Mandar 10.000 bits no total"}, {"id": "smile", "nome": "Fita Sorriso", "grupo": "Dias da semana", "como": "Estar no chat numa live de domingo"}, {"id": "alert", "nome": "Fita Alerta", "grupo": "Dias da semana", "como": "Estar no chat numa live de segunda"}, {"id": "shock", "nome": "Fita Choque", "grupo": "Dias da semana", "como": "Estar no chat numa live de terça"}, {"id": "downcast", "nome": "Fita Abatida", "grupo": "Dias da semana", "como": "Estar no chat numa live de quarta"}, {"id": "careless", "nome": "Fita Descuidada", "grupo": "Dias da semana", "como": "Estar no chat numa live de quinta"}, {"id": "relax", "nome": "Fita Relaxe", "grupo": "Dias da semana", "como": "Estar no chat numa live de sexta"}, {"id": "snooze", "nome": "Fita Soneca", "grupo": "Dias da semana", "como": "Estar no chat numa live de sábado"}, {"id": "record", "nome": "Fita Recorde", "grupo": "Dias da semana", "como": "Ter as 7 fitas dos dias da semana"}, {"id": "best-friends", "nome": "Fita Melhores Amigos", "grupo": "Amizade", "como": "Chegar à amizade máxima com alguém do chat"}, {"id": "footprint", "nome": "Fita Pegada", "grupo": "Amizade", "como": "Ter 10 amigos de nível 3 ou mais"}, {"id": "battle-memory", "nome": "Fita Memória de Batalha", "grupo": "Equipe Sol x Lua", "como": "Estar na equipe vencedora de uma live"}, {"id": "battle-memory-gold", "nome": "Fita Memória de Batalha Dourada", "grupo": "Equipe Sol x Lua", "como": "Vencer com a sua equipe 10 vezes"}, {"id": "classic", "nome": "Fita Clássica", "grupo": "Coleção", "como": "Capturar 151 espécies diferentes de Pokémon"}, {"id": "contest-star", "nome": "Fita Caçador de Brilhos", "grupo": "Coleção", "como": "Capturar 10 Pokémon shiny"}, {"id": "earth", "nome": "Fita Terra", "grupo": "Chat", "como": "Participar de 10 lives seguidas (falar no chat em cada uma)"}, {"id": "horta", "nome": "Fita da Horta", "grupo": "Rancho", "como": "Colher na horta do rancho e forjar uma Pokébola"}, {"id": "daycare", "nome": "Fita do Day Care", "grupo": "Rancho", "como": "Chocar um ovo no Day Care do rancho"}, {"id": "raid", "nome": "Fita Vitória de Raid", "grupo": "Raid", "como": "Vencer 50 Raids"}, {"id": "ghost", "nome": "Fita Ghost", "grupo": "Mistério", "como": "Essa fita é um mistério..."}, {"id": "national", "nome": "Fita Nacional", "grupo": "Chat", "como": "Mandar a primeira mensagem no chat"}, {"id": "world", "nome": "Fita Mundo", "grupo": "Chat", "como": "Mandar 1.000 mensagens no chat"}, {"id": "premier", "nome": "Fita Estreia", "grupo": "Eventos", "como": "Estar na live de filme"}, {"id": "country", "nome": "Fita Bate-papo", "grupo": "Eventos", "como": "Estar numa live de Just Chatting"}, {"id": "partner", "nome": "Fita Parceria", "grupo": "Eventos", "como": "Estar numa live em dupla"}, {"id": "alola-champion", "nome": "Fita Campeão de Alola", "grupo": "Eventos", "como": "Estar na live em que o jogo foi zerado"}, {"id": "birthday", "nome": "Fita Aniversário", "grupo": "Eventos", "como": "Estar na live de aniversário do canal"}, {"id": "twinkling-star", "nome": "Fita Estrela Cintilante", "grupo": "Eventos", "como": "Estar na live quando aparecer um shiny"}, {"id": "event", "nome": "Fita Evento", "grupo": "Eventos", "como": "Estar numa live especial"}];
function darFita(id) {
  conta.fitas = conta.fitas || {}; if (conta.fitas[id]) return false;
  conta.fitas[id] = Date.now(); salvar(); const f = FITAS.find((x) => x.id === id);
  recebido([{ fita: id }], "estojo de fitas", "Fita nova!"); addMsg("", "Nova fita no estojo: " + f.nome + ".", "sis", "cidade"); return true;
}
function fitasDe(p) {
  if (p === eu) return { ...(conta.fitasLive || {}), ...(conta.fitas || {}) };
  const lv = liveDe(p.nome); if (lv) { const o = { ymmac: 1 }; for (const f of lv.f || []) o[f] = 1; return o; }
  if (!p.fitasBot) { let h = 7; for (const c of p.nome) h = (h * 37 + c.charCodeAt(0)) >>> 0; const r = rnd(h); p.fitasBot = {}; for (const f of FITAS) if (f.id === "ymmac" || (f.grupo !== "Mistério" && r() < 0.3)) p.fitasBot[f.id] = 1; }
  return p.fitasBot;
}
function htmlEstojo(tem, completo) {
  const grupos = {}; for (const f of FITAS) if (completo || tem[f.id]) (grupos[f.grupo] = grupos[f.grupo] || []).push(f);
  if (!Object.keys(grupos).length) return '<div class="exemplo">Nenhuma fita ainda.</div>';
  return Object.entries(grupos).map(([g, l]) => `<h3>${esc(g)}</h3><div class="estojo">${l.map((f) => { const ok = !!tem[f.id], seg = f.grupo === "Mistério" && !ok;
    return `<div class="fita ${ok ? "tem" : ""}" title="${esc(seg ? "???" : f.como)}"><img src="fitas/${f.id}.png" alt="" loading="lazy"><b>${esc(seg ? "???" : f.nome)}</b><small>${esc(seg ? "Essa fita é um mistério..." : f.como)}</small></div>`; }).join("")}</div>`).join("");
}
function painelFitas() {
  const tem = conta.fitas || {}, n = FITAS.filter((f) => tem[f.id]).length;
  abrirPainel("Estojo de fitas", `<div class="dexres"><div><b>${n}</b> de ${FITAS.length} fitas</div></div><div class="barra"><i style="width:${(n / FITAS.length * 100).toFixed(1)}%"></i></div>${htmlEstojo(tem, true)}
    <div class="exemplo">As fitas da live (tempo assistido, sub, eventos, Raid, rancho...) aparecem aqui quando o servidor ligar, puxadas do overlay. A Fita Aventura de Ymmac é exclusiva de quem joga o Camaleão Online.</div>`);
}
/* ---------- Pokédex ---------- */
function ondeAparece(k) {
  const l = []; for (const id in ROTAS_POKE) { const r = ROTAS_POKE[id]; if (r.mato.some((x) => x[0] === k)) l.push(r.nome.split(" · ")[0] + " (mato)"); if (r.agua.some((x) => x[0] === k)) l.push(r.nome.split(" · ")[0] + " (pesca)"); }
  return l.length ? l.join(", ") : "evolução";
}
function dexDaLive() { const D = LIVE.D; if (!D || !D.t) return null; if (D._dex) return D._dex; const c = {};
  for (const u of Object.values(D.t)) { const s = new Set([...Object.keys(u.c || {}).map(Number), ...(u.rg || [])]); for (const n of s) c[n] = (c[n] || 0) + 1; }
  return (D._dex = c); }
let albumAberto = null;
function painelDex(aba = "ymmac", filtro = "") {
  const regionais = Object.keys(POKES).filter((k) => POKES[k].r).sort((a, b) => POKES[a].r - POKES[b].r);
  const vistos = regionais.filter((k) => conta.dex.visto[k]).length, pegos = regionais.filter((k) => conta.dex.pego[k]).length;
  const abas = `<div class="abas-p"><button data-da="ymmac" class="${aba === "ymmac" ? "on" : ""}">Pokédex de Ymmac</button><button data-da="live" class="${aba === "live" ? "on" : ""}">Dex da Live</button><button data-da="cartas" class="${aba === "cartas" ? "on" : ""}">Álbum de cartas</button></div>`;
  let corpo;
  if (aba === "ymmac") corpo = `<div class="dexres"><div><b>${vistos}</b> vistos</div><div><b>${pegos}</b> capturados</div><div><b>${regionais.length}</b> na região</div></div><div class="barra"><i style="width:${(pegos / regionais.length * 100).toFixed(1)}%"></i></div>
      <div class="dexlista">${regionais.map((k) => { const pk = POKES[k], v = conta.dex.visto[k], pg = conta.dex.pego[k];
        return `<div class="dexi ${pg ? "pego" : v ? "visto" : "nao"}"><span class="num">${String(pk.r).padStart(3, "0")}</span><img src="${srcPoke(pk)}" alt="" loading="lazy"><div><b>${v ? pk.nome : "???"}${pg ? ' <img class="pb" src="bolas/poke-ball.png" alt="capturado">' : ""}</b>
          <small>${v ? pk.tipos.map((t) => `<em style="background:${TIPOS_COR[t]}">${t}</em>`).join("") : ""} ${v ? ondeAparece(k) : "Ainda não visto"}</small></div></div>`; }).join("")}</div>`;
  else if (aba === "cartas" && !albumAberto) {
    const c = conta.cartas || {}, temY = regionais.filter((k) => c[k]).length;
    const caixa = (id, nome, tem, tot, sub, premio, cls) => `<button class="album ${cls || ""}" data-album="${id}"><b>${nome}</b><small>${sub}</small><div class="barra"><i style="width:${tot ? (tem / tot * 100).toFixed(1) : 0}%"></i></div><span>${tem}/${tot} cartas</span><em>${premio}</em></button>`;
    corpo = `<h3>Álbum do jogo</h3><div class="albuns">${caixa("ymmac", "Ymmac", temY, regionais.length, "cartas que caem nas batalhas aqui no jogo", temY === regionais.length ? "✓ Completo: +5% de XP" : "Completo: +5% de XP nos seus Pokémon", "ymmac")}</div>
      <h3>Álbuns das regiões <small>(só pela live)</small></h3><p class="exemplo">Os Pokémon que aparecem na live soltam a carta do álbum da região do jogo que está rolando. Ex: quando a live é de Sun/Moon, caem cartas de Alola. As cartas daqui do jogo não contam para esses álbuns.</p>
      <div class="albuns">${ALBUNS_REGIAO.map(([id, nome, jogos, nums]) => caixa(id, nome, Object.keys(cartasLive(id)).length, nums.length, "Pokédex de " + jogos, "Prêmio: em breve")).join("")}</div>
      <h3>Coleções TCG <small>(só pela live)</small></h3><div class="albuns">${caixa("c30", "Booster 30 anos", Object.keys(cartas30()).length, B30.TOTAL, "30th Celebration · abra na live (300 pontos do canal ou 7 bits)", "Equipadas: +30 a +50 de XP por batalha", "c30")}</div>${ALBUNS_TCG.length ? `<div class="albuns">${ALBUNS_TCG.map((t) => caixa("tcg:" + t.id, t.nome, Object.keys(cartasLive("tcg:" + t.id)).length, t.cartas.length, "coleção TCG da live", "Prêmio: em breve")).join("")}</div>` : '<div class="exemplo">Nenhuma coleção TCG foi adicionada ainda. Quando o Camaleão abrir uma coleção na live, ela aparece aqui.</div>'}`;
  }
  else if (aba === "cartas" && albumAberto === "c30") corpo = htmlPasta30();
  else if (aba === "cartas" && albumAberto !== "ymmac") {
    const reg = ALBUNS_REGIAO.find((x) => x[0] === albumAberto); const [, nome, jogos, nums] = reg; const c = cartasLive(albumAberto), tem = Object.keys(c).length;
    corpo = `<div class="lin-acoes"><button class="btn" data-album="">← Álbuns</button><b>Álbum de ${nome}</b></div><div class="dexres"><div><b>${tem}</b> cartas</div><div><b>${nums.length}</b> no álbum</div></div><div class="barra"><i style="width:${(tem / nums.length * 100).toFixed(1)}%"></i></div>
      <p class="exemplo">Este álbum só é completado pela live: quando a live é de ${esc(jogos)}, os Pokémon capturados na grama podem soltar a carta deles (0,7% de chance; brilhante também, não existe carta brilhante; na Raid é o dobro, e cada um sorteia a sua).</p>
      <div class="natlista">${nums.map((num, i) => { const q = c[num] || 0; return `<div class="nat ${q ? "tem" : ""}"><span>${String(i + 1).padStart(3, "0")}</span><b>${q ? esc(NATIONAL[num - 1]) : "???"}</b>${q > 1 ? `<small>${q - 1} rep.</small>` : ""}</div>`; }).join("")}</div>`;
  }
  else if (aba === "cartas") {
    const c = conta.cartas || {}, tem = regionais.filter((k) => c[k]).length, rep = Object.values(c).reduce((a, v) => a + Math.max(0, v - 1), 0);
    corpo = `<div class="lin-acoes"><button class="btn" data-album="">← Álbuns</button><b>Álbum de Ymmac</b></div><div class="dexres"><div><b>${tem}</b> cartas no álbum</div><div><b>${regionais.length}</b> na região</div><div><b>${rep}</b> repetidas</div></div><div class="barra"><i style="width:${(tem / regionais.length * 100).toFixed(1)}%"></i></div>
      <p class="exemplo">${tem === regionais.length ? "<b>Álbum completo!</b> Seus Pokémon ganham +5% de XP para sempre." : "Todo Pokémon selvagem daqui pode soltar a carta dele quando você vence (brilhante sempre solta). Complete o álbum e seus Pokémon ganham <b>+5% de XP</b> para sempre. Cartas repetidas podem ser vendidas no Mercado."}</p>
      <div class="dexlista">${regionais.map((k) => { const pk = POKES[k], q = c[k] || 0;
        return `<div class="dexi ${q ? "pego" : "nao"}"><span class="num">${String(pk.r).padStart(3, "0")}</span><img src="${srcPoke(pk)}" alt="" loading="lazy"><div><b>${conta.dex.visto[k] || q ? pk.nome : "???"}</b> ${chipRaridade(k)}<small>${q ? `Carta no álbum${q > 1 ? ` · ${q - 1} repetida${q > 2 ? "s" : ""}` : ""} · ${esc(textoEfeito(efeitoCarta(k)))}` : "Carta ainda não encontrada"}</small></div></div>`; }).join("")}</div>`;
  }
  else {
    const f = filtro.trim().toLowerCase(), real = dexDaLive(), comun = real ? (i) => real[i] || 0 : (i) => { let h = (i * 2654435761) >>> 0; h ^= h >>> 15; return h % 100 < 44 ? 1 + (h >>> 8) % 60 : 0; };
    const total = NATIONAL.filter((_, i) => comun(i + 1)).length;
    corpo = `<div class="dexres"><div><b>${total}</b> espécies já pegas pela comunidade</div><div><b>${NATIONAL.length}</b> na National Dex</div></div><div class="barra"><i style="width:${(total / NATIONAL.length * 100).toFixed(1)}%"></i></div>
      <input class="busca" id="dexBusca" placeholder="Buscar Pokémon ou número" value="${esc(filtro)}">
      <div class="natlista">${NATIONAL.map((n, i) => [n, i + 1]).filter(([n, i]) => !f || n.toLowerCase().includes(f) || String(i) === f).map(([n, i]) => { const c = comun(i); return `<div class="nat ${c ? "ok" : ""}"><span>#${String(i).padStart(4, "0")}</span><b>${esc(n)}</b><small>${c ? c + " treinador" + (c > 1 ? "es" : "") : "ninguém ainda"}</small></div>`; }).join("")}</div>
      <div class="exemplo">${real ? "Quantas pessoas da live já tiveram cada espécie (dados da live" + (LIVE.em ? ", atualizados " + quandoLive(LIVE.em) : "") + ")." : "Números de exemplo enquanto os dados da live não carregam."}</div>`;
  }
  abrirPainel("Pokédex", abas + corpo);
  $("pCorpo").onclick = (e) => { const al = e.target.closest("[data-album]"); if (al) { albumAberto = al.dataset.album || null; painelDex("cartas"); return; } const c3 = e.target.closest("[data-c30]"); if (c3) { verCarta30(c3.dataset.c30); return; } const a = e.target.closest("[data-da]"); if (a) { albumAberto = null; painelDex(a.dataset.da); } };
  const bb = $("dexBusca"); if (bb) { bb.oninput = () => { clearTimeout(bb._t); bb._t = setTimeout(() => { painelDex("live", bb.value); const n = $("dexBusca"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); }; }
}

/* ---------- time (Centro Pokémon) ---------- */
function linhaForca(p) { const fz = forcaIV(p.iv); return `<div class="fz-lin"><span style="color:${corForca(fz)}">Força ${fz}%</span> · ${notaForca(fz)}</div>`; }
/* ficha com todos os status (igual à da live): IVs, Força, natureza, brilhante, raridade, golpes */
let fichaVolta = null;
function htmlFicha(p, dono) {
  const pk = POKES[p.k], fz = forcaIV(p.iv), xpF = p.xp != null && p.nv < 100 ? p.xp / xpPara(p.nv) : 0;
  return `<div class="ficha">
    <div class="fc-topo"><div class="fc-spr"><div class="spr" style="${estiloSprite(p.k, 2.4)}${p.shiny ? ";filter:hue-rotate(160deg) saturate(1.4)" : ""}"></div></div>
      <div class="fc-id"><div class="fc-nome">${esc(p.ap || pk.nome)}${p.ap ? ` <small>(${esc(pk.nome)})</small>` : ""}</div>
        <div>${pk.r ? "Nº " + String(pk.r).padStart(3, "0") + " de Ymmac" : "Nº " + pk.n + " nacional"} · Nv <b>${p.nv}</b></div>
        <div class="tipos">${pk.tipos.map((t) => `<em style="background:${TIPOS_COR[t]}">${t}</em>`).join("")} ${chipRaridade(p.k)} ${p.shiny ? '<span class="chip shiny">★ Brilhante</span>' : '<span class="chip normal">Não é brilhante</span>'}</div>
        <div>${p.sx ? (p.sx === "m" ? "Macho ♂" : "Fêmea ♀") + " · " : "Sem sexo · "}Habilidade: <b>${esc(p.hab || "?")}</b></div>
        <div>Natureza: <b>${NATUREZAS[p.n] || "?"}</b> · <img class="pb" src="${imgBola(p.bola || "Poké Ball")}" alt=""> ${esc(p.bola || "Poké Ball")}</div>
        ${dono ? `<div>Treinador: <b>${esc(dono)}</b></div>` : ""}${p.origem ? `<div class="exemplo" style="margin:0">${esc(p.origem)}</div>` : ""}</div></div>
    <div class="fc-forca"><div><b style="color:${corForca(fz)}">Força ${fz}%</b> · ${notaForca(fz)}</div><div class="barra"><i style="width:${fz}%;background:${corForca(fz)}"></i></div></div>
    <h3>Status</h3><div class="fc-iv">${NOMES_ST.map((n, i) => `<div class="fc-l"><span>${n}</span><b>${i ? stat(p, i) : hpMax(p)}</b><div class="barra iv"><i style="width:${ivDe(p, i) / 31 * 100}%;background:${ivDe(p, i) === 31 ? "#ffd84a" : ivDe(p, i) >= 24 ? "#6fe08a" : ivDe(p, i) >= 12 ? "#7fc4ff" : "#ff8a8a"}"></i></div><small>IV ${ivDe(p, i)}/31</small></div>`).join("")}</div>
    ${p.xp != null && !dono ? `<div class="fc-xp">XP para o nível ${p.nv + 1}: ${p.xp}/${xpPara(p.nv)}<div class="barra"><i style="width:${(xpF * 100).toFixed(0)}%"></i></div></div>` : ""}
    <h3>Golpes</h3><div class="fc-golpes">${golpesDe(p).map(([n, pod, t]) => `<div style="--tc:${TIPOS_COR[t]}"><b>${n}</b><small>${t} · poder ${pod}</small></div>`).join("")}</div>
    ${p.lk && (p.lm || []).some(Boolean) ? `<h3>Golpes na live</h3><div class="fc-golpes">${p.lm.filter(Boolean).map((g) => `<div><b>${esc(g)}</b><small>na Horda, Raid e grama</small></div>`).join("")}</div>` : ""}
    ${!dono && p.lk && pokeUid(p.uid) === p ? `<div class="lin-acoes"><button class="btn verde" data-tmp="${p.uid}">💿 Ensinar golpe na live (TM/HM)</button><span class="exemplo" style="margin:0">Você tem ${conta.mochila["TM"] || 0} TM e ${conta.mochila["HM"] || 0} HM</span></div>` : ""}
    ${!dono && pokeUid(p.uid) === p ? `<h3>Item equipado</h3><div class="lin-acoes"><span>${p.item ? `<img class="pb" src="${iconeItem(p.item)}" alt="" style="image-rendering:pixelated"> <b>${esc(p.item)}</b> (+20% em golpes de ${TIPO_DO_ITEM[p.item]})` : "Nenhum"}</span>
      ${p.item ? `<button class="btn" data-desequipa="${p.uid}">Tirar</button>` : ""}${Object.keys(TIPO_DO_ITEM).filter((n) => conta.mochila[n]).map((n) => `<button class="btn verde" data-equipa="${p.uid}" data-it="${esc(n)}">Equipar ${esc(n)}</button>`).join("")}</div>` : ""}
    ${!dono && pokeUid(p.uid) === p ? `<div class="lin-acoes"><button class="btn" data-histp="${p.uid}">📖 História e amizade</button><span class="exemplo" style="margin:0">${coracoesP(amizadeP(p))} ${textoAmz(amizadeP(p))}</span></div>` : ""}
    <div class="exemplo">Valor de mercado sugerido: <b>${valorSugerido(p).toLocaleString("pt-BR")} ₽</b> (raridade, nível, Força${p.shiny ? " e brilhante" : ""})</div></div>`;
}
function painelFicha(p, dono, volta) {
  fichaVolta = volta || null;
  abrirPainel("Status de " + (p.ap || POKES[p.k].nome), htmlFicha(p, dono), volta ? `<button class="btn" id="fcVolta">← Voltar</button>` : "");
  if (volta) $("fcVolta").onclick = () => volta();
  $("pCorpo").onclick = (e) => { const hb = e.target.closest("[data-histp]"); if (hb) { painelPokeAmigo(eu, pokeUid(+hb.dataset.histp)); return; }
    const tb = e.target.closest("[data-tmp]"); if (tb) { painelTM(p, () => painelFicha(p, dono, volta)); return; }
    const b = e.target.closest("[data-equipa],[data-desequipa]"); if (!b) return;
    if (b.dataset.desequipa) { conta.mochila[p.item] = (conta.mochila[p.item] || 0) + 1; p.item = ""; }
    else { const n = b.dataset.it; if (!conta.mochila[n]) return; if (p.item) conta.mochila[p.item] = (conta.mochila[p.item] || 0) + 1; if (!--conta.mochila[n]) delete conta.mochila[n]; p.item = n; }
    salvar(); painelFicha(p, dono, volta); };
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-ficha]"); if (!b || !$("pCorpo").contains(b)) return;
  const p = pokeUid(+b.dataset.ficha); if (!p) return; e.stopPropagation();
  const tit = $("pTit").textContent, volta = tit === "Mercado" ? () => painelMercado(abaMerc) : tit === "Centro Pokémon" ? () => painelCentro() : null;
  painelFicha(p, null, volta);
}, true);
function usarCandy(p) {
  if (!conta.mochila["Rare Candy"] || p.nv >= 100) return;
  if (!--conta.mochila["Rare Candy"]) delete conta.mochila["Rare Candy"];
  const msgs = []; p.xp = Math.max(p.xp, xpPara(p.nv) - 1); darXp(p, 1, msgs); salvar(); atualizarInfo();
  toast(msgs.slice(1).join(" ")); addMsg("", "Rare Candy: " + msgs.slice(1).join(" "), "sis", "cidade");
}
function cardPoke(p, botoes) {
  const f = Math.max(0, p.hp / hpMax(p));
  return `<div class="card pk ${conta.time[0] === p.uid ? "ativo" : ""}"><div class="sb"><div class="spr" style="${estiloSprite(p.k, 1.4)}"></div></div><div class="nm">${esc(nomePoke(p))}${p.shiny ? " ★" : ""} ${simbSexo(p)}</div>
    <div>Nv ${p.nv} · <img class="pb" src="${imgBola(p.bola)}" alt="${esc(p.bola)}" title="${esc(p.bola)}"></div><div class="tipos">${POKES[p.k].tipos.map((t) => `<em style="background:${TIPOS_COR[t]}">${t}</em>`).join("")}</div>
    <div class="hp"><i style="width:${(f * 100).toFixed(0)}%;background:${f > 0.5 ? "#4ed36a" : f > 0.2 ? "#f3c63a" : "#e8533e"}"></i></div>${linhaForca(p)}${botoes}${p.uid ? `<button class="btn mini ficha-b" data-ficha="${p.uid}">Ver status</button>` : ""}</div>`;
}
function painelCentro() {
  // filtro da Box: Unova (pego na live na temporada Black e White: grama, Raid e Horda) · USUM (pego na live antes) · Todos
  const fr = conta.filtroReg || "", passa = (p) => !fr || (fr === "t" ? !!p.tp : !!p.usum);
  const time = timeLista(), boxTodos = conta.pokes.filter((p) => !conta.time.includes(p.uid)), box = boxTodos.filter(passa);
  const chipsReg = `<div class="lin-acoes"><span>Mostrar:</span>${[["", "Todos"], ["t", "⚫⚪ Unova"], ["u", "☀️🌙 USUM"]].map(([v, t]) => `<button class="btn${fr === v ? " verde" : ""}" data-freg="${v}">${t}</button>`).join("")}</div>`;
  abrirPainel("Centro Pokémon", `<div class="lin-acoes"><button class="btn verde" id="curar">Curar o time</button><button class="btn" onclick="painelTrocas()">🔁 Trocas</button><span class="exemplo" style="margin:0">O primeiro do time é o parceiro que anda com você.</span></div>
    <h3>Seu time (${time.length}/6)</h3><div class="grade">${time.map((p, i) => cardPoke(p, `<div class="dupla">${i ? `<button class="btn" data-pri="${p.uid}">Parceiro</button>` : `<button class="btn" disabled>Parceiro</button>`}<button class="btn" data-sai="${p.uid}" ${time.length < 2 ? "disabled" : ""}>Pra Box</button></div>`)).join("")}</div>
    ${(conta.ovos || []).length ? `<h3>Ovos</h3><div class="grade">${conta.ovos.map((o) => htmlOvo(o, o.onde === "time" ? `<button class="btn" data-ovo2="${o.id}" data-para="guardado">Guardar</button>` : o.onde === "guardado" ? `<button class="btn" data-ovo2="${o.id}" data-para="time" ${timeTemVaga() ? "" : "disabled"}>Levar no time</button>` : `<div class="exemplo" style="margin:0">no ninho da chocadeira</div>`)).join("")}</div>` : ""}
    ${htmlCaixaLive()}<h3>Box (${box.length}${fr ? " de " + boxTodos.length : ""})</h3>${chipsReg}${box.length ? `<div class="grade">${box.map((p) => cardPoke(p, `<button class="btn" data-entra="${p.uid}" ${time.length >= 6 ? "disabled" : ""}>Pôr no time</button>`)).join("")}</div>` : `<div class="exemplo">${fr ? "Nenhum Pokémon com esse filtro." : "Vazia. Capture Pokémon nos matinhos e na pesca."}</div>`}`);
  const usaveis = ["Rare Candy", "Doce de XP", "Doce de XP G"].filter((n) => conta.mochila[n]);
  if (usaveis.length) $("pCorpo").querySelectorAll(".card.pk").forEach((c, i) => { const p = [...time, ...box][i]; if (p && p.nv < 100) c.insertAdjacentHTML("beforeend", usaveis.map((n) => `<button class="btn candy" data-${n === "Rare Candy" ? "candy" : "doce"}="${p.uid}" data-item="${n}"><img src="${iconeItem(n)}" alt=""> ${n} (${conta.mochila[n]})</button>`).join("")); });
  $("pCorpo").onclick = (e) => {
    const b = e.target.closest("button"); if (!b || b.disabled) return;
    if (b.id === "curar") { curarTime(); toast("Seu time está curado!"); painelCentro(); return; }
    if (b.dataset.freg != null) { conta.filtroReg = b.dataset.freg; salvar(); painelCentro(); return; }
    if (b.dataset.pri) { const u = +b.dataset.pri; conta.time = [u, ...conta.time.filter((x) => x !== u)]; sincronizarParceiro(); salvar(); atualizarInfo(); falar(eu, POKES[conta.parceiro].nome + ", vem comigo!"); }
    if (b.dataset.sai) { conta.time = conta.time.filter((x) => x !== +b.dataset.sai); sincronizarParceiro(); salvar(); atualizarInfo(); }
    if (b.dataset.entra && timeTemVaga()) { conta.time.push(+b.dataset.entra); sincronizarParceiro(); salvar(); }
    if (b.dataset.candy) usarCandy(pokeUid(+b.dataset.candy));
    if (b.dataset.ovo2) { const o = conta.ovos.find((x) => x.id === b.dataset.ovo2); if (o) moverOvo(o, b.dataset.para); }
    if (b.dataset.doce) usarItemXp(pokeUid(+b.dataset.doce), b.dataset.item);
    if (b.dataset.eqlive) { equiparNaLive(+b.dataset.eqlive, b.dataset.sh === "1"); return; }
    painelCentro();
  };
}

/* ---------- 💿 TM e HM: ensinar o golpe que você escolher nos seus Pokémon DA LIVE (a live confere e gasta o item) ----------
   O jogo manda "!ensinar <pokémon> #<código dos IVs> <golpe> g<vaga>" no chat da live como você (precisa da live ligada). */
const TMJ = { p: null, L: null, M: null };
const idSD = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/♀/g, "f").replace(/♂/g, "m").toLowerCase().replace(/[^a-z0-9]/g, "");
const HM_SD = new Set(["cut", "fly", "surf", "strength", "waterfall", "dive", "rocksmash", "whirlpool", "rockclimb"]);
const TIPO_PT_SD = { Normal: "Normal", Fire: "Fogo", Water: "Água", Grass: "Grama", Electric: "Elétrico", Ice: "Gelo", Fighting: "Lutador", Poison: "Venenoso", Ground: "Terra", Flying: "Voador", Psychic: "Psíquico", Bug: "Inseto", Rock: "Pedra", Ghost: "Fantasma", Dragon: "Dragão", Dark: "Sombrio", Steel: "Aço", Fairy: "Fada" };
function carregarTMJ() {
  if (TMJ.p) return TMJ.p;
  TMJ.p = Promise.all([fetch("https://play.pokemonshowdown.com/data/learnsets.json").then((r) => r.json()), fetch("https://play.pokemonshowdown.com/data/moves.json").then((r) => r.json())])
    .then(([L, M]) => { TMJ.L = L; TMJ.M = M; return true; }).catch(() => { TMJ.p = null; return false; });
  return TMJ.p;
}
function golpesLiveQueAprende(p) {
  const num = +String(p.lk || "").split("|")[0] || +POKES[p.k].n, ls = ((TMJ.L || {})[idSD(POKES[p.k].nome)] || (TMJ.L || {})[idSD(p.k)] || {}).learnset; if (!ls || num > 807) return null;
  return Object.keys(ls).filter((id) => (ls[id] || []).some((s) => /^7/.test(s))).map((id) => [id, (TMJ.M || {})[id]])
    .filter(([, m]) => m && m.category !== "Status" && m.basePower > 0 && !m.isZ && !m.isMax)
    .map(([id, m]) => ({ id, g: m.name, t: TIPO_PT_SD[m.type] || m.type, pod: m.basePower, cat: m.category === "Physical" ? "Físico" : "Especial", hm: HM_SD.has(id) }))
    .sort((a, b) => b.pod - a.pod || a.g.localeCompare(b.g));
}
// fala no chat da live como você (o login da Twitch do jogo já tem permissão de chat)
const CHATJ = { ws: null, pronto: false, fila: [] };
function falarNaLive(txt) {
  const tok = ON.token && !String(ON.token).startsWith("teste:") ? ON.token : ((() => { try { return (JSON.parse(localStorage.getItem("pokedex_twitch") || "null") || {}).token; } catch (e) { return ""; } })());
  if (!tok || !conta.login) { toast("Entre com a Twitch para mandar no chat da live."); return false; }
  if (CHATJ.ws && CHATJ.pronto) { CHATJ.ws.send(`PRIVMSG #${CANAL} :${txt}`); return true; }
  CHATJ.fila.push(txt); if (CHATJ.ws) return true;
  const ws = CHATJ.ws = new WebSocket("wss://irc-ws.chat.twitch.tv:443"); CHATJ.pronto = false;
  ws.onopen = () => { ws.send("PASS oauth:" + tok); ws.send("NICK " + conta.login); ws.send("JOIN #" + CANAL); };
  ws.onmessage = (ev) => String(ev.data).split("\r\n").forEach((l) => {
    if (l.startsWith("PING")) ws.send("PONG :tmi.twitch.tv");
    else if (/ 001 /.test(l)) { CHATJ.pronto = true; CHATJ.fila.splice(0).forEach((t) => ws.send(`PRIVMSG #${CANAL} :${t}`)); }
    else if (/ NOTICE /.test(l) && /authentication failed|improperly formatted/i.test(l)) toast("Sua entrada com a Twitch expirou. Entre de novo.");
  });
  ws.onclose = () => { CHATJ.ws = null; CHATJ.pronto = false; };
  return true;
}
function painelTM(p, volta) {
  const atuais = (p.lm || []).concat(["", "", "", ""]).slice(0, 4), ntm = conta.mochila["TM"] || 0, nhm = conta.mochila["HM"] || 0;
  let slot = atuais.findIndex((g) => !g) + 1 || 0, tipo = "", busca = "";
  const nm = POKES[p.k].nome.toLowerCase(), cod = (p.iv || []).map((v) => (+v || 0).toString(32)).join("");
  abrirPainel("💿 Ensinar golpe a " + (p.ap || POKES[p.k].nome), `
    <div class="lin-acoes"><span>Você tem <b>${ntm}</b> TM e <b>${nhm}</b> HM</span><span class="exemplo" style="margin:0">Compre na <b>Loja</b> da cidade (TM 3.000 ₽ · HM 1.500 ₽). A HM só ensina os golpes marcados HM.</span></div>
    <div class="exemplo">Isso muda os golpes do seu Pokémon <b>na live</b> (Horda, Raid, grama). Só funciona com a live ligada: o jogo manda o comando no chat como você.</div>
    <div class="lin-acoes" id="tmSlots"><span>Qual golpe sai:</span>${atuais.map((g, k) => `<button class="btn${slot === k + 1 ? " verde" : ""}" data-slot="${k + 1}">${k + 1}. ${g ? esc(g) : "vazio"}</button>`).join("")}</div>
    <div class="lin-acoes"><input id="tmBusca" placeholder="Procurar golpe (em inglês)" style="flex:1"><select id="tmTipo"><option value="">todos os tipos</option>${Object.keys(TIPOS_COR).map((t) => `<option>${t}</option>`).join("")}</select></div>
    <div id="tmLista" class="fc-golpes"><div class="exemplo">⏳ Carregando os golpes que ${esc(POKES[p.k].nome)} aprende…</div></div>`, volta ? `<button class="btn" id="tmVolta">← Voltar</button>` : "");
  if (volta) $("tmVolta").onclick = () => volta();
  const desenhar = () => { const l = golpesLiveQueAprende(p), el = $("tmLista"); if (!el) return;
    if (!l) { el.innerHTML = `<div class="exemplo">Não achei a lista de golpes desse Pokémon.</div>`; return; }
    const f = l.filter((o) => (!tipo || o.t === tipo) && (!busca || o.id.includes(idSD(busca))));
    el.innerHTML = f.length ? f.map((o) => { const sabe = atuais.includes(o.g), pode = o.hm ? ntm + nhm > 0 : ntm > 0;
      return `<div style="--tc:${TIPOS_COR[o.t] || "#888"}"><b>${esc(o.g)}${o.hm ? " · HM" : ""}</b><small>${o.t} · poder ${o.pod} · ${o.cat}</small>${sabe ? "<small>já sabe</small>" : `<button class="btn verde" data-tmg="${esc(o.g)}" ${pode ? "" : "disabled"}>Ensinar</button>`}</div>`; }).join("") : `<div class="exemplo">Nenhum golpe com esse filtro.</div>`; };
  carregarTMJ().then((ok) => { if (ok) desenhar(); else if ($("tmLista")) $("tmLista").innerHTML = `<div class="exemplo">Não consegui baixar a lista de golpes agora. Tente de novo daqui a pouco.</div>`; });
  $("tmBusca").oninput = (e) => { busca = e.target.value; if (TMJ.L) desenhar(); };
  $("tmTipo").onchange = (e) => { tipo = e.target.value; if (TMJ.L) desenhar(); };
  $("pCorpo").onclick = (e) => {
    const s = e.target.closest("[data-slot]"); if (s) { slot = +s.dataset.slot; document.querySelectorAll("#tmSlots [data-slot]").forEach((b) => b.classList.toggle("verde", +b.dataset.slot === slot)); return; }
    const b = e.target.closest("[data-tmg]"); if (!b || b.disabled) return;
    if (!slot) { toast("Escolha qual golpe sai (1 a 4)."); return; }
    const g = b.dataset.tmg, sai = atuais[slot - 1], hm = HM_SD.has(idSD(g)) && nhm > 0;
    if (!confirm(`Ensinar ${g} a ${p.ap || POKES[p.k].nome}${sai ? " no lugar de " + sai : ""}? Gasta 1 ${hm ? "HM" : "TM"} (a live confere).`)) return;
    if (falarNaLive(`!ensinar ${nm} #${cod} ${g.toLowerCase()} g${slot}`)) { toast("Enviado no chat da live! A live responde e o golpe muda em instantes."); if (volta) volta(); }
  };
}

/* ---------- loja ---------- */
const LOJA = [
  ["Pokébolas", [["Poké Ball", 200], ["Great Ball", 600], ["Ultra Ball", 1200], ["Dream Ball", 800]]],
  ["Sementes de Apricorn (planta na horta do rancho)", APRICORNS.map((c) => ["Semente " + c, 150])],
  ["Berries (planta na horta: sempre colhe 2 · 20 viram 1 Rare Candy na Forja)", [["Oran Berry", 120]]],
  ["Pesca (a Vara Boa fisga mais rápido e pega Pokémon de nível maior)", [["Vara Boa", 1500]]],
  ["TM e HM (ensinam o golpe que você escolher aos seus Pokémon da live: abra o Pokémon → Ensinar golpe)", [["TM", 3000], ["HM", 1500]]]
];
function painelLoja(aba = "itens") {
  const abas = `<div class="abas-p"><button data-la="itens" class="${aba === "itens" ? "on" : ""}">Itens</button><button data-la="fundos" class="${aba === "fundos" ? "on" : ""}">Fundos de perfil</button><button data-la="roupas" class="${aba === "roupas" ? "on" : ""}">Roupas</button><button data-la="horda" class="${aba === "horda" ? "on" : ""}">Horda</button></div>`;
  let corpo = "";
  if (aba === "itens") corpo = LOJA.map(([tit, l]) => `<h3>${tit}</h3><div class="grade loja">${l.map(([n, pr]) => `<div class="card"><div class="ic">${BOLAS[n] ? `<img src="${imgBola(n)}" alt="">` : n.startsWith("Semente") ? `<i class="semente" style="--c:${({ vermelha: "#e0473a", azul: "#3d6dd8", amarela: "#f2c94a", verde: "#4fb05a", rosa: "#f08ac0", preta: "#33313a", branca: "#f0f0f0" })[n.split(" ")[1]]}"></i>` : n === "Vara Boa" ? "🎣" : `<img src="${iconeItem(n)}" alt="" style="image-rendering:pixelated">`}</div><div class="nm">${n}</div><div class="pr">${precoLoja(pr).toLocaleString("pt-BR")} ₽${descontoLoja() ? ' <small class="desc">Kecleon −10%</small>' : ""} · você tem ${conta.mochila[n] || 0}</div><button class="btn verde" data-compra="${esc(n)}" data-preco="${pr}">Comprar</button></div>`).join("")}</div>`).join("");
  else if (aba === "horda") {
    const din = conta.mochila["₽ da Horda"] || 0, eq = Object.keys(BOLAS_HORDA).find((id) => conta.mochila["Horda equipada: " + BOLAS_HORDA[id].n]) || "";
    corpo = `<div class="lin-acoes"><span>Seu ₽ da Horda</span><b class="din">${din.toLocaleString("pt-BR")} ₽H</b><span class="exemplo" style="margin:0">Ganhe derrotando inimigos na Horda de Unova e soltando Pokémon na live (10 cada, shiny 100).</span></div>`
      + (ON.ativo ? "" : `<div class="exemplo">Para comprar e equipar bolas da Horda, o servidor precisa estar ligado (a Horda acontece na live).</div>`)
      + `<div class="grade loja">${Object.entries(BOLAS_HORDA).map(([id, x]) => { const tem = conta.mochila[x.n + " de Horda"] || 0;
        return `<div class="card${id === eq ? " ativo" : ""}"><div class="ic"><img src="${imgBola(x.n)}" alt=""></div><div class="nm">${esc(x.n)} de Horda</div><div class="pr">${x.p} ₽H · ${x.d} · você tem ${tem}</div>
          <button class="btn verde" data-hcompra="${id}" data-hq="1" ${!ON.ativo || din < x.p ? "disabled" : ""}>Comprar 1</button><button class="btn verde" data-hcompra="${id}" data-hq="10" ${!ON.ativo || din < x.p * 10 ? "disabled" : ""}>Comprar 10</button>
          <button class="btn" data-hequip="${id}" ${!ON.ativo || id === eq ? "disabled" : ""}>${id === eq ? "Equipada na Horda" : "Equipar na Horda"}</button></div>`; }).join("")}</div>
      <div class="exemplo">A bola equipada é a que você usa para capturar na Horda (gasta 1 só quando captura). Sem bola equipada, vai uma Poké Ball grátis com metade da chance. Essas bolas não servem aqui no jogo nem na grama da live.</div>`;
  }
  else if (aba === "fundos") corpo = `<div class="grade loja">${Object.entries(FUNDOS).filter(([, f]) => f.preco).map(([k, f]) => { const tem = conta.fundos.includes(k); return `<div class="card"><div class="fundoprev" style="background:${f.css}"></div><div class="nm">${f.nome}</div><div class="pr">${tem ? "Seu" : precoLoja(f.preco).toLocaleString("pt-BR") + " ₽"}</div><button class="btn ${tem ? "" : "verde"}" data-fundo="${k}" ${tem ? "disabled" : ""}>${tem ? "Comprado" : "Comprar"}</button></div>`; }).join("")}</div><div class="exemplo">Use o fundo em Perfil → Editar.</div>`;
  else { const [c, g] = novoCv(48, 64); g.drawImage(desenharBoneco(conta.look, "f", 0), -8, 0); corpo = `<div class="grade loja">${ROUPAS.map((r) => `<div class="card ativo"><img src="${c.toDataURL()}" width="96" height="128" style="image-rendering:pixelated" alt=""><div class="nm">${esc(r.nome)}</div><div class="pr">Seu</div></div>`).join("")}</div><div class="exemplo">Mais roupas e chapéus chegando. As cores mudam de graça em Personagem.</div>`; }
  abrirPainel("Loja", `<div class="lin-acoes"><span>Seu dinheiro</span><b class="din">${conta.dinheiro.toLocaleString("pt-BR")} ₽</b></div>` + abas + corpo);
  $("pCorpo").onclick = (e) => {
    const a = e.target.closest("[data-la]"); if (a) { painelLoja(a.dataset.la); return; }
    const b = e.target.closest("button"); if (!b || b.disabled) return;
    if (b.dataset.compra) { const pr = precoLoja(+b.dataset.preco); if (conta.dinheiro < pr) { toast("Faltam " + (pr - conta.dinheiro).toLocaleString("pt-BR") + " ₽."); return; } conta.dinheiro -= pr; conta.mochila[b.dataset.compra] = (conta.mochila[b.dataset.compra] || 0) + 1; salvar(); atualizarInfo(); recebido([{ nome: b.dataset.compra, q: 1 }], "Loja da Scarlet Town", "Comprou!"); if (0) toast("Comprou " + b.dataset.compra + "."); painelLoja("itens"); }
    if (b.dataset.hcompra) { const x = BOLAS_HORDA[b.dataset.hcompra], q = +b.dataset.hq || 1, custo = x.p * q, din = conta.mochila["₽ da Horda"] || 0;
      if (din < custo) { toast("Faltam " + (custo - din) + " ₽ da Horda."); return; }
      conta.mochila["₽ da Horda"] = din - custo; conta.mochila[x.n + " de Horda"] = (conta.mochila[x.n + " de Horda"] || 0) + q; salvar(); toast("Comprou " + q + "× " + x.n + " de Horda!"); painelLoja("horda"); return; }
    if (b.dataset.hequip) { for (const x of Object.values(BOLAS_HORDA)) if (conta.mochila["Horda equipada: " + x.n]) delete conta.mochila["Horda equipada: " + x.n];
      conta.mochila["Horda equipada: " + BOLAS_HORDA[b.dataset.hequip].n] = 1; salvar(); toast(BOLAS_HORDA[b.dataset.hequip].n + " de Horda equipada!"); painelLoja("horda"); return; }
    if (b.dataset.fundo) { const f = FUNDOS[b.dataset.fundo]; if (conta.dinheiro < precoLoja(f.preco)) { toast("Faltam " + (precoLoja(f.preco) - conta.dinheiro).toLocaleString("pt-BR") + " ₽."); return; } conta.dinheiro -= precoLoja(f.preco); conta.fundos.push(b.dataset.fundo); salvar(); atualizarInfo(); toast("Fundo " + f.nome + " é seu!"); painelLoja("fundos"); }
  };
}
document.addEventListener("click", (e) => { if (e.target.id === "usaAmu") { ativarAmuleto(); painelMochila(); } });
function painelMochila() {
  const grupos = { "Pokébolas": [], "Itens de XP": [], "Itens de equipar": [], "Drops de batalha": [], "Apricorns e sementes": [], "Materiais": [], "Outros": [] };
  for (const [k, v] of Object.entries(conta.mochila)) { if (v <= 0 || ehDaHorda(k)) continue; (BOLAS[k] ? grupos["Pokébolas"] : ITENS_XP[k] || k === "Rare Candy" ? grupos["Itens de XP"] : TIPO_DO_ITEM[k] ? grupos["Itens de equipar"] : TIPO_DO_DROP[k] || k === "Essência" ? grupos["Drops de batalha"] : /Apricorn|Semente/.test(k) ? grupos["Apricorns e sementes"] : /Minério|Pó|Pedra|Fragmento/.test(k) ? grupos["Materiais"] : grupos["Outros"]).push([k, v]); }
  const hordaM = (() => { const l = Object.entries(BOLAS_HORDA).filter(([, x]) => (conta.mochila[x.n + " de Horda"] || 0) > 0); const din = conta.mochila["₽ da Horda"] || 0;
    if (!l.length && !din) return ""; const eq = Object.keys(BOLAS_HORDA).find((id) => conta.mochila["Horda equipada: " + BOLAS_HORDA[id].n]);
    return `<h3>Horda de Unova (live)</h3><div class="lista"><div><span>💰 ₽ da Horda</span><b>${din}</b></div>${l.map(([id, x]) => `<div><span><img class="pb" src="${imgBola(x.n)}" alt=""> ${esc(x.n)} de Horda${id === eq ? " <small>(equipada)</small>" : ""}</span><b>x${conta.mochila[x.n + " de Horda"]}</b></div>`).join("")}</div><div class="exemplo">Compre e equipe na Loja → aba Horda.</div>`; })();
  abrirPainel("Mochila", hordaM + Object.entries(grupos).filter(([, l]) => l.length).map(([t, l]) => `<h3>${t}</h3><div class="lista">${l.map(([k, v]) => `<div>${BOLAS[k] ? `<span><img class="pb" src="${imgBola(k)}" alt=""> ${esc(k)}</span>` : `<span><img class="pb" src="${iconeItem(k)}" alt="" style="image-rendering:pixelated"> ${esc(k)}</span>`}<b>x${v}</b></div>`).join("")}</div>`).join("")
    + (() => { const l = Object.entries(conta.itensLive || {}); return l.length ? `<h3>Outros itens da live</h3><div class="lista">${l.map(([id, v]) => `<div><span><img class="pb" src="${["essencia", "mel", "hiper-mel", "tm", "slot-golpe"].includes(id) ? iconeItem("Essência") : "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/" + id + ".png"}" alt=""> ${esc(ITENS_LIVE[id] || id)}</span><b>x${v}</b></div>`).join("")}</div><div class="exemplo">Itens do rancho da live que o jogo ainda não usa (dá para usar na live).</div>` : ""; })()
    + (() => { const l = []; return l.length ? `<h3>Da live (compradas com pontos do canal)</h3><div class="lista">${l.map(([k, v]) => { const n = k[0].toUpperCase() + k.slice(1) + " Ball"; return `<div><span><img class="pb" src="${BOLAS[n] ? imgBola(n) : "bolas/poke-ball.png"}" alt=""> ${esc(n)}</span><b>x${v}</b></div>`; }).join("")}</div>${ON.ativo ? "" : '<div class="exemplo">Para usar as bolas da live aqui, o servidor precisa estar ligado.</div>'}` : ""; })()
    + (conta.mochila["Amuleto da Sorte"] || amuletoAtivo() ? `<div class="lin-acoes"><button class="btn verde" id="usaAmu" ${conta.mochila["Amuleto da Sorte"] ? "" : "disabled"}>Usar Amuleto da Sorte</button><span class="exemplo" style="margin:0">${amuletoAtivo() ? "Ativo: mais " + Math.ceil((conta.amuletoAte - Date.now()) / 60000) + " min de +10% de XP" : "+10% de XP por 30 min"}</span></div>` : "")
    + '<div class="exemplo">Doces de XP e Rare Candy são usados no Centro Pokémon (botão Time), em cada Pokémon.</div>' + (conta.sub ? '<div class="exemplo">Como sub, você usa as bolas de Johto à vontade na batalha.</div>' : ""));
}

/* ---------------- estações de trabalho (rancho e caverna) ----------------
   Coloca um Pokémon da Box para trabalhar: ele fica lá produzindo sem parar e os itens caem sozinhos na mochila (guarda até EST_MAX ciclos).
   Tipo certo = trabalha 2x mais rápido e traz 1 item a mais. (No teste os tempos são curtos.)
   Forja: escolhe a receita (os materiais são gastos na hora). Horta: escolhe a semente. */
const DROP_TIPO_INI = { Normal: "Pena Macia", Fogo: "Brasa Viva", "Água": "Escama Azul", Grama: "Folha Rara", "Elétrico": "Fio Elétrico", Gelo: "Floco de Gelo", Lutador: "Faixa Gasta", Venenoso: "Gosma Roxa",
  Terra: "Areia Fina", Voador: "Pena Colorida", "Psíquico": "Pérola Rosa", Inseto: "Seda de Inseto", Pedra: "Cascalho", Fantasma: "Pó de Sombra", "Dragão": "Escama de Dragão", Sombrio: "Pelo Escuro", "Aço": "Parafuso", Fada: "Laço Brilhante" };
/* receitas mais caras de propósito: o Mercado precisa de procura (quem não quer farmar compra de quem farma) */
const ITEM_DO_TIPO = { Normal: "Lenço de Seda", Fogo: "Carvão", "Água": "Água Mística", Grama: "Semente Milagrosa", "Elétrico": "Ímã", Gelo: "Gelo Eterno", Lutador: "Faixa Preta", Venenoso: "Ferrão Venenoso", Terra: "Areia Macia",
  Voador: "Bico Afiado", "Psíquico": "Colher Torta", Inseto: "Pó Prateado", Pedra: "Incenso de Pedra", Fantasma: "Selo Maldito", "Dragão": "Presa de Dragão", Sombrio: "Óculos Escuros", "Aço": "Placa de Ferro", Fada: "Placa Fada" };   // mesmos nomes da live
const TIPO_DO_ITEM = Object.fromEntries(Object.entries(ITEM_DO_TIPO).map(([t, n]) => [n, t]));
const RECEITAS = [
  { grupo: "Pokébolas", sai: "Poké Ball", custo: { "Apricorn vermelha": 3, "Minério": 2 } },
  { grupo: "Pokébolas", sai: "Great Ball", custo: { "Apricorn azul": 5, "Minério": 3, "Minério de Ferro": 1 } },
  { grupo: "Pokébolas", sai: "Ultra Ball", custo: { "Apricorn amarela": 6, "Minério de Ferro": 4, "Pó Estelar": 2, "Fragmento de Cristal": 1, "Essência": 2 }, lava: true },
  ...Object.entries(BOLAS).filter(([, b]) => b.johto).map(([n, b]) => ({ grupo: "Pokébolas", sai: n, custo: { ["Apricorn " + b.johto]: 6, "Minério": 3, "Pó Estelar": 2, "Essência": 1 } })),
  { grupo: "Itens de XP", sai: "Rare Candy", custo: { "Oran Berry": 20 } },      // receita: 20 berries viram 1 Rare Candy (sobe 1 nível)
  { grupo: "Pedras de evolução", sai: "Pedra do Fogo", custo: { "Brasa Viva": 12, "Fragmento de Cristal": 3, "Pó Estelar": 3, "Essência": 6 }, lava: true },
  { grupo: "Pedras de evolução", sai: "Pedra da Água", custo: { "Escama Azul": 12, "Fragmento de Cristal": 3, "Pó Estelar": 3, "Essência": 6 }, lava: true },
  { grupo: "Pedras de evolução", sai: "Pedra do Trovão", custo: { "Fio Elétrico": 12, "Fragmento de Cristal": 3, "Pó Estelar": 3, "Essência": 6 }, lava: true },
  { grupo: "Pedras de evolução", sai: "Pedra da Lua", custo: { "Pérola Rosa": 6, "Pó de Sombra": 6, "Fragmento de Cristal": 4, "Pó Estelar": 4, "Essência": 8 }, lava: true },
  ...Object.entries(ITEM_DO_TIPO).map(([t, n]) => ({ grupo: "Itens de equipar (+20% no golpe do tipo)", sai: n, custo: { [DROP_TIPO_INI[t]]: 10, "Minério de Ferro": 3, "Pó Estelar": 2, "Essência": 4 } }))
];
const ESTACOES_TIPO = {
  pedreira:  { nome: "Pedreira", txt: "O Pokémon quebra pedra e acha minérios.", tempo: 180, tipos: ["Pedra", "Terra"], itens: [["Minério", 75], ["Pó Estelar", 20], ["Pedra do Fogo", 1], ["Pedra da Água", 1], ["Pedra do Trovão", 1]] },
  mina:      { nome: "Veio de minério", txt: "Mais fundo na caverna: minério melhor e pedras raras.", tempo: 240, tipos: ["Pedra", "Terra", "Aço"], itens: [["Minério", 48], ["Minério de Ferro", 32], ["Pedra da Lua", 2], ["Fragmento de Cristal", 18]] },
  cristais:  { nome: "Cristais brilhantes", txt: "Colhe fragmentos dos cristais que iluminam a caverna.", tempo: 270, tipos: ["Psíquico", "Fada"], itens: [["Fragmento de Cristal", 70], ["Pó Estelar", 30]] },
  forja:     { nome: "Forja", txt: "Forja Pokébolas com Apricorns e minério. Os materiais saem da mochila quando o Pokémon começa.", tempo: 180, tipos: ["Fogo", "Aço"], receitas: true },
  forja_lava:{ nome: "Forja de lava", txt: "O calor da lava forja mais rápido e é a única que faz Ultra Ball.", tempo: 120, tipos: ["Fogo", "Aço"], receitas: true, lava: true },
  horta:     { nome: "Horta", txt: "Planta uma semente de Apricorn ou uma Oran Berry (as duas vendem na Loja). Apricorn: colhe 2 da cor da semente. Berry: sempre colhe 2 berries. Junte 20 Oran Berry para fazer 1 Rare Candy na Forja.", tempo: 210, tipos: ["Grama", "Água"], semente: true },
  apiario:   { nome: "Apiário", txt: "As abelhas fazem Mel.", tempo: 180, tipos: ["Inseto", "Fada"], itens: [["Mel", 90], ["Hiper Mel", 10]] },
  casa:      { nome: "Sua casinha", info: "Aqui entram os móveis e a decoração da sua casa. Em breve você compra móveis com ₽ e materiais da pedreira e da forja." },
  daycare:   { nome: "Day Care", info: "Day Care" }
};
function estDados() { conta.estacoes = conta.estacoes || {}; return conta.estacoes; }
function rendeMais(ti, p) { return POKES[p.k].tipos.some((x) => ti.tipos.includes(x)); }
function tempoEst(e, tr) { const ti = ESTACOES_TIPO[e.tipo], p = pokeUid(tr.uid); return (p && rendeMais(ti, p) ? ti.tempo / 2 : ti.tempo) * 1000 / (1 + buffCartas("horta")); }
function trabalhando(uid) { const dc = conta.daycare || {}; return dc.a === uid || dc.b === uid || dc.ninho === uid || Object.values(estDados()).some((tr) => tr.uid === uid); }
function sortear(itens) { let r = nb() * 100; for (const [n, p] of itens) { if ((r -= p) < 0) return n; } return itens[0][0]; }
function temCusto(c) { return Object.entries(c).every(([k, v]) => (conta.mochila[k] || 0) >= v); }
let estAberta = null, escolhaEst = {};
const EST_MAX = 40;   // quantos ciclos cada estação guarda sozinha (com o jogo fechado também)
function produzirEstacao(id) {
  const tr = estDados()[id], out = { ganhos: [], msgs: [] }; if (!tr) return out;
  if (!tr.tipo) { const e = ESTACOES.find((q) => q.id === id); if (e) tr.tipo = e.tipo; }
  const p = pokeUid(tr.uid); if (!p) { delete estDados()[id]; return out; }
  const ti = ESTACOES_TIPO[tr.tipo]; if (!ti || ti.info) return out;
  const T = tempoEst({ tipo: tr.tipo }, tr), dec = Date.now() - tr.ini; let ciclos = Math.floor(dec / T); if (ciclos < 1) return out;
  const cheio = ciclos > EST_MAX; ciclos = Math.min(ciclos, EST_MAX);
  const bom = rendeMais(ti, p), dar = (it) => { conta.mochila[it] = (conta.mochila[it] || 0) + 1; out.ganhos.push(it); };
  const gastar = (custo) => { for (const [k, v] of Object.entries(custo)) { conta.mochila[k] -= v; if (conta.mochila[k] <= 0) delete conta.mochila[k]; } };
  let feitos = 0; tr.parou = "";
  for (let c = 0; c < ciclos; c++) {
    if (ti.receitas) { const rec = RECEITAS.find((x) => x.sai === tr.faz); if (!rec) break;
      if (!tr.pago) { if (!temCusto(rec.custo)) { tr.parou = "falta material para " + rec.sai; break; } gastar(rec.custo); }
      dar(rec.sai); if (bom && BOLAS[rec.sai] && Math.random() < 0.35) dar(rec.sai); }
    else if (ti.semente) { const sem = tr.berry ? "Oran Berry" : "Semente " + String(tr.faz).replace("Apricorn ", "");
      if (!tr.pago) { if (!conta.mochila[sem]) { tr.parou = "acabou a " + sem; break; } if (!--conta.mochila[sem]) delete conta.mochila[sem]; }
      dar(tr.faz); dar(tr.faz); if (bom && !tr.berry) dar(tr.faz); }
    else for (let n = 0; n < 1 + (nb() < 0.5 ? 1 : 0) + (bom ? 1 : 0); n++) dar(sortear(ti.itens));
    tr.pago = 0; feitos++;
  }
  if (feitos) darXp(p, 12 * feitos, out.msgs);
  tr.ini = tr.parou || cheio ? Date.now() : tr.ini + feitos * T;   // parado: recomeça a contar quando tiver material de novo
  return out;
}
// recolhe sozinho o que os Pokémon fizeram (a cada 20 s e quando o jogo abre)
function colherRancho(silencioso) {
  if (!conta || !conta.estacoes) return; const tudo = [];
  for (const id of Object.keys(estDados())) { const r = produzirEstacao(id); tudo.push(...r.ganhos); }
  if (!tudo.length) return; salvar();
  if (!silencioso) toast("🏡 Seus Pokémon trabalharam: " + agrupar(tudo).map((g) => g.q + "× " + g.nome).join(", "));
  addMsg("", "Rancho: seus Pokémon juntaram " + agrupar(tudo).map((g) => g.q + "× " + g.nome).join(", ") + ".", "sis", "cidade");
}
setInterval(() => { try { colherRancho(); } catch (e) {} }, 20000);
setTimeout(() => { try { colherRancho(); } catch (e) {} }, 6000);   // o que juntou com o jogo fechado
function painelEstacao(id) {
  const e = ESTACOES.find((q) => q.id === id); if (!e) return; const ti = ESTACOES_TIPO[e.tipo];
  if (e.tipo === "daycare") { painelDaycare(); return; }
  if (ti.info) { abrirPainel(ti.nome, `<p>${esc(ti.info)}</p>`); return; }
  const tr = estDados()[id];
  if (tr && !pokeUid(tr.uid)) delete estDados()[id];
  let corpo = `<p>${esc(ti.txt)}</p><p class="exemplo" style="margin-top:0">Tipos que rendem mais: <b>${ti.tipos.join(", ")}</b> (2x mais rápido e 1 item a mais).</p>`;
  if (tr && pokeUid(tr.uid)) {
    if (!tr.tipo) tr.tipo = e.tipo;
    const p = pokeUid(tr.uid), T = tempoEst(e, tr), dec = Date.now() - tr.ini, prontos = Math.min(EST_MAX, Math.floor(dec / T)), pct = (dec % T) / T * 100;
    corpo += `<div class="card trab"><div class="spr" style="${estiloSprite(p.k, 1.6)}"></div><div style="width:100%"><div class="nm">${esc(nomePoke(p))} está ${tr.faz ? "fazendo " + esc(tr.faz) : "trabalhando"} sem parar</div>
      <div class="barra"><i style="width:${prontos >= EST_MAX ? 100 : pct.toFixed(0)}%"></i></div>
      <div>${tr.parou ? "⚠ Parou: " + esc(tr.parou) : prontos >= EST_MAX ? "Estoque cheio: colete para ele continuar" : "Próximo em " + Math.ceil((T - dec % T) / 1000) + " s"}${prontos ? " · <b>" + prontos + " pronto" + (prontos > 1 ? "s" : "") + "</b>" : ""}</div>
      <div class="exemplo" style="margin:4px 0 0">Ele fica aqui trabalhando e você recebe os itens sozinho na mochila (a cada ${Math.round(T / 60000) || 1} min, guardando até ${EST_MAX}).</div></div></div>
      <div class="lin-acoes"><button class="btn verde" id="estCol" ${prontos ? "" : "disabled"}>Coletar agora</button><button class="btn" id="estTirar">Tirar o Pokémon</button></div>`;
  } else {
    if (ti.receitas) { const rs = RECEITAS.filter((r) => !r.lava || ti.lava); const sel = escolhaEst[id] || rs[0].sai;
      const grupos = [...new Set(rs.map((r) => r.grupo))];
      corpo += `<h3>1. O que forjar</h3>${grupos.map((g) => `<h4 class="rec-g">${esc(g)}</h4><div class="receitas">${rs.filter((r) => r.grupo === g).map((r) => `<button class="rec ${r.sai === sel ? "on" : ""} ${temCusto(r.custo) ? "" : "falta"}" data-rec="${esc(r.sai)}"><img src="${iconeItem(r.sai)}" alt=""><b>${r.sai}</b><small>${Object.entries(r.custo).map(([k, v]) => `${v} ${k}${(conta.mochila[k] || 0) < v ? ` (tem ${conta.mochila[k] || 0})` : ""}`).join(" · ")}</small></button>`).join("")}</div>`).join("")}${ti.lava ? "" : '<div class="exemplo">Ultra Ball e pedras de evolução só na Forja de lava (caverna).</div>'}<h3>2. Quem vai trabalhar</h3>`; }
    else if (ti.semente) { const sel = escolhaEst[id] || APRICORNS.find((c) => conta.mochila["Semente " + c]) || "vermelha";
      corpo += `<h3>1. Qual semente plantar</h3><div class="receitas">${APRICORNS.map((c) => `<button class="rec ${c === sel ? "on" : ""} ${conta.mochila["Semente " + c] ? "" : "falta"}" data-sem="${c}"><b>Semente ${c}</b><small>você tem ${conta.mochila["Semente " + c] || 0}</small></button>`).join("")}<button class="rec ${sel === "berry" ? "on" : ""} ${conta.mochila["Oran Berry"] ? "" : "falta"}" data-sem="berry"><img src="${iconeItem("Oran Berry")}" alt=""><b>Oran Berry</b><small>você tem ${conta.mochila["Oran Berry"] || 0} · colhe 2</small></button></div><h3>2. Quem vai cuidar</h3>`; }
    else corpo += `<h3>Escolha quem vai trabalhar aqui</h3>`;
    corpo += `<div class="grade">${conta.pokes.map((p) => { const oc = trabalhando(p.uid), bom = rendeMais(ti, p);
      return `<div class="card"><div class="sb"><div class="spr" style="${estiloSprite(p.k, 1.4)}"></div></div><div class="nm">${esc(nomePoke(p))}</div><div>Nv ${p.nv} · ${POKES[p.k].tipos.join("/")}${bom ? " · rende mais" : ""}</div><button class="btn ${bom ? "verde" : ""}" data-uid="${p.uid}" ${oc ? "disabled" : ""}>${oc ? "Já trabalhando" : "Colocar aqui"}</button></div>`; }).join("")}</div>`;
  }
  abrirPainel(ti.nome, corpo); estAberta = id;
  $("pCorpo").onclick = (ev) => {
    const r = ev.target.closest("[data-rec]"); if (r) { escolhaEst[id] = r.dataset.rec; painelEstacao(id); return; }
    const s = ev.target.closest("[data-sem]"); if (s) { escolhaEst[id] = s.dataset.sem; painelEstacao(id); return; }
    const b = ev.target.closest("[data-uid]");
    if (b) {
      const novo = { uid: +b.dataset.uid, ini: Date.now(), tipo: e.tipo, pago: 1 };
      if (ti.receitas) { const rec = RECEITAS.find((x) => x.sai === (escolhaEst[id] || RECEITAS[0].sai)); if (!temCusto(rec.custo)) { toast("Falta material para " + rec.sai + ". Veja a receita."); return; } for (const [k, v] of Object.entries(rec.custo)) { conta.mochila[k] -= v; if (conta.mochila[k] <= 0) delete conta.mochila[k]; } novo.faz = rec.sai; }
      if (ti.semente && escolhaEst[id] === "berry") { if (!conta.mochila["Oran Berry"]) { toast("Você não tem Oran Berry. Compre na Loja da Scarlet Town."); return; } if (!--conta.mochila["Oran Berry"]) delete conta.mochila["Oran Berry"]; novo.faz = "Oran Berry"; novo.berry = 1; }
      else if (ti.semente) { const c = escolhaEst[id] || APRICORNS.find((x) => conta.mochila["Semente " + x]); if (!c || !conta.mochila["Semente " + c]) { toast("Você não tem essa semente. Compre na Loja da Scarlet Town."); return; } conta.mochila["Semente " + c]--; if (conta.mochila["Semente " + c] <= 0) delete conta.mochila["Semente " + c]; novo.faz = "Apricorn " + c; }
      estDados()[id] = novo; salvar(); painelEstacao(id); return;
    }
    if (ev.target.id === "estTirar") { delete estDados()[id]; salvar(); painelEstacao(id); return; }
    if (ev.target.id === "estCol") {
      const r = produzirEstacao(id); if (!r.ganhos.length) return;
      salvar(); recebido(agrupar(r.ganhos), "coletado em " + ti.nome, "Coletou!"); addMsg("", "Você coletou " + r.ganhos.join(", ") + " em " + ti.nome + ". " + r.msgs.slice(1).join(" "), "sis", "cidade"); painelEstacao(id);
    }
  };
}
setInterval(() => { if (estAberta && !$("painel").classList.contains("oculto") && $("estCol") && $("estCol").disabled) painelEstacao(estAberta); }, 1000);
/* ================= amizade (10 corações), trocas, NPCs com quests e o Papai Noel ================= */
const CORACOES = [1, 6, 15, 30, 50, 75, 105, 140, 180, 225];            // pontos para cada coração (5 rosas + 5 dourados)
function coracoes(pts) { let n = 0; for (const c of CORACOES) if (pts >= c) n++; return n; }
function htmlCoracoes(pts) { const n = coracoes(pts); return `<span class="cors" title="${pts} pontos de amizade">${Array.from({ length: 10 }, (_, i) => `<i class="${i < n ? (i < 5 ? "rosa" : "ouro") : ""}"></i>`).join("")}</span>`; }
function hoje() { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
function amizade(nome) { conta.amigos = conta.amigos || {}; return conta.amigos[nome]; }
function pontosLive(p) { if (p === eu) return 0;
  if (LIVE.eu) { const a = (LIVE.eu.am || []).find((x) => String(x[0]).toLowerCase() === p.nome.toLowerCase()); return a ? a[2] || 0 : 0; }
  let h = 3; for (const c of p.nome) h = (h * 41 + c.charCodeAt(0)) >>> 0; return h % 4 === 0 ? 0 : h % 60; }   // demo: o que vem da amizade da live
function somarAmizade(p, pts, motivo) {
  if (!p || p === eu || p.npc) return; conta.amigos = conta.amigos || {};
  const a = conta.amigos[p.nome] || (conta.amigos[p.nome] = { pontos: pontosLive(p), desde: Date.now(), amigo: false });
  const antes = coracoes(a.pontos); a.pontos = Math.min(CORACOES[9], a.pontos + pts); const depois = coracoes(a.pontos);
  if (depois > antes) { toast(`Amizade com ${p.nome}: ${depois} ${depois === 1 ? "coração" : "corações"}!` + (motivo ? " (" + motivo + ")" : "")); if (depois === 10) darFita("best-friends"); }
  salvar();
}
const esperaAmizade = {};
function amizadePorConversa(texto) {     // falar perto de alguém (ou com @nome) conta 1 ponto, no máximo a cada 45 s por pessoa
  for (const p of pessoas) {
    if (p === eu || p.npc) continue;
    const perto = Math.hypot(p.x - eu.x, p.y - eu.y) < 70, citou = texto.toLowerCase().includes("@" + p.nome.toLowerCase());
    if ((perto || citou) && (!esperaAmizade[p.nome] || Date.now() - esperaAmizade[p.nome] > 45000)) { esperaAmizade[p.nome] = Date.now(); somarAmizade(p, 1); }
  }
}
function acoesSociais(p) {
  if (p === eu || p.npc) return "";
  const a = amizade(p.nome), pts = a ? a.pontos : pontosLive(p), cumprimentou = a && a.oi === hoje();
  return `<div class="social"><div class="amz"><span>Amizade</span>${htmlCoracoes(pts)}<small>${pts} pts · conta a live e o jogo</small></div>
    <div class="lin-acoes"><button class="btn ${a && a.amigo ? "" : "verde"}" id="sAmigo">${a && a.amigo ? "Amigos ✓" : "Adicionar amigo"}</button><button class="btn" id="sOi" ${cumprimentou ? "disabled" : ""}>${cumprimentou ? "Já cumprimentou hoje" : "Cumprimentar (+2)"}</button><button class="btn roxo" id="sTroca">Propor troca</button></div></div>`;
}
function ligarSociais(p) {
  const b1 = $("sAmigo"), b2 = $("sOi"), b3 = $("sTroca"); if (!b1) return;
  b1.onclick = () => { conta.amigos = conta.amigos || {}; const a = conta.amigos[p.nome] || (conta.amigos[p.nome] = { pontos: pontosLive(p), desde: Date.now() }); if (a.amigo) return; a.amigo = true; somarAmizade(p, 2); falar(p, "agora somos amigos, " + conta.nick + "!"); painelPerfil(p); };
  b2.onclick = () => { somarAmizade(p, 2, "cumprimento"); amizade(p.nome).oi = hoje(); salvar(); falar(eu, "oi @" + p.nome + "!"); setTimeout(() => falar(p, RESPOSTAS[nb() * RESPOSTAS.length | 0].replace("{n}", conta.nick)), 900); painelPerfil(p); };
  b3.onclick = () => painelTroca(p);
}
function painelTroca(p, escolhido) {
  const pf = perfilDe(p), oferta = p.ofertaTroca || (p.ofertaTroca = pf.time[1 + (nb() * Math.max(1, pf.time.length - 1) | 0)] || pf.time[0]);
  const meus = conta.pokes.filter((q) => !trabalhando(q.uid));
  abrirPainel("Troca com " + p.nome, `<div class="troca"><div><h3>Você oferece</h3><div class="grade">${meus.map((q) => `<button class="card esc ${escolhido === q.uid ? "ativo" : ""}" data-of="${q.uid}"><div class="sb"><div class="spr" style="${estiloSprite(q.k, 1.2)}"></div></div><div class="nm">${esc(nomePoke(q))}</div><div>Nv ${q.nv}</div></button>`).join("")}</div></div>
    <div class="seta">⇄</div><div><h3>${esc(p.nome)} oferece</h3><div class="card"><div class="sb"><div class="spr" style="${estiloSprite(oferta[0], 1.6)}"></div></div><div class="nm">${POKES[oferta[0]].nome}${oferta[2] ? " ★" : ""}</div><div>Nv ${oferta[1]}</div><div class="tipos">${POKES[oferta[0]].tipos.map((t) => `<em style="background:${TIPOS_COR[t]}">${t}</em>`).join("")}</div></div></div></div>
    <div class="lin-acoes"><span class="exemplo" style="margin:0">Trocar dá +5 de amizade. Teste: os jogadores de mentirinha aceitam quase sempre.</span><button class="btn verde" id="tOk" ${escolhido ? "" : "disabled"}>Propor troca</button></div>`);
  $("pCorpo").onclick = (e) => { const b = e.target.closest("[data-of]"); if (b) painelTroca(p, +b.dataset.of); };
  $("tOk").onclick = () => {
    const q = pokeUid(escolhido); if (!q) return; if (conta.time.length === 1 && conta.time[0] === q.uid) { toast("Esse é o único Pokémon do seu time. Ponha outro no time antes."); return; }
    $("tOk").disabled = true; $("tOk").textContent = "Esperando " + p.nome + "...";
    setTimeout(() => {
      if (nb() < 0.15) { toast(p.nome + " recusou a troca."); falar(p, "hmm, esse não, desculpa!"); painelTroca(p); return; }
      conta.pokes = conta.pokes.filter((x) => x.uid !== q.uid); const novo = novoPoke(oferta[0], oferta[1], { shiny: !!oferta[2], origem: "troca com " + p.nome });
      conta.pokes.push(novo); conta.time = conta.time.map((u) => (u === q.uid ? novo.uid : u)); conta.dex.visto[novo.k] = conta.dex.pego[novo.k] = 1;
      pf.time = pf.time.map((t) => (t === oferta ? [q.k, q.nv, q.shiny] : t)); p.ofertaTroca = null;
      sincronizarParceiro(); somarAmizade(p, 5, "troca"); salvar(); atualizarInfo(); recebido([{ poke: novo.k, shiny: novo.shiny, nv: novo.nv }], "troca com " + p.nome, "Troca feita!");
      falar(p, "valeu pela troca! cuida bem do " + POKES[oferta[0]].nome + "!"); addMsg("", `Você trocou ${nomePoke(q)} por ${POKES[novo.k].nome} com ${p.nome}.`, "sis", "cidade");
      abrirPainel("Troca feita!", `<div class="troca-ok"><div class="spr" style="${estiloSprite(novo.k, 2)}"></div><p><b>${POKES[novo.k].nome}</b> chegou! ${conta.time.includes(novo.uid) ? "Ele entrou no seu time." : "Ele está na sua Box."}</p></div>`);
    }, 1400);
  };
}
function htmlAmigos() {
  const l = Object.entries(conta.amigos || {}).filter(([, a]) => a.amigo).sort((a, b) => b[1].pontos - a[1].pontos);
  return l.length ? `<div class="lista">${l.map(([n, a]) => `<div><span>${esc(n)}</span>${htmlCoracoes(a.pontos)}</div>`).join("")}</div>` : '<div class="exemplo">Nenhum amigo ainda. Clique em alguém no mapa e toque em Adicionar amigo.</div>';
}

/* ---------- NPCs ---------- */
const SORTEIO_BOLAS = [["Poké Ball", 34], ["Great Ball", 24], ["Ultra Ball", 10], ...Object.keys(BOLAS).filter((n) => BOLAS[n].johto).map((n) => [n, 4.6])];
const NPCS = [
  { id: "guia", nome: "Guia", mapa: "central", x: 12, y: 13, look: { pele: 2, cabelo: 4, corCabelo: 1, corCamisa: 6, corShort: 11, corTenis: 12, chapeu: 0 }, tipo: "bola",
    fala: ["Oi! Eu sou o Guia da Scarlet Town.", "Clique no chão para andar. Clique num prédio, numa pessoa ou num NPC e você vai até lá sozinho.", "No mato alto das rotas aparecem Pokémon selvagens; na água dá para pescar.", "Passa aqui todo dia: eu sempre tenho uma Pokébola sobrando pra você."] },
  { id: "noel", nome: "Papai Noel", mapa: "central", x: 16, y: 13, look: { pele: 0, cabelo: 4, corCabelo: 7, corCamisa: 1, corShort: 1, corTenis: 3, chapeu: 2 }, tipo: "natal", placeholder: true },
  { id: "vovo", nome: "Vovó Apricorn", mapa: "rota3", x: 9, y: 5, look: { pele: 1, cabelo: 1, corCabelo: 9, corCamisa: 9, corShort: 11, corTenis: 12, chapeu: 0 }, tipo: "bola", fala: ["Ah, que bom te ver, meu bem!", "Toma, guardei uma Pokébola pra você. Volta amanhã que eu tenho outra."] },
  { id: "lia", nome: "Fazendeira Lia", mapa: "rota3", x: 20, y: 11, look: { pele: 2, cabelo: 2, corCabelo: 3, corCamisa: 6, corShort: 1, corTenis: 12, chapeu: 1, corBone: 7 }, tipo: "diaria",
    pede: { txt: "derrotar 3 Pokémon selvagens na Rota 3 hoje", conta: () => (diario().derrotas.rota3 || 0), meta: 3 }, da: () => ({ ["Apricorn " + APRICORNS[nb() * 7 | 0]]: 2, ["Apricorn " + APRICORNS[nb() * 7 | 0]]: 2, "Minério": 2 }) },
  { id: "caio", nome: "Menino Caio", mapa: "rota3", x: 13, y: 13, look: { pele: 3, cabelo: 0, corCabelo: 1, corCamisa: 7, corShort: 5, corTenis: 0, chapeu: 1, corBone: 4 }, tipo: "troca", quer: "combee", oferece: ["cutiefly", 8] },
  { id: "tiao", nome: "Mineiro Tião", mapa: "rota5", x: 10, y: 9, look: { pele: 1, cabelo: 3, corCabelo: 1, corCamisa: 8, corShort: 12, corTenis: 3, chapeu: 1, corBone: 7 }, tipo: "diaria",
    pede: { txt: "pescar 1 Pokémon hoje (em qualquer lago ou rio)", conta: () => diario().pescas, meta: 1 }, da: () => ({ "Minério": 3, "Minério de Ferro": 1, "Pó Estelar": 1 }) },
  { id: "bia", nome: "Trilheira Bia", mapa: "rota5", x: 22, y: 13, look: { pele: 0, cabelo: 5, corCabelo: 5, corCamisa: 4, corShort: 3, corTenis: 2, chapeu: 0 }, tipo: "troca", quer: "roggenrola", oferece: ["snorunt", 10] },
  { id: "rosa", nome: "Regina", mapa: "central", x: 20, y: 10, dia: 3, look: { pele: 1, cabelo: 2, corCabelo: 5, corCamisa: 9, corShort: 9, corTenis: 2, chapeu: 0 }, tipo: "rosa",
    rosas: [["igglybuff", 5, 12], ["cleffa", 5, 12], ["happiny", 5, 12], ["chansey", 15, 25], ["slowpoke", 10, 20], ["snubbull", 8, 16]] },
  { id: "ovoseg", nome: "Moço do Ovo", mapa: "rancho", x: 9, y: 7, dia: 1, look: { pele: 1, cabelo: 0, corCabelo: 2, corCamisa: 10, corShort: 12, corTenis: 0, chapeu: 0 }, tipo: "ovoseg" },
  { id: "costura", nome: "Costureira Lu", mapa: "central", x: 8, y: 13, look: { pele: 3, cabelo: 3, corCabelo: 4, corCamisa: 3, corShort: 9, corTenis: 2, chapeu: 0 }, tipo: "costura" },
  { id: "duda", nome: "Mineira Duda", mapa: "caverna", x: 14, y: 16, look: { pele: 2, cabelo: 0, corCabelo: 3, corCamisa: 11, corShort: 12, corTenis: 3, chapeu: 1, corBone: 7 }, tipo: "bola", fala: ["Psiu! Achei essa bola perdida aqui na caverna.", "Fica com ela. Amanhã eu acho outra."] }
];
for (const n of NPCS) { n.x0 = n.x; n.y0 = n.y; n.x = n.x0 * T + T / 2; n.y = n.y0 * T + T * 0.6; n.npc = true; }
let quartaTeste = false, segundaTeste = false;
function npcAtivo(n) { return n.dia == null || new Date().getDay() === n.dia || (quartaTeste && n.dia === 3) || (segundaTeste && n.dia === 1); }
function diario() { conta.diario = conta.diario && conta.diario.dia === hoje() ? conta.diario : { dia: hoje(), derrotas: {}, pescas: 0 }; return conta.diario; }
function npcEstado(n) { conta.npc = conta.npc || {}; return conta.npc[n.id] || (conta.npc[n.id] = {}); }
function npcTemAlgo(n) {
  if (!conta) return false; const e = npcEstado(n);
  if (n.tipo === "bola") return e.dia !== hoje();
  if (n.tipo === "diaria") return e.dia !== hoje();
  if (n.tipo === "troca") return !e.feito;
  if (n.tipo === "natal") return podeLutarNoel(e);
  if (n.tipo === "rosa") return e.dia !== hoje();
  if (n.tipo === "ovoseg") return e.semana !== semanaAtual() && !(OVOS_SEGUNDA.every((k) => (e.tem || []).includes(k)) && e.pory);
  return false;
}
function dialogo(n, falas, fim) {
  let i = 0;
  const passo = () => { abrirPainel(n.nome, `<p class="fala">${esc(falas[i])}</p>`, `<button class="btn" id="dlgP">${i < falas.length - 1 ? "Próximo" : "Ok"}</button>`); $("dlgP").onclick = () => { i++; if (i < falas.length) passo(); else { fecharPainel(); if (fim) fim(); } }; };
  passo();
}
function darItens(itens, de) { const l = []; for (const [k, v] of Object.entries(itens)) { conta.mochila[k] = (conta.mochila[k] || 0) + v; l.push(v + " " + k); } salvar(); recebido(Object.entries(itens).map(([nome, q]) => ({ nome, q })), de); return l.join(", "); }
/* Guia: além da Pokébola do dia, recebe sugestões e problemas (vão para o Cammy e o Quarty lerem) */
const LEITORES_SUG = ["canaldocamaleao", "quarterao"];
function menuGuia(n) {
  const leitor = LEITORES_SUG.includes(String(conta.login || "").toLowerCase());
  abrirPainel(n.nome, `<p class="fala">Oi! Em que posso ajudar?</p>
    <div class="lin-acoes" style="flex-wrap:wrap"><button class="btn verde" id="gConv">💬 Conversar</button><button class="btn" id="gSug">💡 Mandar sugestão</button><button class="btn" id="gBug">🐞 Reportar problema</button>${leitor ? '<button class="btn" id="gVer">📬 Ver sugestões</button>' : ""}</div>`);
  $("pCorpo").onclick = null; $("gConv").onclick = () => falarComNpc(n, true);
  $("gSug").onclick = () => escreverSugestao(n, "sugestao");
  $("gBug").onclick = () => escreverSugestao(n, "problema");
  if (leitor) $("gVer").onclick = () => verSugestoes(n);
}
function escreverSugestao(n, tipo) {
  const prob = tipo === "problema";
  abrirPainel(n.nome, `<p class="fala">${prob ? "Achou algum problema? Conta pra mim o que aconteceu, onde você estava e o que fez antes. Eu passo direto pro Cammy e pro Quarty!" : "Tem uma ideia pro jogo? Escreve aqui que eu passo direto pro Cammy e pro Quarty!"}</p>
    <textarea id="gTxt" maxlength="600" rows="5" style="width:100%;box-sizing:border-box;border-radius:12px;padding:10px;font:inherit;resize:vertical" placeholder="${prob ? "Ex.: na Rota 3, quando entrei no portal, o jogo travou..." : "Ex.: queria um minigame de pesca..."}"></textarea>
    <div class="exemplo" style="margin:4px 0 0"><span id="gCont">0</span>/600 · vai com o seu nome (${esc(conta.nick || conta.login || "")})</div>`,
    `<button class="btn" id="gVolta">Voltar</button><button class="btn verde" id="gEnv">Enviar</button>`);
  $("pCorpo").onclick = null; const t = $("gTxt"); t.focus(); t.oninput = () => { $("gCont").textContent = t.value.length; };
  t.onkeydown = (ev) => ev.stopPropagation();   // digitar aqui não move o boneco
  $("gVolta").onclick = () => menuGuia(n);
  $("gEnv").onclick = async () => {
    const txt = t.value.trim(); if (txt.length < 3) { toast("Escreva um pouco mais."); return; }
    if (!ON.ativo || !ON.token) { toast("Precisa estar online para mandar."); return; }
    $("gEnv").disabled = true;
    try { const r = await srv("/sugestao", { tipo, txt, nome: conta.nick || conta.login });
      if (!r.ok) { toast(r.erro || "Não deu para mandar agora."); $("gEnv").disabled = false; return; }
      dialogo(n, [prob ? "Anotado! Obrigado por avisar, vou passar pro Cammy e pro Quarty." : "Que ideia boa! Já passei pro Cammy e pro Quarty. Obrigado!"]);
    } catch (e) { toast("Não deu para mandar agora. Tenta de novo daqui a pouco."); $("gEnv").disabled = false; }
  };
}
async function verSugestoes(n, acao) {
  let r; try { r = await srv("/sugestoes", acao || undefined); } catch (e) { toast("Não deu para abrir as sugestões agora."); return; }
  const lista = r.lista || [], nl = lista.filter((x) => !x.lido).length;
  abrirPainel("Sugestões e problemas", `<p class="exemplo" style="margin-top:0">${lista.length ? lista.length + " no total · " + nl + " não lida" + (nl === 1 ? "" : "s") : "Nada por enquanto."}</p>
    ${lista.map((x) => `<div class="card" style="display:block;text-align:left;margin-bottom:8px;${x.lido ? "opacity:.6" : ""}"><div><b>${x.tipo === "problema" ? "🐞 Problema" : "💡 Sugestão"}</b> · ${esc(x.nome)} <small>(@${esc(x.login)} · ${new Date(x.t).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })})</small></div>
      <div style="white-space:pre-wrap;margin:6px 0">${esc(x.txt)}</div><div class="lin-acoes">${x.lido ? "" : `<button class="btn" data-lido="${x.id}">Marcar como lida</button>`}<button class="btn" data-apagar="${x.id}">Apagar</button></div></div>`).join("")}`,
    `<button class="btn" id="gVolta2">Voltar</button>`);
  $("gVolta2").onclick = () => menuGuia(n);
  $("pCorpo").onclick = (ev) => { const l = ev.target.closest("[data-lido]"), a = ev.target.closest("[data-apagar]");
    if (l) verSugestoes(n, { lido: +l.dataset.lido }); if (a) verSugestoes(n, { apagar: +a.dataset.apagar }); };
}
function falarComNpc(n, direto) {
  if (n.id === "guia" && !direto) { menuGuia(n); return; }
  const e = npcEstado(n);
  if (n.tipo === "costura") { painelCostura(n); return; }
  if (n.tipo === "ovoseg") { falarOvoSegunda(n); return; }
  if (n.tipo === "bola") {
    if (e.dia === hoje()) { dialogo(n, ["Já te dei a de hoje! Volta amanhã."]); return; }
    const bola = sortearPeso(SORTEIO_BOLAS)[0]; e.dia = hoje(); conta.mochila[bola] = (conta.mochila[bola] || 0) + 1; salvar(); recebido([{ nome: bola, q: 1 }], "de " + n.nome);
    dialogo(n, [...(n.fala || []), "Hoje é uma " + bola + "!"]); addMsg("", n.nome + " te deu uma " + bola + ".", "sis", "cidade"); return;
  }
  if (n.tipo === "diaria") {
    if (e.dia === hoje()) { dialogo(n, ["Obrigada pela ajuda de hoje! Amanhã tem mais."]); return; }
    const feito = n.pede.conta(), ok = feito >= n.pede.meta;
    abrirPainel(n.nome, `<p class="fala">${ok ? "Você conseguiu! Toma o combinado." : "Me ajuda? Preciso que você consiga " + esc(n.pede.txt) + "."}</p><div class="barra"><i style="width:${Math.min(100, feito / n.pede.meta * 100)}%"></i></div><div class="exemplo">${Math.min(feito, n.pede.meta)} de ${n.pede.meta} · a quest reinicia todo dia</div>`,
      ok ? `<button class="btn verde" id="qOk">Receber</button>` : `<button class="btn" id="qOk">Combinado</button>`);
    $("qOk").onclick = () => { if (ok) { e.dia = hoje(); const g = darItens(n.da(), "de " + n.nome); addMsg("", n.nome + " te deu " + g + ".", "sis", "cidade"); } fecharPainel(); };
    return;
  }
  if (n.tipo === "troca") {
    if (e.feito) { dialogo(n, ["Meu " + POKES[n.quer].nome + " tá muito feliz! Obrigado pela troca."]); return; }
    const tem = conta.pokes.find((q) => q.k === n.quer && !trabalhando(q.uid) && !(conta.time.length === 1 && conta.time[0] === q.uid));
    abrirPainel(n.nome, `<p class="fala">Ei! Você tem um <b>${POKES[n.quer].nome}</b>? Eu troco pelo meu <b>${POKES[n.oferece[0]].nome}</b>!</p>
      <div class="troca npc"><div class="card"><div class="sb"><div class="spr" style="${estiloSprite(n.quer, 1.4)}"></div></div><div class="nm">${POKES[n.quer].nome}</div><div>você dá</div></div><div class="seta">⇄</div><div class="card"><div class="sb"><div class="spr" style="${estiloSprite(n.oferece[0], 1.4)}"></div></div><div class="nm">${POKES[n.oferece[0]].nome}</div><div>Nv ${n.oferece[1]} · você recebe</div></div></div>`,
      tem ? `<button class="btn verde" id="qOk">Trocar</button>` : `<button class="btn" id="qOk">Vou procurar um</button>`);
    $("qOk").onclick = () => {
      if (!tem) { fecharPainel(); return; }
      conta.pokes = conta.pokes.filter((x) => x.uid !== tem.uid); const novo = novoPoke(n.oferece[0], n.oferece[1], { origem: "troca com " + n.nome, ap: "" }); conta.pokes.push(novo);
      conta.time = conta.time.map((u) => (u === tem.uid ? novo.uid : u)); conta.dex.visto[novo.k] = conta.dex.pego[novo.k] = 1; e.feito = true; sincronizarParceiro(); salvar(); atualizarInfo(); recebido([{ poke: novo.k, nv: novo.nv }], "troca com " + n.nome, "Troca feita!");
      dialogo(n, ["Eba! Cuida bem do meu " + POKES[novo.k].nome + "!"]); addMsg("", `Você trocou ${POKES[tem.k].nome} por ${POKES[novo.k].nome} com ${n.nome}.`, "sis", "cidade");
    };
    return;
  }
  if (n.tipo === "rosa") { trocaRosa(n); return; }
  if (n.tipo === "natal") {
    if (!podeLutarNoel(e)) { dialogo(n, ["Ho ho ho! Feliz Natal, " + conta.nick + "!", e.luta2 ? "Já lutamos as duas vezes. Cuida bem do Delibird!" : "Volte no dia de Natal (25/12) para a nossa revanche!"]); return; }
    abrirPainel(n.nome, `<p class="fala">Ho ho ho! Quer um presente? Então vença o meu Delibird! Ele está entre os níveis 90 e 99... boa sorte!</p><div class="exemplo">Prêmio: um Delibird, uma Friend Ball, uma Love Ball e um Gorro de Natal para o seu personagem.${n.placeholder ? " (O visual do Papai Noel é provisório.)" : ""}</div>`,
      `<button class="btn" id="qNao">Agora não</button><button class="btn verm" id="qOk">Batalhar!</button>`);
    $("qNao").onclick = fecharPainel;
    $("qOk").onclick = () => { fecharPainel(); if (!e.luta1) e.luta1 = 1; else e.luta2 = new Date().getFullYear(); salvar();   // só 2 lutas: a primeira e uma no Natal
      const sh = Math.random() < 0.5; iniciarBatalha("delibird", 90 + (nb() * 10 | 0), "treinador", { nome: "Papai Noel", npc: n, shiny: sh }); };
  }
}
function trocaRosa(n) {
  const e = npcEstado(n);
  if (e.dia === hoje()) { dialogo(n, ["Na quarta usamos rosa! Que fofura, né? Volta na próxima quarta que tem outra batalha rosinha!"]); return; }
  abrirPainel(n.nome, `<p class="fala"><b style="color:#ff9ccc">Na quarta usamos rosa!</b> Toda quarta eu passo aqui do lado da Loja. Vamos batalhar? Eu uso um dos meus Pokémon rosa e, se você vencer, eu troco com você o Pokémon que eu usei!</p>
    <div class="rosas">${n.rosas.map(([k]) => `<div title="${POKES[k].nome}"><div class="spr" style="${estiloSprite(k, 1)}"></div><small>${POKES[k].nome}</small></div>`).join("")}</div>`,
    `<button class="btn" id="qNao">Agora não</button><button class="btn verm" id="qOk">Batalhar!</button>`);
  $("qNao").onclick = fecharPainel;
  $("qOk").onclick = () => { const [k, a, b] = n.rosas[nb() * n.rosas.length | 0]; n.usado = [k, a + (nb() * (b - a + 1) | 0), Math.random() < 0.01]; fecharPainel(); iniciarBatalha(n.usado[0], n.usado[1], "treinador", { nome: "Regina", npc: n, shiny: n.usado[2] }); };
}
function escolherTrocaRosa(n, escolhido) {
  const [k, nv, brilha] = n.usado, meus = conta.pokes.filter((q) => !trabalhando(q.uid) && !(conta.time.length === 1 && conta.time[0] === q.uid));
  abrirPainel(n.nome, `<p class="fala">Você venceu! Como prometido, meu <b>${POKES[k].nome}${brilha ? " brilhante ★" : ""}</b> (Nv ${nv}) é seu. Qual Pokémon você me dá em troca?</p>
    <div class="grade">${meus.map((q) => `<button class="card esc ${escolhido === q.uid ? "ativo" : ""}" data-of="${q.uid}"><div class="sb"><div class="spr" style="${estiloSprite(q.k, 1.2)}"></div></div><div class="nm">${esc(nomePoke(q))}</div><div>Nv ${q.nv}</div></button>`).join("")}</div>`,
    `<button class="btn verde" id="qOk" ${escolhido ? "" : "disabled"}>Trocar</button>`);
  $("pCorpo").onclick = (ev) => { const b = ev.target.closest("[data-of]"); if (b) escolherTrocaRosa(n, +b.dataset.of); };
  $("qOk").onclick = () => {
    const q = pokeUid(escolhido); if (!q) return; const e = npcEstado(n);
    conta.pokes = conta.pokes.filter((x) => x.uid !== q.uid); const novo = novoPoke(k, nv, { origem: "troca com a Regina", bola: "Love Ball", shiny: brilha });
    conta.pokes.push(novo); conta.time = conta.time.map((u) => (u === q.uid ? novo.uid : u)); conta.dex.visto[k] = conta.dex.pego[k] = 1; e.dia = hoje();
    sincronizarParceiro(); salvar(); atualizarInfo(); recebido([{ poke: k, shiny: novo.shiny, nv }], "troca com a Regina", "Troca rosa!"); addMsg("", `A Regina trocou seu ${nomePoke(q)} pelo ${POKES[k].nome}${novo.shiny ? " brilhante" : ""} dela!`, "sis", "cidade");
    abrirPainel("Troca rosa!", `<div class="troca-ok"><div class="spr" style="${estiloSprite(k, 2)}"></div><p>Você recebeu o <b>${POKES[k].nome}</b>${novo.shiny ? " brilhante ★" : ""} da Regina (Nv ${nv}), numa Love Ball! Na quarta usamos rosa!</p></div>`);
  };
}
function diaDeNatal() { const d = new Date(); return (d.getMonth() === 11 && d.getDate() === 25) || modoNatalTeste; }
function podeLutarNoel(e) { return !e.luta1 || (diaDeNatal() && !e.luta2); }
function premioNatal(n) {
  const e = npcEstado(n); e.feito = true; conta.itens = conta.itens || []; if (!conta.itens.includes("gorro_natal")) conta.itens.push("gorro_natal");
  const sh = !!(bat && bat.sel && bat.sel.shiny) || !!premioNatal.sh;
  const d = novoPoke("delibird", 10, { origem: "presente do Papai Noel", bola: "Friend Ball", shiny: sh }); conta.pokes.push(d); if (timeTemVaga()) conta.time.push(d.uid); conta.dex.visto.delibird = conta.dex.pego.delibird = 1;
  conta.mochila["Friend Ball"] = (conta.mochila["Friend Ball"] || 0) + 1; conta.mochila["Love Ball"] = (conta.mochila["Love Ball"] || 0) + 1; sincronizarParceiro(); salvar();
  recebido([{ poke: "delibird", nv: 10, shiny: sh }, { nome: "Friend Ball", q: 1 }, { nome: "Love Ball", q: 1 }, { nome: "gorro_natal", q: 1 }], "presente do Papai Noel", "Feliz Natal!");
  if (sh) anunciar({ tipo: "shiny", k: "delibird", shiny: true, nome: conta.nick }, true);
  dialogo(n, ["Ho ho ho! Que batalha!", "Você ganhou um Delibird" + (sh ? " BRILHANTE" : "") + ", uma Friend Ball, uma Love Ball e um Gorro de Natal!", "Coloque o gorro em Visual → Chapéu. Feliz Natal!"]);
}

/* gorro de Natal desenhado por cima da cabeça (provisório até virar arte do Gemini) */
function desenharGorro(g, vista, col) {
  const linha = LINHA_VISTA[vista], top = ROSTO.topo[vista][col] - 3, cx = 32, lado = linha === 2 ? -1 : 1, y0 = top - 6, yb = top + 5;
  const forma = (cor, mais) => { g.fillStyle = cor; for (let y = y0; y <= yb; y++) { const f = (y - y0) / (yb - y0), w = Math.round(3 + f * 19) + mais * 2, off = Math.round((1 - f) * (1 - f) * 9 * lado); g.fillRect(Math.round(cx - w / 2 + off), y - mais, w, 1 + mais); } };
  forma("#3a1012", 1); forma("#d8312c", 0);
  g.fillStyle = "#a8201e"; for (let y = y0 + 3; y <= yb; y++) { const f = (y - y0) / (yb - y0), w = Math.round(3 + f * 19), off = Math.round((1 - f) * (1 - f) * 9 * lado); g.fillRect(Math.round(cx + w / 2 + off) - 3, y, 3, 1); }
  g.fillStyle = "#3a3a44"; g.fillRect(cx - 13, yb, 26, 5); g.fillStyle = "#ffffff"; g.fillRect(cx - 12, yb + 1, 24, 3); g.fillStyle = "#d9dde8"; g.fillRect(cx - 12, yb + 3, 24, 1);
  const px = Math.round(cx + 9 * lado), py = y0 - 1; g.fillStyle = "#3a3a44"; g.fillRect(px - 3, py - 3, 6, 6); g.fillStyle = "#fff"; g.fillRect(px - 2, py - 2, 4, 4); g.fillStyle = "#d9dde8"; g.fillRect(px, py, 2, 2);
}

function desenharEstacoesChao(t) {
  for (const e of ESTACOES) { const x = e.x * T + T / 2, y = e.y * T + T * 0.7; ctx.strokeStyle = `rgba(255,226,120,${0.45 + Math.sin(t * 3 + e.x) * 0.25})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y, 9, 4, 0, 0, 7); ctx.stroke(); }
}
function desenharTrabalhador(e, tr, t) {
  const p0 = pokeUid(tr.uid); if (!p0) return; const k = p0.k, im = IMG[k + "idle"], pk = POKES[k]; if (!im.complete || !im.naturalWidth) return;
  const [fw, fh, durs] = pk.i, total = durs.reduce((a, b) => a + b, 0); let tick = (t * 60) % total, f = 0; while (tick >= durs[f]) { tick -= durs[f]; f++; }
  const x = e.x * T + T * 1.2, y = e.y * T + T / 2, cava = ["pedreira", "mina"].includes(e.tipo);
  const fase = (t * 1.4 + e.x) % 1, desce = cava ? (fase < 0.5 ? fase * 2 : 2 - fase * 2) * 7 : 0, pulo = cava ? 0 : Math.abs(Math.sin(t * 6)) * 2;
  ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(x, y + 2, 7, 2.5, 0, 0, 7); ctx.fill();
  if (cava) {                                                // o Pokémon cava para baixo: some no buraco e volta
    ctx.save(); ctx.beginPath(); ctx.rect(x - 30, y - 60, 60, 62); ctx.clip();
    ctx.drawImage(im, f * fw, 0, fw, fh, Math.round(x - fw / 2), Math.round(y - fh / 2 - 6 + desce), fw, fh); ctx.restore();
    ctx.fillStyle = "#3a2e24"; ctx.beginPath(); ctx.ellipse(x, y + 1, 8, 3, 0, 0, 7); ctx.fill();
    if (fase > 0.45 && fase < 0.6) for (let i = 0; i < 6; i++) { const a = i * 1.05 + t, r = 5 + (fase - 0.45) * 60; ctx.fillStyle = i % 2 ? "#c9b48a" : "#ffe9a0"; ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y - 2 - Math.abs(Math.sin(a)) * r * 0.6), 2, 2); }
  } else ctx.drawImage(im, f * fw, 0, fw, fh, Math.round(x - fw / 2), Math.round(y - fh / 2 - 6 - pulo), fw, fh);
}
function desenharEstacoesTexto(tela, t) {
  for (const e of ESTACOES) {
    const ti = ESTACOES_TIPO[e.tipo], tr = (conta && conta.estacoes || {})[e.id], [sx, sy] = tela(e.x * T + T / 2, e.y * T - T / 2);
    if (!tr) { texto(ti.nome, sx, sy, "#ffe9a0", 12); continue; }
    const pct = Math.min(1, (Date.now() - tr.ini) / tempoEst(e, tr));
    if (pct >= 1) texto("!", sx, sy - 6 + Math.sin(t * 5) * 3, "#ffd84a", 22);
    else { ctx.fillStyle = "rgba(10,16,30,.8)"; ctx.fillRect(sx - 18, sy - 4, 36, 6); ctx.fillStyle = "#6fd387"; ctx.fillRect(sx - 17, sy - 3, 34 * pct, 4); }
  }
}

/* ---------------- avisos ---------------- */
let toastT;
function toast(t) { const el = $("toast"); el.textContent = t; el.classList.remove("oculto"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.add("oculto"), 3200); }
function mostrarAviso(t) { $("aviso").textContent = t; $("aviso").classList.toggle("oculto", !t); }


/* ---------------- "Você recebeu!": alerta no alto da tela com o sprite do que chegou ----------------
   recebido([{ nome, q }] ou [{ poke: k, shiny }] ou [{ fita: id }], "de quem / de onde"). Vários seguidos entram na fila. */
const ICONES = {}, filaRecebido = []; let recebendo = false;
const COR_APRI = { vermelha: "#e0473a", azul: "#3d7be0", amarela: "#f2c53d", verde: "#4fb45a", rosa: "#f28cc0", preta: "#3a3a46", branca: "#f4f4ee" };
function iconeItem(nome) {
  if (BOLAS[nome]) return imgBola(nome);
  if (ICONES[nome]) return ICONES[nome];
  const c = document.createElement("canvas"); c.width = c.height = 16; const g = c.getContext("2d");
  const px = (x, y, w, h, cor) => { g.fillStyle = cor; g.fillRect(x, y, w, h); };
  const bola = (cx, cy, r, cor, borda) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = x * x + y * y; if (d <= r * r) px(cx + x, cy + y, 1, 1, d > (r - 1) * (r - 1) ? borda : cor); } };
  const ap = /Apricorn (\w+)/.exec(nome), se = /Semente (\w+)/.exec(nome);
  if (ap) { const k = COR_APRI[ap[1]] || "#c66"; bola(8, 9, 6, k, "#2a1e18"); px(5, 6, 2, 2, "rgba(255,255,255,.75)"); px(8, 1, 1, 3, "#6b4a2a"); px(9, 1, 3, 2, "#4fa04a"); }
  else if (se) { const k = COR_APRI[se[1]] || "#c66"; px(4, 4, 8, 10, "#2a1e18"); px(5, 5, 6, 8, "#b88a52"); px(6, 6, 2, 3, "#e0c08a"); px(5, 11, 6, 2, k); px(7, 2, 2, 3, "#4fa04a"); }
  else if (/Hiper Mel|^Mel/.test(nome)) { const hip = /Hiper/.test(nome); px(3, 4, 10, 11, "#2a1e18"); px(4, 5, 8, 9, hip ? "#ff9a2a" : "#ffc43a"); px(5, 6, 2, 6, "rgba(255,255,255,.55)"); px(4, 2, 8, 3, "#2a1e18"); px(5, 3, 6, 1, hip ? "#c0303a" : "#d9a35a"); }
  else if (nome === "Ovo") { bola(8, 9, 6, "#fff8e8", "#6a5a40"); px(5, 5, 2, 3, "#ffffff"); px(9, 9, 3, 2, "#7fd0a0"); px(5, 11, 2, 2, "#7fd0a0"); px(8, 2, 1, 1, "#6a5a40"); }
  else if (/^Carta:/.test(nome)) { px(1, 3, 14, 10, "#6a4a2a"); px(2, 4, 12, 8, "#fff6e0"); for (let i = 0; i < 6; i++) { px(2 + i, 4 + i, 1, 1, "#c9a26a"); px(13 - i, 4 + i, 1, 1, "#c9a26a"); } px(7, 8, 2, 2, "#e8434f"); }
  else if (TIPO_DO_ITEM[nome]) { const k = TIPOS_COR[TIPO_DO_ITEM[nome]]; px(3, 3, 10, 11, "#1a1626"); px(4, 4, 8, 9, k); px(5, 5, 3, 3, "rgba(255,255,255,.75)"); px(6, 1, 4, 3, "#1a1626"); px(7, 2, 2, 2, "#ffd84a"); px(4, 12, 8, 1, "rgba(0,0,0,.3)"); }
  else if (TIPO_DO_DROP[nome]) { const k = TIPOS_COR[TIPO_DO_DROP[nome]]; px(5, 2, 6, 12, "#1a1626"); px(3, 4, 10, 8, "#1a1626"); px(6, 3, 4, 10, k); px(4, 5, 8, 6, k); px(5, 5, 3, 3, "rgba(255,255,255,.7)"); px(9, 10, 2, 2, "rgba(0,0,0,.25)"); }
  else if (nome === "TM" || nome === "HM") { const k = nome === "TM" ? ["#3d6dd8", "#9ac4ff"] : ["#d89a2a", "#ffe08a"]; bola(8, 8, 7, k[0], "#14142a"); bola(8, 8, 3, k[1], "#14142a"); px(8, 8, 1, 1, "#14142a"); px(4, 4, 2, 2, "rgba(255,255,255,.7)"); }
  else if (nome === "Essência") { px(6, 1, 4, 3, "#c98bff"); px(4, 4, 8, 9, "#2a1640"); px(5, 4, 6, 8, "#8a4ae0"); px(6, 5, 2, 5, "#e6c8ff"); px(5, 12, 6, 2, "#5a2aa0"); px(2, 2, 1, 2, "#e6c8ff"); px(13, 6, 1, 2, "#e6c8ff"); }
  else if (/Doce de XP/.test(nome)) { const g = / G$/.test(nome); px(4, 3, 8, 10, "#14204a"); px(5, 4, 6, 8, g ? "#f0b030" : "#5ad08a"); px(5, 4, 3, 3, "#fff6c8"); px(0, 4, 4, 2, "#14204a"); px(0, 10, 4, 2, "#14204a"); px(1, 5, 3, 5, g ? "#ffe08a" : "#c8f4d8"); px(12, 4, 4, 2, "#14204a"); px(12, 10, 4, 2, "#14204a"); px(12, 5, 3, 5, g ? "#ffe08a" : "#c8f4d8"); }
  else if (nome === "Amuleto da Sorte") { px(7, 0, 2, 4, "#8a6a2a"); bola(8, 9, 5, "#ffd84a", "#6a4a10"); px(6, 7, 2, 2, "#fff6c8"); px(7, 9, 2, 3, "#c08a20"); }
  else if (/Álbum completo/.test(nome)) { px(2, 2, 12, 12, "#2a1640"); px(3, 3, 10, 10, "#ffd84a"); px(5, 5, 6, 6, "#fff6c8"); px(7, 4, 2, 8, "#c08a20"); }
  else if (/Berry/.test(nome)) { px(3, 6, 10, 8, "#14204a"); px(4, 5, 8, 10, "#14204a"); px(4, 7, 8, 6, "#3d8af0"); px(5, 6, 6, 8, "#3d8af0"); px(5, 12, 6, 2, "#2a5ac0"); px(6, 7, 1, 5, "#7fb8ff"); px(9, 7, 1, 5, "#2a5ac0"); px(5, 7, 2, 2, "#d0e6ff"); px(4, 2, 3, 3, "#4fb45a"); px(9, 2, 3, 3, "#4fb45a"); px(7, 3, 2, 3, "#2f7a2a"); }
  else if (/Rare Candy/.test(nome)) { px(4, 3, 8, 10, "#14204a"); px(5, 4, 6, 8, "#5a8af0"); px(5, 4, 3, 3, "#c8dcff"); px(7, 7, 2, 4, "#2a4ab0"); px(0, 4, 4, 2, "#14204a"); px(0, 10, 4, 2, "#14204a"); px(1, 5, 3, 5, "#f4f4ee"); px(12, 4, 4, 2, "#14204a"); px(12, 10, 4, 2, "#14204a"); px(12, 5, 3, 5, "#f4f4ee"); }
  else if (0) { px(5, 4, 6, 8, "#14204a"); px(6, 5, 4, 6, "#5a8af0"); px(6, 5, 2, 2, "#c8dcff"); px(1, 5, 4, 2, "#14204a"); px(1, 9, 4, 2, "#14204a"); px(2, 6, 3, 4, "#f4f4ee"); px(11, 5, 4, 2, "#14204a"); px(11, 9, 4, 2, "#14204a"); px(11, 6, 3, 4, "#f4f4ee"); }
  else if (/Fragmento|Cristal/.test(nome)) { px(6, 1, 4, 14, "#1d4a66"); px(4, 4, 8, 9, "#1d4a66"); px(7, 2, 2, 12, "#7fe8ff"); px(5, 5, 6, 7, "#4cc8f0"); px(6, 5, 2, 5, "#d8fbff"); }
  else if (/Pó Estelar/.test(nome)) { px(4, 6, 8, 9, "#3a2a4a"); px(5, 7, 6, 7, "#b07ae0"); px(6, 4, 4, 2, "#3a2a4a"); px(7, 9, 2, 2, "#fff6a0"); px(2, 2, 1, 3, "#ffe36a"); px(1, 3, 3, 1, "#ffe36a"); px(13, 1, 1, 3, "#ffe36a"); px(12, 2, 3, 1, "#ffe36a"); }
  else if (/^Pedra d/.test(nome)) { const k = /Fogo/.test(nome) ? ["#ff7a2a", "#ffd04a"] : /Água/.test(nome) ? ["#2a7af0", "#9adcff"] : /Trovão/.test(nome) ? ["#e8c820", "#fff7a0"] : ["#6a6a8a", "#e8e8ff"];
    px(5, 1, 6, 14, "#22202a"); px(3, 3, 10, 10, "#22202a"); px(6, 2, 4, 12, k[0]); px(4, 4, 8, 8, k[0]); px(6, 4, 3, 5, k[1]); }
  else if (/Minério/.test(nome)) { const fe = /Ferro/.test(nome); px(2, 5, 12, 9, "#2a2a30"); px(4, 3, 8, 3, "#2a2a30"); px(3, 6, 10, 7, fe ? "#7a6a64" : "#9a9aa4"); px(5, 4, 6, 3, fe ? "#8a7a72" : "#b4b4be");
    for (const [x, y] of [[5, 7], [9, 9], [11, 6]]) px(x, y, 2, 2, fe ? "#e08a4a" : "#e8f2ff"); }
  else if (nome === "gorro_natal" || /Gorro/.test(nome)) { px(3, 4, 7, 7, "#d42a2a"); px(9, 2, 3, 4, "#d42a2a"); px(11, 1, 3, 3, "#fff"); px(1, 10, 13, 4, "#f4f4f4"); px(4, 5, 2, 3, "#ff6a5a"); }
  else if (/Chapéu do Pikachu|chapeu_pikachu/.test(nome)) { px(2, 6, 12, 9, "#d8a820"); px(1, 4, 14, 3, "#f2c83a"); px(7, 4, 2, 11, "#c0303a"); px(5, 1, 2, 3, "#c0303a"); px(9, 1, 2, 3, "#c0303a"); px(6, 8, 4, 1, "#fff"); px(9, 9, 1, 2, "#fff"); px(7, 11, 2, 1, "#fff"); px(7, 13, 2, 1, "#fff"); }
  else { px(2, 6, 12, 9, "#a8303a"); px(1, 4, 14, 3, "#d0404a"); px(7, 4, 2, 11, "#ffd84a"); px(5, 1, 2, 3, "#ffd84a"); px(9, 1, 2, 3, "#ffd84a"); }
  return (ICONES[nome] = c.toDataURL());
}
function agrupar(lista) { const m = {}; for (const n of lista) m[n] = (m[n] || 0) + 1; return Object.entries(m).map(([nome, q]) => ({ nome, q })); }
function recebido(itens, de, titulo) { if (!itens || !itens.length) return; filaRecebido.push({ itens, de, titulo }); if (!recebendo) proximoRecebido(); }
function proximoRecebido() {
  const r = filaRecebido.shift(), el = $("recebido"); if (!r) { recebendo = false; return; } recebendo = true;
  const linha = (it) => {
    if (it.poke) { const pk = POKES[it.poke]; return `<div class="rc-it"><span class="rc-ic poke"><img src="${srcPoke(pk)}" alt=""></span><span><b>${esc(pk.nome)}</b>${it.shiny ? ' <i class="rc-sh">★ brilhante</i>' : ""}${it.nv ? ` <small>Nv ${it.nv}</small>` : ""}</span></div>`; }
    if (it.fita) { const f = FITAS.find((x) => x.id === it.fita); return `<div class="rc-it"><span class="rc-ic"><img src="fitas/${it.fita}.png" alt=""></span><span><b>${esc(f ? f.nome : it.fita)}</b></span></div>`; }
    if (it.carta) return `<div class="rc-it"><span class="rc-ic poke"><img src="${srcPoke(POKES[it.carta])}" alt=""></span><span><b>${esc(it.nome)}</b> <small>para o álbum</small></span></div>`;
    if (it.dinheiro) return `<div class="rc-it"><span class="rc-ic"><b class="rc-din">₽</b></span><span><em>+${it.q.toLocaleString("pt-BR")} ₽</em></span></div>`;
    const nm = it.nome === "gorro_natal" ? "Gorro de Natal" : it.nome;
    return `<div class="rc-it"><span class="rc-ic"><img src="${iconeItem(it.nome)}" alt=""></span><span>${it.q > 1 ? `<em>${it.q}×</em> ` : ""}<b>${esc(nm)}</b></span></div>`;
  };
  el.innerHTML = `<div class="rc-raios"></div><div class="rc-tit">${esc(r.titulo || "Você recebeu!")}</div>${r.de ? `<div class="rc-de">${esc(r.de)}</div>` : ""}<div class="rc-lista">${r.itens.slice(0, 5).map(linha).join("")}</div>`;
  el.className = ""; void el.offsetWidth; el.className = "entra";
  setTimeout(() => { el.className = "sai"; setTimeout(proximoRecebido, 380); }, 2600 + Math.min(4, r.itens.length) * 350);
}

/* ---------------- Passe do Sub: 1 por mês para quem é sub no canal ----------------
   Materiais da forja + bolas. O 1º passe ainda dá o Chapéu do Pikachu (o visual dele ainda vai ser feito). */
const PASSE = [
  ["Premier Ball", 10], ["Ultra Ball", 10], ["Love Ball", 2], ["Friend Ball", 2], ["Moon Ball", 2],
  ["Apricorn vermelha", 4], ["Apricorn azul", 4], ["Apricorn amarela", 4], ["Apricorn rosa", 4], ["Apricorn verde", 4],
  ["Minério", 8], ["Minério de Ferro", 4], ["Pó Estelar", 4], ["Fragmento de Cristal", 2]
];
function mesAtual() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }
function painelPasse() {
  conta.passes = conta.passes || []; const pegou = conta.passes.includes(mesAtual()), primeiro = !conta.passes.length;
  const nomeMes = new Date().toLocaleDateString("pt-BR", { month: "long" });
  const card = (nome, q, extra) => `<div class="pc-it${extra ? " " + extra : ""}"><img src="${iconeItem(nome)}" alt=""><b>${q > 1 ? q + "× " : ""}${esc(nome === "chapeu_pikachu" ? "Chapéu do Pikachu" : nome)}</b>${extra === "novo" ? "<small>só no 1º passe · visual em breve</small>" : ""}</div>`;
  const itens = PASSE.map(([n, q]) => card(n, q)).join("") + (primeiro || !(conta.itens || []).includes("chapeu_pikachu") ? card("chapeu_pikachu", 1, "novo") : "");
  const botao = !conta.sub ? `<button class="btn" disabled>Só para quem é sub no canal</button><p class="pc-nota">Seja sub na Twitch do Canal do Camaleão para liberar o passe todo mês.</p>`
    : pegou ? `<button class="btn" disabled>Passe de ${nomeMes} já resgatado ✓</button><p class="pc-nota">O próximo passe chega no começo do mês que vem.</p>`
    : `<button class="btn verde" id="pcPegar">Resgatar o passe de ${nomeMes}</button>`;
  abrirPainel("Passe do Sub", `<div class="passe"><div class="pc-topo"><span class="chip sub">Sub</span> <b>Passe de ${nomeMes}</b><small>${conta.passes.length} passe(s) resgatado(s)</small></div><div class="pc-grade">${itens}</div>${botao}</div>`);
  const b = $("pcPegar"); if (!b) return;
  b.onclick = () => {
    if (!conta.sub || conta.passes.includes(mesAtual())) return;
    const lista = PASSE.map(([nome, q]) => { conta.mochila[nome] = (conta.mochila[nome] || 0) + q; return { nome, q }; });
    conta.itens = conta.itens || []; if (!conta.itens.includes("chapeu_pikachu")) { conta.itens.push("chapeu_pikachu"); lista.push({ nome: "Chapéu do Pikachu", q: 1 }); }
    conta.passes.push(mesAtual()); salvar();
    recebido(lista.slice(0, 5), "Passe do Sub de " + nomeMes, "Passe resgatado!"); recebido(lista.slice(5, 10), "Passe do Sub de " + nomeMes, "Materiais da forja!"); if (lista.length > 10) recebido(lista.slice(10), "Passe do Sub de " + nomeMes, "E mais!");
    addMsg("", "Você resgatou o Passe do Sub de " + nomeMes + ".", "sis", "cidade"); painelPasse();
  };
}

/* ---------------- Mercado: vende Pokémon e itens pelo ₽ do jogo (Pokébolas não são vendidas) ---------------- */
const PRECO_ITEM = { "Essência": 35, "Doce de XP G": 700, "Doce de XP": 150, "Amuleto da Sorte": 1200, "Escama de Dragão": 260, "Pérola Rosa": 120, "Laço Brilhante": 110, "Apricorn": 40, "Semente": 60, "Minério de Ferro": 60, "Minério": 30, "Pó Estelar": 120, "Pedra d": 400, "Fragmento de Cristal": 150, "Hiper Mel": 150, "Mel": 50, "Oran Berry": 30, "Rare Candy": 900 };
function precoItem(n) { if (PRECO_ITEM[n]) return PRECO_ITEM[n]; for (const [k, v] of Object.entries(PRECO_ITEM)) if (n.startsWith(k)) return v; return TIPO_DO_ITEM[n] ? 450 : TIPO_DO_DROP[n] ? 60 : 25; }
function vendivel(n) { return !BOLAS[n] && !/^Vara /.test(n); }
function estagio(k) { let e = 1, f = k; for (let i = 0; i < 3; i++) { const pai = Object.keys(POKES).find((q) => POKES[q].evo.some(([x]) => x === f)); if (!pai) break; f = pai; e++; } return e; }
function precoPoke(p) { return Math.round((80 + p.nv * 22) * [1, 1, 1.6, 2.4][estagio(p.k)] * (p.shiny ? 10 : 1) / 5) * 5; }
let vendaConfirma = null, abaMerc = "comprar";
/* anúncios dos outros jogadores (demo): mudam todo dia. Na versão final vêm do servidor */
function anunciosDoDia() {
  conta.mercado = conta.mercado || {};
  if (conta.mercado.dia !== hoje()) {
    let h = 7; for (const c of hoje()) h = (h * 31 + c.charCodeAt(0)) >>> 0; const r = rnd(h), ks = Object.keys(YMMAC), vend = [...NOMES_BOT, ...NOMES_LONGE];
    conta.mercado = { dia: hoje(), lista: Array.from({ length: 12 }, (_, i) => {
      const k = ks[r() * ks.length | 0], nv = 3 + (r() * 45 | 0), p = { k, nv, iv: Array.from({ length: 6 }, () => r() * 32 | 0), n: r() * 25 | 0, shiny: r() < 0.06, bola: ["Poké Ball", "Great Ball", "Ultra Ball", "Love Ball", "Moon Ball", "Premier Ball"][r() * 6 | 0] };
      return { id: "b" + i, vend: vend[r() * vend.length | 0], p, preco: Math.max(50, Math.round(valorSugerido(p) * (0.7 + r() * 1.1) / 10) * 10) }; }) };
  }
  return conta.mercado.lista;
}
function cardAnuncio(an, meu) {
  const p = an.p, pk = POKES[p.k], fz = forcaIV(p.iv);
  return `<div class="card pk anuncio ${p.shiny ? "brilha" : ""}"><div class="sb"><div class="spr" style="${estiloSprite(p.k, 1.4)}"></div></div><div class="nm">${esc(p.ap || pk.nome)}${p.shiny ? " ★" : ""}</div>
    <div>Nv ${p.nv} · ${chipRaridade(p.k)}</div><div class="tipos">${pk.tipos.map((t) => `<em style="background:${TIPOS_COR[t]}">${t}</em>`).join("")}</div>
    <div class="fz-lin"><span style="color:${corForca(fz)}">Força ${fz}%</span> · ${notaForca(fz)}</div><div class="ivs-mini">${p.iv.map((v) => `<i style="height:${4 + v / 31 * 14}px;background:${v === 31 ? "#ffd84a" : v >= 24 ? "#6fe08a" : v >= 12 ? "#7fc4ff" : "#ff8a8a"}"></i>`).join("")}</div>
    <div class="vend">${meu ? "Seu anúncio" : "vendido por <b>" + esc(an.vend) + "</b>"}</div><div class="pr merc">${an.preco.toLocaleString("pt-BR")} ₽</div>
    ${meu ? `<button class="btn" data-cancela="${an.id}">Tirar do mercado</button>` : `<button class="btn verde" data-compra-an="${an.id}" ${conta.dinheiro < an.preco ? "disabled" : ""}>${conta.dinheiro < an.preco ? "Falta ₽" : "Comprar"}</button>`}
    <button class="btn mini ficha-b" data-ficha-an="${an.id}">Ver status</button></div>`;
}
/* ===== Mercado de itens: livro de ofertas (quem vende anuncia o preço; quem precisa faz pedido de compra) =====
   Economia: o "preço de mercado" sai das negociações de verdade (média das últimas). Contra inflação:
   taxa de 5% em toda venda (o dinheiro some do jogo), taxa de anúncio de 1% (mín. 1 ₽), preço entre 25% e 400% do preço de mercado,
   anúncios e pedidos vencem em 3 dias (o item/dinheiro volta). Os outros jogadores aqui são simulados até o servidor ligar. */
const TAXA_VENDA = 0.05, TAXA_ANUNCIO = 0.01, VALIDADE = 3 * 86400000;
const catalogo = () => ["Essência", ...Object.values(DROP_TIPO), "Doce de XP", "Doce de XP G", "Amuleto da Sorte", "Rare Candy", "Oran Berry", "Mel", "Hiper Mel", "Minério", "Minério de Ferro", "Pó Estelar", "Fragmento de Cristal", "Pedra do Fogo", "Pedra da Água", "Pedra do Trovão", "Pedra da Lua", ...Object.values(ITEM_DO_TIPO), ...APRICORNS.map((c) => "Apricorn " + c), ...APRICORNS.map((c) => "Semente " + c)];
function cartaK(n) { if (!n.startsWith("Carta de ")) return null; const nm = n.slice(9); return Object.keys(POKES).find((k) => POKES[k].nome === nm) || null; }
function invQ(n) { const k = cartaK(n); return k ? Math.max(0, ((conta.cartas || {})[k] || 0) - 1) : conta.mochila[n] || 0; }   // carta: só as repetidas
function invTira(n, q) { const k = cartaK(n); if (k) conta.cartas[k] -= q; else { conta.mochila[n] -= q; if (conta.mochila[n] <= 0) delete conta.mochila[n]; } }
function invPoe(n, q) { const k = cartaK(n); if (k) { for (let i = 0; i < q; i++) darCarta(k); } else conta.mochila[n] = (conta.mochila[n] || 0) + q; }
function iconeDe(n) { const k = cartaK(n); return k ? "poke/" + POKES[k].n + ".png" : iconeItem(n); }
function baseItem(n) { const k = cartaK(n); return k ? precoCarta(k) : precoItem(n); }
function semente(txt) { let h = 7; for (const c of txt) h = (h * 31 + c.charCodeAt(0)) >>> 0; return rnd(h); }
function livro(n) {   // ofertas dos outros (demo, muda todo dia) + as suas
  conta.livro = conta.livro && conta.livro.dia === hoje() ? conta.livro : { dia: hoje(), it: {} };
  if (!conta.livro.it[n]) { const r = semente(hoje() + n), b = baseItem(n), humor = 0.8 + r() * 0.5, vend = [...NOMES_BOT, ...NOMES_LONGE];
    const nv = r() * 4 | 0, nc = r() * 4 | 0;
    conta.livro.it[n] = { venda: Array.from({ length: nv }, (_, i) => ({ id: "v" + i, quem: vend[r() * vend.length | 0], q: 1 + (r() * 6 | 0), preco: Math.max(1, Math.round(b * humor * (0.95 + r() * 0.45))) })),
      compra: Array.from({ length: nc }, (_, i) => ({ id: "c" + i, quem: vend[r() * vend.length | 0], q: 1 + (r() * 5 | 0), preco: Math.max(1, Math.round(b * humor * (0.6 + r() * 0.3))) })), humor }; }
  return conta.livro.it[n];
}
function meusItens() { conta.meusItens = (conta.meusItens || []).filter((o) => { if (Date.now() - o.t < VALIDADE) return true; if (o.lado === "venda") invPoe(o.nome, o.q); else conta.dinheiro += o.q * o.preco; return false; }); return conta.meusItens; }
function negocios(n) { conta.negocios = conta.negocios || {}; return (conta.negocios[n] = conta.negocios[n] || []); }
function registrarNegocio(n, preco, q) { const l = negocios(n); for (let i = 0; i < Math.min(q, 5); i++) l.push(preco); while (l.length > 20) l.shift(); }
function precoMercado(n) { const l = negocios(n), lv = livro(n);
  if (l.length) return Math.round(l.reduce((a, b) => a + b, 0) / l.length);
  const pts = [...lv.venda.map((o) => o.preco), ...lv.compra.map((o) => o.preco)]; return pts.length ? Math.round(pts.reduce((a, b) => a + b, 0) / pts.length) : Math.round(baseItem(n) * lv.humor); }
function procura(n) { const lv = livro(n), mv = meusItens().filter((o) => o.nome === n), v = lv.venda.reduce((a, o) => a + o.q, 0) + mv.filter((o) => o.lado === "venda").reduce((a, o) => a + o.q, 0), c = lv.compra.reduce((a, o) => a + o.q, 0) + mv.filter((o) => o.lado === "compra").reduce((a, o) => a + o.q, 0);
  return c > v * 1.3 ? ["Procura alta", "sobe", "▲"] : v > c * 1.3 ? ["Muita oferta", "desce", "▼"] : ["Equilibrado", "igual", "●"]; }
function limitesPreco(n) { const m = precoMercado(n); return [Math.max(1, Math.floor(m * 0.25)), Math.ceil(m * 4)]; }
let itemAberto = null;
function htmlItensMercado() {
  const reps = Object.entries(conta.cartas || {}).filter(([, q]) => q > 1).map(([k]) => "Carta de " + POKES[k].nome);
  const cartasBot = (() => { const r = semente(hoje() + "cartas"), ks = regionaisDex(); return Array.from({ length: 6 }, () => "Carta de " + POKES[ks[r() * ks.length | 0]].nome); })();
  const lista = [...new Set([...catalogo(), ...reps, ...cartasBot, ...meusItens().map((o) => o.nome)])];
  return `<p class="exemplo">Aqui quem decide o preço é você. Quem tem o item <b>anuncia</b> pelo preço que quiser; quem precisa faz um <b>pedido de compra</b>. O <b>preço de mercado</b> é a média das últimas negociações, então ele sobe quando falta item e cai quando sobra. Para não ter inflação: <b>5% de taxa</b> em cada venda, 1% para anunciar, preço entre 25% e 400% do preço de mercado, e anúncios vencem em 3 dias.</p>
    <input class="busca" id="mercBusca" placeholder="Buscar item ou carta">
    <div class="livros">${lista.map((n) => { const lv = livro(n), menor = lv.venda.length ? Math.min(...lv.venda.map((o) => o.preco)) : 0, maior = lv.compra.length ? Math.max(...lv.compra.map((o) => o.preco)) : 0, [pt, cl, ic] = procura(n);
      return `<button class="livro-l" data-item-m="${esc(n)}" data-busca="${esc(n.toLowerCase())}"><img src="${iconeDe(n)}" alt=""><span class="ln"><b>${esc(n)}</b><small>você tem ${invQ(n)}${cartaK(n) ? " repetida(s)" : ""}</small></span>
        <span class="lp"><b>${precoMercado(n).toLocaleString("pt-BR")} ₽</b><small class="${cl}">${ic} ${pt}</small></span><span class="lo"><small>à venda desde</small><b>${menor ? menor.toLocaleString("pt-BR") + " ₽" : "—"}</b></span><span class="lo"><small>pagam até</small><b>${maior ? maior.toLocaleString("pt-BR") + " ₽" : "—"}</b></span></button>`; }).join("")}</div>`;
}
function htmlLivro(n) {
  const lv = livro(n), meus = meusItens().filter((o) => o.nome === n), m = precoMercado(n), [mn, mx] = limitesPreco(n), [pt, cl, ic] = procura(n), tem = invQ(n);
  const venda = [...lv.venda.map((o) => ({ ...o })), ...meus.filter((o) => o.lado === "venda").map((o) => ({ ...o, meu: 1, quem: "você" }))].sort((a, b) => a.preco - b.preco);
  const compra = [...lv.compra.map((o) => ({ ...o })), ...meus.filter((o) => o.lado === "compra").map((o) => ({ ...o, meu: 1, quem: "você" }))].sort((a, b) => b.preco - a.preco);
  const hist = negocios(n);
  return `<div class="lin-acoes"><button class="btn" id="mercVolta">← Itens</button><img src="${iconeDe(n)}" alt="" style="width:32px;height:32px;image-rendering:pixelated"><b style="font-size:18px">${esc(n)}</b><span class="exemplo" style="margin:0">você tem ${tem}${cartaK(n) ? " repetida(s)" : ""}</span></div>
    <div class="dexres"><div><b>${m.toLocaleString("pt-BR")} ₽</b> preço de mercado</div><div class="${cl}"><b>${ic}</b> ${pt}</div><div><b>${hist.length}</b> negócios recentes</div></div>
    <div class="livro2"><div><h3>À venda <small>(mais barato primeiro)</small></h3>${venda.length ? venda.map((o) => `<div class="ord ${o.meu ? "meu" : ""}"><span>${o.q}× por <b>${o.preco.toLocaleString("pt-BR")} ₽</b><small>${esc(o.quem)}</small></span>${o.meu ? `<button class="btn" data-cancel-i="${o.id}">Cancelar</button>` : `<button class="btn verde" data-compra-i="${o.id}" ${conta.dinheiro < o.preco ? "disabled" : ""}>Comprar 1</button>`}</div>`).join("") : '<div class="exemplo">Ninguém vendendo.</div>'}</div>
      <div><h3>Querem comprar <small>(quem paga mais primeiro)</small></h3>${compra.length ? compra.map((o) => `<div class="ord ${o.meu ? "meu" : ""}"><span>${o.q}× a <b>${o.preco.toLocaleString("pt-BR")} ₽</b><small>${esc(o.quem)}</small></span>${o.meu ? `<button class="btn" data-cancel-i="${o.id}">Cancelar</button>` : `<button class="btn verde" data-vende-i="${o.id}" ${tem ? "" : "disabled"}>Vender 1</button>`}</div>`).join("") : '<div class="exemplo">Ninguém procurando.</div>'}</div></div>
    <div class="livro2 forms"><div><h3>Anunciar o meu</h3><div class="preco-in"><input type="number" id="anQ" min="1" max="${tem}" value="${Math.min(tem, 1)}"><span>un. por</span><input type="number" id="anP" min="${mn}" max="${mx}" value="${m}"><span>₽ cada</span></div><button class="btn verde" id="anOk" ${tem ? "" : "disabled"}>Anunciar</button><small class="exemplo">Pode entre ${mn.toLocaleString("pt-BR")} e ${mx.toLocaleString("pt-BR")} ₽. Taxa de anúncio 1%; quando vender, 5% fica de taxa.</small></div>
      <div><h3>Pedir para comprar</h3><div class="preco-in"><input type="number" id="peQ" min="1" max="99" value="1"><span>un. a</span><input type="number" id="peP" min="${mn}" max="${mx}" value="${Math.round(m * 0.9)}"><span>₽ cada</span></div><button class="btn verde" id="peOk">Fazer pedido</button><small class="exemplo">O dinheiro fica separado até alguém vender (ou o pedido vencer).</small></div></div>`;
}
function anunciosAtivos() { return (conta.anuncios || []).length + meusItens().filter((o) => o.lado === "venda").length; }
function cheioAnuncios() { if (anunciosAtivos() < limiteAnuncios()) return false; toast(`Você já tem ${limiteAnuncios()} coisas à venda (o máximo no seu nível). No nível 50 sobe para 15 e no 100 para 20.`); return true; }
function painelMercado(aba = abaMerc) {
  abaMerc = aba; conta.anuncios = conta.anuncios || [];
  const ab = (k, t) => `<button data-ma="${k}" class="${aba === k ? "on" : ""}">${t}</button>`;
  const nMeus = conta.anuncios.length + meusItens().length;
  const abas = `<div class="abas-p">${ab("comprar", "Pokémon à venda")}${ab("vender", "Vender Pokémon")}${ab("itens", "Itens e cartas")}${ab("meus", "Meus anúncios (" + nMeus + ")")}</div>`;
  let corpo;
  if (aba === "comprar") {
    const l = anunciosDoDia();
    corpo = `<p class="exemplo">Pokémon que os outros treinadores colocaram à venda, pelo preço que eles escolheram. Toque em <b>Ver status</b> para ver IVs, Força, natureza e golpes antes de comprar.</p><div class="grade">${l.map((an) => cardAnuncio(an)).join("") || '<div class="exemplo">Nada à venda agora.</div>'}</div>`;
  } else if (aba === "vender") {
    corpo = `<p class="exemplo">Você escolhe o preço. O valor sugerido leva em conta raridade, Força, nível e brilhante, mas quem manda é você. Quando vender, 5% fica de taxa. O Pokémon fica guardado no Mercado até alguém comprar ou você tirar o anúncio.</p><div class="grade">` +
      conta.pokes.map((p) => { const trab = trabalhando(p.uid), ultimo = conta.time.length === 1 && conta.time[0] === p.uid, sug = valorSugerido(p);
        return cardPoke(p, `<div class="exemplo" style="margin:2px 0">${chipRaridade(p.k)} sugerido ${sug.toLocaleString("pt-BR")} ₽</div><div class="preco-in"><input type="number" min="1" max="9999999" step="10" value="${sug}" id="pr${p.uid}"><span>₽</span></div><button class="btn verde" data-anuncia="${p.uid}" ${trab || ultimo ? "disabled" : ""}>${trab ? "Trabalhando" : ultimo ? "Último do time" : "Anunciar"}</button>`); }).join("") + "</div>";
  } else if (aba === "itens") {
    corpo = itemAberto ? htmlLivro(itemAberto) : htmlItensMercado();
  } else {
    const mi = meusItens();
    corpo = (conta.anuncios.length ? `<h3>Pokémon</h3><div class="grade">${conta.anuncios.map((an) => cardAnuncio(an, true)).join("")}</div>` : "")
      + (mi.length ? `<h3>Itens e cartas</h3><div class="livro2 um">${mi.map((o) => `<div class="ord meu"><img src="${iconeDe(o.nome)}" alt=""><span>${o.lado === "venda" ? "Vendendo" : "Comprando"} ${o.q}× <b>${esc(o.nome)}</b> a <b>${o.preco.toLocaleString("pt-BR")} ₽</b><small>vence em ${Math.max(1, Math.ceil((VALIDADE - (Date.now() - o.t)) / 3600000))} h</small></span><button class="btn" data-cancel-i="${o.id}">Cancelar</button></div>`).join("")}</div>` : "")
      || '<div class="exemplo">Você não tem nada à venda nem pedidos abertos.</div>';
  }
  abrirPainel("Mercado", `<div class="lin-acoes"><span>Seu dinheiro</span><b class="din">${conta.dinheiro.toLocaleString("pt-BR")} ₽</b><span class="exemplo" style="margin:0 0 0 auto">À venda: <b>${anunciosAtivos()}/${limiteAnuncios()}</b> (nível 50: 15 · nível 100: 20)</span></div>` + abas + corpo);
  const bu = $("mercBusca"); if (bu) bu.oninput = () => { const f = bu.value.trim().toLowerCase(); document.querySelectorAll(".livro-l").forEach((el) => { el.style.display = !f || el.dataset.busca.includes(f) ? "" : "none"; }); };
  $("pCorpo").onclick = (e) => {
    const a = e.target.closest("[data-ma]"); if (a) { itemAberto = null; painelMercado(a.dataset.ma); return; }
    const it = e.target.closest("[data-item-m]"); if (it) { itemAberto = it.dataset.itemM; painelMercado("itens"); return; }
    const b = e.target.closest("button"); if (!b || b.disabled) return;
    if (b.id === "mercVolta") { itemAberto = null; painelMercado("itens"); return; }
    if (b.dataset.fichaAn) { const an = [...anunciosDoDia(), ...conta.anuncios].find((x) => x.id === b.dataset.fichaAn); if (an) painelFicha(an.p, conta.anuncios.includes(an) ? conta.nick : an.vend, () => painelMercado(abaMerc)); return; }
    if (b.dataset.compraAn) {
      const l = anunciosDoDia(), an = l.find((x) => x.id === b.dataset.compraAn); if (!an || conta.dinheiro < an.preco) return;
      conta.dinheiro -= an.preco; l.splice(l.indexOf(an), 1);
      const novo = novoPoke(an.p.k, an.p.nv, { iv: an.p.iv.slice(), n: an.p.n, shiny: an.p.shiny, bola: an.p.bola, origem: "comprado de " + an.vend + " no Mercado" }); conta.pokes.push(novo); if (conta.time.length < 6) conta.time.push(novo.uid);
      conta.dex.visto[novo.k] = conta.dex.pego[novo.k] = 1; sincronizarParceiro(); salvar(); atualizarInfo();
      recebido([{ poke: novo.k, shiny: novo.shiny, nv: novo.nv }], "comprado de " + an.vend + " por " + an.preco.toLocaleString("pt-BR") + " ₽", "Comprou!");
      addMsg("", `Você comprou ${POKES[novo.k].nome} (Força ${forcaIV(novo.iv)}%) de ${an.vend} por ${an.preco.toLocaleString("pt-BR")} ₽.`, "sis", "cidade"); painelMercado("comprar"); return;
    }
    if (b.dataset.anuncia) {
      if (cheioAnuncios()) return;
      const p = pokeUid(+b.dataset.anuncia), preco = Math.round(+$("pr" + b.dataset.anuncia).value); if (!p) return;
      if (!(preco >= 1 && preco <= 9999999)) { toast("Coloque um preço entre 1 e 9.999.999 ₽."); return; }
      conta.pokes = conta.pokes.filter((x) => x.uid !== p.uid); conta.time = conta.time.filter((u) => u !== p.uid);
      conta.anuncios.push({ id: "m" + p.uid, p, preco, t: Date.now() }); sincronizarParceiro(); salvar(); atualizarInfo();
      toast(nomePoke(p) + " está à venda por " + preco.toLocaleString("pt-BR") + " ₽."); painelMercado("vender"); return;
    }
    if (b.dataset.cancela) {
      const an = conta.anuncios.find((x) => x.id === b.dataset.cancela); if (!an) return;
      conta.anuncios = conta.anuncios.filter((x) => x !== an); conta.pokes.push(an.p); sincronizarParceiro(); salvar(); toast(nomePoke(an.p) + " voltou para a sua Box."); painelMercado("meus"); return;
    }
    // ----- itens -----
    const n = itemAberto;
    if (b.dataset.compraI && n) { const lv = livro(n), o = lv.venda.find((x) => x.id === b.dataset.compraI); if (!o || conta.dinheiro < o.preco) return;
      conta.dinheiro -= o.preco; o.q--; if (!o.q) lv.venda.splice(lv.venda.indexOf(o), 1); invPoe(n, 1); registrarNegocio(n, o.preco, 1); salvar(); atualizarInfo();
      recebido([cartaK(n) ? { nome: n, q: 1, carta: cartaK(n) } : { nome: n, q: 1 }], "comprado de " + o.quem + " por " + o.preco.toLocaleString("pt-BR") + " ₽", "Comprou!"); painelMercado("itens"); return; }
    if (b.dataset.vendeI && n) { const lv = livro(n), o = lv.compra.find((x) => x.id === b.dataset.vendeI); if (!o || !invQ(n)) return;
      invTira(n, 1); o.q--; if (!o.q) lv.compra.splice(lv.compra.indexOf(o), 1); const liq = Math.floor(o.preco * (1 - TAXA_VENDA)); conta.dinheiro += liq; registrarNegocio(n, o.preco, 1); salvar(); atualizarInfo();
      recebido([{ nome: "₽", q: liq, dinheiro: true }], "vendeu 1 " + n + " para " + o.quem + " (taxa de 5%)", "Vendido!"); painelMercado("itens"); return; }
    if (b.dataset.cancelI) { const o = meusItens().find((x) => x.id === b.dataset.cancelI); if (!o) return;
      if (o.lado === "venda") invPoe(o.nome, o.q); else conta.dinheiro += o.q * o.preco; conta.meusItens = conta.meusItens.filter((x) => x !== o); salvar(); atualizarInfo(); toast("Cancelado. " + (o.lado === "venda" ? "Os itens voltaram para a mochila." : "O dinheiro voltou.")); painelMercado(abaMerc); return; }
    if ((b.id === "anOk" || b.id === "peOk") && n) {
      const venda = b.id === "anOk", q = Math.floor(+$(venda ? "anQ" : "peQ").value), preco = Math.round(+$(venda ? "anP" : "peP").value), [mn, mx] = limitesPreco(n);
      if (!(q >= 1) || (venda && q > invQ(n))) { toast("Quantidade inválida."); return; }
      if (venda && cheioAnuncios()) return;
      if (!(preco >= mn && preco <= mx)) { toast(`O preço precisa ficar entre ${mn.toLocaleString("pt-BR")} e ${mx.toLocaleString("pt-BR")} ₽ (25% a 400% do preço de mercado).`); return; }
      const taxa = Math.max(1, Math.round(q * preco * TAXA_ANUNCIO)), custo = venda ? taxa : taxa + q * preco;
      if (conta.dinheiro < custo) { toast("Faltam " + (custo - conta.dinheiro).toLocaleString("pt-BR") + " ₽."); return; }
      conta.dinheiro -= custo; if (venda) invTira(n, q);
      meusItens().push({ id: "i" + Date.now(), nome: n, q, preco, lado: venda ? "venda" : "compra", t: Date.now() }); salvar(); atualizarInfo();
      toast(venda ? `Anunciado: ${q}× ${n} a ${preco} ₽ (taxa ${taxa} ₽).` : `Pedido feito: ${q}× ${n} a ${preco} ₽ (taxa ${taxa} ₽).`); painelMercado("itens");
    }
  };
}
/* demo: os outros treinadores negociam com você. Preço perto (ou melhor) que o de mercado sai rápido; muito caro, quase nunca */
setInterval(() => {
  if (!conta) return; let mudou = false;
  for (const an of (conta.anuncios || []).slice()) {
    if (Date.now() - an.t < 25000) continue;
    const razao = valorSugerido(an.p) / an.preco, chance = Math.min(0.6, 0.18 * razao * razao);
    if (Math.random() > chance) continue;
    const quem = NOMES_BOT[Math.random() * NOMES_BOT.length | 0], liq = Math.floor(an.preco * (1 - TAXA_VENDA));
    conta.anuncios = conta.anuncios.filter((x) => x !== an); conta.dinheiro += liq; mudou = true;
    recebido([{ nome: "₽", q: liq, dinheiro: true }], quem + " comprou o seu " + nomePoke(an.p) + " (taxa de 5%)", "Vendido!");
    addMsg("", `${quem} comprou o seu ${nomePoke(an.p)} por ${an.preco.toLocaleString("pt-BR")} ₽ no Mercado (você recebeu ${liq.toLocaleString("pt-BR")} ₽).`, "sis", "cidade");
  }
  for (const o of meusItens().slice()) {
    if (Date.now() - o.t < 20000) continue;
    const m = precoMercado(o.nome), r = o.lado === "venda" ? m / o.preco : o.preco / m, chance = Math.min(0.5, 0.2 * r ** 3);
    if (Math.random() > chance) continue;
    const q = Math.min(o.q, 1 + (Math.random() * o.q | 0)), quem = NOMES_BOT[Math.random() * NOMES_BOT.length | 0]; o.q -= q; registrarNegocio(o.nome, o.preco, q); mudou = true;
    if (o.lado === "venda") { const liq = Math.floor(q * o.preco * (1 - TAXA_VENDA)); conta.dinheiro += liq; recebido([{ nome: "₽", q: liq, dinheiro: true }], quem + " comprou " + q + "× " + o.nome + " (taxa de 5%)", "Vendido!"); }
    else { invPoe(o.nome, q); recebido([cartaK(o.nome) ? { nome: o.nome, q, carta: cartaK(o.nome) } : { nome: o.nome, q }], quem + " vendeu para o seu pedido", "Pedido atendido!"); }
    if (!o.q) conta.meusItens = conta.meusItens.filter((x) => x !== o);
  }
  if (mudou) { salvar(); atualizarInfo(); if ($("pTit").textContent === "Mercado" && !$("painel").classList.contains("oculto") && !(document.activeElement && document.activeElement.tagName === "INPUT")) painelMercado(abaMerc); }
}, 8000);

/* ================= drops de batalha, cartas, itens de XP, Costureira e economia do servidor ================= */
/* cada tipo solta um material; todos soltam Essência; às vezes saem itens de XP. Treinadores não soltam nada. */
const DROP_TIPO = { Normal: "Pena Macia", Fogo: "Brasa Viva", "Água": "Escama Azul", Grama: "Folha Rara", "Elétrico": "Fio Elétrico", Gelo: "Floco de Gelo", Lutador: "Faixa Gasta", Venenoso: "Gosma Roxa",
  Terra: "Areia Fina", Voador: "Pena Colorida", "Psíquico": "Pérola Rosa", Inseto: "Seda de Inseto", Pedra: "Cascalho", Fantasma: "Pó de Sombra", "Dragão": "Escama de Dragão", Sombrio: "Pelo Escuro", "Aço": "Parafuso", Fada: "Laço Brilhante" };
const TIPO_DO_DROP = Object.fromEntries(Object.entries(DROP_TIPO).map(([t, n]) => [n, t]));
const ITENS_XP = { "Doce de XP": { xp: 120, txt: "+120 de XP para um Pokémon" }, "Doce de XP G": { xp: 600, txt: "+600 de XP para um Pokémon" }, "Amuleto da Sorte": { txt: "+10% de XP para todos os seus Pokémon por 30 minutos" } };
function cartaChance(sel) { return sel.shiny ? 1 : 0.2; }
function sortearDrops(sel) {
  const l = [], tipos = POKES[sel.k].tipos, b = 1 + (conta ? centenas() * 0.05 + buffCartas("drop") : 0), r = () => Math.random() / b;   // +5% de drop a cada 100 níveis depois do 100
  if (r() < 0.45) l.push(DROP_TIPO[tipos[r() * tipos.length | 0]] || "Pena Macia");
  if (r() < 0.25) l.push("Essência");
  if (r() < 0.08) l.push("Doce de XP"); else if (r() < 0.02) l.push("Doce de XP G");
  if (r() < 0.01) l.push("Amuleto da Sorte");
  return l;
}
/* álbuns de cartas: cada Pokémon tem a sua carta (a arte entra depois).
   Ymmac = cartas que caem aqui no jogo (completo = +5% de XP).
   Regiões (Kanto, Johto...) = só pela live: os Pokémon do jogo que está rolando na live soltam a carta da região daquele jogo
   (ex: jogando Sun/Moon, caem cartas do álbum de Alola). Um Pikachu daqui NÃO conta para Kanto.
   TCG = coleções que o Camaleão abrir e adicionar na live. Os prêmios de cada álbum entram quando forem definidos. */
const ALBUNS_REGIAO = window.USUM_ALBUNS || [];   // [id, nome, jogos, números da National Dex] (albuns.js, o mesmo do overlay)
const ALBUNS_TCG = [];   // ex: { id: "sv-151", nome: "Escarlate e Violeta 151", cartas: [...] } — entra quando o Camaleão adicionar na live
function cartasLive(id) { return ((LIVE.eu && LIVE.eu.ct) || {})[id] || {}; }   // vem da live (overlay)
function regionaisDex() { return Object.keys(POKES).filter((k) => POKES[k].r).sort((a, b) => POKES[a].r - POKES[b].r); }
function albumCompleto() { const c = conta.cartas || {}; return regionaisDex().every((k) => c[k]); }
function darCarta(k) { conta.cartas = conta.cartas || {}; const nova = !conta.cartas[k], antes = albumCompleto(); conta.cartas[k] = (conta.cartas[k] || 0) + 1;
  if (!antes && albumCompleto()) { recebido([{ nome: "Álbum completo: +5% de XP para sempre", q: 1 }], "Álbum de cartas de Ymmac", "Álbum completo!"); addMsg("", "Você completou o álbum de cartas de Ymmac! Seus Pokémon ganham +5% de XP.", "sis", "cidade"); }
  return nova; }
function amuletoAtivo() { return (conta.amuletoAte || 0) > Date.now(); }
function usarItemXp(p, nome) {
  if (!conta.mochila[nome] || !p || p.nv >= 100) return;
  if (!--conta.mochila[nome]) delete conta.mochila[nome];
  const msgs = []; darXp(p, Math.round(ITENS_XP[nome].xp / (1 + bonusXp())), msgs); salvar(); atualizarInfo();
  toast(msgs.join(" ")); addMsg("", nome + ": " + msgs.join(" "), "sis", "cidade");
}
function ativarAmuleto() { if (!conta.mochila["Amuleto da Sorte"]) return; if (!--conta.mochila["Amuleto da Sorte"]) delete conta.mochila["Amuleto da Sorte"];
  conta.amuletoAte = Math.max(Date.now(), conta.amuletoAte || 0) + 30 * 60000; salvar(); toast("Amuleto da Sorte ativo: +10% de XP por 30 minutos."); }

/* Costureira: troca drops de batalha por acessórios, chapéus e fundos de perfil */
const COSTURA = [
  { id: "laco", nome: "Laço de Fita", tipo: "Acessório", custo: { "Laço Brilhante": 5, "Seda de Inseto": 3, "Essência": 2 } },
  { id: "palha", nome: "Chapéu de Palha", tipo: "Chapéu", custo: { "Folha Rara": 6, "Pena Macia": 4, "Essência": 2 } },
  { id: "oculos", nome: "Óculos de Sol", tipo: "Acessório", custo: { "Parafuso": 5, "Pó de Sombra": 3, "Essência": 3 } },
  { id: "cachecol", nome: "Cachecol Quente", tipo: "Acessório", custo: { "Floco de Gelo": 5, "Pelo Escuro": 3, "Essência": 3 } },
  { id: "bandana", nome: "Bandana de Lutador", tipo: "Chapéu", custo: { "Faixa Gasta": 6, "Brasa Viva": 3, "Essência": 3 } },
  { id: "f_mar", nome: "Fundo Fundo do Mar", tipo: "Fundo de perfil", fundo: "mar", custo: { "Escama Azul": 8, "Pérola Rosa": 4, "Essência": 4 } },
  { id: "f_vulcao", nome: "Fundo Vulcão", tipo: "Fundo de perfil", fundo: "vulcao", custo: { "Brasa Viva": 8, "Cascalho": 5, "Essência": 4 } },
  { id: "f_dragao", nome: "Fundo Céu de Dragão", tipo: "Fundo de perfil", fundo: "dragao", custo: { "Escama de Dragão": 4, "Pena Colorida": 6, "Essência": 6 } }
];
function painelCostura(n) {
  conta.itens = conta.itens || [];
  const tem = (c) => Object.entries(c.custo).every(([k, v]) => (conta.mochila[k] || 0) >= v), feito = (c) => c.fundo ? conta.fundos.includes(c.fundo) : conta.itens.includes("cost_" + c.id);
  abrirPainel(n.nome, `<p class="fala">Traga os materiais que os Pokémon soltam nas batalhas que eu costuro pra você! Essência sai de qualquer Pokémon.</p><div class="grade loja">${COSTURA.map((c) => `<div class="card ${feito(c) ? "ativo" : ""}"><div class="nm">${c.nome}</div><div class="exemplo" style="margin:0">${c.tipo}${c.fundo ? "" : " · visual em breve"}</div>
    <div class="custo">${Object.entries(c.custo).map(([k, v]) => `<span class="${(conta.mochila[k] || 0) >= v ? "ok" : "falta"}"><img src="${iconeItem(k)}" alt="">${conta.mochila[k] || 0}/${v} ${esc(k)}</span>`).join("")}</div>
    <button class="btn ${feito(c) ? "" : "verde"}" data-cos="${c.id}" ${feito(c) || !tem(c) ? "disabled" : ""}>${feito(c) ? "Já é seu" : tem(c) ? "Costurar" : "Faltam materiais"}</button></div>`).join("")}</div>`);
  $("pCorpo").onclick = (e) => { const b = e.target.closest("[data-cos]"); if (!b || b.disabled) return; const c = COSTURA.find((x) => x.id === b.dataset.cos); if (!c || !tem(c) || feito(c)) return;
    for (const [k, v] of Object.entries(c.custo)) { conta.mochila[k] -= v; if (conta.mochila[k] <= 0) delete conta.mochila[k]; }
    if (c.fundo) conta.fundos.push(c.fundo); else conta.itens.push("cost_" + c.id);
    salvar(); recebido([{ nome: c.nome, q: 1 }], "costurado pela " + n.nome, "Ficou pronto!"); addMsg("", n.nome + " costurou " + c.nome + " pra você.", "sis", "cidade"); painelCostura(n); };
}

function precoCarta(k) { return [20, 40, 80, 160, 400][raridade(k)]; }

/* ---------------- interação com o mundo ---------------- */

/* porta do prédio: o Centro Pokémon tem porta de vidro azulada que abre para os lados; a Loja, porta de madeira que gira */
function animarPorta(tipo, o, depois) {
  const el = $("porta"); if (!el || !o) { depois(); return; }
  const px = o.porta ? o.porta[0] * T + T / 2 : o.x + o.w / 2, py = o.porta ? o.porta[1] * T : o.y;
  el.style.setProperty("--x", ((px - cam[0]) * S) + "px"); el.style.setProperty("--y", ((py - cam[1]) * S - 20) + "px");
  el.innerHTML = tipo === "centro"
    ? '<div class="pt-moldura azul"><div class="pt-luz"></div><div class="pt-folha esq"><i></i></div><div class="pt-folha dir"><i></i></div><b class="pt-placa">CENTRO POKÉMON</b></div>'
    : '<div class="pt-moldura madeira"><div class="pt-luz quente"></div><div class="pt-porta"><i class="pt-macaneta"></i></div><b class="pt-placa">LOJA</b></div>';
  el.className = "porta on " + tipo; trocando = true;
  setTimeout(() => { depois(); }, 1250);
  setTimeout(() => { el.className = "porta"; el.innerHTML = ""; trocando = false; }, 1700);
}
function chegou() {
  if (!acaoPendente) return; const a = acaoPendente; acaoPendente = null;
  if (a === "centro" || a === "loja") { const o = objetos.find((x) => x.acao === a); animarPorta(a, o, () => (a === "centro" ? painelCentro() : painelLoja())); } else if (a === "mural") painelMural(); else if (a.startsWith("npc:")) falarComNpc(NPCS.find((n) => n.id === a.slice(4)));
  else if (a.startsWith("est:")) painelEstacao(a.slice(4));
  else if (a.startsWith("pesca:")) { const [x, y] = a.slice(6).split(",").map(Number); pescar(x, y); }
}
let ultimoPortal = null;
function checarPortal() {
  if (trocando) return;
  const tx = Math.floor(eu.x / T), ty = Math.floor(eu.y / T);
  const p = PORTAIS.find((pt) => pt.x === tx && pt.y === ty);
  if (p && p !== ultimoPortal) {
    if (p.ir) irParaMapa(p.ir, p.chega);
    else { toast(p.nome + ": " + p.msg); const v = MAPAS[mapaAtual].spawn; andarPara(eu, v[0], v[1]); }
  }
  ultimoPortal = p || null;
}
let trocando = false;
function nomeMapa() { return MAPAS[mapaAtual].privado && conta ? "Rancho de " + conta.nick : MAPAS[mapaAtual].nome; }
function irParaMapa(id, chega) {
  trocando = true; const cortina = $("cortina"); cortina.classList.add("on");
  setTimeout(() => {
    botsDoMapa[mapaAtual] = pessoas.filter((p) => p.bot);
    montarMapa(id);
    const [cx, cy] = chega || MAPAS[id].spawn;
    eu.x = cx * T + T / 2; eu.y = cy * T + T * 0.6; eu.rota = []; eu.trilha = []; eu.pk.x = eu.x; eu.pk.y = eu.y + 14; acaoPendente = null; marca = null;
    pessoas.length = 0; pessoas.push(eu);
    if (ON.ativo) { for (const m of ON.remotos.values()) atualizarRemoto(m); enviarPos(true); }
    else if (botsDoMapa[id]) pessoas.push(...botsDoMapa[id]); else if (SO_TESTE()) criarBots(MAPAS[id].bots);
    atualizarInfo();
    addMsg("", MAPAS[id].privado ? "Este é o seu rancho: só você entra aqui. Tudo que está trabalhando é seu." : "Você chegou em " + MAPAS[id].nome + ".", "sis", "cidade");
    cortina.classList.remove("on"); setTimeout(() => (trocando = false), 350);
  }, 380);
}
function telaParaMundo(cx, cy) { return [cx / S + cam[0], cy / S + cam[1]]; }
cv.addEventListener("click", (e) => {
  if (!eu || bat || !$("painel").classList.contains("oculto")) return;
  const [wx, wy] = telaParaMundo(e.clientX, e.clientY);
  // clicou no Pokémon parceiro de alguém? mostra a história dele
  { const alvoK = pessoas.find((p) => p.pk && Math.abs(wx - p.pk.x) < 12 && wy > p.pk.y - 24 && wy < p.pk.y + 4);
    if (alvoK) { painelPokeAmigo(alvoK); return; } }
  // clicou numa pessoa? abre o perfil
  { const alvoP = pessoas.slice().sort((a, b) => b.y - a.y).find((p) => Math.abs(wx - p.x) < 11 && wy > p.y - PE + 8 && wy < p.y + 3);
    if (alvoP) { painelPerfil(alvoP); return; } }
  // clicou na água? vai pescar
  { const tx = Math.floor(wx / T), ty = Math.floor(wy / T);
    if (ROTAS_POKE[mapaAtual] && ehAgua(tx, ty)) { const viz = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 2], [2, 0], [-2, 0], [0, -2]].map(([dx, dy]) => [tx + dx, ty + dy]).filter(([x, y]) => livre(x, y));
      if (viz.length) { viz.sort((a, b) => Math.hypot(a[0] * T - eu.x, a[1] * T - eu.y) - Math.hypot(b[0] * T - eu.x, b[1] * T - eu.y)); acaoPendente = "pesca:" + tx + "," + ty; if (!andarPara(eu, viz[0][0], viz[0][1]) || !eu.rota.length) chegou(); marca = null; return; } } }
  // clicou em prédio/mural/guia?
  for (const o of objetos) if (o.acao) { const x0 = o.x, y0 = o.y - o.ay, w = o.w; if (wx >= x0 && wx < x0 + w && wy >= y0 && wy < o.y + 4) { acaoPendente = o.acao; if (!andarPara(eu, o.porta[0], o.porta[1])) chegou(); else if (!eu.rota.length) chegou(); marca = null; return; } }
  { const tx = Math.floor(wx / T), ty = Math.floor(wy / T), e = ESTACOES.find((q) => q.x === tx && (q.y === ty || q.y === ty + 1));
    if (e) { acaoPendente = "est:" + e.id; if (!andarPara(eu, e.x, e.y) || !eu.rota.length) chegou(); marca = null; return; } }
  { const n = NPCS.find((q) => q.mapa === mapaAtual && npcAtivo(q) && Math.abs(wx - q.x) < 11 && wy > q.y - PE + 8 && wy < q.y + 3);
    if (n) { acaoPendente = "npc:" + n.id; const v = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([dx, dy]) => [n.x0 + dx, n.y0 + dy]).find(([x, y]) => livre(x, y)); if (!v || !andarPara(eu, v[0], v[1]) || !eu.rota.length) chegou(); marca = null; return; } }
  const alvo = maisPerto(Math.floor(wx / T), Math.floor(wy / T)); acaoPendente = null;
  if (alvo && andarPara(eu, alvo[0], alvo[1])) marca = { x: alvo[0] * T + T / 2, y: alvo[1] * T + T / 2, t: performance.now() };
});
let marca = null;
const BOLA_IMG = new Image(); BOLA_IMG.src = "bolas/poke-ball.png";
const teclas = new Set();
addEventListener("keydown", (e) => {
  if (e.key === "Escape") { if (!bat) fecharPainel(); $("chatIn").blur(); return; }
  if (!eu) return;
  if (e.key === "Enter" && document.activeElement !== $("chatIn") && $("painel").classList.contains("oculto") && $("criar").classList.contains("oculto")) { e.preventDefault(); $("chatIn").focus(); return; }
  if (document.activeElement && document.activeElement.tagName === "INPUT") return;
  teclas.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
});
addEventListener("keyup", (e) => teclas.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));
addEventListener("blur", () => teclas.clear());

/* ---------------- ambiente de teste ---------------- */
$("horas").onclick = (e) => { const b = e.target.closest("[data-h]"); if (!b) return; modoHora = b.dataset.h; for (const x of $("horas").children) x.classList.toggle("on", x === b); };
$("tLive").onclick = () => { live = !live; $("tLive").textContent = "Simular live: " + (live ? "AO VIVO" : "desligada"); mostrarAviso(live ? "AO VIVO agora na Twitch: Raid às 21h!" : ""); if (live) { addMsg("", "[Aviso] A live do Canal do Camaleão começou! Raid às 21h.", "sis", "mundo"); addMsg("", "A live começou: as mensagens do chat da Twitch aparecem aqui.", "sis", "live"); } };
$("tDin").onclick = () => { conta.dinheiro += 1000; salvar(); atualizarInfo(); toast("+1000 ₽"); };
$("tBots").onclick = () => { criarBots(3); addMsg("", "3 jogadores de teste entraram no mapa.", "sis"); };
$("tMod").onclick = () => { conta.mod = !conta.mod; salvar(); $("tMod").textContent = "Sou mod: " + (conta.mod ? "sim" : "não"); toast(conta.mod ? "Seu nick agora fica verde (moderador)." : "Nick normal de novo."); };
$("tRec").onclick = () => { const l = ["Poké Ball", "Apricorn rosa", "Semente azul", "Minério de Ferro", "Pó Estelar", "Pedra do Trovão", "Fragmento de Cristal", "Hiper Mel", "Ultra Ball", "Mel"]; recebido([{ nome: l[nb() * l.length | 0], q: 1 + (nb() * 3 | 0) }, { nome: l[nb() * l.length | 0], q: 1 }], "de um teste", "Você recebeu!"); recebido([{ poke: "sobble", nv: 8, shiny: true }], "teste de captura", "Capturou!"); };
$("tNatal").onclick = () => { modoNatalTeste = !modoNatalTeste; $("tNatal").textContent = "Evento de Natal: " + (modoNatalTeste ? "ligado" : "desligado"); toast(modoNatalTeste ? "Evento de Natal ligado (teste): Stantler nos matinhos." : "Evento de Natal desligado."); };
$("tBroad").onclick = () => { anunciar({ tipo: "raid", num: 6, texto: "RAID!" }); ON.raidAte = Date.now() + 60000; $("btnRaid").classList.remove("oculto"); const ks = regionaisDex(); anunciar({ tipo: "shiny", k: ks[3], shiny: true, nome: conta.nick }); anunciar({ tipo: "forca", k: ks[8], forca: 100, nome: "lua_de_alola" }); anunciar({ tipo: "carta", k: ks[20], nome: "treinadora_bia" }); anunciar({ tipo: "shiny", num: 785, shiny: true, nome: "Cammy", live: true }); };
$("tDrop").onclick = () => { const l = ["Essência", "Essência", "Essência", "Essência", ...Object.values(DROP_TIPO).flatMap((d) => [d, d, d, d, d, d, d, d]), "Doce de XP", "Doce de XP G", "Amuleto da Sorte"]; for (const d of l) conta.mochila[d] = (conta.mochila[d] || 0) + 1; const ks = regionaisDex(); for (const k of ks.slice(0, 20)) darCarta(k); darCarta(ks[0]); darCarta(ks[1]); salvar(); recebido([{ nome: "Essência", q: 4 }, { nome: "Doce de XP", q: 1 }, { nome: "Amuleto da Sorte", q: 1 }, { nome: "Carta de " + POKES[ks[0]].nome, q: 1, carta: ks[0] }], "teste: drops de todos os tipos e 20 cartas", "Drop!"); };
$("tAlbum").onclick = () => { for (const k of regionaisDex()) darCarta(k); salvar(); };
$("tOvo").onclick = () => { const d = dc(); const m = novoPoke("slugma", 30, { sx: "m", hab: "Flame Body" }), f = novoPoke("pikachu", 20, { sx: "f" }), mm = novoPoke("raichu", 25, { sx: "m" }); conta.pokes.push(m, f, mm);
  d.a = f.uid; d.b = mm.uid; d.ninho = m.uid; d.ovoPronto = 1; d.ovoEm = 0; for (const o of conta.ovos) o.acc = OVO_CHOCAR - 60e3; salvar(); toast("Day Care de teste: Pikachu ♀ + Raichu ♂ com ovo pronto e Slugma (Flame Body) no ninho. Ovos existentes chocam em 1 min."); };
$("tBerry").onclick = () => { conta.mochila["Oran Berry"] = (conta.mochila["Oran Berry"] || 0) + 20; conta.mochila["Rare Candy"] = (conta.mochila["Rare Candy"] || 0) + 1; salvar(); recebido([{ nome: "Oran Berry", q: 20 }, { nome: "Rare Candy", q: 1 }], "teste", "Você recebeu!"); };
$("tSub").onclick = () => { conta.sub = !conta.sub; salvar(); $("tSub").textContent = "Sou sub: " + (conta.sub ? "sim" : "não"); toast(conta.sub ? "Agora você é sub: bolas de Johto infinitas na batalha." : "Sub desligado."); };
$("tLuta").onclick = () => { const tab = ROTAS_POKE[mapaAtual] || ROTAS_POKE.rota3; const [k, , a, b] = sortearRota(tab.mato); iniciarBatalha(k, a + (Math.random() * (b - a + 1) | 0), "mato"); };
$("tN100").onclick = () => { for (const p of timeLista()) { p.nv = 100; p.xp = 0; p.hp = hpMax(p); } salvar(); toast("Time no nível 100 (teste)."); };
$("tSegunda").onclick = () => { segundaTeste = !segundaTeste; $("tSegunda").textContent = "Simular segunda-feira: " + (segundaTeste ? "sim" : "não"); montarMapa(mapaAtual); toast(segundaTeste ? "Hoje é segunda (teste): o Moço do Ovo está no rancho." : "Segunda simulada desligada."); };
$("tSono").onclick = () => { if (!conta) return; conta.sub = true; conta.jogoNormal = SONO_PRECISA; if (conta.dormir) conta.dormir.ini -= 3 * 3600e3; salvar(); atualizarAuto(); toast(conta.dormir ? "Teste: a soneca ganhou +3 h. Clique em Acordar." : "Teste: 2 h de jogo liberadas (o Auto Battle dormindo está liberado)."); };
$("tQuarta").onclick = () => { quartaTeste = !quartaTeste; $("tQuarta").textContent = "Simular quarta-feira: " + (quartaTeste ? "sim" : "não"); montarMapa(mapaAtual); toast(quartaTeste ? "Hoje é quarta (teste): a Regina apareceu do lado da Loja." : "Quarta simulada desligada."); };
$("tCura").onclick = () => { curarTime(); toast("Time curado."); };
$("tXp").onclick = () => { const m = []; ganharXpTreinador(xpTreinadorPara(conta.nivel), m); salvar(); toast(m[0] || "Nível máximo."); };
$("tReset").onclick = () => { try { localStorage.removeItem(CHAVE); } catch (e) {} location.reload(); };
$("testeMin").onclick = () => $("teste").classList.toggle("minimo");

/* ---------------- câmera, luz e desenho ---------------- */
let cam = [0, 0];
function redimensionar() {
  const w = innerWidth, h = innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
  S = Math.max(2, Math.min(6, Math.max(Math.floor(Math.min(w / 400, h / 250)), Math.ceil(w / (MW * T) - 0.05), Math.ceil(h / (MH * T) - 0.05))));   // o mapa sempre cobre a tela
  cv.width = w; cv.height = h; VW = w / S; VH = h / S; ctx.imageSmoothingEnabled = false; void dpr;
}
addEventListener("resize", redimensionar);
function periodo() {
  if (modoHora !== "auto") return modoHora;
  const h = new Date().getHours(); return h >= 6 && h < 17 ? "dia" : h >= 17 && h < 19 ? "tarde" : "noite";
}
const [escCv, escG] = novoCv(1, 1);
function desenharFonte(o, t) {
  const cx = o.x, cy = o.y - 22;
  ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.beginPath(); ctx.ellipse(cx, cy + 14, 31, 11, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#4a3f2c"; ctx.beginPath(); ctx.ellipse(cx, cy + 8, 32, 15, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#9c8f72"; ctx.beginPath(); ctx.ellipse(cx, cy + 10, 31, 13, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#cfc4a8"; ctx.beginPath(); ctx.ellipse(cx, cy + 6, 31, 13, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#ece3cc"; ctx.beginPath(); ctx.ellipse(cx, cy + 5, 30, 12, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#cfc4a8"; ctx.beginPath(); ctx.ellipse(cx, cy + 6, 30, 12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#1f4f7a"; ctx.beginPath(); ctx.ellipse(cx, cy + 6, 27, 11, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#3a8ccc"; ctx.beginPath(); ctx.ellipse(cx, cy + 6, 26, 10, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#5fb6ea"; ctx.beginPath(); ctx.ellipse(cx, cy + 7, 24, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#bfe6ff"; for (let i = 0; i < 5; i++) { const a = t * 0.8 + i * 1.3; ctx.fillRect(Math.round(cx + Math.cos(a) * 16), Math.round(cy + 7 + Math.sin(a) * 5), 3, 1); }
  ctx.fillStyle = "#4a3f2c"; ctx.fillRect(cx - 4, cy - 14, 8, 20); ctx.fillStyle = "#b8aa8c"; ctx.fillRect(cx - 3, cy - 14, 6, 20); ctx.fillStyle = "#e3d9bf"; ctx.fillRect(cx - 3, cy - 14, 2, 20); ctx.fillStyle = "#9c8f72"; ctx.fillRect(cx + 2, cy - 14, 1, 20);
  ctx.fillStyle = "#4a3f2c"; ctx.beginPath(); ctx.ellipse(cx, cy - 14, 11, 5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#cfc4a8"; ctx.beginPath(); ctx.ellipse(cx, cy - 14, 10, 4, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#5fb6ea"; ctx.beginPath(); ctx.ellipse(cx, cy - 15, 8, 2.5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(220,244,255,.9)";
  for (let i = 0; i < 14; i++) { const f = ((t * 0.9 + i / 14) % 1), a = (i / 14) * Math.PI * 2, r = f * 12; ctx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy - 18 - Math.sin(f * Math.PI) * 9 + f * 8), 1, 2); }
}
function desenharPortal(pt, t) {
  const cx = pt.x * T + T / 2, cy = pt.y * T + T / 2;
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(${120 + i * 40},${200 + i * 20},255,${0.75 - i * 0.18})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy, 11 - i * 3, 5 - i, 0, t * (2 + i) + i, t * (2 + i) + i + 4.2); ctx.stroke(); }
  ctx.fillStyle = "rgba(150,220,255,.35)"; ctx.beginPath(); ctx.ellipse(cx, cy, 12, 6, 0, 0, 7); ctx.fill();
  for (let i = 0; i < 8; i++) { const f = (t * 0.6 + i / 8) % 1; ctx.fillStyle = `rgba(200,240,255,${1 - f})`; ctx.fillRect(Math.round(cx - 9 + ((i * 37) % 18)), Math.round(cy - f * 26), 1, 2); }
}
function desenharParceiro(p, t) {
  const pk = POKES[p.parceiro]; if (!pk) return;
  const anda = p.pk.mov || p.movendo, a = anda ? pk.w : pk.i, im = IMG[p.parceiro + (anda ? "walk" : "idle")];
  if (!im.complete || !im.naturalWidth) return;
  const [fw, fh, durs] = a, total = durs.reduce((s, x) => s + x, 0); let tick = (t * 60) % total, f = 0; while (tick >= durs[f]) { tick -= durs[f]; f++; }
  const d8 = anda ? p.pk.d8 : p.pk.d8;
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(Math.round(p.pk.x), Math.round(p.pk.y), 6, 2, 0, 0, 7); ctx.fill();
  const fd = profundidade(p.pk.x, p.pk.y); if (fd) ctx.filter = `brightness(${1 - fd * 0.28})`;
  ctx.drawImage(im, f * fw, d8 * fh, fw, fh, Math.round(p.pk.x - fw / 2), Math.round(p.pk.y - fh / 2 - 6 + fd * 4), fw, fh);
  ctx.filter = "none";
}
/* fundo da pedreira: quem desce fica mais baixo e na sombra; na escada anda mais devagar */
function profundidade(px, py) {
  const f = MAPAS[mapaAtual].fundo; if (!f) return 0;
  const tx = Math.floor(px / T), ty = Math.floor(py / T);
  if (f.escada.some(([x, y]) => x === tx && y === ty)) return 0.5;
  return tx >= f.x[0] && tx <= f.x[1] && ty >= f.y[0] && ty <= f.y[1] ? 1 : 0;
}
function desenharPessoa(p) {
  const quadro = p.movendo ? 1 + ((p.andado / 4.5 | 0) % 8) : ((performance.now() + p.x * 37) / 700 | 0) % 2 ? 9 : 0;
  p.fundoV = (p.fundoV || 0) + (profundidade(p.x, p.y) - (p.fundoV || 0)) * 0.12;   // desce e sobe suave
  const c = desenharBoneco(p.look, p.vista, quadro), x = Math.round(p.x - CW / 2), y = Math.round(p.y - PE + p.fundoV * 5);
  if (p.fundoV > 0.05) ctx.filter = `brightness(${1 - p.fundoV * 0.28})`;
  if (p.lado < 0) { ctx.save(); ctx.translate(x + CW, y); ctx.scale(-1, 1); ctx.drawImage(c, 0, 0, CW, CH); ctx.restore(); }
  else ctx.drawImage(c, x, y, CW, CH);
  ctx.filter = "none";
}
/* brilho dourado na cabeça de quem sobe de nível de treinador (aparece para todo mundo no mapa) */
function brilhoNivel(p, sx, sy, agora) {
  const vida = 1 - (p.subiuAte - agora) / 2600, a = vida < 0.15 ? vida / 0.15 : vida > 0.8 ? (1 - vida) / 0.2 : 1;
  const hx = sx, hy = sy - (PE - 9) * S, r = 19 * S * (0.7 + 0.3 * Math.min(1, vida * 4));
  ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = "lighter";
  const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, r); g.addColorStop(0, "rgba(255,248,200,.95)"); g.addColorStop(0.35, "rgba(255,220,90,.6)"); g.addColorStop(0.7, "rgba(255,190,50,.2)"); g.addColorStop(1, "rgba(255,200,60,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, r, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(255,236,140,.9)"; ctx.lineWidth = S; ctx.beginPath(); ctx.ellipse(hx, hy - 10 * S, r * 0.55, r * 0.16, 0, 0, 7); ctx.stroke();   // auréola
  ctx.globalCompositeOperation = "source-over";
  const rot = agora / 260;
  for (let i = 0; i < 6; i++) {           // estrelinhas girando em volta da cabeça
    const an = rot + i * Math.PI / 3, rx = hx + Math.cos(an) * r * 0.85, ry = hy + Math.sin(an) * r * 0.35 - 2 * S, tw = (0.6 + 0.4 * Math.sin(agora / 90 + i)) * 2.2 * S;
    ctx.fillStyle = i % 2 ? "#fff6c0" : "#ffd84a"; ctx.fillRect(Math.round(rx - tw / 2), Math.round(ry - S / 2), Math.round(tw), S); ctx.fillRect(Math.round(rx - S / 2), Math.round(ry - tw / 2), S, Math.round(tw));
  }
  for (let i = 0; i < 4; i++) {           // faíscas subindo
    const f = (vida * 2 + i / 4) % 1, px = hx + Math.sin(i * 2.1 + vida * 6) * 9 * S, py = hy - f * 18 * S;
    ctx.globalAlpha = a * (1 - f); ctx.fillStyle = "#ffe98a"; ctx.fillRect(Math.round(px), Math.round(py), S, S * 2);
  }
  ctx.globalAlpha = a; if (vida > 0.08) texto("Nv " + (p.subiuNv || "") + "!", hx, hy - r - 2 * S, "#ffd84a", 15);
  ctx.restore();
}
function texto(t, x, y, cor, tam, alinh) {
  ctx.font = `600 ${tam}px "Pixelify Sans", sans-serif`; ctx.textAlign = alinh || "center"; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(10,16,30,.85)"; ctx.strokeText(t, x, y); ctx.fillStyle = cor; ctx.fillText(t, x, y);
}
function balao(t, x, y) {
  ctx.font = `500 14px "Pixelify Sans", sans-serif`; const pal = t.split(" "), linhas = []; let l = "";
  for (const w of pal) { const tt = l ? l + " " + w : w; if (ctx.measureText(tt).width > 170 && l) { linhas.push(l); l = w; } else l = tt; } linhas.push(l);
  const w = Math.max(...linhas.map((s) => ctx.measureText(s).width)) + 16, h = linhas.length * 17 + 10, bx = Math.round(x - w / 2), by = Math.round(y - h - 8);
  ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.strokeStyle = "#3a4660"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(bx, by, w, h, 6); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 5, by + h); ctx.lineTo(x, by + h + 7); ctx.lineTo(x + 5, by + h); ctx.fill();
  ctx.fillStyle = "#1d2433"; ctx.textAlign = "center"; linhas.forEach((s, i) => ctx.fillText(s, x, by + 19 + i * 17));
}
const [escuroCv, escuroG] = novoCv(1, 1);
function desenharLuz(per, t) {
  if (per === "dia") return;
  const cave = per === "caverna";
  if (escuroCv.width !== cv.width || escuroCv.height !== cv.height) { escuroCv.width = cv.width; escuroCv.height = cv.height; }
  const g = escuroG; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, escuroCv.width, escuroCv.height);
  g.fillStyle = cave ? "rgba(8,6,18,.66)" : per === "noite" ? "rgba(18,24,70,.58)" : "rgba(120,60,40,.22)"; g.fillRect(0, 0, escuroCv.width, escuroCv.height);
  if (per === "noite" || cave) {
    g.globalCompositeOperation = "destination-out";
    const luzes = eu ? LUZES.concat([[eu.x, eu.y - 14, 34]]) : LUZES;
    for (const [lx, ly, lr] of luzes) { const sx = (lx - cam[0]) * S, sy = (ly - cam[1]) * S, r = lr * S * (1 + Math.sin(t * 3 + lx) * 0.03); const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r); gr.addColorStop(0, "rgba(0,0,0,.95)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(sx - r, sy - r, r * 2, r * 2); }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(escuroCv, 0, 0);
  if (per === "noite" || cave) { ctx.globalCompositeOperation = "lighter"; for (const [lx, ly, lr, cor] of LUZES) { const sx = (lx - cam[0]) * S, sy = (ly - cam[1]) * S, r = lr * S * 0.7, [cr, cg, cb] = hex2(cor || "#ffc85a"), a = cave ? 0.3 + Math.sin(t * 2 + lx) * 0.06 : 0.22; const gr = ctx.createRadialGradient(sx, sy, 0, sx, sy, r); gr.addColorStop(0, `rgba(${cr},${cg},${cb},${a})`); gr.addColorStop(1, `rgba(${cr},${cg},${cb},0)`); ctx.fillStyle = gr; ctx.fillRect(sx - r, sy - r, r * 2, r * 2); } ctx.globalCompositeOperation = "source-over"; }
}
function desenharMini() {
  const m = $("miniCv").getContext("2d");
  const sx = 168 / MW, sy = 126 / MH;
  m.drawImage(chaoCv, 0, 0, 168, 126);
  for (const pt of PORTAIS) { m.fillStyle = "#9fe3ff"; m.fillRect(pt.x * sx, pt.y * sy, 4, 4); }
  for (const p of pessoas) { m.fillStyle = p === eu ? "#ffffff" : "#ff5f7f"; m.fillRect(p.x / T * sx - 2, p.y / T * sy - 2, p === eu ? 5 : 4, p === eu ? 5 : 4); }
}

/* ---------------- loop ---------------- */
let ultimo = performance.now(), miniT = 0;
function quadroLoop(agora) {
  const dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora; const t = agora / 1000;
  if (eu) { for (const p of pessoas) atualizarPessoa(p, dt); pensarBots(agora); if (ON.ativo) enviarPos(false); if (Math.random() < dt / 90000 * pessoas.length) { const b = pessoas[1 + (Math.random() * (pessoas.length - 1) | 0)]; if (b && b !== eu) { b.nvDemo = (b.nvDemo || 5 + (Math.random() * 30 | 0)) + 1; b.subiuNv = b.nvDemo; b.subiuAte = agora + 2600; } } }
  if (bat) desenharBat();
  // câmera
  const alvo = eu || { x: 14 * T + (Math.sin(t * 0.15) * 80), y: 11 * T };
  cam[0] = MW * T <= VW ? (MW * T - VW) / 2 : Math.max(0, Math.min(MW * T - VW, alvo.x - VW / 2));
  cam[1] = MH * T <= VH ? (MH * T - VH) / 2 : Math.max(0, Math.min(MH * T - VH, alvo.y - VH / 2));
  cam[0] = Math.round(cam[0] * S) / S; cam[1] = Math.round(cam[1] * S) / S;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#1f3a26"; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(S, 0, 0, S, -cam[0] * S, -cam[1] * S); ctx.imageSmoothingEnabled = false;
  if (fundoImg.complete && fundoImg.naturalWidth) { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.drawImage(fundoImg, 0, 0, fundoImg.naturalWidth * ESC_IMG, fundoImg.naturalHeight * ESC_IMG); ctx.imageSmoothingEnabled = false; } else ctx.drawImage(chaoCv, 0, 0);
  // brilho na água
  ctx.fillStyle = mapaAtual === "central" ? "rgba(220,244,255,.85)" : "rgba(0,0,0,0)";
  for (let i = 0; i < 12; i++) { const f = ((t * 0.9 + i / 12) % 1), a = (i / 12) * Math.PI * 2; ctx.fillRect(Math.round(346 + Math.cos(a) * f * 14), Math.round(240 - Math.sin(f * Math.PI) * 12 + f * 8), 1, 2); }
  for (const pt of PORTAIS) if (!pt.semBrilho) desenharPortal(pt, t);
  desenharEstacoesChao(t);
  if (marca && agora - marca.t < 600) { const f = (agora - marca.t) / 600; ctx.strokeStyle = `rgba(255,255,255,${1 - f})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(marca.x, marca.y, 4 + f * 4, 2 + f * 2, 0, 0, 7); ctx.stroke(); }
  // ordenar por profundidade
  const lista = [];
  for (const e of ESTACOES) { const tr = (conta && conta.estacoes || {})[e.id]; if (tr) lista.push([e.y * T + T * 0.6, () => desenharTrabalhador(e, tr, t)]); }
  for (const n of NPCS) if (n.mapa === mapaAtual && npcAtivo(n)) lista.push([n.y, () => { const c = desenharBoneco(n.look, "f", (performance.now() / 700 + n.x0 | 0) % 2 ? 9 : 0); ctx.drawImage(c, Math.round(n.x - CW / 2), Math.round(n.y - PE), CW, CH); }]);
  if (eu) for (const p of pessoas) { lista.push([p.y, () => desenharPessoa(p)]); lista.push([p.pk.y - 2, () => desenharParceiro(p, t)]); }
  lista.sort((a, b) => a[0] - b[0]); for (const [, f] of lista) f();
  desenharLuz(MAPAS[mapaAtual].escuro ? "caverna" : periodo(), t);
  // nomes, balões e placas (em pixels de tela)
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const tela = (x, y) => [(x - cam[0]) * S, (y - cam[1]) * S];
  for (const o of objetos) if (o.nome && o.tipo === "predio") { const [sx, sy] = tela(o.x + o.w / 2, o.y - o.ay - 4); texto(o.nome, sx, sy, "#ffffff", 15); }
  for (const pt of PORTAIS) { const [sx, sy] = tela(pt.x * T + T / 2, pt.y * T - 8); texto(pt.nome, sx, sy, "#bfeaff", 14); }
  desenharEstacoesTexto(tela, t);
  for (const n of NPCS) if (n.mapa === mapaAtual && npcAtivo(n)) { const [sx, sy] = tela(n.x, n.y); texto(n.nome, sx, sy + 16, "#ffd84a", 14); if (npcTemAlgo(n)) texto("!", sx, sy - CH * S - 8 + Math.sin(t * 4 + n.x0) * 3, "#ffd84a", 22); }
  if (eu) for (const p of pessoas) {
    const [sx, sy] = tela(p.x, p.y); texto(p.nome, sx, sy + 17, ehMod(p) ? COR_MOD : p === eu ? "#ffffff" : "#d7e3ff", 14);
    if (p.batalhando && BOLA_IMG.complete) { const tam = 9 * S, by = sy - (PE + 4) * S - tam + Math.sin(t * 5 + p.x) * 2 * S; ctx.drawImage(BOLA_IMG, Math.round(sx - tam / 2), Math.round(by), tam, tam); }
    if (p.subiuAte && agora < p.subiuAte) brilhoNivel(p, sx, sy, agora); else p.subiuAte = 0;
    if (p.fala && agora < p.falaAte) balao(p.fala, sx, sy - (CH - 2) * S); else p.fala = null;
  }
  if (eu && agora - miniT > 250) { miniT = agora; desenharMini(); }
  window.__jogo = { encontroEm, vel: () => velDe(eu), porta: animarPorta, auto: AUTO, noMato: () => { for (let i = 0; i < capim.length; i++) if (capim[i] && !solido[i]) { eu.x = (i % MW) * T + T / 2; eu.y = Math.floor(i / MW) * T + T * 0.6; eu.rota = []; return true; } return false; }, npc: (id) => falarComNpc(NPCS.find((n) => n.id === id)), quarta: () => { quartaTeste = true; montarMapa(mapaAtual); }, segunda: () => { segundaTeste = true; montarMapa(mapaAtual); }, box: BOX, conta: () => conta, on: ON, puxar: () => puxarEstado(), enviarBox: () => enviarBox(), acordar, dormir, rank: dadosRanking, trocas: painelTrocas, perfil: (i) => painelPerfil(pessoas[i]), objetos, cam: () => cam, S: () => S, boneco: desenharBoneco, mapa: () => mapaAtual, eu: () => eu, pessoas: () => pessoas, ir: irParaMapa, agua: ehAgua, est: () => ESTACOES, abrirEst: painelEstacao, loja: painelLoja };
if (innerWidth < 700) $("teste").classList.add("minimo");
requestAnimationFrame(quadroLoop);
}

/* ---------------- início ---------------- */
montarMapa("central"); redimensionar();
if (conta && conta.look) { $("login").classList.add("oculto"); entrarNoMundo(); }
window.__jogo = { encontroEm, vel: () => velDe(eu), porta: animarPorta, auto: AUTO, noMato: () => { for (let i = 0; i < capim.length; i++) if (capim[i] && !solido[i]) { eu.x = (i % MW) * T + T / 2; eu.y = Math.floor(i / MW) * T + T * 0.6; eu.rota = []; return true; } return false; }, npc: (id) => falarComNpc(NPCS.find((n) => n.id === id)), quarta: () => { quartaTeste = true; montarMapa(mapaAtual); }, segunda: () => { segundaTeste = true; montarMapa(mapaAtual); }, box: BOX, conta: () => conta, on: ON, puxar: () => puxarEstado(), enviarBox: () => enviarBox(), acordar, dormir, rank: dadosRanking, trocas: painelTrocas, perfil: (i) => painelPerfil(pessoas[i]), objetos, cam: () => cam, S: () => S, boneco: desenharBoneco, mapa: () => mapaAtual, eu: () => eu, pessoas: () => pessoas, ir: irParaMapa, agua: ehAgua, est: () => ESTACOES, abrirEst: painelEstacao, loja: painelLoja };

function encontroEm(x, y) {   // teste: força um encontro no ladrilho (x, y) e devolve quem apareceu
  const ib = iniciarBatalha, R = Math.random; let k = null, c = 0; iniciarBatalha = (kk) => { k = kk; }; Math.random = () => (++c === 1 ? 0.01 : R());
  try { bat = null; semEncontroAte = 0; ultimoTile = ""; eu.x = (x + 0.5) * T; eu.y = (y + 0.5) * T; checarMato(); } finally { iniciarBatalha = ib; Math.random = R; }
  return [capim[y * MW + x], k];
};if (innerWidth < 700) $("teste").classList.add("minimo");
requestAnimationFrame(quadroLoop);
}
