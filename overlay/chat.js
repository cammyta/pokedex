/* Chat Sol x Lua: duelo de equipes, retrato PMD de cada pessoa e reações */
// Pikachu pichado (só com a bolha Deadpool): carinhas em assets/pichado/0025 (shiny/ para o shiny); se faltar, usa a normal
function imgPikachuPichado(p, emo) {
  const pasta = "assets/pichado/0025/" + (p.shiny ? "shiny/" : "");
  const fila = [];
  if (emo && emo !== "Normal") { fila.push(emo); ((USUM.EMOCAO_PARECIDA || {})[emo] || []).forEach((x) => fila.push(x)); }
  fila.push("Normal");
  const img = new Image(); img.className = "pmd pichado"; img.alt = "";
  let i = 0;
  img.onerror = () => { i++; if (i < fila.length) img.src = pasta + fila[i] + ".png"; else img.replaceWith(USUM.imgPokemon(p, emo)); };
  img.src = pasta + fila[0] + ".png";
  return img;
}
(function () {
  window.USUM = window.USUM || {};
  const CFG = Object.assign({ maxMensagens: 14, sumirDepoisDeSegundos: 0, mostrarParceiro: true, esconderComandos: false, ignorar: [] },
    (window.USUM_CONFIG || {}).chat);
  const ignorar = CFG.ignorar.map((s) => s.toLowerCase());
  // bots que aparecem no chat com um Pokémon fixo (não entram na Horda, não ganham XP, não usam comandos)
  const BOTS = Object.assign({ nightbot: { num: 479, forma: "", nv: 1, nome: "Rotom" } }, CFG.bots || {});
  USUM.ehBot = (login) => !!BOTS[String(login || "").toLowerCase()] || ignorar.includes(String(login || "").toLowerCase());

  const ler = (k, pad) => { try { return JSON.parse(localStorage.getItem(k)) || pad; } catch (e) { return pad; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  // quem falou no chat (para o !marvel dar a bolha a quem está aqui) · fica salvo, então o !recarregar não apaga
  const vistosChat = (() => { try { const v = JSON.parse(localStorage.getItem("usum_vistos_chat") || "{}"), lim = Date.now() - 2 * 3600e3; for (const k in v) if (v[k].t < lim) delete v[k]; return v; } catch (e) { return {}; } })();
  // Thanos liberado de cara para: o canal, o quarterao e a purplerain89z
  const THANOS_JA = (lg) => lg === "canaldocamaleao" || lg === "quarterao" || lg === "purplerain89z";
  if (!localStorage.getItem("usum_thanos_limpo1")) { try {
    const t = ler("usum_bolhas", {}), dados = ler("usum_thanos_dado", {});
    for (const lg in t) { const b = t[lg]; if ((b.tem || []).includes("thanos") && !THANOS_JA(lg)) { b.tem = b.tem.filter((x) => x !== "thanos"); if (b.usa === "thanos") b.usa = b.tem[b.tem.length - 1] || ""; } }
    gravar("usum_bolhas", t); gravar("usum_thanos_dado", dados); localStorage.setItem("usum_thanos_limpo1", "1");
    const ab = ler("usum_marvel_aberto", null); if (ab && ab.id === "thanos") gravar("usum_marvel_aberto", null);
  } catch (e) {} }
  let vistosT = 0;
  // bolhas de filme (Marvel e Cineminha): as únicas que aparecem na tela do Cineminha
  const FILMES_CINE = ["blade", "elektra", "xmen", "spider", "ghost", "avengers", "ironman", "hulk", "thor", "thanos", "capamerica", "capmarvel", "quarteto", "wolverine", "punisher", "venom", "simbionte", "morbius", "deadpool", "eternals", "guardioes", "phoenix", "antman", "pantera", "thunderbolts", "strange", "irmandade", "shangchi", "kraven", "lobisomem", "beautiful", "joyride"];
  const salvarVistos = () => { const a = Date.now(); if (a - vistosT < 20e3) return; vistosT = a; try { localStorage.setItem("usum_vistos_chat", JSON.stringify(vistosChat)); } catch (e) {} };
  const times = () => ler("usum_times", {});
  const placar = () => ler("usum_placar", { sol: 0, lua: 0 });
  function primeiraVez(id) {
    let v = ler("usum_vistos", []); if (!Array.isArray(v)) v = []; if (v.includes(id)) return false;
    v.push(id); gravar("usum_vistos", v.slice(-300)); return true;
  }
  function pontuar(time, pts, id) {
    if (!time || !primeiraVez(id + ":" + time)) return;
    const p = placar(); p[time] = (p[time] || 0) + pts; gravar("usum_placar", p);
  }
  // Várias telas do OBS recebem a mesma mensagem ao mesmo tempo. Para uma não sobrescrever a outra com dados velhos,
  // só UMA tela grava cada comando (as outras só mostram o aviso). Lê o valor mais novo na hora de gravar.
  // Uma tela vira a "líder" (trava do navegador): só ela grava. Se ela fechar, outra assume sozinha.
  let lider = false;
  const temTrava = !!(navigator.locks && navigator.locks.request);
  if (temTrava) navigator.locks.request("usum_lider", () => { lider = true; return new Promise(() => {}); }).catch(() => {});
  // Cada comando roda numa tela só. A líder roda na hora e anota; as outras esperam um pouco e, se ninguém anotou
  // (a líder pode estar com o chat caído, ex.: fonte escondida no OBS), a primeira que chegar roda no lugar dela.
  function umaVez(m, fn) {
    const k = (m.id || m.login + ":" + m.texto) + "";
    const feito = () => ler("usum_cmd_feitos", []).includes(k);
    const anotar = () => { const v = ler("usum_cmd_feitos", []); v.push(k); gravar("usum_cmd_feitos", v.slice(-300)); };
    if (temTrava && lider) { if (feito()) return; anotar(); fn(); return; }
    setTimeout(() => { if (feito()) return; anotar(); fn(); }, (temTrava ? 1400 : 30) + Math.random() * 600);
  }
  function mudar(m, chave, fn) { umaVez(m, () => { const tudo = ler(chave, {}); fn(tudo); gravar(chave, tudo); }); }
  function mudarPerfil(m, fn) { mudar(m, "usum_perfil", (pf) => fn(pf[m.login] = pf[m.login] || {})); }
  USUM.umaVez = umaVez;
  function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return Math.abs(h); }
  // Pokémon de cada pessoa: escolhido com !pokemon, ou um de Alola sorteado pelo nome
  function parceiroDe(login) {
    if (BOTS[login]) return { num: BOTS[login].num, forma: BOTS[login].forma || "", shiny: false, nv: BOTS[login].nv || 1 };
    const p = ler("usum_parceiros", {})[login];
    // parceiros escolhidos antes sem região: em Alola, quem tem forma de Alola é a de Alola
    if (p && p.num) return !p.forma && !p.kanto && USUM.formaRegional && USUM.formaRegional(p.num) ? Object.assign({}, p, { forma: USUM.formaRegional(p.num) }) : p;
    return { num: 0, ovo: true, forma: "", shiny: false };   // ainda não escolheu parceiro: ovo
  }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));


  /* ---------- Filtro de apelidos: nada racista, preconceituoso, de ódio ou sexual ----------
     Compara sem acento, sem espaço e desfazendo truques (n1gg4 → nigga, v!ado → viado, letras repetidas).
     Para bloquear mais alguma palavra: config.js → apelidosProibidos: ["palavra", ...] */
  const PROIBIDO_PEDACO = [
    // racismo
    "nigg", "nigr", "negrinh", "neguinh", "macaco", "macaca", "crioul", "senzala", "escrav", "chink", "gook", "beaner", "wetback",
    "raghead", "towelhead", "bugre", "cabelodebombril", "cabeloruim", "pixaim", "tiziu", "picuma", "mulambo", "favelad",
    // nazismo e ódio
    "nazi", "hitler", "fuhrer", "fuehrer", "siegheil", "heilhitler", "holocaust", "auschwitz", "kukluxklan", "whitepower", "supremac", "suastica",
    "terroris", "taliban", "matapreto", "matagay", "matagays",
    // homofobia, transfobia, misoginia
    "viado", "viadinho", "veadinho", "boiola", "baitola", "sapatao", "sapatona", "traveco", "faggot", "tranny", "shemale",
    "vagabunda", "vadia", "whore", "slut", "bitch", "cunt",
    // capacitismo
    "retardad", "retard", "mongol", "aleijad", "debilmental",
    // sexual e palavrão pesado
    "estupr", "pedof", "pedophil", "incest", "porn", "xvideo", "onlyfans", "buceta", "boceta", "xoxota", "xereca", "piroca", "caralho",
    "penis", "vagina", "foder", "fodase", "fudid", "punheta", "siririca", "boquete", "gozad", "sexo", "orgia", "nude", "cuzao", "cuzinho",
    "arrombad", "fdp", "filhodaputa", "vsf", "vtnc", "pqp", "putinha",
    // morte e autoagressão
    "suicid", "semata", "killyourself", "massacre"
  ];
  // estas só valem como palavra inteira (para não pegar "computador", "raccoon", "bichano"...)
  const PROIBIDO_PALAVRA = ["cu", "fag", "kkk", "cp", "kys", "rape", "spic", "coon", "puta", "bicha", "nega", "nego", "tnc", "dyke", "nigga", "niga"];
  const normApelido = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[0@4]/g, (c) => ({ 0: "o", "@": "a", 4: "a" }[c])).replace(/[1!|]/g, "i").replace(/3/g, "e").replace(/[5$]/g, "s").replace(/7/g, "t").replace(/8/g, "b")
    .replace(/(.)\1+/g, "$1");
  USUM.apelidoProibido = function (t) {
    const extra = ((window.USUM_CONFIG || {}).apelidosProibidos || []).map((x) => normApelido(x).replace(/[^a-z]/g, ""));
    const bruto = String(t || "").toLowerCase();
    if (/1488|\b88\b|卐|卍/.test(bruto)) return true;
    const junto = normApelido(t).replace(/[^a-z]/g, "");
    const semRepetir = String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[0@4]/g, (c) => ({ 0: "o", "@": "a", 4: "a" }[c]))
      .replace(/[1!|]/g, "i").replace(/3/g, "e").replace(/[5$]/g, "s").replace(/7/g, "t").replace(/[^a-z]/g, "");
    const palavras = normApelido(t).replace(/[^a-z ]/g, " ").split(/\s+/).filter(Boolean);
    const pedacos = PROIBIDO_PEDACO.map((x) => normApelido(x).replace(/[^a-z0-9]/g, "")).concat(extra);
    if (pedacos.some((x) => x && (junto.includes(x) || semRepetir.includes(x)))) return true;
    if (palavras.some((w) => PROIBIDO_PALAVRA.includes(w))) return true;
    return junto.length > 0 && PROIBIDO_PALAVRA.includes(junto);
  };

  /* ---------- Cartaz "Em breve no CineCDC" (lista do Letterboxd) ----------
     Nos comentários da lista, a dona escreve o filme e o @ de quem comprou, ex.:
        The Witches - @karina1009
     Quem comprou um filme da lista ganha balão especial no chat (e o do próximo filme ganha o mais chique). */
  const normal = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/&/g, "and").replace(/[^a-z0-9]/g, "");
  const semAno = (n) => String(n || "").replace(/\s*\(\d{4}\)\s*$/, "");
  USUM.ligarCompradores = function (filmes, comentarios) {
    filmes = (filmes || []).map((f) => Object.assign({}, f, { quem: [] }));
    const nomes = filmes.map((f) => [normal(semAno(f.nome)), normal(f.nome)]);
    (comentarios || []).forEach((c) => {
      let num = 0, antes = "";
      String(c).split(/\n+/).forEach((linha) => {
        linha = linha.trim(); if (!linha) return;
        const arrobas = [...linha.matchAll(/@([A-Za-z0-9_]{2,25})/g)].map((x) => x[1].toLowerCase());
        if (!arrobas.length) { if (/^\d{1,3}[.)º°]?$/.test(linha)) num = parseInt(linha, 10); else antes = linha; return; }
        let resto = normal(linha.replace(/@[A-Za-z0-9_]+/g, " ").replace(/^\s*\d{1,3}\s*[.)º°-]\s*/, ""));
        if (!resto) resto = normal(antes);
        let achou = -1, tam = 0;
        nomes.forEach(([n, comAno], i) => {
          if (!n) return;
          const ok = resto.startsWith(n) || resto.startsWith(comAno) || (resto.length >= 4 && n.startsWith(resto));
          if (ok && n.length > tam) { achou = i; tam = n.length; }
        });
        if (achou < 0 && num >= 1 && num <= filmes.length) achou = num - 1;   // "1" na linha de cima = 1º da lista
        if (achou >= 0) arrobas.forEach((l) => { if (!filmes[achou].quem.includes(l)) filmes[achou].quem.push(l); });
        num = 0; antes = "";
      });
    });
    return filmes;
  };
  USUM.lerCartaz = () => ler("usum_cartaz", {}).filmes || [];
  // filme passando agora: !filme nome (fica em usum_cinema.filme) ou o ?filme= da tela de watch party
  USUM.filmeAgora = () => ler("usum_cinema", {}).filme || USUM.filmePadrao || "";
  USUM.mesmoFilme = (a, b) => !!normal(semAno(a)) && normal(semAno(a)) === normal(semAno(b));
  // { filme, pos, agora, prox } de quem comprou um filme da lista
  USUM.compradorDe = (login) => {
    const l = String(login || "").toLowerCase(), fs = USUM.lerCartaz(), ag = USUM.filmeAgora();
    const iAgora = fs.findIndex((f) => USUM.mesmoFilme(f.nome, ag)), iProx = iAgora === 0 ? 1 : 0;
    for (let i = 0; i < fs.length; i++) if ((fs[i].quem || []).includes(l))
      return { filme: semAno(fs[i].nome), pos: i, agora: i === iAgora, prox: i === iProx };
    return null;
  };
  // acha o filme da lista pelo que foi digitado (!filme witches → The Witches)
  USUM.acharFilme = (t) => {
    const n = normal(t); if (!n) return null;
    const fs = USUM.lerCartaz();
    return fs.find((f) => normal(semAno(f.nome)) === n) || fs.find((f) => normal(semAno(f.nome)).startsWith(n))
      || (n.length >= 4 ? fs.find((f) => normal(f.nome).includes(n)) : null) || null;
  };
  let buscandoCartaz = null;
  USUM.atualizarCartaz = function (forcar) {
    const url = (window.USUM_CONFIG || {}).cartazLetterboxd;
    if (!url || buscandoCartaz) return buscandoCartaz || Promise.resolve(USUM.lerCartaz());
    buscandoCartaz = fetch("http://127.0.0.1:47321/cartaz?u=" + encodeURIComponent(url) + (forcar ? "&forcar=1" : ""), { cache: "no-store" })
      .then((r) => r.json()).then((j) => {
        if (j.ok && j.filmes && j.filmes.length) {
          const filmes = USUM.ligarCompradores(j.filmes, j.comentarios), velho = ler("usum_cartaz", {});
          if (JSON.stringify(velho.filmes) !== JSON.stringify(filmes)) gravar("usum_cartaz", { t: Date.now(), filmes });
        }
      }).catch(() => {}).then(() => { buscandoCartaz = null; return USUM.lerCartaz(); });
    return buscandoCartaz;
  };

  function textoComEmotes(m) {
    const chars = Array.from(m.texto);
    if (!m.emotes) return { html: esc(m.texto), soEmote: false };
    const tr = [];
    m.emotes.split("/").forEach((e) => {
      const [id, pos] = e.split(":"); if (!pos) return;
      pos.split(",").forEach((p) => { const [a, b] = p.split("-").map(Number); tr.push({ a, b, id }); });
    });
    tr.sort((x, y) => x.a - y.a);
    let html = "", i = 0, sobra = "";
    tr.forEach((t) => {
      const antes = chars.slice(i, t.a).join(""); html += esc(antes); sobra += antes;
      html += `<img class="emote" src="https://static-cdn.jtvnw.net/emoticons/v2/${encodeURIComponent(t.id)}/default/dark/2.0">`;
      i = t.b + 1;
    });
    const fim = chars.slice(i).join(""); html += esc(fim); sobra += fim;
    return { html, soEmote: !sobra.trim() };
  }

  USUM.parceiroDe = parceiroDe;
  // fita com brilho metalizado (o reflexo usa a própria imagem como máscara)
  function metal(url, cls) { return `<span class="metal ${cls || ""}"><img src="${url}" alt=""><i style="-webkit-mask-image:url('${url}');mask-image:url('${url}')"></i></span>`; }
  // corações de amizade quando a pessoa responde ou marca alguém
  function amizadeHtml(m, txt) {
    if (!USUM.amizade) return "";
    const alvo = m.respostaPara || ((txt.match(/@(\w+)/) || [])[1] || "").toLowerCase();
    if (!alvo || alvo === m.login) return "";
    const a = USUM.amizade(m.login, alvo); if (!a.pontos) return "";
    const nomeAlvo = m.respostaNome || (USUM.nomeTreinador ? USUM.nomeTreinador(alvo) : alvo);
    return `<div class="amizade nv${a.nivel}">${"♥".repeat(a.nivel)}<i>${"♥".repeat(5 - a.nivel)}</i><span>${a.nivel === 5 ? "Melhores amigos" : "Amizade"} com ${esc(nomeAlvo)}</span></div>`;
  }
  USUM.chat = function (el, opcoes) {
    opcoes = opcoes || {};
    const max = opcoes.max || CFG.maxMensagens;
    el.classList.add("chat");
    const cine = !!opcoes.cinema;   // modo cineminha (watch party): Gostei x Não gostei no lugar de Sol x Lua
    if (cine) el.classList.add("cinema");
    // tema de maratona de heróis (!marvel liga/desliga, só o dono ou mod): vale para todos os cartões, em todas as telas
    const aplicarTema = () => el.classList.remove("tema-heroi");   // tema geral de heróis desligado: agora só as bolhas de cada filme (!marvel blade, elektra, xmen, spider)
    aplicarTema(); setInterval(aplicarTema, 1500); window.addEventListener("storage", (e) => { if (e.key === "usum_tema_chat") aplicarTema(); });
    el.innerHTML = cine ? `
      <div class="duelo">
        <div class="lado sol"><div class="emblema"><img class="bola-voto" src="assets/bolas/love-ball.png" alt=""></div>
          <div class="info"><span class="rot">Gostei</span><b class="ps">0</b></div></div>
        <div class="vs">🎬</div>
        <div class="lado lua"><div class="info"><span class="rot">Não gostei</span><b class="pl">0</b></div>
          <div class="emblema"><img class="bola-voto" src="assets/bolas/black-sludge.png" alt=""></div></div>
        <div class="cabo"><div class="s"></div><div class="no"></div></div>
        <div class="dica"><b>!gostei</b> ou <b>!naogostei</b> pra votar no filme · <b>!pokemon</b> nome pro seu parceiro</div>
      </div>
      <div class="lista"></div>` : `
      <div class="duelo">
        <div class="lado sol"><div class="emblema"><img class="logo-sol" src="assets/logo-sol.png" alt=""></div>
          <div class="info"><span class="rot">Equipe Sol</span><b class="ps">0</b></div></div>
        <div class="vs">VS</div>
        <div class="lado lua"><div class="info"><span class="rot">Equipe Lua</span><b class="pl">0</b></div>
          <div class="emblema"><img class="logo-lua" src="assets/logo-lua.png" alt=""></div></div>
        <div class="cabo"><div class="s"></div><div class="no"></div></div>
        <div class="dica"><b>!sol</b> ou <b>!lua</b> pra escolher o lado · <b>!pokemon</b> nome pro seu parceiro</div>
      </div>
      <div class="lista"></div>`;
    const lista = el.querySelector(".lista");
    // só a tela de cinema pergunta pelo cartaz (o programa do PC lê o Letterboxd no máximo 1 vez por hora)
    if (!opcoes.espelho && opcoes.cinema) { USUM.atualizarCartaz(); setInterval(() => USUM.atualizarCartaz(), 60 * 60e3); }

    /* ---------- Pokédex de Alola do streamer (pelo Citra) ---------- */
    // só os de Alola (#722 a #806, com lendários e Ultra Beasts), igual ao quadro do telão
    const DEX_ALOLA = Array.from({ length: 807 - 722 + 1 }, (_, i) => 722 + i).filter((n) => ![801, 802, 807].includes(n));
    let dexAberta = false;
    async function mostrarPokedex() {
      if (dexAberta || opcoes.espelho) return;
      const CIT = Object.assign({ enderecoPokedex: "0x33013D90" }, (window.USUM_CONFIG || {}).citra);
      let pegos = null;
      try {
        const r = await fetch("http://127.0.0.1:47321/citra?base=" + encodeURIComponent(CIT.enderecoPokedex) + "&sel=" + encodeURIComponent(CIT.enderecoPokedex), { cache: "no-store" });
        const j = await r.json();
        if (j.ok && j.slots && j.slots[0]) { const b = USUM.hexParaBytes(j.slots[0].slice(0, 202)); pegos = (n) => (b[(n - 1) >> 3] >> ((n - 1) & 7)) & 1; }
      } catch (e) {}
      if (!pegos) { aviso("", `📕 Abra o jogo no Citra para ver a Pokédex de Alola`); return; }
      dexAberta = true;
      const total = DEX_ALOLA.filter((n) => pegos(n)).length;
      const nomeS = (((window.USUM_CONFIG || {}).jogadores || {}).j1 || {}).nome || "Cammy";
      const SV = USUM.selvagens;
      const cx = document.createElement("div"); cx.className = "dex-alola";
      cx.innerHTML = `<div class="dex-topo"><div class="dex-tit">📕 Pokédex de Alola · <b>${esc(nomeS)}</b></div>
        <div class="dex-cont"><b>${total}</b> / ${DEX_ALOLA.length} capturados</div><div class="dex-barra"><i style="width:${(total / DEX_ALOLA.length) * 100}%"></i></div></div>
        <div class="dex-janela"><div class="dex-grade">${DEX_ALOLA.map((n, i) => `<div class="dex-pk ${pegos(n) ? "tem" : "nao"}"><span class="n">#${n}</span><img loading="eager" data-n="${n}" alt=""><span class="nm">${pegos(n) ? esc(USUM.nomeDe(n)) : "???"}</span></div>`).join("")}</div></div>`;
      cx.querySelectorAll("img").forEach((im) => {
        const n = +im.dataset.n;
        im.src = SV ? SV.urlHome(n, false) : "";
        im.onerror = () => { im.onerror = null; const p = USUM.imgPokemon({ num: n, forma: USUM.formaRegional(n), shiny: false }, "Normal"); im.replaceWith(p); };
      });
      el.appendChild(cx);
      requestAnimationFrame(() => cx.classList.add("on"));
      // rola até o fim: 1,5 s parada no começo, ~12 s descendo, 1,5 s no fim
      const jan = cx.querySelector(".dex-janela"), grade = cx.querySelector(".dex-grade");
      setTimeout(() => {
        const dist = grade.scrollHeight - jan.clientHeight;
        grade.style.transition = "transform 12s linear"; grade.style.transform = `translateY(${-Math.max(0, dist)}px)`;
      }, 1500);
      setTimeout(() => { cx.classList.remove("on"); setTimeout(() => { cx.remove(); dexAberta = false; }, 600); }, 15000);
    }
    if (!opcoes.espelho && USUM.backup && USUM.backup.testeAtivo) {
      const selo = () => el.classList.toggle("em-teste", USUM.backup.testeAtivo());
      selo(); setInterval(selo, 2000);
    }

    // votos do cineminha: 1 voto por pessoa, que pode mudar de lado durante o filme ("sol" = gostei, "lua" = não gostei)
    const votos = () => { const c = ler("usum_cinema", {}), p = { sol: 0, lua: 0 };
      Object.values(c.votos || {}).forEach((x) => { if (x === "g") p.sol++; else if (x === "n") p.lua++; }); return p; };
    // temporada Black & White: o cartão é da equipe Black ou White (!black / !white). Sol e Lua ficam só para quem já era da
    // equipe no Sun & Moon (ninguém novo entra) e só aparecem se a pessoa ainda não escolheu Black ou White
    const eqBW = (login) => { const SVx = USUM.selvagens; if (!(SVx && SVx.temporada && SVx.temporada())) return ""; const e = ((ler("bw_equipes", {})[login] || {}).e) || ""; return e === "black" || e === "white" ? "bw-" + e : ""; };
    const corDe = (login) => cine ? ({ g: "sol", n: "lua" }[((ler("usum_cinema", {}).votos) || {})[login]] || "") : (eqBW(login) || times()[login] || "");
    function atualizarPlacar() {
      const p = cine ? votos() : placar(), tot = p.sol + p.lua;
      const pct = tot ? Math.min(90, Math.max(10, (p.sol / tot) * 100)) : 50;
      el.querySelector(".cabo .s").style.width = pct + "%";
      el.querySelector(".cabo .no").style.left = pct + "%";
      el.querySelector(".ps").textContent = p.sol;
      el.querySelector(".pl").textContent = p.lua;
      el.classList.toggle("lider-sol", p.sol > p.lua);
      el.classList.toggle("lider-lua", p.lua > p.sol);
      // dica: chama reforço para o time com menos gente nesta live
      const d = el.querySelector(".dica"), SVt = USUM.selvagens, menor = !cine && SVt && SVt.timeMenor ? SVt.timeMenor() : null;
      if (d && !cine) d.innerHTML = menor ? `🛡️ <b>Equipe ${menor === "sol" ? "Sol" : "Lua"}</b> precisa de reforço: entre com <b>!${menor}</b> e ganhe bônus (capturas valem em dobro)`
        : `<b>!sol</b> ou <b>!lua</b> pra escolher o lado · <b>!pokemon</b> nome pro seu parceiro`;
    }
    function pulsar(time) {
      const e = el.querySelector(".lado." + time);
      e.classList.remove("ponto"); void e.offsetWidth; e.classList.add("ponto");
    }
    atualizarPlacar();
    window.addEventListener("storage", (e) => { if (e.key === "usum_placar" || e.key === "usum_cinema" || e.key === "usum_times_dia") atualizarPlacar(); });
    if (cine) setInterval(atualizarPlacar, 2000);

    // avisos de fitas e amizade (vindos de fitas.js)
    // avisos no chat: só Pokémon selvagem aparecendo ou fugindo, a Raid e as confirmações do streamer
    // (para voltar a mostrar tudo: avisosNoChat: "todos" no core/config.js)
    const SO_AVISOS = new Set(["registrando", "recompensaok", "zerarpedido", "zerarexpirou", "zerado"]);
    const avisoLiberado = (ev) => CFG.avisosNoChat === "todos" || SO_AVISOS.has(ev.tipo) || ev.raid || ev.admin;
    if (USUM.aoFitaEvento) USUM.aoFitaEvento((ev) => {
      if (!avisoLiberado(ev)) return;
      const f = (USUM.FITAS || []).find((x) => x.id === ev.id) || {};
      const d = document.createElement("div");
      if (ev.tipo === "fita" && ev.silenciosa) {
        // selinho "nova fita" no último cartão da pessoa
        const cartoes = lista.querySelectorAll('.msg[data-login="' + ev.login + '"]');
        const c = cartoes[cartoes.length - 1];
        if (c) c.querySelector(".quem").insertAdjacentHTML("beforeend", `<span class="selo-fita"><img src="${USUM.urlFita(ev.id)}">${esc(f.nome || "")}</span>`);
        return;
      }
      if (ev.tipo === "fita") {
        d.className = "aviso fita-nova";
        d.innerHTML = `${metal(USUM.urlFita(ev.id), "fita-ico")}<span class="t"><b>${esc(ev.nome)}</b> ganhou a <b>${esc(f.nome || ev.id)}</b>!</span>`;
      } else if (ev.tipo === "escolha") {
        d.className = "aviso fita-nova";
        d.innerHTML = `${metal(USUM.urlFita(ev.id), "fita-ico")}<span class="t"><b>${esc(ev.nome)}</b> agora exibe a ${esc(f.nome || ev.id)}</span>`;
      } else if (ev.tipo === "naotem") {
        d.className = "aviso";
        d.innerHTML = `<img class="fita-ico apagada" src="${USUM.urlFita(ev.id)}"><span class="t"><b>${esc(ev.nome)}</b>, você ainda não tem a ${esc(f.nome || ev.id)}</span>`;
      } else if (ev.tipo === "amizade") {
        d.className = "aviso amizade-nova";
        d.innerHTML = `<span class="coracoes">${"♥".repeat(ev.nivel)}</span><span class="t"><b>${esc(ev.nomeA)}</b> e <b>${esc(ev.nomeB)}</b> ${ev.nivel === 5 ? "agora são <b>Melhores Amigos!</b>" : "subiram a amizade pro nível " + ev.nivel}</span>`;
      } else if (ev.tipo === "painel") {
        d.className = "painel-fitas";
        const tem = new Set(ev.fitas);
        d.innerHTML = `<div class="pf-cab"><b>${esc(ev.nome)}</b><span>${ev.fitas.length}/${ev.total} fitas</span></div><div class="pf-grade">` +
          (USUM.FITAS || []).map((x) => `<img class="${tem.has(x.id) ? "" : "falta"}" src="${USUM.urlFita(x.id)}" alt="">`).join("") + "</div>"
        const site = (USUM.pokedexUrl || "https://cammyta.github.io/pokedex").replace(/^https?:\/\//, "");
        d.insertAdjacentHTML("beforeend", `<div class="pf-dica" style="margin-top:6px;font-size:.82em;opacity:.9;line-height:1.3">📦 Sua box, seus Pokémon e suas fitas: <b>${esc(site)}</b> (procure seu nome da Twitch) ou digite <b>!box</b></div>`);
      } else if (ev.tipo === "party") {
        if (lista.querySelector(`.party-ok[data-t="${CSS.escape(ev.texto)}"]`)) return;   // já mostrado
        d.className = "aviso party-ok"; d.dataset.t = ev.texto; d.innerHTML = `<span class="t">✓ ${esc(ev.texto)}</span>`;
        setTimeout(() => d.remove(), 7000);
      } else if (ev.tipo === "selvagem") {
        d.className = "aviso selvagem" + (ev.lendario ? " lendario" : "") + (ev.shiny ? " shiny" : "");
        const im = USUM.imgPokemon({ num: ev.num, forma: USUM.formaRegional(ev.num), shiny: ev.shiny }, "Surprised"); im.className = "ret"; d.appendChild(im);
        d.insertAdjacentHTML("beforeend", `<span class="t">${ev.tag ? `<small class="forca">${esc(ev.tag)}</small> ` : ""}Um <b>${esc(ev.nome)}</b>${ev.shiny ? " ✦ shiny" : ""} ${ev.lendario ? "lendário" : "selvagem"} apareceu!${ev.forca != null ? ` <small class="forca">força ${ev.forca}% · ${esc(ev.natureza || "")}</small>` : ""} Digite <b>!cap</b></span>`);
      } else if (ev.tipo === "captura") {
        d.className = "aviso captura" + (ev.shiny ? " shiny" : "");
        const im = USUM.imgPokemon({ num: ev.num, forma: USUM.formaRegional(ev.num), shiny: ev.shiny }, "Joyous"); im.className = "ret"; d.appendChild(im);
        const q = ev.quem || [], nomes = q.slice(0, 3).map(esc).join(", ") + (q.length > 3 ? " e +" + (q.length - 3) : "");
        const fz = ev.forcas && ev.forcas.length ? ` <small class="forca">força ${ev.forcas[0]}%${ev.natureza ? " · " + esc(ev.natureza) : ""}</small>` : "";
        d.insertAdjacentHTML("beforeend", `<span class="t">Gotcha! <b>${nomes}</b> ${q.length > 1 ? "capturaram" : "capturou"} ${esc(ev.nome)}${ev.shiny ? " ✦" : ""}!${fz}</span>`);
      } else if (ev.tipo === "fugiu") {
        d.className = "aviso";
        const im = USUM.imgPokemon({ num: ev.num, forma: USUM.formaRegional(ev.num), shiny: ev.shiny }, "Normal"); im.className = "ret"; d.appendChild(im);
        d.insertAdjacentHTML("beforeend", `<span class="t">${esc(ev.nome)} ${ev.tentaram ? "escapou!" : "voltou pro mato…"}</span>`);
      } else if (ev.tipo === "caixacheia") {
        if (lista.querySelector(`.cheia[data-l="${CSS.escape(ev.login)}"]`)) return;
        d.className = "aviso cheia"; d.dataset.l = ev.login;
        d.innerHTML = `<span class="t">📦 <b>${esc(ev.nome)}</b>, você já tem ${ev.limite} ${esc(ev.pnome || "")} (o máximo de cada Pokémon). Solte o mais fraco com <b>!release ${esc((ev.pnome || "nome").toLowerCase())}</b> para capturar outro</span>`;
      } else if (ev.tipo === "borda") {
        d.className = "aviso borda-nova b-" + (ev.borda || "");
        const im = USUM.imgPokemon({ num: ev.num, forma: USUM.formaRegional(ev.num), shiny: false }, "Joyous"); im.className = "ret"; d.appendChild(im);
                if (ev.borda === "torre") d.insertAdjacentHTML("beforeend", `<span class="t">🗼🌺 <b>${esc(ev.nome)}</b> venceu a Torre de Alola! ${esc(ev.pnome)} ganharam a <b>borda Torre de Alola</b> · escolha com <b>!borda torre</b></span>`); else if (ev.borda === "bits") d.insertAdjacentHTML("beforeend", `<span class="t">💰 <b>${esc(ev.nome)}</b> liberou a <b>borda Bits</b> com a Moeda Amuleto (mandou 100 bits)! Ela vale para qualquer Pokémon parceiro · escolha com <b>!borda bits</b></span>`); else d.insertAdjacentHTML("beforeend", `<span class="t">🏅 <b>${esc(ev.nome)}</b> liberou a borda <b>${esc(ev.bordaNome)}</b> de ${esc(ev.pnome)}! ${ev.borda === "arcoiris" ? "(capturou um com força 100%)" : ev.borda === "shiny" ? "(capturou um shiny)" : ev.borda === "rancho" ? "(amizade cheia no rancho 🏡)" : ev.borda === "raid" ? "(o Pokémon que mais lutou nas Raids ⚔️)" : ev.borda === "dojo" ? "(treino máximo no dojo 🥋)" : ev.borda === "bits" ? "(mandou 100 bits, vale para qualquer parceiro)" : `(${ev.n} capturados)`} · aparece na fotinha quando ${esc(ev.pnome)} é o parceiro</span>`);
      } else if (ev.tipo === "carta") {
        d.className = "aviso carta";
        const im = USUM.imgPokemon({ num: ev.num, forma: USUM.formaRegional(ev.num), shiny: !!ev.shiny }, "Joyous"); im.className = "ret"; d.appendChild(im);
        d.insertAdjacentHTML("beforeend", `<span class="t">🃏 <b>${esc(ev.nome)}</b> ganhou a carta de ${esc(ev.pnome)}${ev.nova ? " (nova!)" : ""} · álbum de ${esc(ev.album)} ${ev.total}/${ev.max} · veja no Camaleão Online</span>`);
      } else if (ev.tipo === "surto") {
        d.className = "aviso surto";
        d.innerHTML = ev.modo === "rapido"
          ? `<span class="t">🌿⚡ <b>Surto de Pokémon!</b> Por ${ev.min} min eles aparecem na grama <b>60% mais rápido</b></span>`
          : `<span class="t">🗺️ <b>Surto de ${esc(ev.nome)}!</b> Por ${ev.min} min, Pokémon de ${esc(ev.nome)} aparecem <b>60% mais</b> na grama</span>`;
      } else if (ev.tipo === "surtofim") {
        d.className = "aviso";
        d.innerHTML = `<span class="t">🌿 ${ev.modo === "regiao" ? `O surto de ${esc(ev.nome || "")} acabou` : ev.modo === "rapido" ? "O surto rápido acabou" : "Os surtos acabaram"}. Tudo volta ao normal</span>`;
      } else if (ev.tipo === "surtoajuda") {
        d.className = "aviso";
        d.innerHTML = `<span class="t">Surtos de 1 hora: <b>!surto rapido</b> (aparecem 60% mais rápido) · <b>!surto kanto</b> (johto, hoenn, sinnoh, unova, kalos, alola) · <b>!surto fim</b></span>`;
      } else if (ev.tipo === "chamou") {
        d.className = "aviso"; d.innerHTML = `<span class="ico sol-ico"></span><span class="t"><b>${esc(ev.nome)}</b> balançou a grama… 🌿</span>`;
      } else if (ev.tipo === "registrando") {
        d.className = "aviso"; d.innerHTML = `<span class="t">Resgate agora a recompensa <b>${esc(ev.nomeRecompensa || "")}</b> para registrar (2 min)</span>`;
      } else if (ev.tipo === "recompensaok") {
        d.className = "aviso"; d.innerHTML = `<span class="t">Recompensa <b>${esc(ev.nomeRecompensa || "")}</b> registrada ✓</span>`;
      } else if (ev.tipo === "comprou") {
        d.className = "aviso " + (times()[ev.login] || "");
        d.innerHTML = ev.pacote
          ? `<img class="ret bola" src="${USUM.urlBola(ev.bola)}"><span class="t"><b>${esc(ev.nome)}</b> comprou <b>10 ${USUM.BOLAS[ev.bola]}s</b> e ganhou 1 Premier Ball de brinde! (tem ${ev.qtd} · para usar: <b>!ball ${esc(ev.bola)}</b>)</span>`
          : `<img class="ret bola" src="${USUM.urlBola(ev.bola)}"><span class="t"><b>${esc(ev.nome)}</b> comprou uma ${USUM.BOLAS[ev.bola]}! (tem ${ev.qtd} · para usar: <b>!ball ${esc(ev.bola)}</b>)</span>`;
      } else if (ev.tipo === "evoluiu") {
        d.className = "aviso captura" + (ev.shiny ? " shiny" : "");
        const im = USUM.imgPokemon({ num: ev.num, forma: USUM.formaRegional(ev.num), shiny: ev.shiny }, "Joyous"); im.className = "ret"; d.appendChild(im);
        d.insertAdjacentHTML("beforeend", `<span class="t">O ${esc(ev.de)} de <b>${esc(ev.nome)}</b> evoluiu para <b>${esc(ev.para)}</b>!${ev.item ? " (usou " + esc(ev.item) + ")" : ""}${ev.golpe ? " Aprendeu <b>" + esc(ev.golpe) + "</b>!" : ""}</span>`);
      } else if (ev.tipo === "checkin") {
        // cartão de check-in: primeira mensagem da live
        d.className = "aviso checkin " + (times()[ev.login] || "");
        d.innerHTML = `<div class="ck-topo"><span class="ck-selo">✓</span><div><b class="ck-nome">${esc(ev.nome)}</b><small>fez check-in na live${ev.tot > 1 ? ` · ${ev.tot}ª vez` : ""}</small></div>${ev.seguidos > 1 ? `<span class="ck-fogo">🔥 ${ev.seguidos} dias seguidos</span>` : ""}</div>
          <div class="ck-itens">${(ev.itens || []).map((x) => `<span><img src="${esc(x.img)}" alt="">${x.n > 1 ? x.n + "× " : ""}${esc(x.nome)}</span>`).join("")}</div>`;
      } else if (ev.tipo === "rancho") {
        d.className = "aviso rancho " + (times()[ev.login] || "");
        const ic = String(ev.img || ""), RA = /github\.io$|^file:.*pokedex-site/.test(location.hostname || location.href) ? "assets/rancho/" : "pokedex-site/assets/rancho/";
        if (/^num:/.test(ic)) { const [, n, s, f] = ic.split(":"); const im = USUM.imgPokemon({ num: +n, forma: f || USUM.formaRegional(+n), shiny: s === "s" }, "Joyous"); im.className = "ret"; d.appendChild(im); }
        else if (ic) d.insertAdjacentHTML("beforeend", `<img class="ret item" src="${/^bola:/.test(ic) ? USUM.urlBola(ic.slice(5)) : /^rancho:/.test(ic) ? RA + ic.slice(7) + ".png" : /^ic:/.test(ic) ? RA + "ic-" + ic.slice(3) + ".png" : "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/" + ic + ".png"}">`);
        d.insertAdjacentHTML("beforeend", `<span class="t">${ev.html}</span>`);
      } else if (ev.tipo === "naoevolui" && ev.motivo === "requisitos") {
        d.className = "aviso";
        const pt = [ev.precisaNv ? `chegar no <b>nível ${ev.precisaNv}</b> (ele está no nível ${ev.nivel}: ${ev.temporada ? "lute na Horda de Unova para ele ganhar XP" : "converse no chat para ele ganhar XP, veja com <b>!nivel</b>"})` : "", ev.item ? `ter uma <b>${esc(ev.item)}</b> na mochila` : ""].filter(Boolean);
        d.innerHTML = `<span class="t"><b>${esc(ev.nome)}</b>, para ${esc(ev.de || "")} evoluir para ${esc(ev.pnome || "")} ele precisa ${pt.join(" e ")}${ev.temporada ? "" : " (o streamer pode devolver os pontos)"}</span>`;
      } else if (ev.tipo === "naoevolui") {
        d.className = "aviso";
        d.innerHTML = ev.motivo === "convivio"
          ? `<span class="t"><b>${esc(ev.nome)}</b>, seu ${esc(ev.de || "")} ainda não confia em você para evoluir para ${esc(ev.pnome || "")}: converse com ele no chat por <b>${ev.precisa} min</b> (faltam ${ev.falta} min). Veja com <b>!convivio</b> (o streamer pode devolver os pontos)</span>`
          : `<span class="t"><b>${esc(ev.nome)}</b>, ${ev.motivo === "semparceiro" ? "escolha um parceiro com !pokemon antes de evoluir" : ev.motivo === "cheio" ? "você já tem " + (ev.limite || 5) + " " + esc(ev.pnome || "") + ", solte um antes de evoluir" : esc(ev.pnome || "") + " não evolui mais"} (o streamer pode devolver os pontos)</span>`;
      } else if (ev.tipo === "vitoria") {
        d.className = "aviso " + ev.venc; d.innerHTML = `<span class="t">🏆 Equipe <b>${ev.venc === "sol" ? "Sol" : "Lua"}</b> venceu a live (${ev.sol} × ${ev.lua})! Quem é da equipe ganhou a Fita Memória de Batalha</span>`;
      } else if (ev.tipo === "tempowild") {
        d.className = "aviso"; d.innerHTML = `<span class="t">${ev.so ? "Tempo para capturar" : "Agora o selvagem fica"}: <b>${ev.seg} s</b> na tela</span>`;
      } else if (ev.tipo === "autooff" || ev.tipo === "autoon") {
        d.className = "aviso"; d.innerHTML = `<span class="t">Pokémon selvagens automáticos ${ev.tipo === "autoon" ? "ligados" : "desligados"}</span>`;
      } else if (ev.tipo === "eventoon") {
        const NOMES_EV = { filme: "Live de filme", conversa: "Just Chatting", dupla: "Live em dupla", zerou: "Zeramos o jogo!", aniversario: "Aniversário do canal", shiny: "Apareceu um shiny!", especial: "Live especial" };
        d.className = "aviso fita-nova evento-on";
        d.innerHTML = `${metal(USUM.urlFita(ev.id), "fita-ico")}<span class="t"><span class="ev-tit">🎉 Evento: ${esc(NOMES_EV[ev.nome] || f.nome || ev.id)}</span>Quem falar no chat nesta live ganha a <b>${esc(f.nome || ev.id)}</b>!${ev.presentes ? ` <small>(${ev.presentes} já ${ev.presentes === 1 ? "ganhou" : "ganharam"})</small>` : ""}</span>`;
      } else if (ev.tipo === "zerarpedido") {
        const o = { fitas: "as <b>fitas e amizades</b>", bordas: "as <b>bordas</b> (capturas por espécie)", tudo: "<b>fitas, amizades e bordas</b>",
          geral: "<b>TUDO</b>: Pokémon capturados, parceiros, times, dinheiro, mochila, Pokédex, fitas, amizades, bordas e placar" }[ev.oque];
        d.className = "aviso"; d.innerHTML = `<span class="t">⚠️ Isso apaga ${o} de <b>todo mundo</b>. Para confirmar, mande <b>${ev.oque === "geral" ? "!zerartudo" : "!zerarconquistas" + (ev.oque === "fitas" ? "" : " " + ev.oque)}</b> de novo em até 60 segundos</span>`;
      } else if (ev.tipo === "zerarexpirou") {
        d.className = "aviso"; d.innerHTML = `<span class="t">Nada foi apagado: o pedido expirou. Comece de novo</span>`;
      } else if (ev.tipo === "zerado") {
        const o = { fitas: "Fitas e amizades zeradas", bordas: "Bordas zeradas", tudo: "Fitas, amizades e bordas zeradas", geral: "Tudo zerado" }[ev.oque];
        d.className = "aviso"; d.innerHTML = `<span class="t">🔄 <b>${o}</b> para todo mundo. Começa tudo de novo!</span>`;
      } else if (ev.tipo === "eventooff") {
        d.className = "aviso"; d.innerHTML = `<span class="t">Evento encerrado. Obrigado a todo mundo que participou! 💜</span>`;
      } else return;
      adicionar(d);
    });
    setInterval(atualizarPlacar, 3000);

    function adicionar(no) {
      // cada tela pode escolher quais avisos mostra (ex: jogos.html só mostra troca, torre e party); mensagens do chat sempre aparecem
      if (opcoes.filtroAviso && !no.classList.contains("msg")) { try { if (!opcoes.filtroAviso(no)) return; } catch (e) {} }
      lista.appendChild(no);
      while (lista.children.length > max) lista.firstElementChild.remove();
      const sumir = opcoes.sumir != null ? opcoes.sumir : CFG.sumirDepoisDeSegundos;   // cada tela pode ter o seu tempo (ex: jogos.html)
      if (sumir > 0) setTimeout(() => { no.classList.add("sai"); setTimeout(() => no.remove(), 600); }, sumir * 1000);
    }
    function aviso(time, html, poke) {
      if (CFG.avisosNoChat !== "todos") return;   // respostas de comandos não aparecem mais no chat (veja SO_AVISOS)
      const d = document.createElement("div");
      d.className = "aviso " + (time || "");
      if (poke) { const im = USUM.imgPokemon(poke, "Happy"); im.className = "ret"; d.appendChild(im); }
      else d.insertAdjacentHTML("beforeend", time === "lua" ? '<span class="ico lua-ico"></span>' : '<span class="ico sol-ico"></span>');
      d.insertAdjacentHTML("beforeend", `<span class="t">${html}</span>`);
      adicionar(d);
    }

    USUM.aoMensagem((m) => {
      if (m.tipo === "limpar") {
        if (m.login) lista.querySelectorAll(`.msg[data-login="${CSS.escape(m.login)}"]`).forEach((x) => x.remove());
        else if (m.msgId !== undefined) { if (m.msgId) lista.querySelectorAll(`.msg[data-id="${CSS.escape(m.msgId)}"]`).forEach((x) => x.remove()); }
        else lista.innerHTML = "";
        return;
      }
      if (m.tipo === "status") {   // confirma na tela que o chat conectou (some sozinho)
        const d = document.createElement("div"); d.className = "aviso";
        d.innerHTML = `<span class="t">${m.ok ? "✓ Chat conectado: <b>#" + esc(m.canal) + "</b>" : "⚠ Configure o nome do canal no config.js"}</span>`;
        adicionar(d); setTimeout(() => d.remove(), 8000); return;
      }
      if (m.tipo) return; // eventos (sub, presente...) são tratados pelas fitas
      const botP = BOTS[m.login];
      if (ignorar.includes(m.login) && !botP) return;
      const txt = m.texto.trim(), low = botP ? "" : txt.toLowerCase(), cmd = low.split(/\s+/)[0];
      // modo espelho (chat no site): comandos não mexem em nada, só quem chamou decide
      if (opcoes.espelho && txt.startsWith("!")) { if (opcoes.aoComando) opcoes.aoComando(m, cmd, txt, aviso); return; }

      // cineminha: votar no filme (funciona em qualquer tela; o placar aparece no chat de cinema)
      if (cmd === "!gostei" || cmd === "!naogostei" || cmd === "!nãogostei" || (cmd === "!nao" && /^!n[aã]o\s+gostei/i.test(txt))) {
        const v = cmd === "!gostei" ? "g" : "n";
        const antes = ((ler("usum_cinema", {}).votos) || {})[m.login];
        // 1 voto por pessoa: votos[login] guarda o voto atual (mudar de ideia troca o voto, não soma outro)
        mudar(m, "usum_cinema", (x) => { x.votos = x.votos || {}; x.votos[m.login] = v; delete x.cont; });
        if (cine) {
          setTimeout(atualizarPlacar, 300); setTimeout(atualizarPlacar, 2200); pulsar(v === "g" ? "sol" : "lua");
          // o aviso só aparece quando a pessoa vota pela primeira vez ou muda de lado (para não lotar o chat)
          if (antes !== v) aviso(v === "g" ? "sol" : "lua", `<b>${esc(m.nome)}</b> ${v === "g" ? "gostou do filme 💖" : "não curtiu o filme 🖤"}`);
        }
        return;
      }
      // !pokedexcamy (você, Quarty ou mods): o chat vira a Pokédex de Alola do streamer por 15 s, lida direto do jogo no Citra
      if ((cmd === "!pokedexcamy" || cmd === "!pokedexcammy") && (m.dono || m.ajudante || m.mod)) { mostrarPokedex(); return; }
      // live de teste: !teste liga (tira uma foto de tudo) · !teste fim apaga tudo que aconteceu e volta como era
      if (cmd === "!teste" && (m.dono || m.ajudante) && USUM.backup && USUM.backup.comecarTeste) {
        const fim = /^(fim|off|acabar|acabou|parar|desligar)$/i.test(txt.split(/\s+/)[1] || "");
        if (fim) {
          aviso("", `🧪 Fim da live de teste: apagando tudo que aconteceu e voltando como era antes…`);
          umaVez(m, async () => { const r = await USUM.backup.terminarTeste();
            if (r === "nao") aviso("", `🧪 Não tinha live de teste ligada.`);
            if (r === "erro") aviso("", `⚠ Não achei a foto de antes do teste. Nada foi apagado. Abra o backup.html para restaurar na mão.`); });
        } else {
          aviso("", `🧪 <b>Live de teste ligada!</b> Pode capturar, trocar, ganhar fita… no fim tudo some. Para apagar: <b>!teste fim</b>`);
          umaVez(m, async () => { const r = await USUM.backup.comecarTeste();
            if (r === "ja") aviso("", `🧪 A live de teste já estava ligada.`);
            if (r === "erro") aviso("", `⚠ Não consegui guardar a foto de antes. O teste NÃO foi ligado: abra o programa de backup do PC e tente de novo.`); });
        }
        return;
      }
      // !atualizarcartaz → relê a lista do Letterboxd agora (mudou a lista ou os @ de quem comprou)
      // (o !cartaz normal é do bot da live, para o povo ver o cartaz: não mexemos nele)
      if (cmd === "!atualizarcartaz" && (m.dono || m.ajudante || m.mod)) {
        if (cine) aviso("", `🎞 Atualizando o cartaz do Letterboxd…`);
        umaVez(m, () => USUM.atualizarCartaz(true));
        return;
      }
      // !filme The Witches → é esse que está passando (quem comprou ganha o brilho dourado). Filme diferente zera a votação.
      if (cmd === "!filme" && (m.dono || m.ajudante || m.mod)) {
        const arg = txt.slice(cmd.length).trim();
        if (/^(fim|limpar|nenhum|parar)$/i.test(arg)) { mudar(m, "usum_cinema", (x) => { delete x.filme; }); if (cine) aviso("", `🎬 Sessão encerrada`); return; }
        // !filme sozinho → começa o 1º filme da lista do cartaz
        const f = arg ? USUM.acharFilme(arg) : (USUM.lerCartaz()[0] || null);
        if (!arg && !f) { if (cine) aviso("", `🎬 A lista do cartaz está vazia. Use <b>!filme nome do filme</b>`); return; }
        const nome = f ? semAno(f.nome) : arg;
        const novo = !USUM.mesmoFilme(nome, USUM.filmeAgora());
        mudar(m, "usum_cinema", (x) => { x.filme = nome; if (novo) { x.votos = {}; x.cont = { g: 0, n: 0 }; } });
        if (cine) {
          setTimeout(atualizarPlacar, 400);
          const quem = f && (f.quem || []).length ? ` · escolhido por <b>@${f.quem.map(esc).join(", @")}</b> ✨` : "";
          aviso("", `🎬 Agora passando: <b>${esc(nome)}</b>${quem}${novo ? " · votem com <b>!gostei</b> ou <b>!naogostei</b>" : ""}`);
        }
        return;
      }
      // !pride (qualquer pessoa): libera a bolha e a borda Pride 🏳️‍🌈 (orgulho LGBTQIA+) e já passa a usar a bolha
      if (cmd === "!pride" || cmd === "!orgulho") {
        const R = USUM.rancho; if (!R || !R.darBolha) return;
        umaVez(m, () => {
          if (R.darBolha(m.login, m.nome, "pride")) return;   // primeira vez: o aviso de bolha nova já aparece
          const tb = ler("usum_bolhas", {}), b = tb[m.login]; if (b && b.usa !== "pride") { b.usa = "pride"; gravar("usum_bolhas", tb); }
          aviso(times()[m.login] || "", `🏳️‍🌈 <b>${esc(m.nome)}</b> está usando a bolha Pride! Borda: <b>!borda pride</b>`);
        });
        return;
      }
      // !japao e !brasil (qualquer pessoa): liberam a bolha e a borda do país e já passam a usar a bolha
      { const PAIS = { "!japao": "japao", "!japão": "japao", "!japones": "japao", "!japonês": "japao", "!nihon": "japao", "!brasil": "brasil", "!brazil": "brasil" }[cmd];
        if (PAIS) {
          const R = USUM.rancho; if (!R || !R.darBolha) return;
          umaVez(m, () => {
            if (R.darBolha(m.login, m.nome, PAIS)) return;
            const tb = ler("usum_bolhas", {}), b = tb[m.login]; if (b && b.usa !== PAIS) { b.usa = PAIS; gravar("usum_bolhas", tb); }
            aviso(times()[m.login] || "", PAIS === "japao" ? `🌸 <b>${esc(m.nome)}</b> está usando a bolha Japão! Borda: <b>!borda japao</b>` : `🇧🇷 <b>${esc(m.nome)}</b> está usando a bolha Brasil! Borda: <b>!borda brasil</b>`);
          });
          return;
        } }
      // !night e !love (qualquer pessoa): liberam a bolha e a borda e já passam a usar as duas
      { const ID = { "!night": "night", "!noite": "night", "!love": "love", "!amor": "love", "!romance": "love", "!manha": "manha", "!manhã": "manha", "!morning": "manha", "!dia": "manha", "!tarde": "tarde", "!sunset": "tarde", "!pordosol": "tarde", "!entardecer": "tarde" }[cmd];
        if (ID) { const R = USUM.rancho; if (!R || !R.darBolha) return;
          umaVez(m, () => {
            R.darBolha(m.login, m.nome, ID);
            const tb = ler("usum_bolhas", {}), b = tb[m.login]; if (b && b.usa !== ID) { b.usa = ID; gravar("usum_bolhas", tb); }
            const pc = parceiroDe(m.login); if (pc.num) { const pf = ler("usum_perfil", {}), e = pf[m.login] = pf[m.login] || {}; e.bordas = e.bordas || {}; e.bordas[pc.num] = ID; gravar("usum_perfil", pf); }
            { const NM = { night: "🌃 Night", love: "💘 Love", manha: "🌅 Manhã", tarde: "🌇 Tarde" }[ID]; aviso(times()[m.login] || "", `${NM.slice(0, NM.indexOf(" "))} <b>${esc(m.nome)}</b> está usando a bolha e a borda ${NM.slice(NM.indexOf(" ") + 1)}!`); }
          });
          return; } }
      // Bolhas lendárias (Ultra Necrozma, Solgaleo, Lunala, Xerneas, Yveltal): SÓ o Camaleão e o Quarty dão.
      // !solgaleo → todo mundo que falou no chat na última hora ganha (e quem falar nas próximas 3 horas também) · !solgaleo nome → só essa pessoa
      { const ID = { "!ultranecrozma": "ultranecrozma", "!necrozma": "necrozma", "!solgaleo": "solgaleo", "!duskmane": "solgaleo", "!lunala": "lunala", "!dawnwings": "lunala", "!xerneas": "xerneas", "!pokemonx": "xerneas", "!yveltal": "yveltal", "!pokemony": "yveltal", "!reshiram": "reshiram", "!pokemonblack": "reshiram", "!black2": "reshiram", "!zekrom": "zekrom", "!pokemonwhite": "zekrom", "!white2": "zekrom", "!anonovo": "anonovo", "!virada": "anonovo" }[cmd];
        if (ID) { if (!(m.dono || m.ajudante || ((ID === "reshiram" || ID === "zekrom") && m.login === "purplerain89z"))) return;   // Reshiram e Zekrom: também a Purple
          const R = USUM.rancho; if (!R || !R.darBolha) return;
          const NM = R.BOLHAS[ID].ic + " " + R.BOLHAS[ID].n, BORDA = ID === "anonovo" ? "Ano Novo" : ["xerneas", "yveltal"].includes(ID) ? "X e Y" : ["reshiram", "zekrom"].includes(ID) ? "Black e White" : "Necrozma";
          const alvo = (txt.split(/\s+/)[1] || "").replace(/^@/, "").toLowerCase().replace(/[^a-z0-9_]/g, "");
          if (alvo) { umaVez(m, () => { const v = vistosChat[alvo]; if (!R.darBolha(alvo, v ? v.nome : (txt.split(/\s+/)[1] || alvo).replace(/^@/, ""), ID)) aviso("", `<b>${esc(alvo)}</b> já tem a bolha ${NM}`); }); return; }
          umaVez(m, () => {
            const agora = Date.now(); vistosChat[m.login] = { t: agora, nome: m.nome };
            for (const [lg, v] of Object.entries(vistosChat)) if (agora - v.t < 60 * 60e3) R.darBolha(lg, v.nome, ID);
            gravar("usum_marvel_aberto", { id: ID, t: agora });   // quem falar nas próximas 3 horas também ganha
            vistosT = 0; salvarVistos();
            aviso("", `${NM.split(" ")[0]} <b>${esc(m.nome)}</b> liberou a bolha <b>${NM.slice(NM.indexOf(" ") + 1)}</b> (com a borda ${BORDA}) para todo mundo do chat! Quem falar nas próximas 3 horas também ganha`);
          });
          return; } }
      // !goh e !koharu (qualquer pessoa): bolhas de Jornadas · !bestwishes: bolha do anime de Black & White
      { const ID = (cmd === "!goh" || cmd === "!gou") ? "goh" : (cmd === "!koharu" || cmd === "!chloe") ? "koharu" : (cmd === "!bestwishes" || cmd === "!bwanime" || cmd === "!animebw") ? "bestwishes" : "";
        if (ID) { const R = USUM.rancho; if (!R || !R.darBolha) return;
          umaVez(m, () => {
            if (R.darBolha(m.login, m.nome, ID)) return;
            const tb = ler("usum_bolhas", {}), b = tb[m.login]; if (b && b.usa !== ID) { b.usa = ID; gravar("usum_bolhas", tb); }
            aviso(times()[m.login] || "", ID === "goh" ? `🌀 <b>${esc(m.nome)}</b> está usando a bolha Goh!` : ID === "bestwishes" ? `🧢 <b>${esc(m.nome)}</b> está usando a bolha Best Wishes!` : `🌸 <b>${esc(m.nome)}</b> está usando a bolha Koharu!`);
          });
          return; } }
      // !anipoke (qualquer pessoa): libera a bolha Anipoke ⚡ (o Ash saindo do cartão) e já passa a usar
      if (cmd === "!anipoke" || cmd === "!ash") {
        const R = USUM.rancho; if (!R || !R.darBolha) return;
        umaVez(m, () => {
          if (R.darBolha(m.login, m.nome, "anipoke")) return;
          const tb = ler("usum_bolhas", {}), b = tb[m.login]; if (b && b.usa !== "anipoke") { b.usa = "anipoke"; gravar("usum_bolhas", tb); }
          aviso(times()[m.login] || "", `⚡ <b>${esc(m.nome)}</b> está usando a bolha Anipoke!`);
        });
        return;
      }
      // !britney (qualquer pessoa): libera a bolha Britney 💖 e já passa a usar
      if (cmd === "!britney" || cmd === "!brit") {
        const R = USUM.rancho; if (!R || !R.darBolha) return;
        umaVez(m, () => {
          if (R.darBolha(m.login, m.nome, "britney")) return;   // primeira vez: o aviso de bolha nova já aparece
          const tb = ler("usum_bolhas", {}), b = tb[m.login]; if (b && b.usa !== "britney") { b.usa = "britney"; gravar("usum_bolhas", tb); }
          aviso(times()[m.login] || "", `💖 <b>${esc(m.nome)}</b> está usando a bolha Britney! Borda: <b>!borda britney</b>`);
        });
        return;
      }
      // !thanos nome → dá a bolha do Thanos (e a borda das Joias do Infinito) só para essa pessoa
      if (cmd === "!thanos" && (m.dono || m.ajudante || m.mod)) {
        const alvo = (txt.split(/\s+/)[1] || "").replace(/^@/, "").toLowerCase().replace(/[^a-z0-9_]/g, "");
        if (!alvo) { aviso("", `Use <b>!thanos nome</b> para dar a bolha do Thanos a alguém`); return; }
        const R = USUM.rancho; if (!R || !R.darBolha) return;
        umaVez(m, () => { const v = vistosChat[alvo]; if (!R.darBolha(alvo, v ? v.nome : (txt.split(/\s+/)[1] || alvo).replace(/^@/, ""), "thanos")) aviso("", `<b>${esc(alvo)}</b> já tem a bolha do Thanos 🟣`); });
        return;
      }
      if ((cmd === "!marvel" || cmd === "!herois" || cmd === "!heróis" || cmd === "!cineminha" || cmd === "!cine") && (m.dono || m.ajudante || m.mod)) {
        let arg0 = (txt.split(/\s+/)[1] || "").toLowerCase(); if (/^ghost/.test(arg0)) arg0 = "ghost"; if (/^(avengers|vingadores|avenger)$/.test(arg0)) arg0 = "avengers"; if (/^(capmarvel|capita|capitã|capitamarvel|capitãmarvel|captainmarvel|carol)$/.test(arg0)) arg0 = "capmarvel"; if (/^(capamerica|capitao|capitão|capitaoamerica|capitãoamerica|cap|captain|captainamerica|america)$/.test(arg0)) arg0 = "capamerica"; if (/^(thanos|tanos)$/.test(arg0)) arg0 = "thanos"; if (arg0 === "beautiful") arg0 = ""; if (txt.split(/\s+/).slice(1).join("").toLowerCase() === "beautifulthing") arg0 = "beautiful"; if (arg0 === "joy") arg0 = ""; if (txt.split(/\s+/).slice(1).join("").toLowerCase() === "joyride") arg0 = "joyride";   // filme do Cineminha: só com o nome inteiro if (/^(thor|mjolnir)$/.test(arg0)) arg0 = "thor"; if (/^(hulk|hulkesmaga)$/.test(arg0)) arg0 = "hulk"; if (/^(ironman|iron|homemdeferro)$/.test(arg0)) arg0 = "ironman"; if (/^(quarteto|quartetofantastico|quartetofantástico|fantastic|fantasticfour|f4|4)$/.test(arg0)) arg0 = "quarteto"; if (/^(wolverine|logan|carcaju)$/.test(arg0)) arg0 = "wolverine"; if (/^(punisher|justiceiro|frank|frankcastle)$/.test(arg0)) arg0 = "punisher"; if (/^(venom|simbionte|symbiote|eddie|eddiebrock)$/.test(arg0)) arg0 = "venom"; if (/^(morbius|morbio|vampiro|michaelmorbius)$/.test(arg0)) arg0 = "morbius"; if (/^(deadpool|dead|wade|wadewilson|mercenario)$/.test(arg0)) arg0 = "deadpool"; if (/^(eternals|eternos|eterno|eternal)$/.test(arg0)) arg0 = "eternals"; if (/^(guardioes|guardioesdagalaxia|guardians|gotg|starlord)$/.test(arg0)) arg0 = "guardioes"; if (/^(phoenix|fenix|jeangrey|jean)$/.test(arg0)) arg0 = "phoenix"; if (/^(antman|homemformiga|formiga|scottlang)$/.test(arg0)) arg0 = "antman"; if (/^(pantera|panteranegra|blackpanther|wakanda|tchalla)$/.test(arg0)) arg0 = "pantera"; if (/^(thunderbolts|thunderbolt|raio)$/.test(arg0)) arg0 = "thunderbolts"; if (/^(strange|doutorestranho|doctorstrange|drstrange|estranho)$/.test(arg0)) arg0 = "strange"; if (/^(irmandade|irmandademutante|irmandadedemutantes|brotherhood|magneto|mutantes)$/.test(arg0)) arg0 = "irmandade"; if (/^(shangchi|shang|shang-chi|dezaneis|dezanéis|tenrings|aneis|anéis)$/.test(arg0)) arg0 = "shangchi"; if (/^(kraven|kravenothecacador|kraventhehunter|cacador|caçador|hunter)$/.test(arg0)) arg0 = "kraven"; if (/^(lobisomem|werewolf|werewolfbynight|lobisomemnanoite|lobo|jack|jackrussell)$/.test(arg0)) arg0 = "lobisomem";
        if (arg0 === "thanos") return;   // Thanos é exclusivo: só com !thanos nome
        if (["blade", "elektra", "xmen", "spider", "ghost", "avengers", "ironman", "hulk", "thor", "thanos", "capamerica", "capmarvel", "quarteto", "wolverine", "punisher", "venom", "morbius", "deadpool", "eternals", "guardioes", "phoenix", "antman", "pantera", "thunderbolts", "strange", "irmandade", "shangchi", "kraven", "lobisomem", "beautiful", "joyride"].includes(arg0)) {   // quem falou no chat na última hora ganha a bolha (e já passa a usar)
          const R = USUM.rancho; if (!R || !R.darBolha) return;
          const agora = Date.now(); vistosChat[m.login] = { t: agora, nome: m.nome };
          for (const [lg, v] of Object.entries(vistosChat)) if (agora - v.t < 60 * 60e3) { R.darBolha(lg, v.nome, arg0); if (arg0 === "venom") R.darBolha(lg, v.nome, "simbionte"); }
          gravar("usum_marvel_aberto", { id: arg0, t: agora });   // quem falar nas próximas 3 horas também ganha a bolha desse filme
          vistosT = 0; salvarVistos(); return;
        }
        gravar("usum_tema_chat", ""); aplicarTema(); return;   // !marvel sozinho não liga mais nada
      }
      if (cmd === "!cinema" && (m.dono || m.ajudante || m.mod) && /^(zerar|limpar|novo)$/i.test(txt.split(/\s+/)[1] || "")) {
        mudar(m, "usum_cinema", (x) => { x.votos = {}; x.cont = { g: 0, n: 0 }; });
        if (cine) { setTimeout(atualizarPlacar, 400); aviso("", `🎬 Votação zerada: novo filme, votem de novo com <b>!gostei</b> ou <b>!naogostei</b>!`); }
        return;
      }
      if ((cmd === "!sol" || cmd === "!lua") && USUM.selvagens && USUM.selvagens.temporada && USUM.selvagens.temporada()) {
        aviso("", `<b>${esc(m.nome)}</b>, as equipes Sol e Lua acabaram com o Sun & Moon. Agora é <b>!black</b> ou <b>!white</b> ⚡🔥`); return;
      }
      if (cmd === "!sol" || cmd === "!lua") {
        const time = cmd.slice(1), t = times();
        // escolheu a equipe nesta live? só pode trocar na próxima
        const hoje = (ler("pk_sessao", {}) || {}).dia || new Date().toLocaleDateString("sv");
        const travas = ler("usum_times_dia", {});
        if (t[m.login] && t[m.login] !== time && travas[m.login] === hoje) {
          aviso(t[m.login], `<b>${esc(m.nome)}</b>, você já está na Equipe ${t[m.login] === "sol" ? "Sol" : "Lua"} nesta live. Dá para trocar na próxima!`);
          return;
        }
        if (t[m.login] !== time) {
          // reforço: entrar no time que está com menos gente nesta live dá bônus (pontos em dobro, essência e Great Balls)
          const SVt = USUM.selvagens, menor = SVt && SVt.timeMenor ? SVt.timeMenor() : null, reforco = menor === time && travas[m.login] !== hoje;
          t[m.login] = time; mudar(m, "usum_times", (x) => (x[m.login] = time)); pontuar(time, reforco ? 6 : 3, m.id); pulsar(time);
          mudar(m, "usum_times_dia", (x) => (x[m.login] = hoje));
          if (reforco) {
            umaVez({ id: m.id + ":reforco", login: m.login, texto: "" }, () => {
              if (SVt.darBola) SVt.darBola(m.login, "great", 3);
              if (USUM.rancho && USUM.rancho.ganharEssencia) USUM.rancho.ganharEssencia(m.login, m.nome, 5);
            });
            aviso(time, `🛡️ <b>${esc(m.nome)}</b> chegou de <b>reforço</b> na Equipe ${time === "sol" ? "Sol" : "Lua"}! Ganhou 3 Great Balls, 5 Essência e +6 pontos pro time`);
          } else aviso(time, `<b>${esc(m.nome)}</b> entrou para a Equipe ${time === "sol" ? "Sol" : "Lua"}!`);
          // avisa quando um lado fica bem menor (no máximo a cada 10 min)
          const falta = SVt && SVt.timeMenor ? SVt.timeMenor() : null;
          if (falta && Date.now() - (ler("usum_reforco_aviso", 0) || 0) > 10 * 60e3) {
            gravar("usum_reforco_aviso", Date.now());
            setTimeout(() => aviso(falta, `🛡️ A Equipe ${falta === "sol" ? "Sol ☀️" : "Lua 🌙"} precisa de reforço! Quem entrar com <b>!${falta}</b> ganha bônus, e as capturas do time menor valem <b>pontos em dobro</b>`), 1800);
          }
        }
        atualizarPlacar(); return;
      }
      if (cmd === "!pokemon" || cmd === "!parceiro") {
        // sem dizer a região, vale a forma de Alola (é a que aparece na grama e fica na caixa); "rattata kanto" não existe aqui
        // "roxo" / "verde" escolhe a cor do Kecleon (o roxo só se a pessoa tiver capturado um roxo)
        let txtP = txt.slice(cmd.length); const pedeCor = /\b(roxo|roxa|purple)\b/i.test(txtP) ? "roxo" : /\b(verde|green|normal)\b/i.test(txtP) ? "verde" : "";
        if (pedeCor) txtP = txtP.replace(/\b(roxo|roxa|purple|verde|green|normal)\b/gi, " ");
        const p = USUM.formaPadraoAlola(USUM.lerPokemon(txtP));
        if (p) {
          const SV = USUM.selvagens, livre = m.dono || USUM.modoDemo || !SV;
          // só iniciais de Alola, Pikachu, Eevee, Clefairy ou Pokémon que a pessoa capturou; shiny só se capturou shiny
          if (!livre && !SV.pode(m.login, p.num, false)) {
            const tmp = SV.temporada && SV.temporada();
            aviso(times()[m.login], tmp
              ? `<b>${esc(m.nome)}</b>, na temporada Black & White só valem os iniciais (<b>Snivy, Tepig, Oshawott, Pikachu ou Eevee</b>) e o que você pegar agora na grama, nas raids e na Horda. ${esc(p.nome)} ainda não 🌿`
              : `<b>${esc(m.nome)}</b>, você ainda não capturou ${esc(p.nome)}! Capture quando aparecer na grama 🌿`, Object.assign({}, p, { shiny: false }));
            return;
          }
          // iniciais (Rowlet, Litten, Popplio, Pikachu, Eevee, Clefairy): 10% de vir shiny. O sorteio é fixo por pessoa e por
          // Pokémon (não adianta repetir o comando) e dá o mesmo resultado em todas as telas do OBS
          const chanceIni = ((window.USUM_CONFIG || {}).selvagens || {}).chanceShinyInicial ?? 0.1;
          const sorteado = !!(SV && SV.iniciais.has(p.num) && (hash(m.login + ":" + p.num + ":inicial") % 1000) < chanceIni * 1000);
          p.shiny = !!((p.shiny && (livre || SV.pode(m.login, p.num, true))) || sorteado);
          const novo = p.kanto ? { num: p.num, forma: "", shiny: p.shiny, kanto: true } : { num: p.num, forma: p.forma, shiny: p.shiny };
          // forma do Pokémon que a pessoa capturou (Oricorio Pom-Pom, Flabébé amarela...): vale a do melhor da caixa
          if (SV && !p.forma && !p.kanto) {
            if (p.num === 352 && pedeCor) {
              if (pedeCor === "verde") novo.forma = "";
              else if (livre || SV.individuos(m.login, 352).some((x) => x.f === "0001")) novo.forma = "0001";
              else { aviso(times()[m.login], `💜 <b>${esc(m.nome)}</b>, você ainda não tem um <b>Kecleon roxo</b>! Às vezes um Kecleon da grama aparece roxo 👀`, { num: 352, forma: "0001", shiny: false }); return; }
            } else { const ind = SV.individuos(m.login, p.num).find((x) => !!x.s === !!p.shiny && x.f); if (ind) novo.forma = ind.f; }
          }
          mudar(m, "usum_parceiros", (x) => (x[m.login] = novo));
          // o inicial escolhido vai para a Pokédex da pessoa (com status sorteados), uma vez só por espécie
          let ganhou = false;
          // temporada (config.js → temporada): iniciais da temporada, e todo mundo pode ganhar de novo (lista de ganhos separada)
          const tempIni = SV && SV.temporada ? SV.temporada() : "", chaveIni = tempIni ? "usum_iniciais_ganhos_" + tempIni : "usum_iniciais_ganhos";
          const jaTem = () => SV.individuos(m.login, p.num).filter((x) => !SV.daTemporada || SV.daTemporada(x)).length > 0;
          if (SV && SV.iniciais.has(p.num) && !jaTem() && !((ler(chaveIni, {})[m.login] || []).includes(p.num))) {
            ganhou = true;
            // chave própria: a troca de parceiro (mudar) já usou a chave desta mensagem, e com a mesma chave o inicial nunca era dado
            umaVez({ id: (m.id || m.login + ":" + m.texto) + ":inicial" }, () => {
              const g = ler(chaveIni, {}); g[m.login] = g[m.login] || [];
              if (g[m.login].includes(p.num) || jaTem()) return;
              g[m.login].push(p.num); gravar(chaveIni, g);
              SV.guardar(m.login, m.nome, p.num, p.shiny);
            });
          }
          if (ganhou) setTimeout(() => {
            const ind = SV.individuos(m.login, p.num)[0];
            if (ind) aviso(times()[m.login], `📘 ${esc(p.nome)}${p.shiny ? " ✦" : ""} entrou na Pokédex de <b>${esc(m.nome)}</b> · força ${SV.forcaIV(ind.iv)}% · ${esc(SV.nomeNatureza(ind.n))}${(() => { const sx = SV.temDex && SV.temDex() ? SV.sexoDe(ind, p.num) : "", hb = SV.habilidadeDe ? SV.habilidadeDe(ind, p.num) : null; return (sx ? " · " + sx : "") + (hb ? ` · ${hb.oculta ? "✨ " : ""}${esc(hb.n)}` : ""); })()}`, p);
          }, 900);
          aviso(times()[m.login], sorteado ? `<b>${esc(m.nome)}</b> escolheu ${esc(p.nome)} e ele veio ✨ <b>SHINY</b>! (só ${Math.round(chanceIni * 100)}% de chance)`
            : `<b>${esc(m.nome)}</b> escolheu ${esc(p.nome)}${p.shiny ? " ✦ shiny" : ""}!`, p);
        } else if (txt.slice(cmd.length).trim()) {
          aviso(times()[m.login], `<b>${esc(m.nome)}</b>, não achei esse Pokémon 🤔 confere o nome em inglês (ex: !pokemon popplio)`, parceiroDe(m.login));
        }
        return;
      }
      if ((cmd === "!ball" || cmd === "!bola" || cmd === "!pokebola") && !/^\d/.test(txt.split(/\s+/)[1] || "")) {
        const b = USUM.lerBola(txt.split(/\s+/).slice(1).join(" "));
        if (!b) return;
        const SV = USUM.selvagens;
        if (SV && SV.COMPRAVEIS.includes(b)) {
          // Great, Ultra, Quick e Master: só quem comprou com pontos do canal
          if (!USUM.modoDemo && !(SV.mochila(m.login)[b] > 0)) {
            aviso("", `<b>${esc(m.nome)}</b>, você não tem ${USUM.BOLAS[b]}. Compre com pontos do canal!`); return;
          }
        } else if ((b === "premier" || (SV && (SV.JOHTO || []).includes(b))) && SV && (SV.mochila(m.login)[b] || 0) > 0) {
          // Premier Ball de brinde (pacote de 10): qualquer um usa enquanto tiver
        } else if (b !== "poke" && !(m.sub || m.dono || m.ajudante)) { aviso("", `Pokébolas especiais são só pra subs ✦`); return; }
        mudar(m, "usum_bolas", (x) => (x[m.login] = b));
        const d = document.createElement("div"); d.className = "aviso " + (times()[m.login] || "");
        d.innerHTML = `<img class="ret bola" src="${USUM.urlBola(b)}"><span class="t"><b>${esc(m.nome)}</b> agora usa a ${USUM.BOLAS[b]}!</span>`;
        adicionar(d); return;
      }
      if ((cmd === "!nivel" || cmd === "!nível" || cmd === "!lv" || cmd === "!xp" || cmd === "!convivio" || cmd === "!convívio" || cmd === "!amizadepokemon" || cmd === "!golpe") && USUM.selvagens) {
        const SV = USUM.selvagens, pc = ler("usum_parceiros", {})[m.login];
        if (!pc) { aviso(times()[m.login], `<b>${esc(m.nome)}</b>, escolha um parceiro com <b>!pokemon</b> primeiro`); return; }
        const l = SV.individuos(m.login, pc.num), ind = l.find((x) => !!x.s === !!pc.shiny) || l[0];
        const nv = ind ? SV.nivelDe(ind, pc.num) : 1, filhos = SV.evolucoes(pc.num), g = ind && SV.golpeDe(ind, pc.num), G = window.USUM_GOLPES || {};
        const evo = filhos.map((f) => { const n = SV.nivelParaEvoluir(f), it = USUM.rancho ? USUM.rancho.itemParaEvoluir(f) : ""; return esc(USUM.nomeDe(f)) + (n ? ` no nível ${n}` : "") + (it ? ` com ${esc(USUM.rancho.ITENS[it].n)}` : ""); });
        aviso(times()[m.login], `<b>${esc(m.nome)}</b>: ${esc(USUM.nomeDe(pc.num))} <b>nível ${nv}</b>${nv < 100 ? ` (${ind && ind.xp || 0}/${SV.custoNivel(nv)} XP)` : " (máximo!)"}` +
          (g ? ` · golpes: ` + (SV.golpesDe ? SV.golpesDe(ind) : [g]).map((x) => `<b>${esc(x)}</b> (${esc(G[x][0])}, ${G[x][1]})`).join(", ") : "") + (filhos.length ? ` · evolui: ${evo.join(", ")}` : " · não evolui mais"), pc);
        return;
      }
      if ((cmd === "!caixa" || cmd === "!box" || cmd === "!pokedex") && USUM.selvagens) {
        const r = USUM.selvagens.resumoCaixa(m.login);
        const ult = r.ultimo ? { num: r.ultimo, forma: USUM.formaRegional(r.ultimo), shiny: false } : null;
        aviso(times()[m.login], r.especies
          ? `<b>${esc(m.nome)}</b> já capturou <b>${r.especies}</b> ${r.especies === 1 ? "espécie" : "espécies"} (${r.total} no total${r.shiny ? ", " + r.shiny + " shiny" : ""}${r.lendarios ? ", " + r.lendarios + " lendário" + (r.lendarios > 1 ? "s" : "") : ""})`
          : `<b>${esc(m.nome)}</b> ainda não capturou nenhum. Fique de olho na grama 🌿`, ult);
        if (USUM.pokedexUrl) aviso(times()[m.login], `Veja tudo na sua Pokédex: <b>${esc(USUM.pokedexUrl.replace(/^https?:\/\//, ""))}</b> (ou digite !pokedex)`);
        return;
      }
      /* ---- troca entre treinadores: !trade @pessoa meu [por dela] → !trade aceitar / recusar ---- */
      // trocas agora só no Camaleão Online (até 5 por dia, com quem já tem 3 corações de amizade)
      if ((cmd === "!trade" || cmd === "!troca" || cmd === "!trocar") && !/^\d/.test(txt.split(/\s+/)[1] || "")) {
        aviso(times()[m.login], `🔁 <b>${esc(m.nome)}</b>, as trocas agora são feitas só no <b>Camaleão Online</b> (até 5 por dia, com quem você já tem 3 corações de amizade)`); return;
      }
      if (false) {
        const SV = USUM.selvagens, t = times()[m.login], arg = txt.slice(cmd.length).trim();
        const EVO_TROCA = { 64: 65, 67: 68, 75: 76, 93: 94, 525: 526, 533: 534, 708: 709, 710: 711 };
        const nm = (n, sh) => USUM.nomeDe(n) + (sh ? " ✦" : "");
        const tem = (login, p) => !!SV.escolher(SV.individuos(login, p.num), p.qual, p.shiny);
        const pend = ler("usum_trocas", {});
        const ajuda = () => aviso(t, `Troca: <b>!trade @pessoa seu_pokemon por pokemon_dela</b> (ex: !trade @ana pikachu por eevee). Quem recebe responde <b>!trade aceitar</b> ou <b>!trade recusar</b>`);
        if (!arg) { ajuda(); return; }
        const acao = arg.split(/\s+/)[0].toLowerCase();
        if (/^(aceitar|aceito|sim|ok)$/.test(acao)) {
          const pd = pend[m.login];
          if (!pd || Date.now() > pd.ate) { aviso(t, `<b>${esc(m.nome)}</b>, você não tem nenhuma troca esperando`); return; }
          let quero = pd.quero;
          if (!quero) {
            const resto = arg.split(/\s+/).slice(1).join(" "), k = resto.match(/^(.*?)\s+(\d+)$/);
            const p = USUM.lerPokemon(k ? k[1] : resto);
            if (!p) { aviso(t, `<b>${esc(m.nome)}</b>, diga qual Pokémon você dá em troca: <b>!trade aceitar eevee</b>`); return; }
            quero = { num: p.num, shiny: !!p.shiny, qual: k ? +k[2] : null };
          }
          if (!tem(pd.de, pd.dou)) { aviso(t, `${esc(pd.nomeDe)} não tem mais ${esc(nm(pd.dou.num, pd.dou.shiny))}. Troca cancelada`); mudar(m, "usum_trocas", (x) => delete x[m.login]); return; }
          if (!tem(m.login, quero)) { aviso(t, `<b>${esc(m.nome)}</b>, você não tem ${esc(nm(quero.num, quero.shiny))} para trocar`); return; }
          {
            const evo0 = (n) => EVO_TROCA[n] || n, chegaEu = evo0(pd.dou.num), chegaEle = evo0(quero.num);
            if (chegaEu !== quero.num && SV.cheio(m.login, chegaEu)) { aviso(t, `<b>${esc(m.nome)}</b>, você já tem o máximo de ${esc(USUM.nomeDe(chegaEu))}. Solte um antes de trocar`); return; }
            if (chegaEle !== pd.dou.num && SV.cheio(pd.de, chegaEle)) { aviso(t, `${esc(pd.nomeDe)} já tem o máximo de ${esc(USUM.nomeDe(chegaEle))}. Troca cancelada`); return; }
          }
          // quem recebe o quê (com evolução por troca)
          const parEsp = (pd.dou.num === 588 && quero.num === 616) || (pd.dou.num === 616 && quero.num === 588);
          const evo = (n) => (parEsp ? { 588: 589, 616: 617 }[n] : EVO_TROCA[n]) || n;
          const recebeEu = evo(pd.dou.num), recebeEle = evo(quero.num);
          const nomeEle = pd.nomeDe;
          umaVez(m, () => {
            const a1 = SV.tirarUm(pd.de, pd.dou.num, pd.dou.shiny, pd.dou.qual), a2 = SV.tirarUm(m.login, quero.num, quero.shiny, quero.qual);
            if (!a1 || !a2) return;
            SV.guardar(m.login, m.nome, recebeEu, !!a1.ind.s, a1.ind.iv, a1.ind.a, a1.ind.n, a1.ind.f || "", { tp: a1.ind.tp });   // chega com os mesmos status, apelido, natureza e forma (ex: Kecleon roxo)
            SV.guardar(pd.de, nomeEle, recebeEle, !!a2.ind.s, a2.ind.iv, a2.ind.a, a2.ind.n, a2.ind.f || "", { tp: a2.ind.tp });
            const pa = ler("usum_parceiros", {});   // se deu o último da espécie que era o parceiro, vira ovo
            if (a1.acabou && pa[pd.de] && pa[pd.de].num === pd.dou.num) delete pa[pd.de];
            if (a2.acabou && pa[m.login] && pa[m.login].num === quero.num) delete pa[m.login];
            gravar("usum_parceiros", pa);
            if (USUM.somarAmizade) USUM.somarAmizade(pd.de, nomeEle, m.login, m.nome, 5);
            const rp = ler("usum_reputacao", {});
            [pd.de, m.login].forEach((l) => { const r = rp[l] = rp[l] || {}; r.tr = (r.tr || 0) + 1; });
            gravar("usum_reputacao", rp);
            const r = ler("usum_trocas", {}); delete r[m.login]; gravar("usum_trocas", r);
          });
          const ev = (de, para) => (de !== para ? ` (e evoluiu para <b>${esc(USUM.nomeDe(para))}</b>!)` : "");
          aviso(t, `🔁 Troca feita! <b>${esc(m.nome)}</b> recebeu ${esc(nm(pd.dou.num, pd.dou.shiny))}${ev(pd.dou.num, recebeEu)} e <b>${esc(nomeEle)}</b> recebeu ${esc(nm(quero.num, quero.shiny))}${ev(quero.num, recebeEle)} · amizade +5 ♥`,
            { num: recebeEu, forma: USUM.formaRegional(recebeEu), shiny: !!pd.dou.shiny });
          return;
        }
        if (/^(recusar|recuso|nao|não|n)$/.test(acao)) {
          const pd = pend[m.login]; if (!pd) return;
          mudar(m, "usum_trocas", (x) => delete x[m.login]);
          aviso(t, `<b>${esc(m.nome)}</b> recusou a troca de ${esc(pd.nomeDe)}`); return;
        }
        if (/^(cancelar|cancela)$/.test(acao)) {
          const meu = Object.keys(pend).find((k) => pend[k].de === m.login); if (!meu) return;
          mudar(m, "usum_trocas", (x) => delete x[meu]);
          aviso(t, `<b>${esc(m.nome)}</b> cancelou a troca`); return;
        }
        // proposta
        const alvoM = arg.match(/^@?(\w+)\s+(.+)$/);
        if (!alvoM) { ajuda(); return; }
        const alvo = alvoM[1].toLowerCase();
        if (alvo === m.login) { aviso(t, `Não dá pra trocar com você mesmo 😅`); return; }
        const [ladoA, ladoB] = alvoM[2].split(/\s+(?:por|pelo|pela|for)\s+/i);
        const numDe = (x) => { const k = (x || "").match(/^(.*?)\s+(\d+)$/); return k ? [k[1], +k[2]] : [x || "", null]; };
        const [txtA, qA] = numDe(ladoA), [txtB, qB] = numDe(ladoB);
        const dou = USUM.lerPokemon(txtA), quero = ladoB ? USUM.lerPokemon(txtB) : null;
        if (dou) dou.qual = qA; if (quero) quero.qual = qB;
        if (!dou || (ladoB && !quero)) { ajuda(); return; }
        if (!tem(m.login, dou)) { aviso(t, `<b>${esc(m.nome)}</b>, você não tem ${esc(dou.nome)}${dou.shiny ? " shiny" : ""} para trocar`); return; }
        const outra = pend[alvo];
        if (outra && Date.now() < outra.ate && outra.de !== m.login) { aviso(t, `${esc(alvo)} já tem uma troca esperando resposta. Tente daqui a pouco`); return; }
        const nomeAlvo = USUM.nomeTreinador ? USUM.nomeTreinador(alvo) : alvo;
        const prop = { de: m.login, nomeDe: m.nome, dou: { num: dou.num, shiny: !!dou.shiny, qual: dou.qual }, quero: quero ? { num: quero.num, shiny: !!quero.shiny, qual: quero.qual } : null, ate: Date.now() + 120000 };
        const indDou = SV.escolher(SV.individuos(m.login, dou.num), dou.qual, dou.shiny);
        if (!indDou) { aviso(t, `<b>${esc(m.nome)}</b>, não achei esse ${esc(dou.nome)} (veja os números na sua Pokédex do site)`); return; }
        prop.dou.forca = SV.forcaIV(indDou.iv);
        mudar(m, "usum_trocas", (x) => (x[alvo] = prop));
        aviso(t, `📦 <b>${esc(nomeAlvo)}</b>, ${esc(m.nome)} quer trocar ${esc(nm(dou.num, dou.shiny))} <small>(força ${prop.dou.forca}%)</small> ` +
          (quero ? `pelo seu ${esc(nm(quero.num, quero.shiny))}! Responda <b>!trade aceitar</b> ou <b>!trade recusar</b>` : `com você! Responda <b>!trade aceitar nome_do_seu_pokemon</b> ou <b>!trade recusar</b>`) + ` (2 min)`,
          { num: dou.num, forma: USUM.formaRegional(dou.num), shiny: !!dou.shiny });
        return;
      }
      /* ---- release: solta um Pokémon (o mais fraco, um número da lista do site, ou todos da espécie) ---- */
      // !borda → mostra as bordas liberadas do parceiro atual · !borda prata → usa essa · !borda nenhuma → sem borda · !borda auto → a mais rara
      if (cmd === "!borda" && USUM.selvagens && USUM.selvagens.bordasLiberadas) {
        const SV = USUM.selvagens, t = times()[m.login], pc = parceiroDe(m.login);
        if (!pc.num) { aviso(t, `<b>${esc(m.nome)}</b>, escolha um parceiro com <b>!pokemon</b> primeiro`); return; }
        const pn = USUM.nomeDe(pc.num), lib = SV.bordasLiberadas(m.login, pc.num, !!pc.shiny);
        const arg = txt.split(/\s+/).slice(1).join(" ").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "");
        const NOMES = { bronze: "bronze", prata: "prata", silver: "prata", ouro: "ouro", gold: "ouro", esmeralda: "esmeralda", emerald: "esmeralda",
          arcoiris: "arcoiris", rainbow: "arcoiris", shiny: "shiny", brilhante: "shiny", neon: "arcoiris", arcoirisneon: "arcoiris", nenhuma: "nenhuma", nenhum: "nenhuma", sem: "nenhuma", off: "nenhuma", tirar: "nenhuma",
          auto: "auto", automatica: "auto", melhor: "auto", raid: "raid", rancho: "rancho", dojo: "dojo", bits: "bits", moeda: "bits", torre: "torre", torredealola: "torre", alola: "torre",
          pedras: "pedras", joias: "pedras", joia: "pedras", infinito: "pedras", joiasdoinfinito: "pedras", pedrasdoinfinito: "pedras", manopla: "pedras", gems: "pedras", flame: "flame", flames: "flame", chamas: "flame", chama: "flame", blade: "blade", elektra: "elektra", xmen: "xmen", spider: "spider", spiderman: "spider", ghost: "ghost", ghostrider: "ghost", avengers: "avengers", vingadores: "avengers", "capmarvel": "capmarvel", "capita": "capmarvel", "capitamarvel": "capmarvel", "captainmarvel": "capmarvel", "carol": "capmarvel", "capamerica": "capamerica", "capitao": "capamerica", "capitaoamerica": "capamerica", "cap": "capamerica", "captain": "capamerica", "captainamerica": "capamerica", "america": "capamerica", thanos: "thanos", tanos: "thanos", thor: "thor", mjolnir: "thor", hulk: "hulk", hulkesmaga: "hulk", ironman: "ironman", iron: "ironman", homemdeferro: "ironman", natal: "natal", anonovo: "anonovo", ano: "anonovo", reveillon: "anonovo", virada: "anonovo", fogos: "anonovo", natalina: "natal", christmas: "natal", xmas: "natal", noel: "natal", pride: "pride", orgulho: "pride", britney: "britney", brit: "britney", beautifulthing: "beautiful", joyride: "joyride", necrozma: "necrozma", ultranecrozma: "necrozma", usum: "necrozma", prisma: "necrozma", xy: "xy", kalos: "xy", xerneas: "xy", bw: "bw", blackwhite: "bw", blackewhite: "bw", unova: "bw", reshiram: "bw", zekrom: "bw", yveltal: "xy", anipoke: "anipoke", ash: "anipoke", anime: "anipoke", goh: "goh", gou: "goh", koharu: "koharu", chloe: "koharu", japao: "japao", japones: "japao", nihon: "japao", sakura: "japao", brasil: "brasil", brazil: "brasil", lgbt: "pride", lgbtqia: "pride", quarteto: "quarteto", quartetofantastico: "quarteto", fantastic: "quarteto", f4: "quarteto", wolverine: "wolverine", logan: "wolverine", carcaju: "wolverine", punisher: "punisher", justiceiro: "punisher", venom: "venom", simbionte: "simbionte", gosma: "simbionte", venomgosma: "simbionte", morbius: "morbius", morbio: "morbius", vampiro: "morbius", deadpool: "deadpool", wade: "deadpool", eternals: "eternals", eternos: "eternals", guardioes: "guardioes", guardioesdagalaxia: "guardioes", guardians: "guardioes", gotg: "guardioes", starlord: "guardioes", phoenix: "phoenix", fenix: "phoenix", jeangrey: "phoenix", jean: "phoenix", antman: "antman", homemformiga: "antman", formiga: "antman", scottlang: "antman", pantera: "pantera", panteranegra: "pantera", blackpanther: "pantera", wakanda: "pantera", tchalla: "pantera", thunderbolts: "thunderbolts", thunderbolt: "thunderbolts", raio: "thunderbolts", strange: "strange", doutorestranho: "strange", irmandade: "irmandade", shangchi: "shangchi", kraven: "kraven", cacador: "kraven", lobisomem: "lobisomem", werewolf: "lobisomem", lobo: "lobisomem", shang: "shangchi", dezaneis: "shangchi", irmandademutante: "irmandade", brotherhood: "irmandade", magneto: "irmandade", night: "night", noite: "night", manha: "manha", morning: "manha", dia: "manha", tarde: "tarde", sunset: "tarde", pordosol: "tarde", love: "love", amor: "love", romance: "love", doctorstrange: "strange", drstrange: "strange", estranho: "strange", normal: "tp-normal", lutador: "tp-lutador", lutadora: "tp-lutador", luta: "tp-lutador", fighting: "tp-lutador", voador: "tp-voador", voadora: "tp-voador", voo: "tp-voador", flying: "tp-voador", veneno: "tp-veneno", venenoso: "tp-veneno", poison: "tp-veneno", terra: "tp-terra", chao: "tp-terra", ground: "tp-terra", pedra: "tp-pedra", rocha: "tp-pedra", rock: "tp-pedra", inseto: "tp-inseto", bug: "tp-inseto", fantasma: "tp-fantasma", assombracao: "tp-fantasma", metal: "tp-metal", aco: "tp-metal", steel: "tp-metal", fogo: "tp-fogo", fire: "tp-fogo", agua: "tp-agua", water: "tp-agua", planta: "tp-planta", grama: "tp-planta", grass: "tp-planta", eletrico: "tp-eletrico", eletrica: "tp-eletrico", electric: "tp-eletrico", eletric: "tp-eletrico", psiquico: "tp-psiquico", psiquica: "tp-psiquico", psychic: "tp-psiquico", gelo: "tp-gelo", ice: "tp-gelo", dragao: "tp-dragao", dragon: "tp-dragao", sombrio: "tp-sombrio", sombria: "tp-sombrio", noturno: "tp-sombrio", dark: "tp-sombrio", fada: "tp-fada", fairy: "tp-fada" };
        const alvo = NOMES[arg];
        if (!arg || !alvo) {
          aviso(t, lib.length ? `<b>${esc(m.nome)}</b>, bordas de ${esc(pn)}: ${lib.map((b) => "<b>" + b.nome + "</b>").join(", ")} · use <b>!borda prata</b>, <b>!borda nenhuma</b> ou <b>!borda auto</b>`
            : `<b>${esc(m.nome)}</b>, você ainda não liberou bordas de ${esc(pn)}. Capture 5 na grama para a Bronze!`);
          return;
        }
        if (alvo !== "nenhuma" && alvo !== "auto" && !lib.some((b) => b.id === alvo)) { aviso(t, `<b>${esc(m.nome)}</b>, você ainda não liberou essa borda de ${esc(pn)}`); return; }
        mudarPerfil(m, (e) => { e.bordas = e.bordas || {}; if (alvo === "auto") delete e.bordas[pc.num]; else e.bordas[pc.num] = alvo; });
        aviso(t, alvo === "nenhuma" ? `<b>${esc(m.nome)}</b> tirou a borda de ${esc(pn)}` : alvo === "auto" ? `<b>${esc(m.nome)}</b> volta a usar a borda mais rara de ${esc(pn)}`
          : `<b>${esc(m.nome)}</b> agora usa a borda <b>${esc(lib.find((b) => b.id === alvo).nome)}</b> em ${esc(pn)} ✨`, pc);
        return;
      }
      // !showname / !mostrarnome → mostra o apelido do parceiro embaixo da fotinha · !hidename / !escondernome → esconde
      if (["!showname", "!mostrarnome", "!hidename", "!escondernome"].includes(cmd) || (cmd === "!showname" && /off|nao|não/i.test(txt))) {
        const mostrar = (cmd === "!showname" || cmd === "!mostrarnome") && !/\b(off|nao|não|desligar)\b/i.test(txt);
        mudarPerfil(m, (e) => { if (mostrar) e.mn = 1; else delete e.mn; });
        aviso(times()[m.login], mostrar ? `<b>${esc(m.nome)}</b>, agora o apelido do seu parceiro aparece na sua fotinha 🏷️ (para esconder: <b>!hidename</b>)`
          : `<b>${esc(m.nome)}</b>, o apelido do seu parceiro não aparece mais na fotinha`);
        return;
      }
      /* ---- apelido dos Pokémon capturados: !apelido pikachu Faísca · !apelido pikachu 2 Faísca · !apelido pikachu limpar
         (o !apelido 3 Nome, com número primeiro, continua sendo o da party da live) */
      if ((cmd === "!apelido" || cmd === "!nome" || cmd === "!nick") && USUM.selvagens && !/^\d/.test(txt.split(/\s+/)[1] || "")) {
        const SV = USUM.selvagens, t = times()[m.login], tk = txt.split(/\s+/).slice(1);
        const ajuda = `Use <b>!apelido pikachu Faísca</b> (ou <b>!apelido pikachu 2 Faísca</b> para o nº 2 da lista do site) · para tirar: <b>!apelido pikachu limpar</b>`;
        // o nome do Pokémon pode ter até 3 palavras (mr mime, tapu koko): pega o maior pedaço que a pessoa tem
        let p = null, usou = 0;
        for (let k = Math.min(3, tk.length - 1); k >= 1 && !p; k--) {
          const x = USUM.lerPokemon(tk.slice(0, k).join(" ").replace(/\*$/, ""));
          if (x && SV.individuos(m.login, x.num).length) { p = x; usou = k; }
        }
        if (!p) {
          const x = tk.length ? USUM.lerPokemon(tk[0]) : null;
          aviso(t, x ? `<b>${esc(m.nome)}</b>, você não tem ${esc(x.nome)} na sua Pokédex` : ajuda); return;
        }
        let resto = tk.slice(usou), pos = 1, shiny = !!p.shiny;   // "!apelido pikachu shiny Nome" ou "pikachu*"
        if (/^shiny$/i.test(resto[0] || "")) { shiny = true; resto = resto.slice(1); }
        if (/^#?\d{1,2}$/.test(resto[0] || "")) { pos = parseInt(resto[0].replace("#", ""), 10); resto = resto.slice(1); }
        const lista = SV.individuos(m.login, p.num);
        if (shiny) { const i = lista.findIndex((x) => x.s); if (i < 0) { aviso(t, `<b>${esc(m.nome)}</b>, você não tem ${esc(p.nome)} shiny`); return; } pos = i + 1; }
        if (!lista[pos - 1]) { aviso(t, `<b>${esc(m.nome)}</b>, você só tem ${lista.length} ${esc(p.nome)} (veja a lista no site)`); return; }
        const novo = resto.join(" ").replace(/[^\p{L}\p{N} '.\-✦♥]/gu, "").replace(/\s+/g, " ").trim();
        const apagar = !novo || /^(limpar|apagar|tirar|nenhum)$/i.test(novo);
        if (!apagar && [...novo].length > 12) { aviso(t, `<b>${esc(m.nome)}</b>, o apelido pode ter no máximo 12 letras`); return; }
        if (!apagar && USUM.apelidoProibido(novo)) { aviso(t, `🚫 <b>${esc(m.nome)}</b>, esse apelido não é permitido aqui. Escolha outro nome 💚`); return; }
        umaVez(m, () => SV.apelidar(m.login, p.num, pos, apagar ? "" : novo));
        const ind = lista[pos - 1], qualTxt = lista.length > 1 ? ` nº ${pos}` : "";
        aviso(t, apagar ? `<b>${esc(m.nome)}</b> tirou o apelido do seu ${esc(p.nome)}${qualTxt}`
          : `<b>${esc(m.nome)}</b> deu o nome <b>“${esc(novo)}”</b> ao seu ${esc(p.nome)}${qualTxt}${ind.s ? " ✦" : ""} 🏷️`, { num: p.num, forma: USUM.formaRegional(p.num), shiny: !!ind.s });
        return;
      }
      // 📝 !report texto: a pessoa conta um bug ou sugestão e fica salvo (usum_reports, vai no backup) para analisar depois
      if (["!report", "!reportar", "!bug", "!sugestao", "!sugestão"].includes(cmd)) {
        const t = times()[m.login], msg = txt.slice(cmd.length).trim().replace(/\s+/g, " ").slice(0, 400);
        if (msg.length < 5) { aviso(t, `📝 <b>${esc(m.nome)}</b>, conte o que está acontecendo depois do comando. Ex: <b>!report minha Happiny não sai da caixa</b>`); return; }
        const todos = ler("usum_reports", []), meus = todos.filter((r) => r.l === m.login && Date.now() - r.t < 60e3);
        if (meus.length) { aviso(t, `📝 <b>${esc(m.nome)}</b>, espere 1 minutinho para mandar outro report`); return; }
        umaVez(m, () => { const r = ler("usum_reports", []); r.push({ l: m.login, nome: m.nome, t: Date.now(), x: msg }); gravar("usum_reports", r.slice(-500)); });
        aviso(t, `📝 Valeu, <b>${esc(m.nome)}</b>! Seu report foi salvo e vai ser analisado 💚`);
        return;
      }
      // dono: !reports mostra quantos reports tem guardados
      if (cmd === "!reports" && (m.dono || m.mod)) { const r = ler("usum_reports", []); aviso(times()[m.login], `📝 ${r.length} report(s) guardado(s)${r.length ? `. Último: <b>${esc(r[r.length - 1].nome)}</b>: ${esc(r[r.length - 1].x.slice(0, 120))}` : ""}`); return; }
      // ⭐ !favoritar pikachu 2 (o nº 2 da lista do site) · !favoritar pikachu (o mais forte) · de novo para tirar
      // (o !favorito / !fav é outra coisa: o Pokémon favorito do perfil)
      if ((cmd === "!favoritar" || cmd === "!estrela") && USUM.selvagens) {
        const SV = USUM.selvagens, t = times()[m.login], tk = txt.split(/\s+/).slice(1);
        let p = null, usou = 0;
        for (let k = Math.min(3, tk.length); k >= 1 && !p; k--) { const x = USUM.lerPokemon(tk.slice(0, k).join(" ")); if (x && SV.individuos(m.login, x.num).length) { p = x; usou = k; } }
        if (!p) { aviso(t, `<b>${esc(m.nome)}</b>, use <b>!favoritar pikachu</b> (ou <b>!favoritar pikachu 2</b> para o nº 2 da lista do site)`); return; }
        const r = tk.slice(usou); let pos = /^#?\d{1,2}$/.test(r[0] || "") ? parseInt(r[0].replace("#", ""), 10) : 1;
        const lista = SV.individuos(m.login, p.num);
        if (!lista[pos - 1]) { aviso(t, `<b>${esc(m.nome)}</b>, você só tem ${lista.length} ${esc(p.nome)}`); return; }
        const quer = /^(tirar|nao|não|off|remover)$/i.test(r[r.length - 1] || "") ? false : null;
        umaVez(m, () => SV.favoritar(m.login, p.num, pos, quer));
        const vai = quer === false ? false : !lista[pos - 1].fv;
        aviso(t, `${vai ? "⭐" : "☆"} <b>${esc(m.nome)}</b> ${vai ? "favoritou" : "tirou dos favoritos"} o seu ${esc(p.nome)}${lista.length > 1 ? " nº " + pos : ""}`, { num: p.num, forma: USUM.formaRegional(p.num), shiny: !!lista[pos - 1].s });
        return;
      }
      if ((cmd === "!release" || cmd === "!soltar") && USUM.selvagens) {
        const SV = USUM.selvagens, arg = txt.slice(cmd.length).trim(), t = times()[m.login];
        const pend = ler("usum_release", {});
        const executar = (pd) => {
          const nomeP = USUM.nomeDe(pd.num), R = USUM.rancho;
          // essência do rancho: quantos (e quais) vão ser soltos
          const lis = SV.individuos(m.login, pd.num), sai = pd.qual === "todos" ? lis : [SV.escolher(lis, pd.qual, false)].filter(Boolean);
          const ess = R ? R.essenciaPorSoltar(sai) : 0;
          // temporada (Black e White): soltar dá ₽ da Horda (10 cada, shiny 100) para comprar Pokébolas de Horda
          const temp = SV.temporada && SV.temporada(), dinH = temp && R && R.hordaGanhar ? sai.reduce((a, x) => a + (x && x.s ? 100 : 10), 0) : 0;
          umaVez(m, () => {
            if (ess) R.ganharEssencia(m.login, m.nome, ess);
            if (dinH) R.hordaGanhar(m.login, dinH);
            const r0 = SV.soltar(m.login, pd.num, pd.qual);
            if (r0 && r0.acabou) {   // não sobrou nenhum: perde a fotinha (volta a ser ovo) e sai do time da live
              const pa = ler("usum_parceiros", {});
              if (pa[m.login] && pa[m.login].num === pd.num) { delete pa[m.login]; gravar("usum_parceiros", pa); }
              const pf = ler("usum_perfil", {}), eu = pf[m.login];
              if (eu && eu.times && eu.times.live) { eu.times.live = eu.times.live.filter((x) => x[0] !== pd.num); gravar("usum_perfil", pf); }
            }
            const r = ler("usum_release", {}); delete r[m.login]; gravar("usum_release", r);
          });
          aviso(t, `<b>${esc(m.nome)}</b> soltou ${pd.qual === "todos" ? "todos os " : ""}${esc(nomeP)}${pd.forca != null ? ` (força ${pd.forca}%)` : ""}. Tchau! 👋${ess ? ` <small>+${ess} essência ✨</small>` : ""}${dinH ? ` <small>+${dinH} ₽ da Horda 💰</small>` : ""}`, { num: pd.num, forma: USUM.formaRegional(pd.num), shiny: false });
        };
        if (/^(sim|confirmar|confirmo|s)$/i.test(arg)) {
          const pd = pend[m.login];
          if (!pd || Date.now() > pd.ate) { aviso(t, `<b>${esc(m.nome)}</b>, primeiro digite <b>!release nome</b> (ex: !release magikarp)`); return; }
          executar(pd); return;
        }
        // rápido: "!release pikachu já" (ou "agora") solta na hora, sem pedir !release sim.
        // Só pede confirmação se for shiny, todos, ou o último dessa espécie (sai da Pokédex)
        let rapido = false, confirmado = false;
        // "!release happiny 1 sim" já vem confirmado numa mensagem só (o botão Soltar do site usa assim)
        const argR = arg.replace(/\s+(sim|confirmo|confirmar)$/i, () => { confirmado = true; return ""; }).replace(/\s+(ja|já|agora|rapido|rápido)$/i, () => { rapido = true; return ""; });
        // "!release pikachu", "!release pikachu 3" (número da lista no site) ou "!release pikachu todos"
        const mm = argR.match(/^(.*?)(?:\s+(\d+|todos|tudo))?$/i);
        const p = USUM.lerPokemon(mm[1] || "");
        if (!p) { aviso(t, `Use <b>!release nome</b> (solta o mais fraco), <b>!release nome 2</b> (o número da lista no site) ou <b>!release nome todos</b>`); return; }
        const lista = SV.individuos(m.login, p.num);
        if (!lista.length) { aviso(t, `<b>${esc(m.nome)}</b>, você não tem ${esc(p.nome)} na sua Pokédex`); return; }
        const qual = !mm[2] ? null : /^\d+$/.test(mm[2]) ? +mm[2] : "todos";
        let alvo = null;
        if (qual !== "todos") { alvo = SV.escolher(lista, qual, false); if (!alvo) { aviso(t, `<b>${esc(m.nome)}</b>, você só tem ${lista.length} ${esc(p.nome)} (veja a lista no site)`); return; } }
        const f = alvo ? SV.forcaIV(alvo.iv) : null;
        const ultimo = qual === "todos" || lista.length === 1;
        const pedido = { num: p.num, qual: qual === "todos" ? "todos" : lista.indexOf(alvo) + 1, forca: f, ate: Date.now() + 60000 };
        if (rapido && qual !== "todos" && !ultimo && !(alvo && alvo.s)) { executar(pedido); return; }
        if (confirmado) { executar(pedido); return; }
        mudar(m, "usum_release", (x) => (x[m.login] = pedido));
        const parc = parceiroDe(m.login).num === p.num;
        const qualTxt = qual === "todos" ? `todos os ${lista.length} ${esc(p.nome)}${lista.some((x) => x.s) ? " (inclusive shiny)" : ""}`
          : `${lista.length > 1 && !qual ? "o seu " + esc(p.nome) + " mais fraco" : esc(p.nome)} (força ${f}% · ${SV.nota(f)}${alvo.s ? " · shiny ✦" : ""})`;
        aviso(t, `<b>${esc(m.nome)}</b>, soltar ${qualTxt}?${ultimo ? ` Ele sai da sua Pokédex${parc ? " e da sua fotinha do chat" : ""}.` : ""} Para confirmar, digite <b>!release sim</b> em até 1 minuto (dica: <b>!release nome já</b> solta o mais fraco na hora)`, { num: p.num, forma: USUM.formaRegional(p.num), shiny: !!(alvo && alvo.s) });
        return;
      }
      /* ---- perfil do treinador: região, favorito e time (aparecem na Pokédex online) ---- */
      if (cmd === "!regiao" || cmd === "!região") {
        const REG = { kanto: "Kanto", johto: "Johto", hoenn: "Hoenn", sinnoh: "Sinnoh", unova: "Unova", unova2: "Unova", kalos: "Kalos",
          alola: "Alola", galar: "Galar", hisui: "Hisui", paldea: "Paldea", orre: "Orre" };
        const arg = (txt.split(/\s+/)[1] || "").toLowerCase().normalize("NFD").replace(/[^a-z]/g, "");
        const r = REG[arg] || (arg === "isshu" ? "Unova" : "");
        if (!r) { aviso(times()[m.login], `Regiões: ${(window.USUM_REGIOES || []).join(", ")}. Ex: <b>!regiao alola</b>`); return; }
        mudarPerfil(m, (e) => (e.regiao = r));
        aviso(times()[m.login], `<b>${esc(m.nome)}</b> é da região de <b>${r}</b> 🗺️`); return;
      }
      if (cmd === "!favorito" || cmd === "!fav") {
        const p = USUM.lerPokemon(txt.slice(cmd.length));
        if (!p) { aviso(times()[m.login], `Ex: <b>!favorito pikachu</b>`); return; }
        mudarPerfil(m, (e) => (e.fav = [p.num, p.shiny ? 1 : 0]));
        aviso(times()[m.login], `O Pokémon favorito de <b>${esc(m.nome)}</b> é ${esc(p.nome)}${p.shiny ? " ✦" : ""} ❤`, p); return;
      }
      if (cmd === "!meutime") {
        const eu = JSON.parse(JSON.stringify(ler("usum_perfil", {})[m.login] || {}));   // cópia só para ler
        eu.times = eu.times || {}; if (eu.time && !eu.times.live) { eu.times.live = eu.time; } delete eu.time;
        const ajeitar = (e) => { e.times = e.times || {}; if (e.time && !e.times.live) e.times.live = e.time; delete e.time; };
        const chave = eu.jogo || "live", jg = eu.jogo && window.USUM_acharJogo ? USUM_acharJogo(eu.jogo) : null;
        const resto = txt.slice(cmd.length).trim();
        const cartao = (lista, extra) => {
          const d = document.createElement("div"); d.className = "aviso meutime " + (times()[m.login] || "");
          d.insertAdjacentHTML("beforeend", `<span class="t"><b>Time de ${esc(m.nome)}</b>${jg ? " em " + esc(jg.nome) : ""}${extra || ""}</span><span class="time-6"></span>`);
          const g = d.querySelector(".time-6");
          lista.forEach(([n, sh]) => { const im = USUM.imgPokemon({ num: n, forma: USUM.formaRegional(n), shiny: !!sh }, "Happy"); im.className = "mini" + (sh ? " sh" : ""); g.appendChild(im); });
          adicionar(d);
        };
        if (!resto) { (eu.times[chave] || []).length ? cartao(eu.times[chave]) : aviso(times()[m.login], `<b>${esc(m.nome)}</b>, monte seu time: <b>!meutime rowlet pikachu eevee</b>`); return; }
        if (/^(limpar|apagar|zerar)$/i.test(resto)) { mudarPerfil(m, (e) => { ajeitar(e); delete e.times[chave]; }); aviso(times()[m.login], `Time de <b>${esc(m.nome)}</b>${jg ? " em " + esc(jg.nome) : ""} apagado`); return; }
        // lê vários Pokémon: "rowlet, pikachu shiny, tapu koko" ou "rowlet pikachu eevee"
        // com !meujogo é o time do jogo que a pessoa joga (qualquer Pokémon); sem jogo é o time da live (só os que ela tem)
        const SV = USUM.selvagens, livre = m.dono || USUM.modoDemo || !SV || !!eu.jogo;
        const pedacos = resto.includes(",") ? resto.split(",") : null;
        const achados = [];
        if (pedacos) pedacos.forEach((t) => { const p = USUM.lerPokemon(t); if (p) achados.push(p); });
        else {
          const tk = resto.split(/\s+/);
          for (let i = 0; i < tk.length;) {
            let ok = null, usou = 1;
            for (let k = Math.min(4, tk.length - i); k >= 1; k--) { const p = USUM.lerPokemon(tk.slice(i, i + k).join(" ")); if (p) { ok = p; usou = k; break; } }
            if (ok) achados.push(ok);
            i += usou;
          }
        }
        const time = [], faltam = [];
        achados.forEach((p) => {
          if (time.length >= 6) return;
          if (!livre && !SV.pode(m.login, p.num, false)) { faltam.push(p.nome); return; }
          time.push([p.num, p.shiny && (livre || SV.pode(m.login, p.num, true)) ? 1 : 0]);
        });
        if (!time.length) { aviso(times()[m.login], `<b>${esc(m.nome)}</b>, você ainda não tem ${faltam.length ? esc(faltam.join(", ")) : "esses Pokémon"}. Capture na grama 🌿`); return; }
        mudarPerfil(m, (e) => { ajeitar(e); e.times[chave] = time; });
        cartao(time, faltam.length ? ` <small>(ainda não tem: ${esc(faltam.slice(0, 3).join(", "))})</small>` : "");
        return;
      }
      if (cmd === "!genero" || cmd === "!gênero" || cmd === "!sexo") {
        const a = txt.slice(cmd.length).toLowerCase().normalize("NFD").replace(/[^a-z]/g, "");
        const g = /^(m|menino|masculino|homem|garoto|ele|macho)$/.test(a) ? "m" : /^(f|menina|feminino|mulher|garota|ela|femea)$/.test(a) ? "f"
                : /^(nb|naobinario|naobinaria|nbinario|enby|elu|neutro|outro)$/.test(a) ? "nb" : "";
        if (!g) { aviso(times()[m.login], `Use <b>!genero menino</b>, <b>!genero menina</b> ou <b>!genero naobinario</b>`); return; }
        mudarPerfil(m, (e) => (e.genero = g));
        aviso(times()[m.login], `<b>${esc(m.nome)}</b>: ${{ m: "♂ Menino", f: "♀ Menina", nb: "Não-binário" }[g]} ✓`); return;
      }
      if ((cmd === "!foto" || cmd === "!avatar") && window.USUM_acharTreinador) {
        const t = USUM_acharTreinador(txt.slice(cmd.length));
        if (!t) { aviso(times()[m.login], `Escolha sua foto de treinador na Pokédex online e use <b>!foto nome</b> (ex: !foto cynthia)`); return; }
        mudarPerfil(m, (e) => (e.foto = t.id));
        aviso(times()[m.login], `<b>${esc(m.nome)}</b> agora usa a foto de treinador <b>${esc(t.nome)}</b> 📸`); return;
      }
      if (cmd === "!fc" || cmd === "!friendcode") {
        const d = txt.slice(cmd.length).replace(/\D/g, "");
        if (d.length !== 12) { aviso(times()[m.login], `Friend code do Switch: <b>!fc SW-1234-5678-9012</b>`); return; }
        const fc = `SW-${d.slice(0, 4)}-${d.slice(4, 8)}-${d.slice(8)}`;
        // registrar o friend code libera as bolhas Switch (com o código embaixo das mensagens) e Mario, e já passa a usar a do Switch
        const R = USUM.rancho;
        mudarPerfil(m, (e) => { e.fc = fc;
          if (R && R.darBolha) { R.darBolha(m.login, m.nome, "mario", { semTrocar: true }); R.darBolha(m.login, m.nome, "switch");
            const tb = ler("usum_bolhas", {}), b = tb[m.login]; if (b && b.usa !== "switch") { b.usa = "switch"; gravar("usum_bolhas", tb); } } });
        aviso(times()[m.login], `🎮 Friend code de <b>${esc(m.nome)}</b> salvo! Ele aparece embaixo das mensagens na bolha Switch. Também liberou a bolha Mario: <b>!bolha mario</b>`); return;
      }
      if ((cmd === "!meujogo" || cmd === "!jogofav" || cmd === "!jogofavorito") && window.USUM_acharJogo) {
        const arg = txt.slice(cmd.length).trim();
        const eu = ler("usum_perfil", {})[m.login] || {};   // só para ler
        const fav = cmd === "!jogofav" || cmd === "!jogofavorito";
        if (!fav && /^(nenhum|limpar|live)$/i.test(arg)) { mudarPerfil(m, (e) => delete e.jogo); aviso(times()[m.login], `<b>${esc(m.nome)}</b> voltou pro time da live`); return; }
        const j = USUM_acharJogo(arg);
        if (!j) { aviso(times()[m.login], `Não achei esse jogo. Ex: <b>${fav ? "!jogofav" : "!meujogo"} ultra sun</b>, scarlet, emerald, legends arceus…`); return; }
        mudarPerfil(m, (e) => { if (fav) e.jogofav = j.id; else { e.jogo = j.id; e.times = e.times || {}; if (e.time && !e.times.live) e.times.live = e.time; delete e.time; } });
        const temTime = !fav && ((eu.times || {})[j.id] || []).length;
        aviso(times()[m.login], fav ? `O jogo favorito de <b>${esc(m.nome)}</b> é <b>Pokémon ${esc(j.nome)}</b> ⭐`
          : `<b>${esc(m.nome)}</b> está jogando <b>Pokémon ${esc(j.nome)}</b> 🎮` + (temTime ? "" : ` · monte o time com <b>!meutime</b>`));
        return;
      }
      if (cmd === "!perfil" || cmd === "!profile") {
        const eu = ler("usum_perfil", {})[m.login] || {}, j = eu.jogo && window.USUM_acharJogo ? USUM_acharJogo(eu.jogo) : null;
        const partes = [eu.genero && { m: "♂", f: "♀", nb: "NB" }[eu.genero], eu.regiao && "🗺️ " + eu.regiao, j && "🎮 " + j.nome].filter(Boolean);
        aviso(times()[m.login], `<b>${esc(m.nome)}</b> ${partes.join(" · ") || ""}${USUM.pokedexUrl ? ` · perfil completo: <b>${esc(USUM.pokedexUrl.replace(/^https?:\/\//, "").replace(/\/?$/, "/"))}?u=${esc(m.login)}</b>` : ""}`);
        return;
      }
      if ((cmd === "!mochila" || cmd === "!bolas") && USUM.selvagens) {
        const mo = USUM.selvagens.mochila(m.login), itens = USUM.selvagens.COMPRAVEIS.filter((b) => mo[b] > 0);
        const d = document.createElement("div"); d.className = "aviso " + (times()[m.login] || "");
        d.innerHTML = `<span class="t"><b>${esc(m.nome)}</b>: ` + (itens.length
          ? itens.map((b) => `<img class="mini-bola" src="${USUM.urlBola(b)}">${mo[b]}× ${USUM.BOLAS[b]}`).join(" · ")
          : "só Poké Balls. Compre Great, Ultra, Quick ou Master Ball com pontos do canal") + `</span>`;
        adicionar(d); return;
      }
      // temporada (Black e White): todo mundo evolui o parceiro com !evoluir, só precisa do nível (sem pedra, item ou troca)
      { const SVt = USUM.selvagens; if (cmd === "!evoluir" && SVt && SVt.temporada && SVt.temporada() && !/^!evoluir2?\s+[1-6]\b/.test(low)) {
        umaVez(m, () => { if (USUM.rancho) USUM.rancho.evoluir({ login: m.login, nome: m.nome, texto: txt.slice(cmd.length).trim(), semItem: true }); }); return; } }
      // o streamer evolui o parceiro sem gastar pontos do canal: !evoluir (ou !evoluir raichu). Nível e item continuam valendo.
      // (!evoluir 3 lycanroc, com número, é o do time do jogo: fica com o party.js)
      if (cmd === "!evoluir" && m.dono && !/^!evoluir2?\s+[1-6]\b/.test(low)) {
        umaVez(m, () => { if (USUM.rancho) USUM.rancho.evoluir({ login: m.login, nome: m.nome, texto: txt.slice(cmd.length).trim() }); }); return;
      }
      if (cmd === "!evoluir" && !(m.dono || (USUM.podeParty && (USUM.podeParty(m) || USUM.podeParty(m, "2"))))) {
        aviso(times()[m.login], `<b>${esc(m.nome)}</b>, para evoluir seu parceiro use a recompensa <b>Evoluir meu Pokémon</b> nos pontos do canal`); return;
      }
      if (/^!(capturar|cap)\b/.test(low)) return;
      if (USUM.rancho && USUM.rancho.ehComando(low)) return;
      if (/^!(torre|insignias|insígnias)\b/.test(low)) return;
      if (/^!(recarregar|reload)\b/.test(low) && (m.dono || m.mod || m.ajudante)) return;   // recarrega as telas (core/backup.js)   // Torre dos Líderes: respondida pelo core/torre.js
      if (/^!(atacar|atk|ataque|a|raid)(\s|$)/.test(low)) return;   // Raid: o ataque aparece na tela da Raid, não no chat   // comandos do rancho: respondidos pelo core/rancho.js
      if (/^!(subs|meta)\b/.test(low) && (m.dono || m.ajudante || m.mod)) return;                       // conta no encontro.html
      if ((m.dono || m.ajudante) && /^!registrar\b/.test(low)) return;
      if ((m.dono || m.ajudante) && /^!selvagem\b/.test(low)) return;
      if ((m.dono || m.ajudante) && /^!surto\b/.test(low)) return;
      if (m.dono && /^!citra\b/.test(low)) return;
      if (/^!pokedexcam+y\b/.test(low) && (m.dono || m.ajudante || m.mod)) return;
      if (/^!(fita|minhasfitas)\b/.test(low)) return;            // viram aviso pelas fitas
      if ((m.dono || m.ajudante) && /^!(evento|darfita)\b/.test(low)) return;
      if (m.mod && /^!evento\b/.test(low)) return;
      if (cmd === "!zerar" && (m.dono || m.ajudante)) {
        // guarda o placar final antes de zerar: as fitas da equipe vencedora (fitas.js) são dadas a partir dele
        const pf = ler("usum_placar", { sol: 0, lua: 0 });
        if ((pf.sol || pf.lua) && !(ler("usum_placar_final", {}).id === m.id)) gravar("usum_placar_final", { sol: pf.sol || 0, lua: pf.lua || 0, id: m.id, t: Date.now() });
        gravar("usum_placar", { sol: 0, lua: 0 }); gravar("usum_destaques", {}); atualizarPlacar(); return;
      }
      if (/^!(slot|party|time|tirar|trocar|ball|bola|pokebola|evoluir|apelido|shiny)2?\b/.test(low) && (m.dono || (USUM.podeParty && (USUM.podeParty(m) || USUM.podeParty(m, "2"))))) return;
      if (CFG.esconderComandos && txt.startsWith("!")) return;

      const time = times()[m.login] || "";
      if (!botP && primeiraVez(m.id + ":c")) {   // conta mensagens para os destaques da tela final
        const d = ler("usum_destaques", {}); d[m.login] = { nome: m.nome, n: ((d[m.login] || {}).n || 0) + 1 }; gravar("usum_destaques", d);
        // XP: cada mensagem na live dá 3 XP para o parceiro E para o resto do time salvo (!meutime / ⭐ Time), até 6 Pokémon
        // (no máximo 1 vez a cada 15 s por pessoa). Só o parceiro avisa a cada 5 níveis; o resto avisa quando libera evolução ou chega no 100.
        const pcv = ler("usum_parceiros", {})[m.login], SVx = USUM.selvagens;
        // na temporada (config.js → temporada) conversar não dá mais XP: quem sobe nível é a Horda (xpConversaNaTemporada: true liga de novo)
        const semXpConversa = SVx && SVx.temporada && SVx.temporada() && !(window.USUM_CONFIG || {}).xpConversaNaTemporada;
        if (SVx && SVx.ganharXP && !botP && !semXpConversa && !(USUM.offline && USUM.offline())) {
          const ux = ler("usum_xp_ult", {});
          if (Date.now() - (ux[m.login] || 0) >= 15000) {
            ux[m.login] = Date.now(); gravar("usum_xp_ult", ux);
            const pf = ler("usum_perfil", {})[m.login] || {}, timeSalvo = ((pf.times || {}).live || pf.time || []);
            const grupo = [], viu = new Set();
            [pcv ? [pcv.num, pcv.shiny ? 1 : 0] : null].concat(timeSalvo).forEach((x) => { if (!x || !x[0]) return; const k = x[0] + ":" + (x[1] ? 1 : 0); if (viu.has(k) || grupo.length >= 6) return; viu.add(k); grupo.push([+x[0], !!x[1]]); });
            const avisos = [];
            grupo.forEach(([num, sh], i) => {
              const r = SVx.ganharXP(m.login, num, sh, 3);
              if (!r || r.lv <= r.antes) return;
              const libera = SVx.evolucoes(num).filter((f) => { const nv = SVx.nivelParaEvoluir(f); return nv > r.antes && nv <= r.lv; });
              const parceiro = pcv && i === 0;
              if (libera.length || r.lv === 100 || (parceiro && r.lv % 5 === 0)) avisos.push({ num, sh, lv: r.lv, libera });
            });
            avisos.slice(0, 2).forEach((a, k) => USUM.publicarFeed && setTimeout(() => USUM.publicarFeed({ tipo: "rancho", login: m.login, img: "num:" + a.num + (a.sh ? ":s" : ""),
              html: `⬆️ O ${esc(USUM.nomeDe(a.num))} de <b>${esc(m.nome)}</b> subiu para o <b>nível ${a.lv}</b>!` + (a.libera.length ? ` ✨ Já pode evoluir para ${a.libera.map((f) => "<b>" + esc(USUM.nomeDe(f)) + "</b>").join(" ou ")}: resgate <b>Evoluir meu Pokémon</b>` : "") }), k * 900));
          }
        }
      }
      pontuar(time, 1, m.id); if (time && !cine) pulsar(time); atualizarPlacar();
      const cor = corDe(m.login);   // cor do cartão: equipe (ou o voto, no cineminha)

      const { html, soEmote } = textoComEmotes(m);
      const d = document.createElement("div");
      d.dataset.login = m.login; d.dataset.id = m.id || "";
      d.className = `msg ${cor || "neutro"}${m.sub ? " sub" : ""}${m.dono ? " dono" : ""}${soEmote ? " so-emote" : ""}`;
      let badges = "";
      if (botP) badges += '<span class="badge b-mod">Bot · Lv. 1</span>';
      else if (m.dono) badges += '<span class="badge b-dono">Treinador</span>';
      else if (m.mod) badges += '<span class="badge b-mod">Mod</span>';
      if (m.vip) badges += '<span class="badge b-vip">VIP</span>';
      if (m.sub && !m.dono) badges += '<span class="badge b-sub">Sub</span>';
      const chip = cine ? (cor === "sol" ? '<span class="chip sol">♥ Gostei</span>' : cor === "lua" ? '<span class="chip lua">✖ Não gostei</span>' : "")
        : cor === "bw-black" ? '<span class="chip bwb">⚡ Black</span>' : cor === "bw-white" ? '<span class="chip bww">White 🔥</span>'
        : time === "sol" ? '<span class="chip sol">☀ Sol</span>' : time === "lua" ? '<span class="chip lua">☾ Lua</span>' : "";
      d.innerHTML = `<div class="marca"></div>${CFG.mostrarParceiro ? '<div class="av-caixa"><div class="av"></div><div class="encaixe"></div></div>' : ""}
        <div class="corpo"><div class="quem"><span class="nome">${esc(m.nome)}</span>${chip}${badges}</div>${amizadeHtml(m, txt)}<div class="texto">${html}</div></div>`;
      // fita escolhida pendurada no canto direito do cartão
      // bolha conquistada (Rancho, Cinéfilo): troca o visual do cartão (o chip da equipe continua)
      vistosChat[m.login] = { t: Date.now(), nome: m.nome }; salvarVistos();
      // filme aberto (!marvel / !cineminha): quem falar ganha a bolha; se a mensagem for um !bolha/!borda, ganha mas não troca (o comando decide)
      { const ab = ler("usum_marvel_aberto", null); if (ab && ab.id && ab.id !== "thanos" && Date.now() - ab.t < 3 * 3600e3 && USUM.rancho && USUM.rancho.darBolha) USUM.rancho.darBolha(m.login, m.nome, ab.id, /^!(bolha|bolhas|borda)\b/i.test(txt) ? { semTrocar: true } : undefined); if (ab && ab.id === "venom" && USUM.rancho && USUM.rancho.darBolha) USUM.rancho.darBolha(m.login, m.nome, "simbionte"); }
      // Natal (de agora até 6 de janeiro): quem conversa no chat ganha a bolha e a borda Natal 🎄 (quem já usa outra bolha continua com ela)
      { const hj = new Date(), natal = hj.getMonth() === 11 || (hj.getMonth() === 0 && hj.getDate() <= 6);
        if (natal && USUM.rancho && USUM.rancho.darBolha) USUM.rancho.darBolha(m.login, m.nome, "natal", { semTrocar: true }); }
      // Ano Novo (31 de dezembro até 2 de janeiro): quem conversa no chat ganha a bolha e a borda Ano Novo 🎆 (a bolha é só da gameplay; a borda vale também no Cineminha)
      { const hj = new Date(), virada = (hj.getMonth() === 11 && hj.getDate() === 31) || (hj.getMonth() === 0 && hj.getDate() <= 2);
        if (virada && USUM.rancho && USUM.rancho.darBolha) USUM.rancho.darBolha(m.login, m.nome, "anonovo", { semTrocar: true }); }
      if (THANOS_JA(m.login) && USUM.rancho && USUM.rancho.darBolha) { const f = ler("usum_thanos_dado", {}); if (!f[m.login]) { f[m.login] = 1; gravar("usum_thanos_dado", f); USUM.rancho.darBolha(m.login, m.nome, "thanos"); } }
      let bolha = botP ? (botP.bolha || "night") : USUM.rancho && USUM.rancho.bolhaDe ? USUM.rancho.bolhaDe(m.login) : "";   // Rotom (Nightbot): bolha da noite
      if ((bolha === "beautiful" || bolha === "joyride") && !cine) bolha = "";   // Beautiful Thing é só do Cineminha: fora dele a pessoa aparece com a bolha normal
      if (cine && bolha && !FILMES_CINE.includes(bolha)) bolha = "";   // no Cineminha só aparecem bolhas de filme (as outras ficam no cartão normal do cinema)
      // bolha Yin-Yang: é o cartão da equipe Black ou White (a cor vem do time que a pessoa escolheu)
      if (bolha === "yinyang") { const e = ((ler("bw_equipes", {})[m.login] || {}).e) || ""; bolha = "";
        if (e === "black" || e === "white") { d.classList.remove("sol", "lua", "neutro", "bw-black", "bw-white"); d.classList.add("bw-" + e); } }
      if (bolha) d.classList.add("bolha-" + bolha);
      // Cineminha + Beautiful Thing: etiqueta do filme embaixo do nome
      if (bolha === "beautiful") d.querySelector(".quem").insertAdjacentHTML("afterend", '<div class="bt-tag"><span>🏳️‍🌈</span>Beautiful Thing</div>');
      if (bolha === "anonovo") d.insertAdjacentHTML("afterbegin", '<span class="an-fogos"><i></i><i></i><i></i><i></i><i></i></span>');
      if (bolha === "joyride") d.querySelector(".quem").insertAdjacentHTML("afterend", '<div class="jr-tag"><span>🚛</span>Joy Ride</div>');
      // bolha Switch: o friend code da pessoa (!fc) aparece embaixo da mensagem
      if (bolha === "switch") { const fc = (ler("usum_perfil", {})[m.login] || {}).fc, tx = d.querySelector(".texto"); if (fc && tx) tx.insertAdjacentHTML("afterend", `<div class="fc-linha"><i></i>${esc(fc)}</div>`); }
      // comprou um filme do cartaz (comentário no Letterboxd): balão de ingresso
      const comp = USUM.compradorDe(m.login);
      if (comp) {
        d.classList.add("comprador"); if (comp.agora) d.classList.add("passando"); else if (comp.prox) d.classList.add("prox-filme");
        const rotulo = comp.agora ? ["🎬", "Passando agora"] : comp.prox ? ["✦", "Próximo filme"] : ["🎟", "Escolheu"];
        d.querySelector(".quem").insertAdjacentHTML("afterend",
          `<div class="ingresso-tag"><span>${rotulo[0]}</span>${rotulo[1]} · <b>${esc(comp.filme)}</b></div>`);
        d.insertAdjacentHTML("afterbegin", '<i class="picote"></i>');
      }
      // borda da fotinha conquistada com aquela espécie (bronze, prata, ouro, esmeralda ou arco-íris neon)
      if (CFG.mostrarParceiro && USUM.selvagens && USUM.selvagens.bordaDe) {
        const pc = parceiroDe(m.login); let b = pc.num ? (USUM.selvagens.bordaUsada || USUM.selvagens.bordaDe)(m.login, pc.num, !!pc.shiny) : null;
        if (b && cine && !FILMES_CINE.concat("pedras", "flame", "anonovo").includes(b.id)) b = null;   // no Cineminha só bordas de filme
        if (b && b.id && !(["beautiful", "joyride"].includes(b.id) && !cine)) d.querySelector(".av-caixa").classList.add("borda", "borda-" + b.id);
        // bordas dos filmes (Marvel): anel vermelho e dourado + o símbolo do filme no canto e estrelinhas em órbita
        // borda de chamas (!borda flame): fogo subindo em volta da foto
        // joias do infinito (!borda pedras): anel dourado com as 6 joias brilhando em sequência
        if (b && b.id === "pedras") { d.classList.add("com-pedras"); const cx = d.querySelector(".av-caixa"); cx.insertAdjacentHTML("afterbegin", '<span class="jd-aura"></span>'); cx.insertAdjacentHTML("beforeend", '<span class="jd-brilho"></span><span class="jd-joias">' + ["esp", "men", "rea", "pod", "tem", "alm"].map((c) => `<i class="jd-${c}"></i>`).join("") + "</span>"); }
        if (b && b.id === "flame") d.classList.add("com-fogo"), d.querySelector(".av-caixa").insertAdjacentHTML("beforeend", '<span class="fl-fogo"></span>');
        if (b && ["blade", "elektra", "xmen", "spider", "ghost", "avengers", "ironman", "hulk", "thor", "thanos", "capamerica", "capmarvel", "quarteto", "wolverine", "punisher", "venom", "simbionte", "morbius", "deadpool", "eternals", "guardioes", "phoenix", "antman", "pantera", "thunderbolts", "strange", "irmandade", "shangchi", "kraven", "lobisomem", "beautiful", "joyride"].includes(b.id) && !(["beautiful", "joyride"].includes(b.id) && !cine)) { const cx = d.querySelector(".av-caixa"); cx.classList.add("borda-marvel"); if (["beautiful", "joyride"].includes(b.id)) cx.classList.add("borda-bt"); if (b.id === "simbionte") { cx.classList.add("borda-simbionte"); cx.insertAdjacentHTML("beforeend", '<span class="vg-gosma"></span><span class="vg-pingo"></span>'); }
          cx.insertAdjacentHTML("beforeend", `<span class="mv-orbita"><i></i><i></i><i></i></span><span class="mv-selo"><i style="background-image:url(assets/temas/${b.id === "simbionte" ? "venom" : b.id}-branco.png)"></i></span>`); }
        // borda Pride (!pride): anel arco-íris girando com coraçõezinhos em órbita
        if (b && b.id === "pride") d.querySelector(".av-caixa").insertAdjacentHTML("beforeend", '<span class="pr-orbita"><i></i><i></i><i></i><i></i></span>');
        // borda Britney (!britney): anel rosa, azul e amarelo girando, com coração, estrela, brilho e microfone de headset em órbita
        if (b && b.id === "britney") d.querySelector(".av-caixa").insertAdjacentHTML("beforeend", '<span class="br-orbita"><i></i><i></i><i></i><i></i></span>');
        // borda Japão: selo vermelho 和 no canto e pétalas de sakura em órbita
        if (b && b.id === "japao") d.querySelector(".av-caixa").insertAdjacentHTML("beforeend", '<span class="jp-selo"></span><span class="jp-orbita"><i></i><i></i><i></i><i></i><i></i></span>');
        if (b && b.id === "night") d.querySelector(".av-caixa").insertAdjacentHTML("beforeend", '<span class="nt-lua"></span><span class="nt-orbita"><i></i><i></i><i></i><i></i></span>');
        if (b && b.id === "manha") d.querySelector(".av-caixa").insertAdjacentHTML("beforeend", '<span class="mn-sol"></span><span class="mn-orbita"><i></i><i></i><i></i></span>');
        if (b && b.id === "tarde") d.querySelector(".av-caixa").insertAdjacentHTML("beforeend", '<span class="td-sol"></span><span class="td-orbita"><i></i><i></i><i></i></span>');
        if (b && b.id === "love") d.querySelector(".av-caixa").insertAdjacentHTML("beforeend", '<span class="lv-selo"></span><span class="lv-orbita"><i></i><i></i><i></i></span>');
        // borda Necrozma (!ultranecrozma, !solgaleo, !lunala): anel de cristal negro com luz de prisma, prisma no canto e fragmentos em órbita
        if (b && b.id === "necrozma") d.querySelector(".av-caixa").insertAdjacentHTML("beforeend", '<span class="nz-prisma"></span><span class="nz-orbita"><i></i><i></i><i></i></span>');
        // borda X e Y (!xerneas, !yveltal): anel azul e vermelho, selo X·Y no canto, folha e pena em órbita
        if (b && b.id === "xy") d.querySelector(".av-caixa").insertAdjacentHTML("beforeend", '<span class="xy-selo"></span><span class="xy-orbita"><i></i><i></i><i></i></span>');
        // borda Black e White (!reshiram, !zekrom): anel metade branco e metade preto girando, selo ☯ no canto, Light Stone e Dark Stone em órbita
        if (b && b.id === "bw") d.querySelector(".av-caixa").insertAdjacentHTML("beforeend", '<span class="bw-selo"></span><span class="bw-orbita"><i></i><i></i><i></i></span>');
        // bordas de TIPO (!bolha fogo...): o ícone do tipo no canto e faíscas da cor do tipo em órbita
        if (b && b.id && b.id.startsWith("tp-")) d.querySelector(".av-caixa").insertAdjacentHTML("beforeend", '<span class="tp-fx' + (["fogo", "veneno", "dragao", "terra", "inseto", "voador", "fantasma"].includes(b.id.slice(3)) ? " faixa" : "") + '"></span><span class="tp-selo"></span><span class="tp-orbita"><i></i><i></i><i></i></span>');
        // borda Brasil: as cinco estrelas do Cruzeiro do Sul em órbita
        if (b && b.id === "brasil") d.querySelector(".av-caixa").insertAdjacentHTML("beforeend", '<span class="bra-orbita"><i></i><i></i><i></i><i></i><i></i></span>');
        // borda Natal: bengala doce girando, gorrinho do Papai Noel no canto e flocos de neve em órbita
        if (b && b.id === "anonovo") d.querySelector(".av-caixa").insertAdjacentHTML("beforeend", '<span class="an-orbita"><i></i><i></i><i></i><i></i></span>');
        if (b && b.id === "natal") d.classList.add("com-gorro"), d.querySelector(".av-caixa").insertAdjacentHTML("beforeend", '<span class="nt-neve"><i></i><i></i><i></i></span><span class="nt-gorro"></span>');
        // parceiro shiny: estrelinhas brilhando em volta da foto, com qualquer borda (ou sem borda)
        if (pc.num && pc.shiny) { const cx = d.querySelector(".av-caixa"); cx.classList.add("parc-shiny"); cx.insertAdjacentHTML("beforeend", '<span class="sh-brilho"><i>✦</i><i>✧</i><i>✦</i><i>✧</i></span>'); }
      }
      // apelido do parceiro (o Pokémon da fotinha): escondido por padrão, aparece se a pessoa usou !showname
      if (CFG.mostrarParceiro && USUM.selvagens && USUM.selvagens.apelidoDe && (ler("usum_perfil", {})[m.login] || {}).mn) {
        const pc = parceiroDe(m.login), ap = pc.num ? USUM.selvagens.apelidoDe(m.login, pc.num, pc.shiny) : "";
        if (ap) d.querySelector(".av-caixa").insertAdjacentHTML("beforeend", `<span class="apelido-parc">${esc(ap)}</span>`);
      }
      const fita = USUM.fitaDe ? USUM.fitaDe(m.login) : "";
      if (fita) { d.classList.add("com-fita"); d.insertAdjacentHTML("beforeend", `<div class="fita-aba">${metal(USUM.urlFita(fita))}</div>`); }
      if (CFG.mostrarParceiro) {
        const parc = parceiroDe(m.login);
        // bolha Deadpool + Pikachu (normal ou shiny): a fotinha vem pichada, em todas as carinhas
        const emoP = USUM.emocaoDoTexto(txt);
        const pichado = bolha === "deadpool" && parc && !parc.ovo && Number(parc.num) === 25 && !parc.forma;
        d.querySelector(".av").appendChild(pichado ? imgPikachuPichado(parc, emoP) : USUM.imgPokemon(parc, emoP));
        const bola = (m.sub || m.dono || m.ajudante) ? (ler("usum_bolas", {})[m.login] || "poke") : "poke";
        const enc = d.querySelector(".encaixe");
        if (bola !== "poke") enc.classList.add("especial");
        enc.innerHTML = `<img src="${USUM.urlBola(bola)}" alt="">`;
      }
      adicionar(d);
    });
  };

  /* ---------- Meta de subs da live (pipoquinha no watchparty) ----------
     Conta sub, resub e cada sub de presente. Começa em CFG metaSubs (10). Bateu a meta? sobe +10.
     !subs 5 = acerta o número · !meta 15 = muda a meta · !meta zerar = começa de novo (você, Quarty ou mods).
     Fica guardada durante a live; depois de 8 horas sem mexer, zera sozinha na próxima live. */
  const META_BASE = Math.max(1, (window.USUM_CONFIG || {}).metaSubs || 10);
  USUM.lerMetaSubs = () => {
    const g = ler("usum_subgoal", null);
    if (!g || Date.now() - (g.t || 0) > 8 * 3600e3) return { n: 0, meta: META_BASE, t: Date.now() };
    return g;
  };
  function mudarMeta(m, fn) { umaVez(m, () => { const g = USUM.lerMetaSubs(); fn(g); g.t = Date.now(); if (g.meta < 1) g.meta = META_BASE; gravar("usum_subgoal", g); }); }
  if (USUM.aoMensagem && !/github\.io$/.test(location.hostname)) USUM.aoMensagem((m) => {
    if (m.tipo === "evento" && /^(sub|resub|subgift)$/.test(m.evento || "")) {
      mudarMeta(m, (g) => { g.n++; g.ultimo = m.nome || m.login || ""; g.ultimoId = m.id; while (g.n >= g.meta) g.meta += 10; });
      return;
    }
    if (m.tipo || !(m.dono || m.ajudante || m.mod)) return;
    const t = (m.texto || "").trim().toLowerCase(), a = t.split(/\s+/);
    if (a[0] === "!subs" && /^\d+$/.test(a[1] || "")) mudarMeta(m, (g) => { g.n = +a[1]; g.meta = Math.max(META_BASE, g.meta); while (g.n >= g.meta) g.meta += 10; });
    else if (a[0] === "!meta" && /^(zerar|limpar|reset)$/.test(a[1] || "")) mudarMeta(m, (g) => { g.n = 0; g.meta = META_BASE; });
    else if (a[0] === "!meta" && /^\d+$/.test(a[1] || "")) mudarMeta(m, (g) => { g.meta = Math.max(1, +a[1]); });
  });
})();
