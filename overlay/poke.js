/* Pokémon: nome -> número, formas e imagens (retrato PMD com reserva HOME) */
(function () {
  window.USUM = window.USUM || {};
  const P = Object.assign({
    pastaPMD: "../../Pokemon Assets/portrait/",
    pmdOnline: "https://raw.githubusercontent.com/PMDCollab/SpriteCollab/master/portrait/",
    pastaHOME: "../../Pokemon Assets/pokemon/other/home/"
  }, (window.USUM_CONFIG || {}).imagens);

  const sem = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  let indice = null;
  function montarIndice() {
    indice = {};
    (window.USUM_DEX || []).forEach((n, i) => { indice[sem(n)] = i + 1; });
  }

  // formas conhecidas (número da forma no repositório PMD)
  /* Formas regionais: código da pasta no PMD (portrait/NNNN/código) e número da imagem HOME (PokeAPI) */
  const REGIOES_FORMA = {
    alola: { nome: "de Alola", pal: ["alola", "alolan", "dealola"],
      pmd: { 19: "0001", 20: "0001", 26: "0001", 27: "0001", 28: "0001", 37: "0001", 38: "0001", 50: "0001", 51: "0001", 52: "0001", 53: "0001", 74: "0001", 75: "0001", 76: "0001", 88: "0001", 89: "0001", 103: "0001", 105: "0001" },
      home: { 19: 10091, 20: 10092, 26: 10100, 27: 10101, 28: 10102, 37: 10103, 38: 10104, 50: 10105, 51: 10106, 52: 10107, 53: 10108, 74: 10109, 75: 10110, 76: 10111, 88: 10112, 89: 10113, 103: 10114, 105: 10115 } },
    galar: { nome: "de Galar", pal: ["galar", "galarian", "degalar"],
      pmd: { 52: "0002", 77: "0001", 78: "0001", 79: "0001", 80: "0001", 83: "0001", 110: "0001", 122: "0001", 144: "0001", 145: "0001", 146: "0001", 199: "0001", 222: "0001", 263: "0001", 264: "0001", 554: "0001", 555: "0002", 562: "0001", 618: "0001" },
      home: { 52: 10161, 77: 10162, 78: 10163, 79: 10164, 80: 10165, 83: 10166, 110: 10167, 122: 10168, 144: 10169, 145: 10170, 146: 10171, 199: 10172, 222: 10173, 263: 10174, 264: 10175, 554: 10176, 555: 10177, 562: 10179, 618: 10180 } },
    hisui: { nome: "de Hisui", pal: ["hisui", "hisuian", "dehisui"],
      pmd: { 58: "0001", 59: "0001", 100: "0001", 101: "0001", 157: "0001", 211: "0001", 215: "0001", 503: "0001", 549: "0001", 570: "0001", 571: "0001", 628: "0001", 705: "0001", 706: "0001", 713: "0001", 724: "0001" },
      home: { 58: 10229, 59: 10230, 100: 10231, 101: 10232, 157: 10233, 211: 10234, 215: 10235, 503: 10236, 549: 10237, 570: 10238, 571: 10239, 628: 10240, 705: 10241, 706: 10242, 713: 10243, 724: 10244 } },
    paldea: { nome: "de Paldea", pal: ["paldea", "paldean", "depaldea"],
      pmd: { 128: "0001", 194: "0002" }, home: { 128: 10250, 194: 10253 } }
  };
  const ALOLA = Object.keys(REGIOES_FORMA.alola.pmd).map(Number);
  const PALAVRA_REGIAO = {};
  Object.entries(REGIOES_FORMA).forEach(([r, d]) => d.pal.forEach((w) => (PALAVRA_REGIAO[w] = r)));
  const regiaoDaForma = (num, forma) => forma ? Object.keys(REGIOES_FORMA).find((r) => REGIOES_FORMA[r].pmd[num] === forma) : null;
  USUM.REGIOES_FORMA = REGIOES_FORMA;
  // estamos em Alola: Pokémon da grama/caixa que têm forma de Alola SÃO a forma de Alola
  // temporada de Black e White: Unova não tem forma regional (Raichu, Vulpix, Meowth... aparecem na forma normal, não na de Alola)
  const emUnova = () => { try { let t = localStorage.getItem("usum_temporada_cmd"); if (t == null) t = (window.USUM_CONFIG || {}).temporada || ""; return String(t).trim().toLowerCase() === "bw"; } catch (e) { return false; } };
  USUM.formaRegional = (num) => (emUnova() ? "" : REGIOES_FORMA.alola.pmd[num] || "");
  // número da imagem HOME (formas regionais têm número próprio no PokeAPI)
  USUM.homeId = (num, forma) => { const r = regiaoDaForma(num, forma); return r ? REGIOES_FORMA[r].home[num] || num : num; };
  USUM.formaPadraoAlola = (p) => { if (p && !p.forma && !p.kanto && USUM.formaRegional(p.num)) { p.forma = USUM.formaRegional(p.num); p.nome = USUM.nomeDe(p.num) + " de Alola"; } return p; };
  USUM.nomeComForma = (num, forma) => { const r = regiaoDaForma(num, forma); return USUM.nomeDe(num) + (r ? " " + REGIOES_FORMA[r].nome : ""); };
  const FORMAS = {
    745: { meianoite: "0001", midnight: "0001", noite: "0001", crepusculo: "0002", dusk: "0002" },
    800: { duskmane: "0001", jubaocrepuscular: "0001", jubacrepuscular: "0001", juba: "0001", dawnwings: "0002", asasdaaurora: "0002", asasdaalvorada: "0002", asas: "0002", alvorada: "0002", ultra: "0003", luz: "0003", deluz: "0003", daluz: "0003" },
    741: { pompom: "0001", pau: "0002", sensu: "0003" },
    25: { bone: "0008", boneoriginal: "0008", original: "0008", bonedokanto: "0008", bonekanto: "0008", bonedeunova: "0011", boneunova: "0011" },
    778: { busted: "0001", quebrado: "0001" },
    801: { original: "0001", cororiginal: "0001", originalcolor: "0001" }
  };

  /* "rowlet", "25", "vulpix alola", "litten shiny" -> {num, forma, shiny, nome} */
  // acha o nome mais parecido quando a pessoa erra uma letra (ou duas, em nomes compridos)
  function dist(x, y, max) {
    if (Math.abs(x.length - y.length) > max) return max + 1;
    let ant = Array.from({ length: y.length + 1 }, (_, j) => j);
    for (let i = 1; i <= x.length; i++) {
      const at = [i]; let menor = i;
      for (let j = 1; j <= y.length; j++) {
        at[j] = Math.min(ant[j] + 1, at[j - 1] + 1, ant[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
        if (at[j] < menor) menor = at[j];
      }
      if (menor > max) return max + 1;
      ant = at;
    }
    return ant[y.length];
  }
  USUM.parecido = function (texto) {
    if (!indice) montarIndice();
    const s = sem(texto); if (s.length < 4) return 0;
    const max = s.length >= 8 ? 2 : 1, junta = (t) => t.replace(/(.)\1+/g, "$1");
    let melhor = 0, md = max + 1, empate = false;
    for (const k in indice) {
      const d = junta(k) === junta(s) ? 0.5 : dist(s, k, max);
      if (d < md) { md = d; melhor = indice[k]; empate = false; }
      else if (d === md && indice[k] !== melhor) empate = true;
    }
    return md <= max && !empate ? melhor : 0;
  };

  USUM.lerPokemon = function (texto) {
    if (!indice) montarIndice();
    texto = String(texto || "").replace(/\bultra[\s_-]*necrozma\b/i, "necrozma ultra");   // "ultra necrozma" / "ultranecrozma" = Necrozma de Luz
    const partes = texto.trim().split(/[\s_-]+/).filter(Boolean);
    let shiny = false, forma = "", kanto = false;
    const resto = [];
    partes.forEach((p) => {
      const s = sem(p);
      if (s === "shiny" || s === "brilhante") shiny = true;
      else if (PALAVRA_REGIAO[s]) forma = PALAVRA_REGIAO[s];
      else if (s === "kanto" || s === "dekanto") kanto = true;   // "muk kanto": a forma original, mesmo em Alola
      else resto.push(p);
    });
    // "meowth de galar": o "de" sozinho antes/depois da região não é parte do nome
    if (forma || kanto) for (let i = resto.length - 1; i >= 0; i--) if (/^(de|da|do|of)$/i.test(resto[i])) resto.splice(i, 1);
    if (resto.length && resto[resto.length - 1].endsWith("*")) { shiny = true; resto[resto.length - 1] = resto[resto.length - 1].slice(0, -1); }
    let num = 0, extra = "";
    if (/^\d+$/.test(resto[0] || "")) { num = +resto[0]; extra = sem(resto.slice(1).join("")); }
    else {
      for (let k = resto.length; k > 0 && !num; k--) {     // aceita nomes com espaço (tapu koko)
        const n = indice[sem(resto.slice(0, k).join(""))];
        if (n) { num = n; extra = sem(resto.slice(k).join("")); }
      }
    }
    if (!num && resto.length && !/^\d+$/.test(resto[0])) {   // erro de digitação (poplio -> popplio)
      for (let k = resto.length; k > 0 && !num; k--) {
        const n = USUM.parecido(resto.slice(0, k).join(""));
        if (n) { num = n; extra = sem(resto.slice(k).join("")); }
      }
    }
    if (!num || num > 1025) return null;
    let codForma = "";
    if (forma && REGIOES_FORMA[forma].pmd[num]) codForma = REGIOES_FORMA[forma].pmd[num];
    else if (forma) return null;   // esse Pokémon não tem forma dessa região
    if (extra && FORMAS[num] && FORMAS[num][extra]) codForma = FORMAS[num][extra];
    else if (extra) return null; // sobrou palavra que não é forma (ex: apelido)
    const nome = USUM.nomeDe(num);
    return { num, forma: codForma, shiny, nome: nome + (forma ? " " + REGIOES_FORMA[forma].nome : ""), kanto: kanto || undefined };
  };

  /* Pokébolas: "love", "love ball", "amor"... -> "love" */
  const BOLAS = { poke: "Poké Ball", great: "Great Ball", ultra: "Ultra Ball", master: "Master Ball", safari: "Safari Ball",
    level: "Level Ball", lure: "Lure Ball", moon: "Moon Ball", friend: "Friend Ball", love: "Love Ball", heavy: "Heavy Ball",
    fast: "Fast Ball", sport: "Sport Ball", premier: "Premier Ball", repeat: "Repeat Ball", timer: "Timer Ball", nest: "Nest Ball",
    net: "Net Ball", dive: "Dive Ball", luxury: "Luxury Ball", heal: "Heal Ball", quick: "Quick Ball", dusk: "Dusk Ball",
    cherish: "Cherish Ball", dream: "Dream Ball", beast: "Beast Ball" };
  const APELIDOS_BOLA = { pokebola: "poke", pokeball: "poke", grande: "great", nivel: "level", isca: "lure", lua: "moon",
    amigo: "friend", amizade: "friend", amor: "love", pesada: "heavy", rapida: "fast", tempo: "timer", ninho: "nest",
    rede: "net", mergulho: "dive", luxo: "luxury", cura: "heal", crepusculo: "dusk", sonho: "dream", fera: "beast" };
  USUM.BOLAS = BOLAS;
  USUM.lerBola = function (texto) {
    const s = sem(texto || "").replace(/(ball|bola)$/, "");
    if (!s) return /^(poke)?(ball|bola)$/.test(sem(texto || "")) ? "poke" : null;
    return BOLAS[s] ? s : APELIDOS_BOLA[s] || null;
  };
  USUM.urlBola = (k) => "assets/bolas/" + (BOLAS[k] ? k : "poke") + "-ball.png";

  // nomes com pontuação (Mr. Mime, Mime Jr., Farfetch'd, Ho-Oh, Type: Null...) escritos certinho
  const NOME_CERTO = { 29: "Nidoran♀", 32: "Nidoran♂", 83: "Farfetch'd", 122: "Mr. Mime", 250: "Ho-Oh", 439: "Mime Jr.", 474: "Porygon-Z", 669: "Flabébé", 772: "Type: Null", 782: "Jangmo-o", 783: "Hakamo-o", 784: "Kommo-o", 865: "Sirfetch'd", 866: "Mr. Rime", 1001: "Wo-Chien", 1002: "Chien-Pao", 1003: "Ting-Lu", 1004: "Chi-Yu" };
  USUM.nomeDe = (num) => NOME_CERTO[num] || ((window.USUM_DEX || [])[num - 1] || "#" + num).replace(/_/g, " ").trim();

  // nem todo Pokémon tem todas as carinhas: usa a mais parecida antes de cair no Normal
  // carinha que falta -> tenta estas, na ordem (as carinhas feitas pelo canal nem sempre têm todas)
  USUM.EMOCAO_PARECIDA = { Pain: ["Worried", "Angry"], Sigh: ["Sad", "Worried"], Stunned: ["Surprised", "Shouting"], "Teary-Eyed": ["Crying", "Sad"],
                           Crying: ["Teary-Eyed", "Sad"], Sad: ["Teary-Eyed", "Crying", "Worried"], Inspired: ["Determined", "Joyous", "Happy"],
                           Joyous: ["Happy"], Shouting: ["Surprised", "Angry"], Surprised: ["Stunned", "Shouting"], Dizzy: ["Pain", "Surprised"],
                           Determined: ["Inspired", "Happy"], Worried: ["Sad", "Pain"], Happy: ["Joyous"] };

  // retratos que o canal fez e que não existem no PMD (ficam em Pokemon Assets/portrait no PC e em assets/retratos no site)
  USUM.RETRATOS_PROPRIOS = ["0019/0001", "0089", "0068", "0045", "0047", "0053/0001", "0088/0001", "0075/0001", "0076/0001", "0089/0001", "0020/0001", "0051/0001"];

  /* Formas que não são regionais (Oricorio Pom-Pom, Flabébé amarela, Furfrou...): o número da forma no jogo -> nome da imagem
     HOME do Pokémon Showdown. Usada quando o PMD não tem carinha dessa forma (assim não aparece a forma errada). */
  const FORMA_SD = {
    741: ["", "pompom", "pau", "sensu"],
    669: ["", "yellow", "orange", "blue", "white"], 670: ["", "yellow", "orange", "blue", "white", "eternal"], 671: ["", "yellow", "orange", "blue", "white"],
    676: ["", "heart", "star", "diamond", "debutante", "matron", "dandy", "lareine", "kabuki", "pharaoh"],
    492: ["", "sky"], 487: ["", "origin"], 479: ["", "heat", "wash", "frost", "fan", "mow"], 745: ["", "midnight", "dusk"],
    412: ["", "sandy", "trash"], 413: ["", "sandy", "trash"], 422: ["", "east"], 423: ["", "east"],
    585: ["", "summer", "autumn", "winter"], 586: ["", "summer", "autumn", "winter"], 386: ["", "attack", "defense", "speed"],
    550: ["", "bluestriped"], 641: ["", "therian"], 642: ["", "therian"], 645: ["", "therian"], 646: ["", "white", "black"],
    648: ["", "pirouette"], 720: ["", "unbound"], 746: ["", "school"], 800: ["", "duskmane", "dawnwings", "ultra"], 801: ["", "original"]
  };
  USUM.FORMA_SD = FORMA_SD;
  const idSD = (num) => String(USUM.nomeDe(num) || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/♀/g, "f").replace(/♂/g, "m").replace(/[^a-z0-9]/g, "");
  // imagem HOME de uma forma não regional (ou "" se não for o caso)
  // formas que não existem no HOME, com imagem feita para o canal (fica em assets/formas no overlay e no site)
  // O PMD (fotinha e sprite) tem a pasta da forma (0352/0001 = Kecleon roxo, o irmão da loja do Mystery Dungeon)
  // formas com imagem própria. Pikachu de boné (do Ash): 0008 = Boné Original (Kanto), 0011 = Boné de Unova (mesmos códigos das pastas do PMD: a foto do chat é a carinha de boné)
  const PASTA_HOME = P.pastaHOME;
  const FORMA_PROPRIA = { 352: { "0001": { nome: "Roxo", img: "assets/formas/352-roxo.png" } },
    25: { "0008": { nome: "Boné Original", img: PASTA_HOME + "10094.png" }, "0011": { nome: "Boné de Unova", img: PASTA_HOME + "10097.png" } } };
  USUM.FORMA_PROPRIA = FORMA_PROPRIA;
  USUM.urlFormaHome = (num, forma, shiny) => {
    if (forma && FORMA_PROPRIA[num] && FORMA_PROPRIA[num][forma]) return FORMA_PROPRIA[num][forma].img;
    const i = parseInt(forma, 10), nomes = FORMA_SD[num];
    if (!i || !nomes || !nomes[i] || regiaoDaForma(num, forma)) return "";
    return "https://play.pokemonshowdown.com/sprites/home" + (shiny ? "-shiny" : "") + "/" + idSD(num) + "-" + nomes[i] + ".png";
  };
  // nome da forma para mostrar (Oricorio Pom-Pom...)
  const NOME_FORMA = { pompom: "Pom-Pom", pau: "Pa'u", sensu: "Sensu", sky: "Céu", origin: "Origem", midnight: "Meia-noite", dusk: "Crepúsculo", original: "Cor Original", duskmane: "Juba Crepuscular", dawnwings: "Asas da Alvorada" };
  USUM.nomeForma = (num, forma) => { if (forma && FORMA_PROPRIA[num] && FORMA_PROPRIA[num][forma]) return FORMA_PROPRIA[num][forma].nome; const i = parseInt(forma, 10), n = (FORMA_SD[num] || [])[i]; return n ? NOME_FORMA[n] || n.charAt(0).toUpperCase() + n.slice(1) : ""; };

  /* Lista de endereços em ordem de preferência */
  const SO_NORMAL = { 25: ["0008", "0011"] };   // formas do PMD sem expressões (só Normal)
  USUM.urlsRetrato = function (p, emocao) {
    const n4 = String(p.num).padStart(4, "0");
    const caminho = n4 + (p.forma ? "/" + p.forma : "") + (p.shiny ? (p.forma ? "/0001" : "/0000/0001") : "");
    const base = n4 + (p.forma ? "/" + p.forma : "");
    const urls = [];
    // retratos feitos para o canal (que o PMD não tem, ex: carinhas do Rattata de Alola): no site, vêm da pasta do próprio site
    const raizes = [P.pastaPMD, P.pmdOnline];
    if (P.pastaPropria && USUM.RETRATOS_PROPRIOS.indexOf(base) >= 0) raizes.unshift(P.pastaPropria);
    raizes.forEach((raiz) => {
      if (emocao && emocao !== "Normal") {
        urls.push(raiz + caminho + "/" + emocao + ".png");
        (USUM.EMOCAO_PARECIDA[emocao] || []).forEach((par) => urls.push(raiz + caminho + "/" + par + ".png"));
        // forma que só tem a carinha normal (Pikachu de boné): na reação usa a expressão do Pokémon sem a forma
        if (p.forma && (SO_NORMAL[p.num] || []).includes(p.forma)) { const sem = n4 + (p.shiny ? "/0000/0001" : "");
          urls.push(raiz + sem + "/" + emocao + ".png"); (USUM.EMOCAO_PARECIDA[emocao] || []).forEach((par) => urls.push(raiz + sem + "/" + par + ".png")); }
      }
      urls.push(raiz + caminho + "/Normal.png");
      if (p.shiny && p.forma) urls.push(raiz + base + "/Normal.png");   // forma sem carinha shiny (ex: Kecleon roxo shiny): usa a da forma
    });
    // forma sem carinha no PMD (ex: Flabébé amarela): a imagem HOME certa vem antes da carinha da forma padrão
    const sd = USUM.urlFormaHome(p.num, p.forma, p.shiny);
    if (sd) urls.push(sd);
    raizes.forEach((raiz) => { if (p.shiny || p.forma) urls.push(raiz + base.split("/")[0] + "/Normal.png"); });
    urls.push(P.pastaHOME + (p.shiny ? "shiny/" : "") + USUM.homeId(p.num, p.forma) + ".png");
    return urls;
  };

  /* Cria <img> que tenta cada endereço até um funcionar */
  USUM.imgPokemon = function (p, emocao, aoCarregar) {
    if (p && p.ovo) { const o = new Image(); o.className = "ovo"; o.alt = ""; if (aoCarregar) o.onload = aoCarregar; o.src = "assets/ovo.png"; return o; }
    const urls = USUM.urlsRetrato(p, emocao);
    const img = new Image();
    let i = 0;
    img.onerror = () => { i++; if (i < urls.length) img.src = urls[i]; else img.style.visibility = "hidden"; };
    img.onload = () => {
      img.classList.toggle("home", img.src.indexOf("/home/") >= 0);
      img.classList.toggle("pmd", img.src.indexOf("/home/") < 0);
      aoCarregar && aoCarregar(img);
    };
    img.src = urls[0];
    return img;
  };

  /* Troca a emoção de uma imagem já carregada (se não existir, fica como está) */
  USUM.mudarEmocao = function (img, p, emocao) {
    if (!img.classList.contains("pmd")) return;
    const n4 = String(p.num).padStart(4, "0");
    const caminho = n4 + (p.forma ? "/" + p.forma : "") + (p.shiny ? (p.forma ? "/0001" : "/0000/0001") : "");
    const raiz = P.pastaPropria && img.src.indexOf(P.pastaPropria) >= 0 ? P.pastaPropria : img.src.indexOf("raw.githubusercontent") >= 0 ? P.pmdOnline : P.pastaPMD;
    // nem todo Pokémon tem todas as carinhas: tenta uma parecida antes de desistir
    const PARECIDA = USUM.EMOCAO_PARECIDA;
    const fila = [emocao].concat(PARECIDA[emocao] || []);
    const tentar = (i) => {
      if (i >= fila.length) return;
      const teste = new Image();
      teste.onload = () => { img.src = teste.src; };
      teste.onerror = () => tentar(i + 1);
      teste.src = raiz + caminho + "/" + fila[i] + ".png";
    };
    tentar(0);
  };

  /* Emoção a partir do texto da mensagem */
  USUM.emocaoDoTexto = function (t) {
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
  };



  /* ---------- Pokémon da memória do jogo (Citra): decifra igual ao PKHeX / CitraRNG (Gen 6 e 7) ---------- */
  const POS = [0,1,2,3,0,1,3,2,0,2,1,3,0,3,1,2,0,2,3,1,0,3,2,1,1,0,2,3,1,0,3,2,2,0,1,3,3,0,1,2,2,0,3,1,3,0,2,1,1,2,0,3,1,3,0,2,2,1,0,3,3,1,0,2,2,3,0,1,3,2,0,1,1,2,3,0,1,3,2,0,2,1,3,0,3,1,2,0,2,3,1,0,3,2,1,0];
  const BOLA_ID = { 1: "master", 2: "ultra", 3: "great", 4: "poke", 5: "safari", 6: "net", 7: "dive", 8: "nest", 9: "repeat", 10: "timer",
    11: "luxury", 12: "premier", 13: "dusk", 14: "heal", 15: "quick", 16: "cherish", 17: "fast", 18: "level", 19: "lure", 20: "heavy",
    21: "love", 22: "friend", 23: "moon", 24: "sport", 25: "dream", 26: "beast" };
  const u16 = (d, o) => d[o] | (d[o + 1] << 8), u32 = (d, o) => (d[o] | d[o + 1] << 8 | d[o + 2] << 16 | d[o + 3] << 24) >>> 0;
  USUM.decifrarPK7 = function (enc) {   // 232 bytes do Pokémon + 22 dos status de batalha, embaralhados pelo jogo
    const pv = u32(enc, 0), sv = ((pv >>> 13) & 31) % 24, x = new Uint8Array(enc.length - 8);
    const passo = (ini, fim) => { let sd = pv; for (let i = ini; i < fim; i += 2) { sd = (Math.imul(sd, 0x41C64E6D) + 0x6073) >>> 0; const k = sd >>> 16; x[i - 8] = enc[i] ^ (k & 0xFF); x[i - 7] = enc[i + 1] ^ (k >>> 8); } };
    passo(8, 232); if (enc.length > 232) passo(232, enc.length);
    const out = new Uint8Array(enc.length); out.set(enc.subarray(0, 8), 0);
    for (let b = 0; b < 4; b++) { const st = 56 * POS[b + sv * 4]; out.set(x.subarray(st, st + 56), 8 + b * 56); }
    out.set(x.subarray(224), 232);
    return out;
  };
  // problema de status (igual aos jogos): dormindo, envenenado, queimado, congelado, paralisado
  // Gen 7 guarda o status como número: 1 paralisado, 2 dormindo, 3 congelado, 4 queimado, 5 envenenado (6 = muito envenenado)
  const statusDe = (st) => ({ 1: "paralisado", 2: "dormindo", 3: "congelado", 4: "queimado", 5: "envenenado", 6: "envenenado" }[st & 0xFF] || "");
  USUM.lerPK7 = function (d) {
    const especie = u16(d, 8);
    if (!especie || especie > 807) return null;
    let soma = 0; for (let i = 8; i < 0xE8; i += 2) soma = (soma + u16(d, i)) & 0xFFFF;
    if (soma !== u16(d, 6)) return null;                       // dado inválido ou lugar vazio
    const pid = u32(d, 0x18), tid = u16(d, 0xC), sid = u16(d, 0xE), iv = u32(d, 0x74);
    const ovo = !!(iv & 0x40000000), temApelido = !!(iv & 0x80000000);
    const forma = d[0x1D] >> 3;
    let apelido = ""; for (let i = 0x40; i < 0x40 + 24; i += 2) { const c = u16(d, i); if (!c) break; apelido += String.fromCharCode(c); }
    const hpAtual = d.length > 0xF3 ? u16(d, 0xF0) : 0, hpMax = d.length > 0xF3 ? u16(d, 0xF2) : 0;
    return { especie, forma, ec: u32(d, 0), ovo, shiny: ((pid >>> 16) ^ (pid & 0xFFFF) ^ tid ^ sid) < 16, bola: BOLA_ID[d[0xDC]] || "poke",
      apelido: temApelido ? apelido.replace(/[\uE000-\uF8FF]/g, "").trim() : "", nivel: d.length > 0xEC ? d[0xEC] : 0, hpAtual, hpMax,
      ivs: [iv & 31, (iv >>> 5) & 31, (iv >>> 10) & 31, (iv >>> 20) & 31, (iv >>> 25) & 31, (iv >>> 15) & 31],   // PS, Atq, Def, AtqE, DefE, Vel
      natureza: d[0x1C] % 25, status: statusDe(d.length > 0xEB ? u32(d, 0xE8) : 0) };
  };
  USUM.hexParaBytes = (h) => { const b = new Uint8Array(h.length / 2); for (let i = 0; i < b.length; i++) b[i] = parseInt(h.substr(i * 2, 2), 16); return b; };
  // tudo do Pokémon para o !info (menos o PID): status, IVs, EVs, golpes, habilidade, item, treinador original, TID...
  USUM.infoPK7 = function (d) {
    const k = USUM.lerPK7(d); if (!k) return null;
    const I = window.USUM_INFO || {}, nomeDe = (lista, i) => ((I[lista] || [])[i]) || "";
    const txt16 = (o, n) => { let t = ""; for (let i = 0; i < n; i++) { const c = u16(d, o + i * 2); if (!c) break; t += String.fromCharCode(c); } return t.replace(/[\uE000-\uF8FF]/g, "").trim(); };
    const tid = u16(d, 0xC), sid = u16(d, 0xE), handler = d[0x93];
    const ev = [d[0x1E], d[0x1F], d[0x20], d[0x22], d[0x23], d[0x21]];          // PS, Atq, Def, AtqE, DefE, Vel
    const st = d.length > 0xFD ? [u16(d, 0xF2), u16(d, 0xF4), u16(d, 0xF6), u16(d, 0xFA), u16(d, 0xFC), u16(d, 0xF8)] : [];
    const iv = k.ivs, hp = Math.floor(((iv[0] & 1) + (iv[1] & 1) * 2 + (iv[2] & 1) * 4 + (iv[5] & 1) * 8 + (iv[3] & 1) * 16 + (iv[4] & 1) * 32) * 15 / 63);
    return Object.assign(k, {
      genero: (d[0x1D] >> 1) & 3,                                        // 0 macho, 1 fêmea, 2 sem gênero
      habilidade: nomeDe("habilidades", d[0x14]), habOculta: d[0x15] === 4,
      item: d[0x0A] | (d[0x0B] << 8) ? nomeDe("itens", u16(d, 0x0A)) : "",
      golpes: [0, 1, 2, 3].map((i) => ({ nome: nomeDe("golpes", u16(d, 0x5A + i * 2)), pp: d[0x62 + i] })).filter((g) => g.nome && g.nome !== "None"),
      evs: ev, stats: st, exp: u32(d, 0x10),
      ot: txt16(0xB0, 12), tid7: String(((sid << 16 | tid) >>> 0) % 1000000).padStart(6, "0"), tid, sid,
      amizade: handler ? d[0xA2] : d[0xCA], nivelEncontro: d[0xDD] & 0x7F,
      poderOculto: nomeDe("poderOculto", hp)
    });
  };
})();
