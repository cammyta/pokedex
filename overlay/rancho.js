/* Rancho Pokéfriends: itens que caem nas capturas, pedras de evolução, itens de forma,
   forja (Pokébolas), horta (Apricorns), pesca e a casinha com móveis.
   Tudo fica em usum_rancho = { login: { it: {item: qtd}, fj: [aço, fogo], hf: [água, grama],
     hz: [ {s: cor, t: plantou_ms} | 0, x3 ], vr: 0|1|2 (vara), mv: [móveis], pe: última pesca, nm: nome } }
   Comandos (chat): !itens · !usar <item> · !forja <pokémon aço> <pokémon fogo> · !forjar <bola> [vezes]
   !horta <pokémon água> <pokémon grama> · !plantar <cor> · !colher · !pescar · !fazer <móvel> · !rancho */
(function () {
  window.USUM = window.USUM || {};
  const S = () => USUM.selvagens;
  const CFG = Object.assign({ dojoMinutos: 60, dojoEV: 24, chanceDrop: 0.25, dropsRaid: 3, minutosEstagio: 15, pescaMinutos: 3, canteiros: 3, ovoMinutos: 20, chocarMinutos: 30, maxOvos: 6,
    bonusForca: 0.4, amizadeBorda: 60, pedreiraMinutos: 8, apiarioMinutos: 30, chanceHiperMel: 0.04, chanceMelFalha: 0.35 }, (window.USUM_CONFIG || {}).rancho);
  // leitura em lote: enquanto um cálculo só de leitura roda (ex: montar os dados do site), cada chave é lida (JSON.parse) uma vez só.
  // Antes a caixa inteira (~340 KB) era relida dezenas de vezes por rodada e isso pesava o PC.
  window.USUM_emLote = window.USUM_emLote || ((fn) => { if (window.__usumLote) return fn(); window.__usumLote = new Map(); try { return fn(); } finally { window.__usumLote = null; } });
  const ler = (k, p) => { const c = window.__usumLote; if (c && c.has(k)) return c.get(k) || p;
    let v = null; try { v = JSON.parse(localStorage.getItem(k) || "null"); } catch (e) {} if (c) c.set(k, v); return v || p; };
  const gravar = (k, v) => { if (window.__usumLote) window.__usumLote.delete(k); localStorage.setItem(k, JSON.stringify(v)); };
  const SPR = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/";
  const PASTA = /github\.io$|^file:.*pokedex-site/.test(location.hostname || location.href) ? "assets/rancho/" : "pokedex-site/assets/rancho/";
  const LOCAIS = { essencia: "brilho.png", mel: "mel.png", "hiper-mel": "hiper-mel.png", tm: "tm.png", "slot-golpe": "slot-golpe.png", "tm-escolha": "tm.png", hm: "tm.png" };
  const urlItem = (id) => LOCAIS[id] ? PASTA + LOCAIS[id] : SPR + id + ".png";

  /* ---------- itens ---------- */
  // c: mat (material) · pedra · troca (item de evolução por troca) · forma (muda a forma) | p: peso no sorteio | t: tipos que deixam cair mais
  const ITENS = {
    // Essência: vem de capturar (1, shiny 3, lendário 5) e de soltar Pokémon (2 cada, shiny 5). Toda Pokébola forjada gasta essência.
    "essencia": { n: "Essência", c: "mat", p: 0, t: [] },
    // Mel: vem do apiário (Cutiefly, Ribombee, Combee, Vespiquen). !mel chama um selvagem; !hipermel tem 10% de última forma e 0,1% de lendário
    "mel": { n: "Mel", c: "mel", p: 0, t: [] },
    "hiper-mel": { n: "Hiper Mel", c: "mel", p: 0, t: [] },
    // TM Aleatória: troca um golpe do Pokémon por outro aleatório que ele aprende. Slot de Golpe: dá um 2º golpe (aleatório). Os dois saem da forja
    "tm": { n: "TM Aleatória", c: "tm", p: 0, t: [] },
    "slot-golpe": { n: "Slot de Golpe", c: "tm", p: 0, t: [] },
    "tm-escolha": { n: "TM", c: "tm", p: 0, t: [] },     // ensina o golpe que você escolher (!ensinar). Loja do Camaleão Online ou !comprartm
    "hm": { n: "HM", c: "tm", p: 0, t: [] },             // só golpes de HM (Surf, Fly, Strength, Cut, Waterfall, Dive, Rock Smash...)
    // itens de segurar: o Pokémon que segura dá +20% de dano na Raid com golpes do tipo do item (forja, receita cara)
    "charcoal": { n: "Carvão", c: "held", p: 0, t: [], tp: "fire" },
    "mystic-water": { n: "Água Mística", c: "held", p: 0, t: [], tp: "water" },
    "miracle-seed": { n: "Semente Milagrosa", c: "held", p: 0, t: [], tp: "grass" },
    "magnet": { n: "Ímã", c: "held", p: 0, t: [], tp: "electric" },
    "never-melt-ice": { n: "Gelo Eterno", c: "held", p: 0, t: [], tp: "ice" },
    "black-belt": { n: "Faixa Preta", c: "held", p: 0, t: [], tp: "fighting" },
    "poison-barb": { n: "Ferrão Venenoso", c: "held", p: 0, t: [], tp: "poison" },
    "soft-sand": { n: "Areia Macia", c: "held", p: 0, t: [], tp: "ground" },
    "sharp-beak": { n: "Bico Afiado", c: "held", p: 0, t: [], tp: "flying" },
    "twisted-spoon": { n: "Colher Torta", c: "held", p: 0, t: [], tp: "psychic" },
    "silver-powder": { n: "Pó Prateado", c: "held", p: 0, t: [], tp: "bug" },
    "rock-incense": { n: "Incenso de Pedra", c: "held", p: 0, t: [], tp: "rock" },
    "spell-tag": { n: "Selo Maldito", c: "held", p: 0, t: [], tp: "ghost" },
    "dragon-fang": { n: "Presa de Dragão", c: "held", p: 0, t: [], tp: "dragon" },
    "black-glasses": { n: "Óculos Escuros", c: "held", p: 0, t: [], tp: "dark" },
    "iron-plate": { n: "Placa de Ferro", c: "held", p: 0, t: [], tp: "steel" },
    "pixie-plate": { n: "Placa Fada", c: "held", p: 0, t: [], tp: "fairy" },
    "silk-scarf": { n: "Lenço de Seda", c: "held", p: 0, t: [], tp: "normal" },
    "red-apricorn": { n: "Apricorn Vermelho", c: "mat", p: 10, t: ["fire", "fighting"] },
    "blue-apricorn": { n: "Apricorn Azul", c: "mat", p: 10, t: ["water", "ice"] },
    "yellow-apricorn": { n: "Apricorn Amarelo", c: "mat", p: 10, t: ["electric", "ground"] },
    "green-apricorn": { n: "Apricorn Verde", c: "mat", p: 10, t: ["grass", "bug"] },
    "pink-apricorn": { n: "Apricorn Rosa", c: "mat", p: 10, t: ["fairy", "psychic"] },
    "white-apricorn": { n: "Apricorn Branco", c: "mat", p: 10, t: ["normal", "flying"] },
    "black-apricorn": { n: "Apricorn Preto", c: "mat", p: 10, t: ["dark", "ghost", "poison"] },
    "hard-stone": { n: "Minério", c: "mat", p: 12, t: ["rock", "steel", "ground"] },
    "stardust": { n: "Pó Estelar", c: "mat", p: 4, t: ["psychic", "fairy", "dragon"] },
    "star-piece": { n: "Pedaço de Estrela", c: "mat", p: 0.6, t: ["psychic", "fairy", "dragon"] },
    "fire-stone": { n: "Pedra do Fogo", c: "pedra", p: 2.2, t: ["fire"] },
    "water-stone": { n: "Pedra da Água", c: "pedra", p: 2.2, t: ["water"] },
    "thunder-stone": { n: "Pedra do Trovão", c: "pedra", p: 2.2, t: ["electric"] },
    "leaf-stone": { n: "Pedra da Folha", c: "pedra", p: 2.2, t: ["grass"] },
    "moon-stone": { n: "Pedra da Lua", c: "pedra", p: 2, t: ["fairy", "normal"] },
    "sun-stone": { n: "Pedra do Sol", c: "pedra", p: 2, t: ["grass", "fire"] },
    "shiny-stone": { n: "Pedra Brilhante", c: "pedra", p: 1.4, t: ["fairy"] },
    "dusk-stone": { n: "Pedra do Anoitecer", c: "pedra", p: 1.4, t: ["dark", "ghost"] },
    "dawn-stone": { n: "Pedra da Alvorada", c: "pedra", p: 1.4, t: ["psychic"] },
    "ice-stone": { n: "Pedra do Gelo", c: "pedra", p: 2, t: ["ice"] },
    "metal-coat": { n: "Revestimento Metálico", c: "troca", p: 0, t: ["steel"] },   // só sai da pedreira (mineração)
    "kings-rock": { n: "Pedra do Rei", c: "troca", p: 0.7, t: ["water"] },
    "dragon-scale": { n: "Escama de Dragão", c: "troca", p: 0.6, t: ["dragon"] },
    "up-grade": { n: "Up-Grade", c: "troca", p: 0.5, t: ["normal"] },
    "dubious-disc": { n: "Disco Duvidoso", c: "troca", p: 0.4, t: ["normal"] },
    "electirizer": { n: "Eletrizador", c: "troca", p: 0.6, t: ["electric"] },
    "magmarizer": { n: "Magmarizador", c: "troca", p: 0.6, t: ["fire"] },
    "protector": { n: "Protetor", c: "troca", p: 0.6, t: ["rock", "ground"] },
    "reaper-cloth": { n: "Manto Ceifador", c: "troca", p: 0.6, t: ["ghost"] },
    "prism-scale": { n: "Escama Prisma", c: "troca", p: 0.6, t: ["water"] },
    "deep-sea-tooth": { n: "Dente Abissal", c: "troca", p: 0.5, t: ["water"] },
    "deep-sea-scale": { n: "Escama Abissal", c: "troca", p: 0.5, t: ["water"] },
    "razor-claw": { n: "Garra Afiada", c: "troca", p: 0.6, t: ["dark", "ice"] },
    "razor-fang": { n: "Presa Afiada", c: "troca", p: 0.6, t: ["ground", "flying"] },
    "oval-stone": { n: "Pedra Oval", c: "troca", p: 0.7, t: ["normal"] },
    "sachet": { n: "Sachê", c: "troca", p: 0.5, t: ["fairy"] },
    "whipped-dream": { n: "Chantilly", c: "troca", p: 0.5, t: ["fairy"] },
    "linking-cord": { n: "Cordão de Troca", c: "troca", p: 1, t: ["fighting", "rock", "ghost", "psychic"] },
    "gracidea": { n: "Gracídea", c: "forma", p: 0.3, t: ["grass"], chave: 1 },
    "red-nectar": { n: "Néctar Vermelho", c: "forma", p: 0.4, t: ["fire"] },
    "yellow-nectar": { n: "Néctar Amarelo", c: "forma", p: 0.4, t: ["electric"] },
    "pink-nectar": { n: "Néctar Rosa", c: "forma", p: 0.4, t: ["psychic"] },
    "purple-nectar": { n: "Néctar Roxo", c: "forma", p: 0.4, t: ["ghost"] },
    "rotom-catalog": { n: "Catálogo Rotom", c: "forma", p: 0.3, t: ["electric", "ghost"], chave: 1 },
    "griseous-orb": { n: "Orbe Grisalho", c: "forma", p: 0.15, t: ["dragon", "ghost"], chave: 1 },
    "reveal-glass": { n: "Espelho da Verdade", c: "forma", p: 0.15, t: ["flying", "ground"], chave: 1 },
    "prison-bottle": { n: "Garrafa Prisão", c: "forma", p: 0.15, t: ["psychic"], chave: 1 }
  };
  const CORES = { vermelho: "red", azul: "blue", amarelo: "yellow", verde: "green", rosa: "pink", branco: "white", preto: "black",
    red: "red", blue: "blue", yellow: "yellow", green: "green", pink: "pink", white: "white", black: "black" };

  /* ---------- evoluções que precisam de item (alvo -> item) ---------- */
  const PEDE = {};
  const pede = (item, nums) => nums.forEach((n) => (PEDE[n] = item));
  pede("fire-stone", [59, 136]); pede("water-stone", [62, 91, 121, 134, 272]); pede("thunder-stone", [26, 135, 604]);
  pede("leaf-stone", [45, 71, 103, 275, 470]); pede("moon-stone", [31, 34, 36, 40, 301, 518]); pede("sun-stone", [182, 192, 547, 549]);
  pede("shiny-stone", [407, 468, 573, 671]); pede("dusk-stone", [429, 430, 609]); pede("dawn-stone", [475, 478]); pede("ice-stone", [471]);
  pede("metal-coat", [208, 212, 462]);   // Magnezone: Revestimento Metálico
  pede("kings-rock", [186, 199]); pede("dragon-scale", [230]); pede("up-grade", [233]); pede("dubious-disc", [474]);
  pede("electirizer", [466]); pede("magmarizer", [467]); pede("protector", [464]); pede("reaper-cloth", [477]); pede("prism-scale", [350]);
  pede("deep-sea-tooth", [367]); pede("deep-sea-scale", [368]); pede("razor-claw", [461]); pede("razor-fang", [472]); pede("oval-stone", [113]);
  pede("sachet", [683]); pede("whipped-dream", [685]); pede("linking-cord", [65, 68, 76, 94, 526, 534, 589, 617, 709, 711]);
  // evoluções de cada espécie (pai: [filhos]), para o botão de evoluir do site
  const EVO_FILHOS = {"1":[2],"2":[3],"4":[5],"5":[6],"7":[8],"8":[9],"10":[11],"11":[12],"13":[14],"14":[15],"16":[17],"17":[18],"19":[20],"21":[22],"23":[24],"25":[26],"27":[28],"29":[30],"30":[31],"32":[33],"33":[34],"35":[36],"37":[38],"39":[40],"41":[42],"42":[169],"43":[44],"44":[45,182],"46":[47],"48":[49],"50":[51],"52":[53],"54":[55],"56":[57],"58":[59],"60":[61],"61":[62,186],"63":[64],"64":[65],"66":[67],"67":[68],"69":[70],"70":[71],"72":[73],"74":[75],"75":[76],"77":[78],"79":[80,199],"81":[82],"82":[462],"84":[85],"86":[87],"88":[89],"90":[91],"92":[93],"93":[94],"95":[208],"96":[97],"98":[99],"100":[101],"102":[103],"104":[105],"108":[463],"109":[110],"111":[112],"112":[464],"113":[242],"114":[465],"116":[117],"117":[230],"118":[119],"120":[121],"123":[212],"125":[466],"126":[467],"129":[130],"133":[134,135,136,196,197,470,471,700],"137":[233],"138":[139],"140":[141],"147":[148],"148":[149],"152":[153],"153":[154],"155":[156],"156":[157],"158":[159],"159":[160],"161":[162],"163":[164],"165":[166],"167":[168],"170":[171],"172":[25],"173":[35],"174":[39],"175":[176],"176":[468],"177":[178],"179":[180],"180":[181],"183":[184],"187":[188],"188":[189],"190":[424],"191":[192],"193":[469],"194":[195],"198":[430],"200":[429],"204":[205],"207":[472],"209":[210],"215":[461],"216":[217],"218":[219],"220":[221],"221":[473],"223":[224],"228":[229],"231":[232],"233":[474],"236":[106,107,237],"238":[124],"239":[125],"240":[126],"246":[247],"247":[248],"252":[253],"253":[254],"255":[256],"256":[257],"258":[259],"259":[260],"261":[262],"263":[264],"265":[266,268],"266":[267],"268":[269],"270":[271],"271":[272],"273":[274],"274":[275],"276":[277],"278":[279],"280":[281],"281":[282,475],"283":[284],"285":[286],"287":[288],"288":[289],"290":[291,292],"293":[294],"294":[295],"296":[297],"298":[183],"299":[476],"300":[301],"304":[305],"305":[306],"307":[308],"309":[310],"315":[407],"316":[317],"318":[319],"320":[321],"322":[323],"325":[326],"328":[329],"329":[330],"331":[332],"333":[334],"339":[340],"341":[342],"343":[344],"345":[346],"347":[348],"349":[350],"353":[354],"355":[356],"356":[477],"360":[202],"361":[362,478],"363":[364],"364":[365],"366":[367,368],"371":[372],"372":[373],"374":[375],"375":[376],"387":[388],"388":[389],"390":[391],"391":[392],"393":[394],"394":[395],"396":[397],"397":[398],"399":[400],"401":[402],"403":[404],"404":[405],"406":[315],"408":[409],"410":[411],"412":[413,414],"415":[416],"418":[419],"420":[421],"422":[423],"425":[426],"427":[428],"431":[432],"433":[358],"434":[435],"436":[437],"438":[185],"439":[122],"440":[113],"443":[444],"444":[445],"446":[143],"447":[448],"449":[450],"451":[452],"453":[454],"456":[457],"458":[226],"459":[460],"495":[496],"496":[497],"498":[499],"499":[500],"501":[502],"502":[503],"504":[505],"506":[507],"507":[508],"509":[510],"511":[512],"513":[514],"515":[516],"517":[518],"519":[520],"520":[521],"522":[523],"524":[525],"525":[526],"527":[528],"529":[530],"532":[533],"533":[534],"535":[536],"536":[537],"540":[541],"541":[542],"543":[544],"544":[545],"546":[547],"548":[549],"551":[552],"552":[553],"554":[555],"557":[558],"559":[560],"562":[563],"564":[565],"566":[567],"568":[569],"570":[571],"572":[573],"574":[575],"575":[576],"577":[578],"578":[579],"580":[581],"582":[583],"583":[584],"585":[586],"588":[589],"590":[591],"592":[593],"595":[596],"597":[598],"599":[600],"600":[601],"602":[603],"603":[604],"605":[606],"607":[608],"608":[609],"610":[611],"611":[612],"613":[614],"616":[617],"619":[620],"622":[623],"624":[625],"627":[628],"629":[630],"633":[634],"634":[635],"636":[637],"650":[651],"651":[652],"653":[654],"654":[655],"656":[657],"657":[658],"659":[660],"661":[662],"662":[663],"664":[665],"665":[666],"667":[668],"669":[670],"670":[671],"672":[673],"674":[675],"677":[678],"679":[680],"680":[681],"682":[683],"684":[685],"686":[687],"688":[689],"690":[691],"692":[693],"694":[695],"696":[697],"698":[699],"704":[705],"705":[706],"708":[709],"710":[711],"712":[713],"714":[715],"722":[723],"723":[724],"725":[726],"726":[727],"728":[729],"729":[730],"731":[732],"732":[733],"734":[735],"736":[737],"737":[738],"739":[740],"742":[743],"744":[745],"747":[748],"749":[750],"751":[752],"753":[754],"755":[756],"757":[758],"759":[760],"761":[762],"762":[763],"767":[768],"769":[770],"772":[773],"782":[783],"783":[784],"789":[790],"790":[791,792],"803":[804]};
  // quem evolui com item: [de, para, item] (para o guia do site e o !evostatus)
  const EVO_ITENS = [[281, 475, "dawn-stone"], [361, 478, "dawn-stone"], [366, 368, "deep-sea-scale"], [366, 367, "deep-sea-tooth"], [117, 230, "dragon-scale"], [233, 474, "dubious-disc"], [200, 429, "dusk-stone"], [198, 430, "dusk-stone"], [608, 609, "dusk-stone"], [125, 466, "electirizer"], [58, 59, "fire-stone"], [133, 136, "fire-stone"], [27, 28, "ice-stone"], [37, 38, "ice-stone"], [133, 471, "ice-stone"], [61, 186, "kings-rock"], [79, 199, "kings-rock"], [44, 45, "leaf-stone"], [70, 71, "leaf-stone"], [102, 103, "leaf-stone"], [274, 275, "leaf-stone"], [133, 470, "leaf-stone"], [64, 65, "linking-cord"], [67, 68, "linking-cord"], [75, 76, "linking-cord"], [93, 94, "linking-cord"], [525, 526, "linking-cord"], [533, 534, "linking-cord"], [588, 589, "linking-cord"], [616, 617, "linking-cord"], [708, 709, "linking-cord"], [710, 711, "linking-cord"], [126, 467, "magmarizer"], [95, 208, "metal-coat"], [123, 212, "metal-coat"], [82, 462, "metal-coat"], [30, 31, "moon-stone"], [33, 34, "moon-stone"], [35, 36, "moon-stone"], [39, 40, "moon-stone"], [300, 301, "moon-stone"], [517, 518, "moon-stone"], [440, 113, "oval-stone"], [349, 350, "prism-scale"], [112, 464, "protector"], [215, 461, "razor-claw"], [207, 472, "razor-fang"], [356, 477, "reaper-cloth"], [682, 683, "sachet"], [315, 407, "shiny-stone"], [176, 468, "shiny-stone"], [572, 573, "shiny-stone"], [670, 671, "shiny-stone"], [44, 182, "sun-stone"], [191, 192, "sun-stone"], [546, 547, "sun-stone"], [548, 549, "sun-stone"], [25, 26, "thunder-stone"], [133, 135, "thunder-stone"], [603, 604, "thunder-stone"], [137, 233, "up-grade"], [61, 62, "water-stone"], [90, 91, "water-stone"], [120, 121, "water-stone"], [133, 134, "water-stone"], [271, 272, "water-stone"], [684, 685, "whipped-dream"]];
  const NOME_TIPO_PT = { normal: "Normal", fire: "Fogo", water: "Água", grass: "Planta", electric: "Elétrico", ice: "Gelo", fighting: "Lutador", poison: "Venenoso", ground: "Terra", flying: "Voador", psychic: "Psíquico", bug: "Inseto", rock: "Pedra", ghost: "Fantasma", dragon: "Dragão", dark: "Sombrio", steel: "Aço", fairy: "Fada" };
  // onde achar um item de evolução
  function ondeAchar(id, curto) {
    const it = ITENS[id]; if (!it) return "";
    const tipos = (it.t || []).map((t) => NOME_TIPO_PT[t] || t).join(" ou ");
    if (curto) return id === "metal-coat" ? "pedreira" : `capture tipo ${tipos}${it.c === "pedra" ? " ou pedreira" : ""}`;
    if (id === "metal-coat") return "só na pedreira (deixe um Pokémon minerando no rancho)";
    if (it.c === "pedra") return `capturando Pokémon do tipo ${tipos} (mais chance) ou na pedreira do rancho`;
    return `capturando Pokémon do tipo ${tipos}`;
  }
  function itemParaEvoluir(alvo) {
    const alola = USUM.formaRegional && USUM.formaRegional(alvo);
    if (alvo === 38) return alola ? "ice-stone" : "fire-stone";     // Ninetales de Alola: Pedra do Gelo
    if (alvo === 28) return alola ? "ice-stone" : "";               // Sandslash de Alola: Pedra do Gelo
    return PEDE[alvo] || "";
  }

  /* ---------- tipos (com as formas de Alola) ---------- */
  const T_ALOLA = { 19: ["dark", "normal"], 20: ["dark", "normal"], 26: ["electric", "psychic"], 27: ["ice", "steel"], 28: ["ice", "steel"], 37: ["ice"],
    38: ["ice", "fairy"], 50: ["ground", "steel"], 51: ["ground", "steel"], 52: ["dark"], 53: ["dark"], 74: ["rock", "electric"], 75: ["rock", "electric"],
    76: ["rock", "electric"], 88: ["poison", "dark"], 89: ["poison", "dark"], 103: ["grass", "dragon"], 105: ["fire", "ghost"] };
  let porNum = null;
  function tiposDe(num) {
    if (T_ALOLA[num] && USUM.formaRegional && USUM.formaRegional(num)) return T_ALOLA[num];
    if (!porNum) { porNum = {}; Object.entries(window.USUM_TIPOS || {}).forEach(([t, l]) => l.forEach((n) => (porNum[n] = porNum[n] || []).push(t))); }
    return porNum[num] || [];
  }
  const temTipo = (num, t) => [].concat(t).some((x) => tiposDe(num).includes(x));
  // forja: 1º ajudante de Aço, Terra ou Pedra + 2º de Fogo · horta: Água + Grama · pedreira: Pedra ou Terra
  const PARES = { forja: [["steel", "ground", "rock"], ["fire"]], horta: [["water"], ["grass"]] };
  const TIPOS_PEDREIRA = ["rock", "ground"];

  /* ---------- dados ---------- */
  function rancho(login) { return (ler("usum_rancho", {})[login]) || {}; }
  function mudarR(login, fn) {
    const todos = ler("usum_rancho", {}), r = todos[login] || (todos[login] = {});
    r.it = r.it || {}; const v = fn(r); gravar("usum_rancho", todos); return v;
  }
  const qtd = (login, id) => ((rancho(login).it || {})[id]) || 0;
  /* ---------- Horda (Black e White): carteira própria (₽ da Horda) e Pokébolas de Horda, separadas das bolas da grama.
     Ficam nos itens do rancho (horda-din, horda-b-<bola>, horda-eq-<bola>): o servidor leva para o Camaleão Online, onde a
     pessoa compra (na loja da cidade, bem mais barato) e escolhe qual bola fica equipada na Horda. */
  const BOLAS_HORDA = { "poke-ball": { n: "Poké Ball", p: 5, x: 1 }, "great-ball": { n: "Great Ball", p: 15, x: 1.5 }, "ultra-ball": { n: "Ultra Ball", p: 30, x: 2 },
    "quick-ball": { n: "Quick Ball", p: 20, x: 1, quick: 1 }, "dusk-ball": { n: "Dusk Ball", p: 20, x: 1, dusk: 1 }, "net-ball": { n: "Net Ball", p: 20, x: 1, net: 1 },
    "dream-ball": { n: "Dream Ball", p: 20, x: 1, dream: 1 } };
  function hordaCarteira(login) {
    const it = rancho(login).it || {}, bolas = {}; let eq = "";
    for (const id in BOLAS_HORDA) { bolas[id] = it["horda-b-" + id] || 0; if (it["horda-eq-" + id]) eq = id; }
    return { din: it["horda-din"] || 0, bolas, eq };
  }
  const hordaGanhar = (login, n) => { n = Math.round(n); if (n > 0) dar(login, "horda-din", n); };
  function hordaEquipar(login, id) { if (!BOLAS_HORDA[id]) return false; mudarR(login, (r) => { for (const k in BOLAS_HORDA) delete r.it["horda-eq-" + k]; r.it["horda-eq-" + id] = 1; }); return true; }
  // a bola que vai ser usada na Horda: a equipada (se ainda tem) ou "" = Poké Ball grátis (chance menor)
  function hordaBolaDaVez(login) { const c = hordaCarteira(login); return c.eq && c.bolas[c.eq] > 0 ? c.eq : ""; }
  const hordaGastar = (login, id) => { if (id && qtd(login, "horda-b-" + id) > 0) dar(login, "horda-b-" + id, -1); };
  const PRECO_TM = { "tm-escolha": 80, hm: 40 };   // em ₽ da Horda (!comprartm / !comprarhm). Na loja do Camaleão Online: TM 3.000 ₽, HM 1.500 ₽
  function hordaComprar(login, id, q) {
    const B = BOLAS_HORDA[id]; q = Math.max(1, Math.min(50, q | 0)); if (!B) return { erro: "bola" };
    const custo = B.p * q; if (qtd(login, "horda-din") < custo) return { erro: "dinheiro", custo, tem: qtd(login, "horda-din") };
    dar(login, "horda-din", -custo); dar(login, "horda-b-" + id, q); return { ok: 1, custo, q };
  }
  const acharBolaHorda = (t) => { const a = limpa(t).replace(/ ?ball$/, "").replace(/ /g, ""); return Object.keys(BOLAS_HORDA).find((k) => k.replace("-ball", "") === a || limpa(BOLAS_HORDA[k].n).replace(/ /g, "").startsWith(a)) || ""; };
  function dar(login, id, n) { return mudarR(login, (r) => { r.it[id] = Math.max(0, (r.it[id] || 0) + n); if (!r.it[id]) delete r.it[id]; return r.it[id] || 0; }); }
  const temTudo = (login, custo) => Object.entries(custo).every(([id, n]) => qtd(login, id) >= n);
  function gastar(login, custo) { mudarR(login, (r) => Object.entries(custo).forEach(([id, n]) => { r.it[id] = (r.it[id] || 0) - n; if (r.it[id] <= 0) delete r.it[id]; })); }
  const faltaDe = (login, custo) => Object.entries(custo).filter(([id, n]) => qtd(login, id) < n).map(([id, n]) => `${n - qtd(login, id)} ${ITENS[id] ? ITENS[id].n : id}`);

  /* ---------- sorteio de item na captura ---------- */
  function sortearItem(num) {
    const tps = tiposDe(num), lista = [];
    let total = 0;
    Object.entries(ITENS).forEach(([id, x]) => {
      if (!x.p) return;
      let w = x.p;
      if (x.t.some((t) => tps.includes(t))) w *= 4;
      // a própria espécie evolui com esse item (pegou um Eevee -> pedras do Eevee aparecem mais)
      if ((S().evolucoes(num) || []).some((f) => itemParaEvoluir(f) === id)) w *= 6;
      if (/nectar$/.test(id) && num === 741) w *= 25;
      if (id === "gracidea" && num === 492) w *= 40;
      if (id === "rotom-catalog" && num === 479) w *= 40;
      if (id === "griseous-orb" && num === 487) w *= 40;
      if (id === "reveal-glass" && [641, 642, 645].includes(num)) w *= 40;
      if (id === "prison-bottle" && num === 720) w *= 40;
      lista.push([id, w]); total += w;
    });
    let r = Math.random() * total;
    for (const [id, w] of lista) { if ((r -= w) <= 0) return id; }
    return "hard-stone";
  }
  // chamado pelo encontro.html quando alguém captura (uma tela só)
  function aoCapturar(pegaram, p) {
    const ganhos = [];
    if (RANCHO_NO_JOGO) return ganhos;   // o rancho agora mora no Camaleão Online: a live não dá mais itens
    const ess = p.lendario ? 5 : p.shiny ? 3 : 1;
    pegaram.forEach((u) => mudarR(u.login, (r) => { r.nm = u.nome; r.it.essencia = (r.it.essencia || 0) + ess; if (p.shiny) r.sh = (r.sh || 0) + 1; }));
    if (p.shiny) pegaram.forEach((u) => { try { checarBolhas(u.login, u.nome); } catch (e) {} });
    pegaram.forEach((u) => {
      const garantido = p.lendario || p.shiny;
      // Raid: sempre cai bastante coisa. Lendário/shiny: 2. Normal: às vezes 1
      const rolagens = p.raid ? CFG.dropsRaid : garantido ? 2 : Math.random() < CFG.chanceDrop ? 1 : 0;
      for (let i = 0; i < rolagens; i++) {
        const id = sortearItem(p.num), n = ITENS[id].c === "mat" && id !== "star-piece" ? 1 + (Math.random() < 0.35 ? 1 : 0) : 1;
        mudarR(u.login, (r) => { r.nm = u.nome; r.it[id] = (r.it[id] || 0) + n; });
        ganhos.push({ login: u.login, nome: u.nome, id, n });
      }
    });
    ganhos.forEach((g, i) => setTimeout(() => publicar(g.id, `🎒 <b>${esc(g.nome)}</b> achou ${g.n > 1 ? g.n + "× " : ""}<b>${esc(ITENS[g.id].n)}</b> perto do ${esc(p.nome)}!` + dica(g.id), g.login), 1400 + i * 900));
    return ganhos;
  }
  function dica(id) {
    const c = ITENS[id].c;
    if (c === "pedra" || c === "troca") return ` <small>é usada sozinha quando seu parceiro evoluir com ela</small>`;
    if (c === "forma") return ` <small>muda a forma: <b>!usar ${esc(apelidoItem(id))}</b></small>`;
    return "";
  }
  const apelidoItem = (id) => ITENS[id].n.toLowerCase().replace(/^(pedra d[oa]s? |pedra )/, "pedra ");

  /* ---------- nomes digitados -> item ---------- */
  const limpa = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  function acharItem(txt, filtro) {
    const q = limpa(txt).replace(/\b(pedra|stone|da|do|de|das|dos|o|a)\b/g, " ").replace(/\s+/g, " ").trim();
    if (!q) return null;
    const ids = Object.keys(ITENS).filter((id) => !filtro || filtro(id));
    const nomes = (id) => [limpa(ITENS[id].n).replace(/\b(pedra|da|do|de)\b/g, " ").replace(/\s+/g, " ").trim(), id.replace(/-/g, " "), id.replace(/-(stone|apricorn)$/, "").replace(/-/g, " ")];
    return ids.find((id) => nomes(id).some((n) => n === q)) || ids.find((id) => nomes(id).some((n) => n.startsWith(q) || q.startsWith(n))) ||
      ids.find((id) => nomes(id).some((n) => n.includes(q)));
  }

  /* ---------- formas por item ---------- */
  const FORMA_ITEM = {
    "red-nectar": [741, 0], "yellow-nectar": [741, 1], "pink-nectar": [741, 2], "purple-nectar": [741, 3],
    "gracidea": [492, "troca"], "griseous-orb": [487, "troca"], "reveal-glass": [[641, 642, 645], "troca"], "prison-bottle": [720, "troca"],
    "rotom-catalog": [479, "rotom"]
  };
  const ROTOM = { normal: 0, calor: 1, heat: 1, forno: 1, lavar: 2, wash: 2, maquina: 2, gelo: 3, frost: 3, geladeira: 3, ventilador: 4, fan: 4, cortador: 5, mow: 5, grama: 5 };
  function trocarForma(login, parc, nova) {
    const fz = nova ? String(nova).padStart(4, "0") : "";
    const pa = ler("usum_parceiros", {}); if (pa[login]) { pa[login].forma = fz; gravar("usum_parceiros", pa); }
    const cx = ler("usum_caixa", {}), e = cx[login] && cx[login].p && cx[login].p[parc.num];
    if (e && e.l) { const ind = e.l.find((x) => !!x.s === !!parc.shiny) || e.l[0]; if (ind) { if (fz) ind.f = fz; else delete ind.f; gravar("usum_caixa", cx); } }
  }

  /* ---------- evolução (recompensa "Evoluir meu Pokémon" ou !usar <item>) ---------- */
  function evoluir(opc) {
    const SV = S(), parc = ler("usum_parceiros", {})[opc.login];
    if (!parc) { publicarEv({ tipo: "naoevolui", nome: opc.nome, motivo: "semparceiro" }); return false; }
    const filhos = SV.evolucoes(parc.num);
    if (!filhos.length) { publicarEv({ tipo: "naoevolui", nome: opc.nome, motivo: "final", num: parc.num, pnome: USUM.nomeDe(parc.num) }); return false; }
    const txt = limpa(opc.texto).replace(/ /g, "");
    let alvo = filhos.find((f) => txt.includes(limpa(USUM.nomeDe(f)).replace(/ /g, "")));
    if (!alvo && opc.item) alvo = filhos.find((f) => itemParaEvoluir(f) === opc.item);
    // o Pokémon de verdade: o melhor da caixa (shiny ou não, igual ao parceiro). O nível dele decide
    const lista = SV.individuos(opc.login, parc.num), pos = lista.findIndex((x) => !!x.s === !!parc.shiny);
    const melhor = pos >= 0 ? lista[pos] : null, nivel = melhor ? SV.nivelDe(melhor, parc.num) : 1;
    // temporada (Black e White): !evoluir de qualquer um, sem pedra/item/troca; quem só evoluía com item precisa do nível 30
    const semItem = !!opc.semItem, itemDe = (f) => (semItem ? "" : itemParaEvoluir(f)), nvDe = (f) => { const v = SV.nivelParaEvoluir(f); return semItem && !(v > 0) ? 30 : v; };
    const pode = (f) => nivel >= nvDe(f) && (!itemDe(f) || qtd(opc.login, itemDe(f)) > 0);
    if (!alvo) { const ok = filhos.filter(pode); alvo = (ok.length ? ok : filhos)[Math.floor(Math.random() * (ok.length || filhos.length))]; }
    const de = USUM.nomeDe(parc.num), para = USUM.nomeDe(alvo);
    const item = itemDe(alvo);
    // confere tudo de uma vez e avisa o que falta: nível, a pedra/item, ou os dois (quem evolui só com item não precisa de nível)
    const precisaNv = nvDe(alvo);
    const faltaItem = !!item && qtd(opc.login, item) < 1, faltaNv = precisaNv > 0 && nivel < precisaNv;
    if (faltaItem || faltaNv) { publicarEv({ tipo: "naoevolui", nome: opc.nome, motivo: "requisitos", de, pnome: para, precisaNv: faltaNv ? precisaNv : 0, nivel, item: faltaItem ? ITENS[item].n : "", temporada: semItem }); return false; }
    if (SV.cheio(opc.login, alvo)) { publicarEv({ tipo: "naoevolui", nome: opc.nome, motivo: "cheio", pnome: para, limite: SV.C.limitePorEspecie }); return false; }
    if (item) dar(opc.login, item, -1);
    const todos = ler("usum_parceiros", {});
    todos[opc.login] = { num: alvo, forma: semItem ? "" : (USUM.formaRegional ? USUM.formaRegional(alvo) : "") || (parc.forma && USUM.urlFormaHome && USUM.urlFormaHome(alvo, parc.forma, false) ? parc.forma : ""), shiny: !!parc.shiny };
    gravar("usum_parceiros", todos);
    // o próprio Pokémon evolui: sai da caixa e volta como a evolução, com a mesma força, natureza, apelido, nível e golpe
    if (melhor) SV.tirarUm(opc.login, parc.num, !!parc.shiny, pos + 1);
    SV.guardar(opc.login, opc.nome, alvo, !!parc.shiny, melhor && melhor.iv, melhor && melhor.a, melhor ? melhor.n : undefined, melhor && melhor.f, { lv: nivel, xp: melhor && melhor.xp, m: melhor && melhor.m, m2: melhor && melhor.m2, m3: melhor && melhor.m3, m4: melhor && melhor.m4, ev: melhor && melhor.ev, hi: melhor && melhor.hi, fv: melhor && melhor.fv, t: melhor && melhor.t, bl: melhor && melhor.bl, tp: melhor && melhor.tp });
    try { SV.consertarTimes(opc.login); } catch (e) {}   // o time salvo passa a ter a evolução
    // temporada: quem evolui aprende um golpe um pouco melhor (no lugar do golpe mais fraco)
    let golpeNovo = "";
    if (semItem && SV.golpeMelhor) try {
      const cx = ler("usum_caixa", {}), e = cx[opc.login] && cx[opc.login].p[alvo], G = window.USUM_GOLPES || {};
      const ind = e && (e.l || []).slice().reverse().find((x) => !melhor || x.t === melhor.t);
      if (ind) { const K = ["m", "m2", "m3", "m4"], atuais = K.map((k) => ind[k]).filter((g) => g && G[g]), novo = (SV.golpesAteNivel ? SV.golpesAteNivel(alvo, nivel).filter((g) => G[g] && !atuais.includes(g)).sort((a, b) => G[b][1] - G[a][1])[0] : null) || SV.golpeMelhor(alvo, atuais);   // como nos jogos: um golpe que a evolução aprende até o nível dela
        if (novo) { const fraco = K.filter((k) => ind[k] && G[ind[k]]).sort((a, b) => G[ind[a]][1] - G[ind[b]][1])[0] || K.find((k) => !ind[k]) || "m4";
          ind[fraco] = novo; golpeNovo = novo; gravar("usum_caixa", cx); } }
    } catch (e) { console.error("[USUM] golpe da evolução", e); }
    publicarEv({ tipo: "evoluiu", login: opc.login, nome: opc.nome, de, para, num: alvo, shiny: !!parc.shiny, item: item ? ITENS[item].n : "", nivel, golpe: golpeNovo });
    return true;
  }

  /* ---------- ajudantes (forja: Aço + Fogo · horta: Água + Grama) ---------- */
  function donos(login) { const c = (S().caixa(login) || {}).p || {}; return Object.keys(c).map(Number).filter((n) => c[n] && c[n].q > 0); }
  function melhorDoTipo(login, tipo, menos) {
    const l = donos(login).filter((n) => temTipo(n, tipo) && n !== menos);
    const rk = (n) => ({ final: 2, meio: 1 }[S().estagio(n)] || 0);
    return l.sort((a, b) => rk(b) - rk(a) || a - b)[0] || 0;
  }
  // ajudantes que valem agora: os escolhidos (se ainda estão na caixa) ou os melhores que a pessoa tem
  // o Pokémon escolhido continua no lugar; se ele evoluiu, vai a evolução dele (que a pessoa tem na caixa)
  function cadeia(n) { const l = [n]; let x = n, i = 0; while (S().pai && S().pai(x) && i++ < 5) { x = S().pai(x); l.push(x); } return l; }
  function seguir(login, n, tipo, tem) {
    if (!n || n < 1) return 0;
    tem = tem || new Set(donos(login));
    if (tem.has(n) && (!tipo || temTipo(n, tipo))) return n;
    return [...tem].find((d) => d !== n && cadeia(d).includes(n) && (!tipo || temTipo(d, tipo))) || 0;
  }
  function ajudantes(login, qual) {
    const r = rancho(login), par = PARES[qual], esc_ = (qual === "forja" ? r.fj : r.hf) || [];
    if (esc_ === "off") return [0, 0];   // a pessoa escolheu não deixar ninguém
    const tem = new Set(donos(login));
    const a = seguir(login, esc_[0], par[0], tem) || melhorDoTipo(login, par[0], esc_[1]);
    const b0 = seguir(login, esc_[1], par[1], tem);
    const b = b0 && b0 !== a ? b0 : melhorDoTipo(login, par[1], a);
    return [a, b];
  }
  // quem foi escolhido sozinho (ou seguiu uma evolução) fica gravado: não muda mais sem a pessoa trocar
  function fixarTrabalhadores(login) {
    const r = rancho(login) || {};
    const muda = {};
    ["forja", "horta"].forEach((q) => { const k = q === "forja" ? "fj" : "hf"; if (r[k] === "off") return; const v = ajudantes(login, q); if (v[0] && v[1] && JSON.stringify(v) !== JSON.stringify(r[k])) muda[k] = v; });
    const mn = mineiro(login); if (mn && (r.pd || {}).n !== -1 && (r.pd || {}).n !== mn) muda.pd = mn;
    const ab = abelha(login); if (ab && (r.ap || {}).n !== -1 && (r.ap || {}).n !== ab) muda.ap = ab;
    if (!Object.keys(muda).length) return;
    mudarR(login, (x) => {
      if (muda.fj) x.fj = muda.fj; if (muda.hf) x.hf = muda.hf;
      if (muda.pd) x.pd = Object.assign(x.pd || {}, { n: muda.pd });
      if (muda.ap) x.ap = Object.assign(x.ap || {}, { n: muda.ap });
    });
  }
  // "magnemite litten", "81 725" ou "magnemite e litten" -> palavras que podem ser Pokémon
  const palavrasPoke = (t) => limpa(t).split(" ").filter((w) => /^\d{1,4}$/.test(w) || (w.length > 2 && !/^(shiny|com|para|pro)$/.test(w)));
  // força (0 a 1) do melhor daquela espécie na caixa
  function forcaDe(login, n) { const l = n ? S().individuos(login, n) : []; return l.length ? Math.max(...l.map((x) => S().forcaIV(x.iv))) / 100 : 0; }
  // quanto mais forte, mais rápido: com força 100% o tempo cai bonusForca (40%)
  const fatorTempo = (f) => 1 - CFG.bonusForca * Math.max(0, Math.min(1, f || 0));
  const NINGUEM = /^(nenhum|ninguem|tirar|sair|vazio|off|nada)$/;
  function escolherAjudantes(login, qual, texto) {
    if (NINGUEM.test(limpa(texto))) { mudarR(login, (r) => { r[qual === "forja" ? "fj" : "hf"] = "off"; }); return [0, 0]; }
    const par = PARES[qual], tem = new Set(donos(login));
    const nums = palavrasPoke(texto).map((w) => (USUM.lerPokemon(w) || {}).num).filter((n) => n && tem.has(n));
    const a = nums.find((n) => temTipo(n, par[0])), b = nums.find((n) => temTipo(n, par[1]) && n !== a);
    mudarR(login, (r) => { const k = qual === "forja" ? "fj" : "hf", v = Array.isArray(r[k]) ? r[k] : [0, 0]; if (a) v[0] = a; if (b) v[1] = b; r[k] = v; });
    return [a, b];
  }

  /* ---------- forja: Pokébolas e varas ---------- */
  const RECEITAS = {
    "charcoal": { custo: { "essencia": 80, "star-piece": 2, "stardust": 3, "fire-stone": 1, "red-apricorn": 10 }, item: "charcoal", sai: 1 },
    "mystic-water": { custo: { "essencia": 80, "star-piece": 2, "stardust": 3, "water-stone": 1, "blue-apricorn": 10 }, item: "mystic-water", sai: 1 },
    "miracle-seed": { custo: { "essencia": 80, "star-piece": 2, "stardust": 3, "leaf-stone": 1, "green-apricorn": 10 }, item: "miracle-seed", sai: 1 },
    "magnet": { custo: { "essencia": 80, "star-piece": 2, "stardust": 3, "thunder-stone": 1, "yellow-apricorn": 10 }, item: "magnet", sai: 1 },
    "never-melt-ice": { custo: { "essencia": 80, "star-piece": 2, "stardust": 3, "ice-stone": 1, "white-apricorn": 10 }, item: "never-melt-ice", sai: 1 },
    "black-belt": { custo: { "essencia": 80, "star-piece": 2, "stardust": 3, "hard-stone": 6, "black-apricorn": 10 }, item: "black-belt", sai: 1 },
    "poison-barb": { custo: { "essencia": 80, "star-piece": 2, "stardust": 3, "pink-apricorn": 6, "black-apricorn": 4, "mel": 2 }, item: "poison-barb", sai: 1 },
    "soft-sand": { custo: { "essencia": 80, "star-piece": 2, "stardust": 3, "hard-stone": 8, "yellow-apricorn": 10 }, item: "soft-sand", sai: 1 },
    "sharp-beak": { custo: { "essencia": 80, "star-piece": 2, "stardust": 3, "white-apricorn": 10, "mel": 2, "hard-stone": 3 }, item: "sharp-beak", sai: 1 },
    "twisted-spoon": { custo: { "essencia": 80, "star-piece": 2, "stardust": 3, "moon-stone": 1, "pink-apricorn": 10 }, item: "twisted-spoon", sai: 1 },
    "silver-powder": { custo: { "essencia": 80, "star-piece": 2, "stardust": 3, "mel": 3, "green-apricorn": 10 }, item: "silver-powder", sai: 1 },
    "rock-incense": { custo: { "essencia": 80, "star-piece": 3, "stardust": 3, "hard-stone": 10, "black-apricorn": 10 }, item: "rock-incense", sai: 1 },
    "spell-tag": { custo: { "essencia": 80, "star-piece": 2, "stardust": 3, "dusk-stone": 1, "black-apricorn": 10 }, item: "spell-tag", sai: 1 },
    "dragon-fang": { custo: { "essencia": 80, "star-piece": 3, "stardust": 3, "dragon-scale": 1, "red-apricorn": 5, "blue-apricorn": 5 }, item: "dragon-fang", sai: 1 },
    "black-glasses": { custo: { "essencia": 80, "star-piece": 2, "stardust": 3, "razor-fang": 1, "black-apricorn": 10 }, item: "black-glasses", sai: 1 },
    "iron-plate": { custo: { "essencia": 80, "star-piece": 2, "stardust": 3, "metal-coat": 1, "hard-stone": 6, "white-apricorn": 10 }, item: "iron-plate", sai: 1 },
    "pixie-plate": { custo: { "essencia": 80, "star-piece": 2, "stardust": 3, "shiny-stone": 1, "pink-apricorn": 10 }, item: "pixie-plate", sai: 1 },
    "silk-scarf": { custo: { "essencia": 80, "star-piece": 2, "stardust": 3, "white-apricorn": 10, "mel": 2 }, item: "silk-scarf", sai: 1 },
    great: { custo: { "essencia": 5, "blue-apricorn": 1, "hard-stone": 1 }, sai: 3 },
    ultra: { custo: { "essencia": 20, "yellow-apricorn": 1, "black-apricorn": 1, "hard-stone": 2 }, sai: 3 },
    quick: { custo: { "essencia": 20, "white-apricorn": 1, "yellow-apricorn": 1, "hard-stone": 1 }, sai: 2 },
    timer: { custo: { "essencia": 20, "white-apricorn": 1, "black-apricorn": 1, "hard-stone": 1 }, sai: 2 },
    repeat: { custo: { "essencia": 20, "red-apricorn": 1, "yellow-apricorn": 1, "hard-stone": 1 }, sai: 2 },
    nest: { custo: { "essencia": 20, "green-apricorn": 2, "hard-stone": 1 }, sai: 2 },
    net: { custo: { "essencia": 20, "blue-apricorn": 1, "green-apricorn": 1, "hard-stone": 1 }, sai: 2 },
    dive: { custo: { "essencia": 20, "blue-apricorn": 2, "hard-stone": 1 }, sai: 2 },
    dusk: { custo: { "essencia": 20, "black-apricorn": 1, "green-apricorn": 1, "hard-stone": 1 }, sai: 2 },
    dream: { custo: { "essencia": 20, "pink-apricorn": 2, "stardust": 1 }, sai: 2 },
    heal: { custo: { "essencia": 20, "pink-apricorn": 1, "white-apricorn": 1 }, sai: 2 },
    luxury: { custo: { "essencia": 30, "black-apricorn": 1, "star-piece": 1, "hard-stone": 1 }, sai: 2 },
    level: { custo: { "essencia": 50, "red-apricorn": 1 }, sai: 2 }, lure: { custo: { "essencia": 50, "blue-apricorn": 1 }, sai: 2 }, moon: { custo: { "essencia": 50, "yellow-apricorn": 1 }, sai: 2 },
    friend: { custo: { "essencia": 50, "green-apricorn": 1 }, sai: 2 }, love: { custo: { "essencia": 50, "pink-apricorn": 1 }, sai: 2 }, heavy: { custo: { "essencia": 50, "black-apricorn": 1 }, sai: 2 },
    fast: { custo: { "essencia": 50, "white-apricorn": 1 }, sai: 2 },
    tm: { custo: { "essencia": 15, "hard-stone": 2, "stardust": 1 }, item: "tm", sai: 1 },
    "slot-golpe": { custo: { "essencia": 40, "star-piece": 1, "stardust": 2, "hard-stone": 2 }, item: "slot-golpe", sai: 1 },
    "vara-boa": { custo: { "hard-stone": 4, "blue-apricorn": 2 }, vara: 1 },
    "vara-super": { custo: { "hard-stone": 8, "stardust": 3, "star-piece": 1 }, vara: 2 }
  };
  const JOHTO = ["level", "lure", "moon", "friend", "love", "heavy", "fast"];
  function forjar(login, nome, receita, vezes) {
    const [aco, fogo] = ajudantes(login, "forja");
    if (!aco || !fogo) return { erro: "ajudantes", aco, fogo };
    const R = RECEITAS[receita];
    if (R.vara != null) {
      const vr = rancho(login).vr || 0;
      if (vr >= R.vara) return { erro: "jatem" };
      // a Super Vara pode ser forjada direto (não precisa passar pela Vara Boa)
      vezes = 1;
    }
    let feitas = 0;
    while (feitas < vezes && temTudo(login, R.custo)) { gastar(login, R.custo); feitas++; }
    if (!feitas) return { erro: "falta", falta: faltaDe(login, R.custo) };
    mudarR(login, (r) => { r.nm = nome; });
    if (R.vara != null) { mudarR(login, (r) => (r.vr = R.vara)); return { ok: 1, aco, fogo, vara: R.vara }; }
    if (R.item) { dar(login, R.item, feitas * R.sai); return { ok: 1, aco, fogo, item: R.item, n: feitas * R.sai }; }
    // ajudantes fortes às vezes fazem uma bola a mais (força média 100% = 50% de chance por fornada)
    const media = (forcaDe(login, aco) + forcaDe(login, fogo)) / 2;
    let bonus = 0; for (let i = 0; i < feitas; i++) if (Math.random() < media * 0.5) bonus++;
    const n = feitas * R.sai + bonus;
    S().darBola(login, receita, n);
    return { ok: 1, aco, fogo, bola: receita, n, feitas, bonus };
  }

  /* ---------- horta: planta Apricorn, colhe mais Apricorn ---------- */
  const ESTAGIOS = ["planta-broto", "planta-folhas", "planta-flor", "planta-frutos"];
  const minEstagio = (c) => (c && c.d) || CFG.minutosEstagio;
  function estagioDe(c, agora) { if (!c) return -1; return Math.min(3, Math.floor(((agora || Date.now()) - c.t) / (minEstagio(c) * 60e3))); }
  function plantar(login, nome, cor) {
    const [agua, grama] = ajudantes(login, "horta");
    if (!agua || !grama) return { erro: "ajudantes", agua, grama };
    const id = cor + "-apricorn";
    if (qtd(login, id) < 1) return { erro: "semsemente", id };
    const hz = (rancho(login).hz || []).slice(0, CFG.canteiros);
    while (hz.length < CFG.canteiros) hz.push(0);
    const i = hz.findIndex((x) => !x);
    if (i < 0) return { erro: "cheia" };
    dar(login, id, -1);
    const d = Math.round(CFG.minutosEstagio * fatorTempo((forcaDe(login, agua) + forcaDe(login, grama)) / 2) * 10) / 10;
    mudarR(login, (r) => { r.nm = nome; r.hz = hz; r.hz[i] = { s: cor, t: Date.now(), d }; });
    return { ok: 1, agua, grama, i, id, total: Math.round(d * 3) };
  }
  function colher(login) {
    const hz = rancho(login).hz || [], ganhos = {};
    let prontos = 0;
    const novo = hz.map((c) => {
      if (!c || estagioDe(c) < 3) return c;
      prontos++;
      const id = c.s + "-apricorn"; ganhos[id] = (ganhos[id] || 0) + 2 + (Math.random() < 0.5 ? 1 : 0);
      if (Math.random() < 0.15) ganhos.stardust = (ganhos.stardust || 0) + 1;
      return 0;
    });
    if (!prontos) return { erro: "nada", prox: hz.filter(Boolean).map((c) => Math.max(0, Math.ceil((c.t + 3 * minEstagio(c) * 60e3 - Date.now()) / 60e3))).sort((a, b) => a - b)[0] };
    mudarR(login, (r) => { r.hz = novo; Object.entries(ganhos).forEach(([id, n]) => (r.it[id] = (r.it[id] || 0) + n)); });
    return { ok: 1, ganhos, prontos };
  }


  /* ---------- o Pokémon de Grama planta sozinho nos canteiros vazios (de graça), a cor depende dele:
     o outro tipo dele decide (Grama/Fogo = vermelho, Grama/Fada = rosa, Grama/Veneno = preto…); só Grama = verde. Às vezes vem uma cor surpresa ---------- */
  const COR_TIPO = { fire: "red", fighting: "red", water: "blue", ice: "blue", electric: "yellow", ground: "yellow", rock: "yellow", steel: "white",
    bug: "green", grass: "green", fairy: "pink", psychic: "pink", normal: "white", flying: "white", dark: "black", ghost: "black", poison: "black", dragon: "blue" };
  function corDoPlantador(n) {
    const outros = tiposDe(n).filter((t) => t !== "grass");
    if (Math.random() < 0.3) return ["red", "blue", "yellow", "green", "pink", "white", "black"][Math.floor(Math.random() * 7)];
    return COR_TIPO[outros[0]] || "green";
  }
  function rodadaHorta() {
    const todos = ler("usum_rancho", {}), avisos = [];
    treinadores().forEach((l) => {
      const [agua, grama] = ajudantes(l, "horta"); if (!agua || !grama) return;
      todos[l] = todos[l] || {};
      const hz = (todos[l].hz || []).slice(0, CFG.canteiros); while (hz.length < CFG.canteiros) hz.push(0);
      const livres = hz.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0); if (!livres.length) return;
      const d = Math.round(CFG.minutosEstagio * fatorTempo((forcaDe(l, agua) + forcaDe(l, grama)) / 2) * 10) / 10;
      const cores = [];
      mudarR(l, (r) => { r.hz = hz; livres.forEach((i) => { const cor = corDoPlantador(grama); r.hz[i] = { s: cor, t: Date.now(), d, a: 1 }; cores.push(cor); }); });
      avisos.push({ l, nome: todos[l].nm || nomeTreinador(l), grama, cores });
    });
    // aviso curto (só de quem tem nome conhecido), juntando todo mundo
    if (avisos.length) publicar("rancho:planta-broto", "🌱 " + avisos.slice(0, 3).map((a) => `${nomeP(a.grama)} plantou ${a.cores.length > 1 ? a.cores.length + " Apricorns" : "um Apricorn " + ({ red: "Vermelho", blue: "Azul", yellow: "Amarelo", green: "Verde", pink: "Rosa", white: "Branco", black: "Preto" }[a.cores[0]])} na horta de <b>${esc(a.nome)}</b>`).join(" · ") + (avisos.length > 3 ? ` e mais ${avisos.length - 3}` : "") + ` · colha com <b>!colher</b> quando der fruto`);
  }
  /* ---------- pesca ---------- */
  const PEIXES = [
    [[129, 70], [72, 10], [118, 10], [456, 10]],                                                                   // vara velha
    [[129, 30], [118, 15], [746, 15], [222, 8], [370, 10], [223, 10], [90, 7], [120, 5]],                         // vara boa
    [[129, 12], [746, 15], [349, 10], [779, 10], [320, 10], [369, 5], [147, 5], [170, 10], [211, 10], [747, 10], [130, 3]] // vara super
  ];
  const ITENS_PESCA = ["water-stone", "prism-scale", "kings-rock", "deep-sea-tooth", "deep-sea-scale", "stardust", "star-piece", "blue-apricorn", "blue-apricorn"];
  function pescar(login, nome) {
    const r = rancho(login), vr = r.vr || 0, espera = CFG.pescaMinutos * 60e3;
    if (r.pe && Date.now() - r.pe < espera) return { erro: "cedo", falta: Math.ceil((espera - (Date.now() - r.pe)) / 1000) };
    mudarR(login, (x) => { x.pe = Date.now(); x.nm = nome; });
    const sorte = Math.random();
    if (sorte < [0.25, 0.15, 0.1][vr]) return { ok: 1, nada: 1, vr };
    if (sorte < [0.37, 0.3, 0.27][vr]) { const id = ITENS_PESCA[Math.floor(Math.random() * ITENS_PESCA.length)]; dar(login, id, 1); return { ok: 1, item: id, vr }; }
    const l = PEIXES[vr], tot = l.reduce((a, x) => a + x[1], 0);
    let s = Math.random() * tot, num = 129;
    for (const [n, w] of l) { if ((s -= w) <= 0) { num = n; break; } }
    if (S().cheio(login, num)) return { ok: 1, cheio: 1, num, vr };
    const shiny = Math.random() < (S().C.chanceShiny || 0.003) * (vr + 1);
    const forma = USUM.formaRegional ? USUM.formaRegional(num) : "";
    const ind = S().guardar(login, nome, num, shiny, S().novoIV(), "", S().novaNatureza(), forma || undefined);
    return { ok: 1, num, shiny, forca: S().forcaIV(ind.iv), vr };
  }


  /* ---------- Day Care: dois Pokémon da caixa, até 6 ovos, o ovo nasce na forma mais básica (bebê) ---------- */
  // r.dc = { a: {n, s, iv}, b: {n, s, iv}, ult: último ovo (ms), ov: [ {n, t, s} ] }
  function raiz(n) { if (!S() || !S().pai) return n; let x = n, i = 0; while (S().pai(x) && i++ < 5) x = S().pai(x); return x; }
  function melhorInd(login, num, shiny) { const l = S().individuos(login, num); return l.find((x) => !!x.s === !!shiny) || l[0]; }
  // o ovo é da espécie da mãe (♀); com Ditto, da espécie do outro
  function maeDe(a, b) { if (a.n === 132) return b.n; if (b.n === 132) return a.n; if (a.sx === "♀") return a.n; if (b.sx === "♀") return b.n; return a.n; }
  // casais antigos (de antes das regras do jogo): confere uma vez; se não vale, devolve os Pokémon
  function conferirCasal(login) {
    const dc = rancho(login).dc; if (!dc || !dc.a || !dc.b || dc.v === 2 || !S().temDex || !S().temDex()) return;
    const c = S().casalDaycare(login, dc.a.n, dc.b.n);
    mudarR(login, (r) => {
      if (!r.dc) return;
      if (c.erro) { r.dc.a = 0; r.dc.b = 0; r.dc.inv = c.erro; }
      else { r.dc.v = 2; r.dc.a.sx = S().sexoDe(c.a, r.dc.a.n); r.dc.b.sx = S().sexoDe(c.b, r.dc.b.n); r.dc.a.iv = c.a.iv; r.dc.b.iv = c.b.iv; }
    });
    if (c.erro) publicar("ic:daycare", `🥚 <b>${esc(nomeTreinador(login))}</b>, o Day Care devolveu ${nomeP(dc.a.n)} e ${nomeP(dc.b.n)}: ${motivoDaycare(c)}. Escolha outro casal com <b>!daycare</b>`, login);
  }
  const GRUPO_PT = { Monster: "Monstro", "Water 1": "Água 1", "Water 2": "Água 2", "Water 3": "Água 3", Bug: "Inseto", Flying: "Voador", Field: "Campo", Fairy: "Fada", Grass: "Planta", "Human-Like": "Humanoide", Mineral: "Mineral", Amorphous: "Amorfo", Ditto: "Ditto", Dragon: "Dragão", Undiscovered: "Desconhecido" };
  const gpt = (l) => (l || []).map((g) => GRUPO_PT[g] || g).join("/");
  function motivoDaycare(r) {
    return r.erro === "sozinho" ? `você só tem 1 ${nomeP(r.a)}, precisa de dois diferentes`
      : r.erro === "dittos" ? "dois Ditto não botam ovo"
      : r.erro === "naobota" ? (() => { const ev = S().evolucoes(r.n) || []; const BEB = S().BEBES; const bebe = ev.length && (BEB && (BEB.has ? BEB.has(r.n) : BEB.includes && BEB.includes(r.n)));
          return bebe ? `${nomeP(r.n)} ainda é bebê e bebê não bota ovo. Evolua para ${ev.map((x) => USUM.nomeDe(x)).join(" ou ")} e ${ev.length > 1 ? "eles botam" : "ele bota"}!`
            : `${nomeP(r.n)} não bota ovo (grupo Desconhecido, como os lendários)`; })()
      : r.erro === "grupo" ? `eles não são do mesmo grupo de ovo (${gpt(r.ga)} × ${gpt(r.gb)}). Um Ditto cruza com quase todos`
      : r.erro === "semsexo" ? "Pokémon sem sexo só bota ovo com um Ditto"
      : r.erro === "mesmosexo" ? `os dois são ${r.sx === "♀" ? "fêmeas ♀" : "machos ♂"}: precisa de um macho e uma fêmea (ou um Ditto)`
      : "não deu";
  }
  function porOvos(login, agora) {   // põe os ovos que já deviam ter aparecido; devolve quantos novos
    agora = agora || Date.now();
    let novos = 0;
    mudarR(login, (r) => {
      const dc = r.dc; if (!dc || !dc.a || !dc.b) return;
      dc.ov = dc.ov || [];
      const passo = (dc.p || CFG.ovoMinutos) * 60e3;
      while (dc.ov.length < CFG.maxOvos && agora - dc.ult >= passo) {
        dc.ult += passo;
        const pai = Math.random() < 0.5 ? dc.a : dc.b, outro = pai === dc.a ? dc.b : dc.a;
        const n = raiz(dc.v === 2 ? maeDe(dc.a, dc.b) : pai.n === 132 ? outro.n : pai.n);   // nasce a espécie da mãe (com Ditto, a do outro)
        dc.ov.push({ n, t: dc.ult, s: Math.random() < (S().C.chanceShiny || 0.003) * 2 ? 1 : 0, iv: (pai.iv || []).map((v, i) => Math.random() < 0.5 ? v : Math.random() < 0.5 ? (outro.iv || [])[i] ?? v : Math.floor(Math.random() * 32)) });
        novos++;
      }
      if (dc.ov.length >= CFG.maxOvos) dc.ult = Math.max(dc.ult, agora - passo + 1);   // (passo já vem da força dos pais)   // cheio: o próximo só depois de chocar
    });
    return novos;
  }
  function deixarNoDaycare(login, nome, texto) {
    const tem = new Set(donos(login)), ws = palavrasPoke(texto);
    const nums = [];
    ws.forEach((w) => { const p = USUM.lerPokemon(w); if (p && tem.has(p.num) && (nums.length < 2)) nums.push(p.num); });
    if (nums.length === 1 && S().individuos(login, nums[0]).length >= 2) nums.push(nums[0]);   // "!daycare kecleon" com dois Kecleon
    if (nums.length < 2) return { erro: "dois", achou: nums };
    if (nums.some((n) => S().ehLendario(n))) return { erro: "lendario" };
    // como no jogo: dois Pokémon diferentes, mesmo grupo de ovo e sexos opostos (ou um Ditto com qualquer um)
    const c = S().casalDaycare ? S().casalDaycare(login, nums[0], nums[1]) : { a: melhorInd(login, nums[0]), b: melhorInd(login, nums[1]) };
    if (c.erro) return Object.assign({ a: nums[0], b: nums[1] }, c);
    const ind = [c.a, c.b], sx = [S().sexoDe ? S().sexoDe(c.a, nums[0]) : "", S().sexoDe ? S().sexoDe(c.b, nums[1]) : ""];
    const p = Math.round(CFG.ovoMinutos * fatorTempo((S().forcaIV(c.a.iv) + S().forcaIV(c.b.iv)) / 2));
    mudarR(login, (r) => { r.nm = nome; const ov = (r.dc && r.dc.ov) || [];
      r.dc = { a: { n: nums[0], s: ind[0].s ? 1 : 0, iv: ind[0].iv, sx: sx[0] }, b: { n: nums[1], s: ind[1].s ? 1 : 0, iv: ind[1].iv, sx: sx[1] }, ult: Date.now(), ov, p, v: 2 }; });
    return { ok: 1, a: nums[0], b: nums[1], sa: sx[0], sb: sx[1], p, bebe: raiz(maeDe({ n: nums[0], sx: sx[0] }, { n: nums[1], sx: sx[1] })) };
  }
  function chocar(login, nome) {
    porOvos(login);
    const dc = rancho(login).dc; if (!dc || !(dc.ov || []).length) return { erro: "semovo" };
    const agora = Date.now(), prontos = dc.ov.filter((o) => agora - o.t >= CFG.chocarMinutos * 60e3);
    if (!prontos.length) return { erro: "cedo", min: Math.ceil((Math.min(...dc.ov.map((o) => o.t)) + CFG.chocarMinutos * 60e3 - agora) / 60e3) };
    const nasceram = [], cheios = [];
    prontos.forEach((o) => {
      if (S().cheio(login, o.n)) { cheios.push(o.n); return; }
      const forma = USUM.formaRegional ? USUM.formaRegional(o.n) : "";
      const ind = S().guardar(login, nome, o.n, !!o.s, o.iv && o.iv.length === 6 ? o.iv : null, "", S().novaNatureza(), forma || undefined);
      nasceram.push({ n: o.n, s: o.s, f: S().forcaIV(ind.iv) });
      o.feito = 1;
    });
    mudarR(login, (r) => { if (r.dc) r.dc.ov = (r.dc.ov || []).filter((o) => !prontos.some((p) => p.t === o.t && p.n === o.n && !cheios.includes(p.n))); });
    return { ok: 1, nasceram, cheios };
  }
  // a tela líder põe os ovos de todo mundo a cada minuto (assim o site mostra) e avisa no chat

  /* ---------- Pedreira: um Pokémon de Pedra ou Terra quebra pedra e acha Minério, Pó Estelar e às vezes pedras de evolução.
     Acha 1 coisa a cada pedreiraMinutos (mais rápido se for forte), durante a live. r.pd = { n: escolhido, ult: ms, ac: [[id, ms]] } ---------- */
  function mineiro(login) {
    const r = rancho(login), tem = new Set(donos(login)), esc_ = r.pd && r.pd.n;
    if (esc_ === -1) return 0;   // ninguém na pedreira
    const seg = seguir(login, esc_, TIPOS_PEDREIRA, tem); if (seg) return seg;
    const fj = ajudantes(login, "forja")[0];
    return melhorDoTipo(login, TIPOS_PEDREIRA, fj) || melhorDoTipo(login, TIPOS_PEDREIRA);
  }
  const ACHADOS = [["hard-stone", 60], ["stardust", 12], ["star-piece", 2], ["fire-stone", 2.5], ["water-stone", 2.5], ["thunder-stone", 2.5], ["leaf-stone", 2.5],
    ["moon-stone", 2.5], ["metal-coat", 3], ["sun-stone", 2], ["shiny-stone", 1.5], ["dusk-stone", 1.5], ["dawn-stone", 1.5], ["ice-stone", 2], ["everstone", 0]];
  function sortearAchado() { const l = ACHADOS.filter(([, w]) => w > 0), tot = l.reduce((a, x) => a + x[1], 0); let r = Math.random() * tot; for (const [id, w] of l) if ((r -= w) <= 0) return id; return "hard-stone"; }
  function rodadaPedreira() {
    const avisos = [];
    treinadores().forEach((l) => {
      const n = mineiro(l); if (!n) return;
      const passo = CFG.pedreiraMinutos * fatorTempo(forcaDe(l, n)) * 60e3, agora = Date.now();
      mudarR(l, (r) => {
        r.pd = r.pd || {}; if (!r.pd.ult || r.pd.quem !== n) { r.pd.ult = agora; r.pd.quem = n; return; }
        let k = 0;
        while (agora - r.pd.ult >= passo && k < 3) {   // no máximo 3 de uma vez (se o OBS ficou fechado, não acumula)
          r.pd.ult += passo; k++;
          const id = sortearAchado(); r.it[id] = (r.it[id] || 0) + 1;
          r.pd.ac = [[id, agora]].concat(r.pd.ac || []).slice(0, 8);
          if (ITENS[id].c === "pedra" || id === "star-piece" || id === "metal-coat") avisos.push({ l, nome: r.nm || nomeTreinador(l), n, id });
        }
        if (agora - r.pd.ult > passo * 3) r.pd.ult = agora;
      });
    });
    avisos.forEach((a, i) => setTimeout(() => publicar(a.id, `⛏️ ${nomeP(a.n)} quebrou uma pedra na pedreira de <b>${esc(a.nome)}</b> e achou <b>${esc(ITENS[a.id].n)}</b>!`, a.l), i * 700));
  }

  /* ---------- Apiário: Cutiefly, Ribombee, Combee ou Vespiquen fazem Mel durante a live (Hiper Mel às vezes).
     r.ap = { n: escolhido, quem, ult, ac: [[id, ms]] }. Usar: !mel / !hipermel chama um Pokémon selvagem na live ---------- */
  const ABELHAS = [742, 743, 415, 416];
  function abelha(login) {
    const r = rancho(login), tem = new Set(donos(login)), e = r.ap && r.ap.n;
    if (e === -1) return 0;   // ninguém no apiário
    const seg = seguir(login, e, null, tem); if (seg && ABELHAS.includes(seg)) return seg;
    const l = ABELHAS.filter((n) => tem.has(n)); return l.sort((a, b) => forcaDe(login, b) - forcaDe(login, a))[0] || 0;
  }
  // todo mundo que tem Pokémon na caixa (mesmo quem nunca mexeu no rancho)
  const nomeTreinador = (l) => ((ler("usum_caixa", {})[l] || {}).nome) || l;
  // quem o rancho atende a cada minuto: quem falou no chat nas últimas 3 horas (o rancho trabalha enquanto a pessoa está na live)
  const vistosR = new Map();
  const treinadores = () => { const lim = Date.now() - 3 * 3600e3, cx = ler("usum_caixa", {}); return [...vistosR.entries()].filter(([l, t]) => t > lim && cx[l]).map(([l]) => l); };
  function rodadaApiario() {
    const avisos = [];
    treinadores().forEach((l) => {
      const n = abelha(l); if (!n) return;
      const passo = CFG.apiarioMinutos * fatorTempo(forcaDe(l, n)) * 60e3, agora = Date.now();
      const chHiper = CFG.chanceHiperMel * ([743, 416].includes(n) ? 1.5 : 1);   // a forma evoluída acha Hiper Mel mais vezes
      mudarR(l, (r) => {
        r.ap = r.ap || {}; if (!r.ap.ult || r.ap.quem !== n) { r.ap.ult = agora; r.ap.quem = n; return; }
        let k = 0;
        while (agora - r.ap.ult >= passo && k < 3) {
          r.ap.ult += passo; k++;
          if (Math.random() < (CFG.chanceMelFalha || 0)) continue;   // às vezes a abelha volta sem néctar
          const id = Math.random() < chHiper ? "hiper-mel" : "mel"; r.it[id] = (r.it[id] || 0) + 1;
          r.ap.ac = [[id, agora]].concat(r.ap.ac || []).slice(0, 8);
          if (id === "hiper-mel") avisos.push({ l, nome: r.nm || nomeTreinador(l), n });
        }
        if (agora - r.ap.ult > passo * 3) r.ap.ult = agora;
      });
    });
    avisos.forEach((a, i) => setTimeout(() => publicar("hiper-mel", `🍯 ${nomeP(a.n)} fez um <b>Hiper Mel</b> no apiário de <b>${esc(a.nome)}</b>! Use com <b>!hipermel</b>`, a.l), i * 700));
  }
  // acha o item de segurar pelo nome (português ou inglês): "carvao", "agua mistica", "charcoal", "mystic water"...
  function itemSegurar(txt) {
    const q = limpa(txt || ""); if (!q) return null;
    return Object.keys(ITENS).find((k) => ITENS[k].c === "held" && (limpa(ITENS[k].n) === q || k.replace(/-/g, " ") === q))
      || Object.keys(ITENS).find((k) => ITENS[k].c === "held" && (limpa(ITENS[k].n).startsWith(q) || q.startsWith(limpa(ITENS[k].n)) || k.replace(/-/g, " ").startsWith(q))) || null;
  }
  /* ---------- Dojo: até 2 Pokémon treinam no saco de pancadas. A cada hora de live (com a pessoa no chat)
     ganham XP (sobem mais rápido) e EVs no atributo escolhido (!dojo ev ataque). EV ajuda na Raid. ---------- */
  const EV_ALIAS = { hp: "hp", vida: "hp", ataque: "at", atk: "at", at: "at", forca: "at", defesa: "df", def: "df", df: "df",
    "ataque especial": "sa", "ataque esp": "sa", especial: "sa", spa: "sa", sa: "sa", "atk esp": "sa", "defesa especial": "sd", "defesa esp": "sd", spd: "sd", sd: "sd",
    velocidade: "ve", speed: "ve", vel: "ve", ve: "ve", spe: "ve" };
  function dojoDe(login) {
    const dj = rancho(login).dj || {}, tem = new Set(donos(login));
    const a = seguir(login, dj.a, null, tem), b = seguir(login, dj.b, null, tem);
    const ev = dj.ev || "at";
    return { a, b: b !== a ? b : 0, ev, ea: dj.ea || ev, eb: dj.eb || ev, ult: dj.ult || 0 };   // ea/eb: o EV que cada um treina
  }
  // Dojo treina sempre, até com a live desligada: cada pessoa junta "minutos de treino" (dj.cr).
  // Com a live no ar conta 1 minuto por minuto; com a live desligada (ou o OBS fechado) conta meio (50% mais lento).
  // A cada CFG.dojoMinutos juntados, um treino (XP + EV). Ao abrir a live depois de um tempo, faz os treinos atrasados.
  function rodadaDojo() {
    const agora = Date.now(), passo = CFG.dojoMinutos * 60e3;
    const ultTick = ler("usum_dojo_tick", 0); gravar("usum_dojo_tick", agora);
    const gap = ultTick ? Math.min(agora - ultTick, 14 * 24 * 3600e3) : 60e3;
    const aoVivo = !(USUM.offline && USUM.offline());
    const credito = gap > 5 * 60e3 ? gap * 0.5 : gap * (aoVivo ? 1 : 0.5);   // buraco grande = overlay fechado = live desligada
    const ativos = new Set(treinadores()), avisos = [];
    Object.keys(ler("usum_rancho", {})).forEach((l) => {
      const d = dojoDe(l); if (!d.a && !d.b) return;
      const dj = rancho(l).dj || {};
      let cr = (dj.cr || 0) + credito, vezes = 0;
      while (cr >= passo && vezes < 48) { cr -= passo; vezes++; }
      mudarR(l, (r) => { r.dj = Object.assign(r.dj || {}, { cr: Math.round(cr) }); if (vezes) { r.dj.ult = agora; r.dt = (r.dt || 0) + vezes; } if (d.a !== dj.a) r.dj.a = d.a; if (d.b !== dj.b) r.dj.b = d.b; });   // r.dt = treinos feitos (bolha Dojo)
      if (!vezes) return;
      const res = [];
      [[d.a, d.ea], [d.b, d.eb]].filter(([n]) => n).forEach(([n, evN]) => {
        const custo = (L) => (S().custoNivel ? S().custoNivel(L) : L < 63 ? 6 + Math.floor(L / 4) : 40 + (L - 63) * 4);
        let x = null, e = null, antes = 0, add = 0;
        for (let k = 0; k < vezes; k++) {
          const ind = melhorInd(l, n) || {}, lv = S().nivelDe(ind, n);
          if (!k) antes = lv;
          x = S().ganharXP(l, n, !!ind.s, 2 * custo(lv) + 10) || x;
          const e2 = S().treinarEV(l, n, !!ind.s, evN, CFG.dojoEV); if (e2) { e = e2; add += e2.add || 0; }
        }
        if (add && e && S().evTotal(e.ev) >= 510) publicarEv({ tipo: "borda", login: l, nome: nomeTreinador(l), num: n, pnome: USUM.nomeDe(n), borda: "dojo", bordaNome: "Dojo" });   // treino máximo (510 EVs)
        res.push(`${nomeP(n)}${x ? ` nv ${x.lv}${x.lv > antes ? " ⬆️" : ""}` : ""}${add ? ` +${add} ${S().EV_NOMES[evN]}` : e && e.cheio ? " (EV no máximo)" : ""}`);
      });
      try { checarBolhas(l); } catch (er) {}
      if (res.length && ativos.has(l)) avisos.push({ l, n: d.a || d.b, txt: (vezes > 1 ? `${vezes} treinos (com a live desligada também) · ` : "") + res.join(" · ") });
    });
    avisos.forEach((a, i) => setTimeout(() => publicar("num:" + a.n, `🥋 Treino no dojo de <b>${esc(nomeTreinador(a.l))}</b>: ${a.txt}`, a.l), i * 700));
  }
  // pede ao encontro.html (a tela do selvagem) para chamar um Pokémon
  function pedirSelvagem(opc) {
    const f = ler("usum_chamar", []); f.push(Object.assign({ id: Date.now() + "-" + Math.random().toString(36).slice(2, 7) }, opc)); gravar("usum_chamar", f.slice(-10));
  }
  function usarMel(login, nome, hiper) {
    const id = hiper ? "hiper-mel" : "mel";
    if (qtd(login, id) < 1) return { erro: "semmel", id };
    dar(login, id, -1); mudarR(login, (r) => { r.nm = nome; });
    // Mel: chama qualquer Pokémon do jogo da live (hoje Ultra Sun/Moon), menos lendários; Hiper Mel tem 1% de lendário.
    // Quem vem pelo Mel tem sempre de 60% a 90% de força.
    const opc = { tag: (hiper ? "🍯✨ Hiper Mel de " : "🍯 Mel de ") + nome, semRota: true, mel: true, forcaMin: 60, forcaMax: 90 };
    if (hiper && Math.random() < 0.01) opc.lendario = true;
    pedirSelvagem(opc);
    return { ok: 1, id };
  }
  /* ---------- amizade no rancho: quem trabalha ganha 1 ponto por minuto, o Pokémon do Cantinho da Amizade ganha 2.
     Com amizadeBorda pontos (60) a espécie libera a borda "Rancho" da fotinha. r.ami = Pokémon no cantinho, r.am = {num: pontos}, r.br = [nums] ---------- */
  function quemTrabalha(login) {
    const r = rancho(login), l = [];
    const fj = ajudantes(login, "forja"); if (fj[0] && fj[1]) l.push(fj[0], fj[1]);
    const hf = ajudantes(login, "horta"); if (hf[0] && hf[1] && (r.hz || []).some(Boolean)) l.push(hf[0], hf[1]);
    if (r.dc && r.dc.a && r.dc.b) l.push(r.dc.a.n, r.dc.b.n);
    const mn = mineiro(login); if (mn) l.push(mn);
    const ab = abelha(login); if (ab) l.push(ab);
    return [...new Set(l)];
  }
  function rodadaAmizade() {
    const todos = ler("usum_rancho", {}), novas = [];
    treinadores().forEach((l) => {
      const r = todos[l] || {};
      const tem = new Set(donos(l)), ganha = {};
      if (r.ami && tem.has(r.ami)) ganha[r.ami] = 2;
      quemTrabalha(l).forEach((n) => (ganha[n] = (ganha[n] || 0) + 1));
      if (!Object.keys(ganha).length) return;
      mudarR(l, (x) => {
        x.am = x.am || {}; x.br = x.br || [];
        Object.entries(ganha).forEach(([n, p]) => {
          n = +n; x.am[n] = (x.am[n] || 0) + p;
          if (x.am[n] >= CFG.amizadeBorda && !x.br.includes(n)) { x.br.push(n); novas.push({ login: l, nome: x.nm || nomeTreinador(l), n }); }
        });
      });
    });
    novas.forEach((b) => darBolha(b.login, b.nome, "rancho"));   // 1ª amizade perfeita: bolha do rancho (só na primeira vez)
    novas.forEach((b) => publicarEv({ tipo: "borda", login: b.login, nome: b.nome, num: b.n, pnome: USUM.nomeDe(b.n), borda: "rancho", bordaNome: "Rancho" }));
  }
  // fitas do rancho: Horta (colheu E forjou uma bola) e Day Care (chocou um ovo)
  function marcarFita(login, nome, oque) {
    const r = mudarR(login, (x) => { x.fx = x.fx || {}; x.fx[oque] = 1; return x.fx; });
    if (!USUM.darFita) return;
    if (r.colheu && r.forjou) USUM.darFita(login, nome, "horta");
    if (r.chocou) USUM.darFita(login, nome, "daycare");
  }
  const temBordaRancho = (login, num) => (rancho(login).br || []).includes(+num);
  function rodadaOvos() {
    const todos = ler("usum_rancho", {}), quem = [];
    Object.keys(todos).forEach((l) => { const dc = todos[l].dc; if (dc && dc.a && dc.b && dc.v !== 2) conferirCasal(l); });
    Object.keys(todos).forEach((l) => { const dc = rancho(l).dc; if (dc && dc.a && dc.b && porOvos(l)) quem.push(todos[l].nm || l); });
    if (quem.length) publicar("ic:daycare", `🥚 Apareceu ovo no Day Care de <b>${quem.slice(0, 4).map(esc).join(", ")}</b>${quem.length > 4 ? " e +" + (quem.length - 4) : ""}! Choca em ${CFG.chocarMinutos} min com <b>!chocar</b>`);
  }
  // ovos como estão agora (para o site, que não grava nada)
  function ovosVer(dc, agora) {
    agora = agora || Date.now();
    return ((dc && dc.ov) || []).map((o) => ({ n: o.n, s: o.s, pronto: agora - o.t >= CFG.chocarMinutos * 60e3, min: Math.max(0, Math.ceil((o.t + CFG.chocarMinutos * 60e3 - agora) / 60e3)) }));
  }


  /* ---------- Bolhas de chat conquistadas (além de Sol e Lua) ----------
     rancho   = amizade perfeita no rancho (a 1ª borda Rancho)
     cinefilo = ficou numa live de filme até o fim (falou no começo e nos últimos 20 min)
     usum_bolhas = { login: { tem: ["rancho"], usa: "rancho" } }. A nova já entra em uso; !bolha equipe volta para Sol/Lua. */
  const BOLHAS = { rancho: { n: "Rancho", ic: "🌱", como: "faça uma amizade perfeita no rancho (!rancho pikachu)", ganhou: "amizade perfeita no rancho" },
    cinefilo: { n: "Cinéfilo", ic: "🎬", como: "fique numa live de filme até o fim, conversando", ganhou: "ficou no filme até o fim" },
    neon: { n: "Neon", ic: "✨", como: "capture 50 Pokémon shiny", ganhou: "capturou 50 shiny" },
    raid: { n: "Raid", ic: "⚔️", como: "participe de 10 Raids", ganhou: "lutou em 10 Raids" },
    dojo: { n: "Dojo", ic: "🥋", como: "complete 10 treinos no dojo do rancho", ganhou: "completou 10 treinos no dojo" },
    sub: { n: "Sub", ic: "💜", como: "seja sub do canal", ganhou: "é sub do canal" },
    bits: { n: "Bits", ic: "💎", como: "mande 200 bits no canal (somando tudo)", ganhou: "mandou 200 bits" },
    torre: { n: "Torre de Alola", ic: "🗼", como: "vença a Torre dos Líderes de Alola inteira (!torre)", ganhou: "venceu a Torre de Alola" },
    blade: { n: "Blade", ic: "🗡️", como: "esteja no chat quando rolar o !marvel blade na maratona", ganhou: "estava no chat na maratona" },
    elektra: { n: "Elektra", ic: "🥢", como: "esteja no chat quando rolar o !marvel elektra na maratona", ganhou: "estava no chat na maratona" },
    xmen: { n: "X-Men", ic: "❌", como: "esteja no chat quando rolar o !marvel xmen na maratona", ganhou: "estava no chat na maratona" },
    spider: { n: "Spider", ic: "🕷️", como: "esteja no chat quando rolar o !marvel spider na maratona", ganhou: "estava no chat na maratona" },
    ghost: { n: "Ghost Rider", ic: "🔥", como: "esteja no chat quando rolar o !marvel ghost na maratona", ganhou: "estava no chat na maratona" },
    avengers: { n: "Avengers", ic: "🛡️", como: "esteja no chat quando rolar o !marvel avengers na maratona", ganhou: "estava no chat na maratona" },
    ironman: { n: "Iron Man", ic: "🤖", como: "esteja no chat quando rolar o !marvel ironman na maratona", ganhou: "estava no chat na maratona" },
    hulk: { n: "Hulk", ic: "💚", como: "esteja no chat quando rolar o !marvel hulk na maratona", ganhou: "estava no chat na maratona" },
    thor: { n: "Thor", ic: "🔨", como: "esteja no chat quando rolar o !marvel thor na maratona", ganhou: "estava no chat na maratona" },
    thanos: { n: "Thanos", ic: "🟣", como: "esteja no chat quando rolar o !marvel thanos na maratona", ganhou: "estava no chat na maratona" },
    capamerica: { n: "Capitão América", ic: "🛡️", como: "esteja no chat quando rolar o !marvel capamerica na maratona", ganhou: "estava no chat na maratona" },
    capmarvel: { n: "Capitã Marvel", ic: "⭐", como: "esteja no chat quando rolar o !marvel capmarvel na maratona", ganhou: "estava no chat na maratona" },
    quarteto: { n: "Quarteto Fantástico", ic: "4️⃣", como: "esteja no chat quando rolar o !marvel quarteto na maratona", ganhou: "estava no chat na maratona" },
    wolverine: { n: "Wolverine", ic: "🐾", como: "esteja no chat quando rolar o !marvel wolverine na maratona", ganhou: "estava no chat na maratona" },
    punisher: { n: "Justiceiro", ic: "💀", como: "esteja no chat quando rolar o !marvel punisher na maratona", ganhou: "estava no chat na maratona" },
    venom: { n: "Venom", ic: "🦷", como: "esteja no chat quando rolar o !marvel venom na maratona", ganhou: "estava no chat na maratona" },
    morbius: { n: "Morbius", ic: "🦇", como: "esteja no chat quando rolar o !marvel morbius na maratona", ganhou: "estava no chat na maratona" },
    deadpool: { n: "Deadpool", ic: "⚔️", como: "esteja no chat quando rolar o !marvel deadpool na maratona", ganhou: "estava no chat na maratona" },
    eternals: { n: "Eternos", ic: "✨", como: "esteja no chat quando rolar o !marvel eternos na maratona", ganhou: "estava no chat na maratona" },
    guardioes: { n: "Guardiões da Galáxia", ic: "🚀", como: "esteja no chat quando rolar o !marvel guardioes na maratona", ganhou: "estava no chat na maratona" },
    phoenix: { n: "Fênix", ic: "🔥", como: "esteja no chat quando rolar o !marvel phoenix na maratona", ganhou: "estava no chat na maratona" },
    antman: { n: "Homem-Formiga", ic: "🐜", como: "esteja no chat quando rolar o !marvel antman na maratona", ganhou: "estava no chat na maratona" },
    pantera: { n: "Pantera Negra", ic: "🐾", como: "esteja no chat quando rolar o !marvel pantera na maratona", ganhou: "estava no chat na maratona" },
    thunderbolts: { n: "Thunderbolts", ic: "⚡", como: "esteja no chat quando rolar o !marvel thunderbolts na maratona", ganhou: "estava no chat na maratona" },
    strange: { n: "Doutor Estranho", ic: "🌀", como: "esteja no chat quando rolar o !marvel strange na maratona", ganhou: "estava no chat na maratona" },
    lobisomem: { n: "Lobisomem", ic: "🐺", como: "esteja no chat quando rolar o !marvel lobisomem na maratona", ganhou: "estava no chat na maratona" },
    joyride: { n: "Joy Ride", ic: "🚛", como: "esteja no chat quando rolar o !cineminha joy ride no Cineminha", ganhou: "assistiu Joy Ride no Cineminha" },
    beautiful: { n: "Beautiful Thing", ic: "🏳️‍🌈", como: "esteja no chat quando rolar o !cineminha beautifulthing no Cineminha", ganhou: "assistiu Beautiful Thing no Cineminha" },
    kraven: { n: "Kraven", ic: "🦁", como: "esteja no chat quando rolar o !marvel kraven na maratona", ganhou: "estava no chat na maratona" },
    shangchi: { n: "Shang-Chi", ic: "🐉", como: "esteja no chat quando rolar o !marvel shangchi na maratona", ganhou: "estava no chat na maratona" },
    irmandade: { n: "Irmandade de Mutantes", ic: "🧲", como: "esteja no chat quando rolar o !marvel irmandade na maratona", ganhou: "estava no chat na maratona" },
    simbionte: { n: "Venom Simbionte", ic: "🖤", como: "esteja no chat quando rolar o !marvel venom na maratona", ganhou: "estava no chat na maratona" },
    japao: { n: "Japão", ic: "🌸", como: "digite !japao no chat", ganhou: "digitou !japao" },
    brasil: { n: "Brasil", ic: "🇧🇷", como: "digite !brasil no chat", ganhou: "digitou !brasil" },
    britney: { n: "Britney", ic: "💖", como: "digite !britney no chat", ganhou: "digitou !britney" },
    anipoke: { n: "Anipoke", ic: "⚡", como: "digite !anipoke no chat", ganhou: "digitou !anipoke" },
    goh: { n: "Goh", ic: "🌀", como: "digite !goh no chat", ganhou: "digitou !goh" },
    koharu: { n: "Koharu", ic: "🌸", como: "digite !koharu no chat", ganhou: "digitou !koharu" },
    night: { n: "Night", ic: "🌃", como: "digite !night no chat", ganhou: "digitou !night" },
    love: { n: "Love", ic: "💘", como: "digite !love no chat", ganhou: "digitou !love" },
    manha: { n: "Manhã", ic: "🌅", como: "digite !manha no chat", ganhou: "digitou !manha" },
    tarde: { n: "Tarde", ic: "🌇", como: "digite !tarde no chat", ganhou: "digitou !tarde" },
    necrozma: { n: "Necrozma", ic: "💎", como: "esteja no chat quando o Camaleão ou o Quarty liberar com !necrozma", ganhou: "estava no chat quando liberaram" },
    ultranecrozma: { n: "Ultra Necrozma", ic: "🌟", como: "esteja no chat quando o Camaleão ou o Quarty liberar com !ultranecrozma", ganhou: "estava no chat quando liberaram" },
    solgaleo: { n: "Solgaleo", ic: "☀️", como: "esteja no chat quando o Camaleão ou o Quarty liberar com !solgaleo", ganhou: "estava no chat quando liberaram" },
    lunala: { n: "Lunala", ic: "🌙", como: "esteja no chat quando o Camaleão ou o Quarty liberar com !lunala", ganhou: "estava no chat quando liberaram" },
    xerneas: { n: "Xerneas", ic: "🦌", como: "esteja no chat quando o Camaleão ou o Quarty liberar com !xerneas", ganhou: "estava no chat quando liberaram" },
    yveltal: { n: "Yveltal", ic: "🦅", como: "esteja no chat quando o Camaleão ou o Quarty liberar com !yveltal", ganhou: "estava no chat quando liberaram" },
    reshiram: { n: "Reshiram", ic: "🤍", como: "esteja no chat quando o Camaleão, o Quarty ou a Purple liberar com !reshiram", ganhou: "estava no chat quando liberaram" },
    zekrom: { n: "Zekrom", ic: "🖤", como: "esteja no chat quando o Camaleão, o Quarty ou a Purple liberar com !zekrom", ganhou: "estava no chat quando liberaram" },
    yinyang: { n: "Yin-Yang", ic: "☯️", como: "entre na Equipe Black (!black) ou White (!white)", ganhou: "entrou numa equipe de Black e White" },
    bestwishes: { n: "Best Wishes", ic: "🧢", como: "digite !bestwishes no chat", ganhou: "digitou !bestwishes" },
    switch: { n: "Switch", ic: "🎮", como: "registre seu friend code com !fc SW-1234-5678-9012 (ele aparece embaixo das suas mensagens)", ganhou: "registrou o friend code" },
    mario: { n: "Mario", ic: "🍄", como: "registre seu friend code com !fc SW-1234-5678-9012", ganhou: "registrou o friend code" },
    "tp-normal": { n: "Tipo Normal", ic: "⚪", como: "digite !bolha normal no chat", ganhou: "digitou !bolha normal" },
    "tp-lutador": { n: "Tipo Lutador", ic: "🥊", como: "digite !bolha lutador no chat", ganhou: "digitou !bolha lutador" },
    "tp-voador": { n: "Tipo Voador", ic: "🪶", como: "digite !bolha voador no chat", ganhou: "digitou !bolha voador" },
    "tp-veneno": { n: "Tipo Veneno", ic: "☠️", como: "digite !bolha veneno no chat", ganhou: "digitou !bolha veneno" },
    "tp-terra": { n: "Tipo Terra", ic: "⛰️", como: "digite !bolha terra no chat", ganhou: "digitou !bolha terra" },
    "tp-pedra": { n: "Tipo Pedra", ic: "🪨", como: "digite !bolha pedra no chat", ganhou: "digitou !bolha pedra" },
    "tp-inseto": { n: "Tipo Inseto", ic: "🐞", como: "digite !bolha inseto no chat", ganhou: "digitou !bolha inseto" },
    "tp-fantasma": { n: "Tipo Fantasma", ic: "👻", como: "digite !bolha fantasma no chat", ganhou: "digitou !bolha fantasma" },
    "tp-metal": { n: "Tipo Metal", ic: "⚙️", como: "digite !bolha metal no chat", ganhou: "digitou !bolha metal" },
    "tp-fogo": { n: "Tipo Fogo", ic: "🔥", como: "digite !bolha fogo no chat", ganhou: "digitou !bolha fogo" },
    "tp-agua": { n: "Tipo Água", ic: "💧", como: "digite !bolha agua no chat", ganhou: "digitou !bolha agua" },
    "tp-planta": { n: "Tipo Planta", ic: "🍃", como: "digite !bolha planta no chat", ganhou: "digitou !bolha planta" },
    "tp-eletrico": { n: "Tipo Elétrico", ic: "⚡", como: "digite !bolha eletrico no chat", ganhou: "digitou !bolha eletrico" },
    "tp-psiquico": { n: "Tipo Psíquico", ic: "🔮", como: "digite !bolha psiquico no chat", ganhou: "digitou !bolha psiquico" },
    "tp-gelo": { n: "Tipo Gelo", ic: "❄️", como: "digite !bolha gelo no chat", ganhou: "digitou !bolha gelo" },
    "tp-dragao": { n: "Tipo Dragão", ic: "🐉", como: "digite !bolha dragao no chat", ganhou: "digitou !bolha dragao" },
    "tp-sombrio": { n: "Tipo Sombrio", ic: "🌙", como: "digite !bolha sombrio no chat", ganhou: "digitou !bolha sombrio" },
    "tp-fada": { n: "Tipo Fada", ic: "✨", como: "digite !bolha fada no chat", ganhou: "digitou !bolha fada" },
    pride: { n: "Pride", ic: "🏳️‍🌈", como: "digite !pride no chat", ganhou: "digitou !pride: orgulho LGBTQIA+" },
    anonovo: { n: "Ano Novo", ic: "🎆", como: "converse no chat na virada do ano (de 31 de dezembro até 2 de janeiro)", ganhou: "virou o ano com a gente" },
    natal: { n: "Natal", ic: "🎄", como: "converse no chat na época de Natal (até 6 de janeiro)", ganhou: "passou o Natal com a gente" } };
  // total de bits que a pessoa já mandou (as fitas guardam em pk_treinadores)
  const bitsDe = (login) => { try { return ((JSON.parse(localStorage.getItem("pk_treinadores") || "{}")[login]) || {}).bits || 0; } catch (e) { return 0; } };
  // contadores das bolhas novas: r.sh (shiny capturados) e r.rd (Raids que lutou)
  function shinyTotal(login) {
    const cx = (S().caixa ? S().caixa(login) : {}) || {}, naCaixa = Object.values(cx.p || {}).reduce((a, e) => a + (e.s || 0), 0);
    return Math.max(naCaixa, rancho(login).sh || 0);
  }
  function checarBolhas(login, nome) {
    if (shinyTotal(login) >= 50) darBolha(login, nome || nomeTreinador(login), "neon");
    if ((rancho(login).rd || 0) >= 10) darBolha(login, nome || nomeTreinador(login), "raid");
    if ((rancho(login).dt || 0) >= 10) darBolha(login, nome || nomeTreinador(login), "dojo");
    const bt = bitsDe(login);
    if (bt >= 200) darBolha(login, nome || nomeTreinador(login), "bits");
    if (bt >= 100 && !rancho(login).bb) {   // borda Bits (vale para qualquer Pokémon parceiro): avisa uma vez
      mudarR(login, (r) => { r.bb = 1; });
      const pc = ler("usum_parceiros", {})[login];
      publicarEv({ tipo: "borda", login, nome: nome || nomeTreinador(login), num: pc ? pc.num : 25, pnome: pc ? USUM.nomeDe(pc.num) : "qualquer parceiro", borda: "bits", bordaNome: "Bits" });
    }
    // a fita é dada pela tela do chat (que tem as fitas); a tela da Raid só conta as vitórias
    if ((rancho(login).rv || 0) >= 50 && USUM.darFita) USUM.darFita(login, nome || nomeTreinador(login), "raid");
  }
  // Raid: r.rd = Raids que lutou, r.rv = vitórias, r.ru = { num: vezes que esse Pokémon lutou }
  function contarRaid(login, nome, venceu, usados) {
    const antes = bordaRaid(login);
    mudarR(login, (r) => { r.rd = (r.rd || 0) + 1; if (venceu) r.rv = (r.rv || 0) + 1; if (nome) r.nm = nome;
      r.ru = r.ru || {}; (usados || []).forEach((n) => { r.ru[n] = (r.ru[n] || 0) + 1; }); });
    checarBolhas(login, nome);
    const depois = bordaRaid(login);
    if (depois && depois !== antes) publicarEv({ tipo: "borda", login, nome: nome || nomeTreinador(login), num: depois, pnome: USUM.nomeDe(depois), borda: "raid", bordaNome: "Raid" });
    return rancho(login).rd;
  }
  // a borda "Raid" fica no Pokémon que a pessoa mais usou em Raids (a partir de 5 Raids com ele)
  function bordaRaid(login) {
    const ru = rancho(login).ru || {}; let melhor = 0, max = 0;
    Object.entries(ru).forEach(([n, v]) => { if (v > max) { max = v; melhor = +n; } });
    return max >= 5 ? melhor : 0;
  }
  function bolhasDe(login) { return ler("usum_bolhas", {})[login] || { tem: [] }; }
  function bolhaDe(login) { const b = bolhasDe(login); return b.usa && (b.tem || []).includes(b.usa) ? b.usa : ""; }
  function darBolha(login, nome, id, op) {
    const todos = ler("usum_bolhas", {}), b = todos[login] || (todos[login] = { tem: [] });
    if ((b.tem || []).includes(id)) return false;
    // semTrocar: quem já usa outra bolha continua com ela (a nova fica guardada para o !bolha)
    b.tem = (b.tem || []).concat(id); if (!(op && op.semTrocar && b.usa)) b.usa = id; gravar("usum_bolhas", todos);
    publicar(id === "rancho" ? "ic:casa" : "rancho:ic-daycare", `🫧 <b>${esc(nome)}</b> conquistou a <b>bolha ${BOLHAS[id].n}</b> ${BOLHAS[id].ic} no chat! (${BOLHAS[id].ganhou}) · troque com <b>!bolha</b>`, login);
    return true;
  }
  // filme: anota quem falou e quando; no !evento fim vê quem ficou até o fim
  const filmeAtivo = () => { try { return ((JSON.parse(localStorage.getItem("pk_sessao") || "null") || {}).eventos || []).includes("premier"); } catch (e) { return false; } };
  function anotarCinema(m) {
    if (!filmeAtivo()) return;
    const c = ler("usum_cine_sessao", {}); if (!c.t0) { c.t0 = Date.now(); c.q = {}; }
    const e = c.q[m.login] || (c.q[m.login] = [Date.now(), 0, m.nome]); e[1] = Date.now(); e[2] = m.nome;
    gravar("usum_cine_sessao", c);
  }
  function fimDoFilme() {
    const c = ler("usum_cine_sessao", {}); localStorage.removeItem("usum_cine_sessao");
    if (!c.t0) return;
    const fim = Date.now(); if (fim - c.t0 < 20 * 60e3) return;   // filme curto demais (ou ligou sem querer)
    Object.entries(c.q || {}).forEach(([l, [ini, ult, nome]]) => { if (ini <= fim - 30 * 60e3 && ult >= fim - 20 * 60e3) darBolha(l, nome || l, "cinefilo"); });
  }


  /* ---------- Check-in: na primeira mensagem de cada live (dia), a pessoa ganha itens e aparece um cartão no chat.
     Dias seguidos aumentam o prêmio (a cada 5 dias seguidos: Ultra Ball e Hiper Mel). usum_checkin = { login: { d: "2026-11-23", s: dias seguidos, tot } } ---------- */
  const hojeStr = (t) => { const d = new Date(t || Date.now()); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  function checkin(m) {
    if (USUM.offline && USUM.offline()) return;
    if (!m.login || /bot$/i.test(m.login) || m.login === "streamelements" || m.login === "nightbot") return;
    const todos = ler("usum_checkin", {}), eu = todos[m.login] || {}, hoje = hojeStr();
    if (eu.d === hoje) return;
    const ontem = hojeStr(Date.now() - 864e5), seguidos = eu.d === ontem ? (eu.s || 1) + 1 : 1;
    todos[m.login] = { d: hoje, s: seguidos, tot: (eu.tot || 0) + 1 }; gravar("usum_checkin", todos);
    const cores = ["red", "blue", "yellow", "green", "pink", "white", "black"], ap = cores[Math.floor(Math.random() * 7)] + "-apricorn";
    const premio = [["bola:great", 2, "Great Balls"], ["mel", 1, "Mel"], ["essencia", 3, "Essência"], [ap, 1, ITENS[ap].n]];
    if (seguidos % 5 === 0) premio.push(["bola:ultra", 1, "Ultra Ball"], ["hiper-mel", 1, "Hiper Mel"]);
    premio.forEach(([id, n]) => { if (/^bola:/.test(id)) S().darBola(m.login, id.slice(5), n); else dar(m.login, id, n); });
    mudarR(m.login, (r) => { r.nm = m.nome; });
    publicarEv({ tipo: "checkin", login: m.login, nome: m.nome, seguidos, tot: (eu.tot || 0) + 1,
      itens: premio.map(([id, n, nome]) => ({ img: /^bola:/.test(id) ? USUM.urlBola(id.slice(5)) : urlItem(id), n, nome })) });
  }
  /* ---------- casinha: móveis feitos na bancada ---------- */
  const MOVEIS = {
    cama: { n: "Cama", custo: { "white-apricorn": 2, "pink-apricorn": 1 } },
    tapete: { n: "Tapete Poké Ball", custo: { "red-apricorn": 1, "white-apricorn": 1 } },
    mesa: { n: "Mesa", custo: { "green-apricorn": 1, "hard-stone": 1 } },
    poltrona: { n: "Poltrona", custo: { "white-apricorn": 1, "pink-apricorn": 1 } },
    sofa: { n: "Sofá", custo: { "red-apricorn": 2, "pink-apricorn": 1 } },
    quadro: { n: "Quadro", custo: { "green-apricorn": 1, "blue-apricorn": 1, "yellow-apricorn": 1 } },
    tv: { n: "TV", custo: { "hard-stone": 2, "black-apricorn": 1 } },
    fogao: { n: "Fogão", custo: { "hard-stone": 3, "red-apricorn": 1 } },
    geladeira: { n: "Geladeira", custo: { "hard-stone": 3, "white-apricorn": 2 } },
    computador: { n: "Computador", custo: { "hard-stone": 3, "stardust": 1 } },
    "pikachu-plush": { n: "Pelúcia de Pikachu", custo: { "yellow-apricorn": 3 } },
    "snorlax-plush": { n: "Pelúcia de Snorlax", custo: { "blue-apricorn": 2, "white-apricorn": 2 } },
    "kecleon-plush": { n: "Pelúcia de Kecleon", custo: { "green-apricorn": 2, "red-apricorn": 1, "star-piece": 1 } },
    "tv-pikachu": { n: "TV do Pikachu", custo: { "yellow-apricorn": 3, "hard-stone": 2, "stardust": 1 } }
  };
  function acharMovel(txt) {
    const q = limpa(txt).replace(/\b(de|do|da)\b/g, " ").replace(/\s+/g, "");
    if (!q) return null;
    const ks = Object.keys(MOVEIS), n = (k) => [limpa(MOVEIS[k].n).replace(/\b(de|do|da)\b/g, " ").replace(/\s+/g, ""), k.replace(/-/g, "")];
    return ks.find((k) => n(k).includes(q)) || ks.find((k) => n(k).some((x) => x.includes(q) || q.includes(x)));
  }
  function fazerMovel(login, nome, k) {
    const r = rancho(login);
    if ((r.mv || []).includes(k)) return { erro: "jatem" };
    const M = MOVEIS[k];
    if (!temTudo(login, M.custo)) return { erro: "falta", falta: faltaDe(login, M.custo) };
    gastar(login, M.custo);
    mudarR(login, (x) => { x.nm = nome; x.mv = (x.mv || []).concat(k); });
    return { ok: 1, total: (r.mv || []).length + 1 };
  }

  /* ---------- avisos no chat ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  function publicarEv(ev) { if (USUM.publicarFeed) USUM.publicarFeed(ev); }
  // img: id de item (sprite), "num:123" (Pokémon) ou "rancho:arquivo" (asset do rancho)
  // avisos do rancho (forja, horta, apiário, pedreira, Day Care, dojo...) não aparecem mais no layout do OBS.
  // Para voltar a mostrar: avisosRanchoNoLayout: true no core/config.js
  function publicar(img, html, login) { if (!/github\.io$/.test(location.hostname) && !(window.USUM_CONFIG || {}).avisosRanchoNoLayout) return; publicarEv({ tipo: "rancho", img, html, login }); }
  const nomeP = (n) => esc(USUM.nomeDe(n));
  const listaCusto = (c) => Object.entries(c).map(([id, n]) => `${n} ${esc(ITENS[id].n)}`).join(" + ");

  /* ---------- comandos ---------- */
  // Rancho Pokéfriends saiu da live: agora é a Vila Rancho do Camaleão Online. Ficam na live só a evolução e as bolhas.
  const RANCHO_NO_JOGO = true, avisoJogo = {};
  const RANCHO_FORA = /^!(itens|item|usar|forja|forjar|horta|plantar|colher|pescar|pesca|fazer|rancho|casa|receitas|daycare|creche|chocar|pedreira|minerar|mel|hipermel|apiario|apiário|tm|slot|dojo|treinar|segurar|equipar)\b/;
  const CMD = /^!(carteira|bolahorda|comprarhorda|evostatus|evolucao|evolução|comoevoluir|itens|item|usar|forja|forjar|horta|plantar|colher|pescar|pesca|fazer|rancho|casa|receitas|daycare|creche|chocar|bolha|bolhas|pedreira|minerar|mel|hipermel|apiario|apiário|tm|slot|ensinar|comprartm|comprarhm|dojo|treinar|segurar|equipar)\b/;
  let lider = false;
  const site = /github\.io$/.test(location.hostname);
  const SO_BOLHA = !!window.USUM_SO_BOLHA;   // tela do Cineminha: o rancho só cuida do !bolha (nada de rodadas, ovos ou outros comandos)
  if (USUM.aoMensagem && !site && !SO_BOLHA && navigator.locks && navigator.locks.request) navigator.locks.request("usum_rancho", () => { lider = true; return new Promise(() => {}); }).catch(() => {});
  else if (!(navigator.locks && navigator.locks.request)) lider = true;
  function comando(m) {
    const txt = String(m.texto || "").trim(), low = txt.toLowerCase(), mt = low.match(CMD);
    if (!mt) return;
    const cmd = mt[1], arg = txt.slice(mt[0].length).trim(), L = m.login, N = m.nome;
    const url = USUM.pokedexUrl ? ` · veja em <b>${esc(USUM.pokedexUrl.replace(/^https?:\/\//, "").replace(/\/?$/, "/"))}?u=${esc(L)}</b>` : "";
    // !carteira: ₽ da Horda e Pokébolas de Horda · !bolahorda great: equipa a bola da Horda · !comprarhorda great 5: compra pelo chat
    if (cmd === "carteira" || cmd === "bolahorda" || cmd === "comprarhorda") {
      if (cmd === "bolahorda" && arg) { const id = acharBolaHorda(arg); if (!id) return publicar("bola:poke", `Bolas de Horda: ${Object.values(BOLAS_HORDA).map((b) => b.n).join(", ")}`, L);
        hordaEquipar(L, id); const c = hordaCarteira(L); return publicar("bola:" + id.replace("-ball", ""), `🎯 <b>${esc(N)}</b> equipou <b>${BOLAS_HORDA[id].n} de Horda</b> (tem ${c.bolas[id]})${c.bolas[id] ? "" : ": compre na loja do Camaleão Online ou com !comprarhorda"}`, L); }
      if (cmd === "comprarhorda") { const p = arg.split(/\s+/), q = +(p.find((x) => /^\d+$/.test(x)) || 1), id = acharBolaHorda(p.filter((x) => !/^\d+$/.test(x)).join(" ") || "poke");
        const r = hordaComprar(L, id, q); if (r.erro === "bola") return publicar("bola:poke", `Use <b>!comprarhorda great 5</b> (bolas: poke, great, ultra, quick, dusk, net)`, L);
        if (r.erro) return publicar("bola:" + id.replace("-ball", ""), `<b>${esc(N)}</b>, faltam <b>${r.custo - r.tem} ₽ da Horda</b> (custa ${r.custo}, você tem ${r.tem})`, L);
        return publicar("bola:" + id.replace("-ball", ""), `🛒 <b>${esc(N)}</b> comprou ${r.q}× <b>${BOLAS_HORDA[id].n} de Horda</b> por ${r.custo} ₽ da Horda`, L); }
      const c = hordaCarteira(L), tem = Object.keys(BOLAS_HORDA).filter((k) => c.bolas[k] > 0);
      return publicar("bola:" + (c.eq || "poke-ball").replace("-ball", ""), `💰 <b>${esc(N)}</b>: <b>${c.din} ₽ da Horda</b> · ${tem.length ? tem.map((k) => `${c.bolas[k]}× ${BOLAS_HORDA[k].n}`).join(", ") : "sem Pokébolas de Horda"} · equipada: <b>${c.eq ? BOLAS_HORDA[c.eq].n : "nenhuma (Poké Ball grátis)"}</b>`, L);
    }
    if (cmd === "itens" || cmd === "item") {
      const it = rancho(L).it || {}, ks = Object.keys(it).filter((k) => ITENS[k] && it[k] > 0);
      if (!ks.length) return publicar("ic:mochila", `🎒 <b>${esc(N)}</b>, sua mochila do rancho está vazia. Capture Pokémon (com !cap) para achar itens!`, L);
      const ord = ["mel", "pedra", "troca", "forma", "mat"];
      ks.sort((a, b) => (b === "essencia") - (a === "essencia") || ord.indexOf(ITENS[a].c) - ord.indexOf(ITENS[b].c));
      return publicar("ic:mochila", `🎒 <b>${esc(N)}</b>: ` + ks.slice(0, 10).map((k) => `<img class="mini-item" src="${urlItem(k)}">${it[k]}× ${esc(ITENS[k].n)}`).join(" · ") + (ks.length > 10 ? ` e mais ${ks.length - 10}` : "") + url, L);
    }
    if (cmd === "rancho" && arg) {
      if (/^(tirar|sair|buscar|nenhum)$/i.test(limpa(arg))) { mudarR(L, (r) => { delete r.ami; }); return publicar("ic:casa", `🏡 <b>${esc(N)}</b> buscou o Pokémon do Cantinho da Amizade`, L); }
      const tem = new Set(donos(L)), n = palavrasPoke(arg).map((w) => (USUM.lerPokemon(w) || {}).num).find((x) => x && tem.has(x));
      if (!n) return publicar("ic:casa", `🏡 <b>${esc(N)}</b>, escolha um Pokémon que você tem: <b>!rancho pikachu</b>. Ele mora no rancho e ganha amizade; com amizade cheia, libera a <b>borda Rancho</b>`, L);
      mudarR(L, (r) => { r.nm = N; r.ami = n; });
      const pts = (rancho(L).am || {})[n] || 0;
      return publicar("num:" + n, `🏡 ${nomeP(n)} foi morar no rancho de <b>${esc(N)}</b>! Amizade ${Math.min(pts, CFG.amizadeBorda)}/${CFG.amizadeBorda}` + (temBordaRancho(L, n) ? " · já tem a borda Rancho ✓" : " · com amizade cheia libera a <b>borda Rancho</b>"), L);
    }
    if (cmd === "rancho" || cmd === "casa" || cmd === "receitas") {
      const r = rancho(L), [a, f] = ajudantes(L, "forja"), [ag, gr] = ajudantes(L, "horta");
      return publicar("ic:casa", `🏡 Rancho de <b>${esc(N)}</b>: forja ${a && f ? `🔥 ${nomeP(a)} + ${nomeP(f)}` : "apagada (precisa de um Pokémon de Aço, Terra ou Pedra e um de Fogo)"} · horta ${ag && gr ? `💧 ${nomeP(ag)} + ${nomeP(gr)}` : "parada (precisa de Água e Grama)"} · ${(r.mv || []).length} móveis · vara ${["velha", "boa", "super"][r.vr || 0]}` + url, L);
    }
    if (cmd === "usar" && /^(hiper\s*)?mel\b/.test(limpa(arg))) { m = Object.assign({}, m, { texto: "!" + (/^hiper/.test(limpa(arg)) ? "hipermel" : "mel") }); return comando(m); }
    // !evostatus [pokémon]: o que falta para evoluir (nível e item). Sem nome = o parceiro
    if (cmd === "evostatus" || cmd === "evolucao" || cmd === "evolução" || cmd === "comoevoluir") {
      const SV = S(), parc = ler("usum_parceiros", {})[L];
      let num = 0, sh = false;
      if (arg) { const pk = USUM.lerPokemon(arg); num = pk && (USUM.formaPadraoAlola ? USUM.formaPadraoAlola(pk) : pk).num; sh = !!(pk && pk.shiny); }
      else if (parc) { num = parc.num; sh = !!parc.shiny; }
      if (!num) return publicar("ic:mochila", `🧬 <b>${esc(N)}</b>, escolha um parceiro com <b>!pokemon</b> ou escreva o nome: <b>!evostatus eevee</b>`, L);
      const filhos = SV.evolucoes(num);
      if (!filhos.length) return publicar("num:" + num, `🧬 ${nomeP(num)} já está na forma final, não evolui mais`, L);
      const lista = SV.individuos(L, num), ind = lista.find((x) => !!x.s === sh) || lista[0], tem = !!ind, nivel = tem ? SV.nivelDe(ind, num) : 0;
      const partes = filhos.map((f) => {
        const nv = SV.nivelParaEvoluir(f), item = itemParaEvoluir(f), q = item ? qtd(L, item) : 0;
        const pedNv = nv > 0 ? (tem ? (nivel >= nv ? `nível ${nv} ✅` : `nível ${nv} ❌ (está no ${nivel})`) : `nível ${nv}`) : "";
        const pedIt = item ? (tem ? (q > 0 ? `${ITENS[item].n} ✅` : `${ITENS[item].n} ❌ (${ondeAchar(item, true)})`) : `${ITENS[item].n} (${ondeAchar(item, true)})`) : "";
        const pronto = tem && (!nv || nivel >= nv) && (!item || q > 0);
        return `<b>${nomeP(f)}</b>: ${[pedNv, pedIt].filter(Boolean).join(" + ") || "sem requisito"}${pronto ? " · <b>pronto!</b>" : ""}`;
      });
      const algum = tem && filhos.some((f) => { const nv = SV.nivelParaEvoluir(f), it = itemParaEvoluir(f); return (!nv || nivel >= nv) && (!it || qtd(L, it) > 0); });
      return publicar("num:" + num + (sh ? ":s" : ""), `🧬 ${tem ? "" : "Para evoluir, "}${nomeP(num)}${tem ? ` de <b>${esc(N)}</b> (Nv. ${nivel})` : ""} → ${partes.join(" · ")}${algum ? ` · resgate <b>Evoluir meu Pokémon</b> e escreva o nome da evolução` : tem ? "" : ` · você ainda não tem ${nomeP(num)}`}${USUM.pokedexUrl ? ` · guia: <b>${esc(USUM.pokedexUrl.replace(/^https?:\/\//, "").replace(/\/?$/, "/"))}?p=evolucao</b>` : ""}`, L);
    }
    if (cmd === "usar") {
      const id = acharItem(arg, (k) => ITENS[k].c !== "mat" && ITENS[k].c !== "mel");
      if (!id) return publicar("ic:mochila", `<b>${esc(N)}</b>, não achei esse item 🤔 (ex: <b>!usar pedra do fogo</b>, <b>!usar néctar rosa</b>)`, L);
      if (qtd(L, id) < 1) return publicar(id, `<b>${esc(N)}</b>, você não tem <b>${esc(ITENS[id].n)}</b>. Ele aparece capturando Pokémon!`, L);
      const parc = ler("usum_parceiros", {})[L];
      if (!parc) return publicar(id, `<b>${esc(N)}</b>, escolha um parceiro com <b>!pokemon</b> antes de usar itens`, L);
      if (FORMA_ITEM[id] && [].concat(FORMA_ITEM[id][0]).includes(parc.num)) {
        const [, modo] = FORMA_ITEM[id];
        let nova;
        if (modo === "troca") nova = parseInt(parc.forma, 10) ? 0 : 1;
        else if (modo === "rotom") { const w = limpa(arg).split(" ").find((x) => ROTOM[x] != null); nova = w != null ? ROTOM[w] : ((parseInt(parc.forma, 10) || 0) + 1) % 6; }
        else nova = modo;
        if ((parseInt(parc.forma, 10) || 0) === nova) return publicar(id, `<b>${esc(N)}</b>, seu ${nomeP(parc.num)} já está nessa forma`, L);
        if (!ITENS[id].chave) dar(L, id, -1);
        trocarForma(L, parc, nova);
        const nf = nova ? USUM.nomeForma(parc.num, String(nova).padStart(4, "0")) : "forma normal";
        return publicar("num:" + parc.num + ":" + (parc.shiny ? "s" : "") + ":" + (nova ? String(nova).padStart(4, "0") : ""), `✨ <b>${esc(N)}</b> usou <b>${esc(ITENS[id].n)}</b> e ${nomeP(parc.num)} mudou para <b>${esc(nf)}</b>!`, L);
      }
      if (FORMA_ITEM[id]) return publicar(id, `<b>${esc(N)}</b>, ${esc(ITENS[id].n)} só funciona com ${[].concat(FORMA_ITEM[id][0]).map(nomeP).join(" / ")} como parceiro`, L);
      return publicar(id, `<b>${esc(N)}</b>, não precisa usar ${esc(ITENS[id].n)}: ela sai sozinha da mochila quando você resgata <b>Evoluir meu Pokémon</b> (ex: escreva <i>vaporeon</i> no resgate)`, L);
    }
    if (cmd === "forja" && arg && NINGUEM.test(limpa(arg))) { escolherAjudantes(L, "forja", arg); return publicar("rancho:forja-apagada", `🔨 <b>${esc(N)}</b> apagou a forja (ninguém trabalhando)`, L); }
    if (cmd === "horta" && arg && NINGUEM.test(limpa(arg))) { escolherAjudantes(L, "horta", arg); return publicar("rancho:terra-seca", `🌱 <b>${esc(N)}</b> deixou a horta sem ajudantes`, L); }
    if (cmd === "forja" && arg) {
      const [a, b] = escolherAjudantes(L, "forja", arg);
      const [aa, ff] = ajudantes(L, "forja");
      return publicar("rancho:forja-acesa", `🔨 Forja de <b>${esc(N)}</b>: ${aa ? nomeP(aa) : "<i>sem Aço/Terra/Pedra</i>"} + ${ff ? nomeP(ff) : "<i>sem Fogo</i>"}` + (!a && !b ? " (não achei esses Pokémon de Aço/Terra/Pedra e Fogo na sua caixa)" : ""), L);
    }
    if (cmd === "forja" || cmd === "forjar") {
      if (!arg) return publicar("rancho:forja-acesa", `🔨 <b>${esc(N)}</b>, para forjar: <b>!forjar great</b> (ou ultra, quick, timer, repeat, nest, net, dive, dusk, dream, heal, luxury, as bolas de Johto e <b>vara boa</b>/<b>vara super</b>). Receitas no site` + url, L);
      const partes = limpa(arg).split(" "), vezes = Math.max(1, Math.min(10, parseInt(partes.find((x) => /^\d+$/.test(x)) || "1", 10)));
      const nome = partes.filter((x) => !/^\d+$/.test(x)).join(" ");
      const k = /vara/.test(nome) ? (/super/.test(nome) ? "vara-super" : "vara-boa") : /slot|golpe extra|segundo golpe/.test(nome) ? "slot-golpe" : /^(tm|disco|cd)\b/.test(nome) ? "tm" : itemSegurar(nome) || (USUM.lerBola ? USUM.lerBola(nome) : null);
      if (!k || !RECEITAS[k]) return publicar("rancho:forja-apagada", `<b>${esc(N)}</b>, a forja não faz isso 🤔 Tente <b>!forjar great</b>`, L);
      const r = forjar(L, N, k, vezes);
      if (r.erro === "ajudantes") return publicar("rancho:forja-apagada", `🔨 <b>${esc(N)}</b>, a forja precisa de um Pokémon de <b>Aço, Terra ou Pedra</b>${r.aco ? " ✓" : ""} e um de <b>Fogo</b>${r.fogo ? " ✓" : ""} na sua caixa`, L);
      if (r.erro === "falta") return publicar("rancho:forja-apagada", `🔨 <b>${esc(N)}</b>, falta: ${r.falta.map(esc).join(", ")} (receita: ${listaCusto(RECEITAS[k].custo)})` + (qtd(L, "essencia") < (RECEITAS[k].custo.essencia || 0) ? ` <small>✨ essência vem de capturar e de soltar Pokémon (!release)</small>` : ""), L);
      if (r.erro === "jatem") return publicar("rancho:forja-acesa", `<b>${esc(N)}</b>, você já tem essa vara (ou uma melhor)`, L);
      if (r.erro === "precisaboa") return publicar("rancho:forja-acesa", `<b>${esc(N)}</b>, forje a <b>vara boa</b> primeiro`, L);
      if (r.item) return publicar(r.item, `💿 ${nomeP(r.aco)} e ${nomeP(r.fogo)} forjaram <b>${r.n > 1 ? r.n + "× " : ""}${esc(ITENS[r.item].n)}</b> para <b>${esc(N)}</b>! ${r.item === "tm" ? "Use com <b>!tm pikachu</b>: troca o golpe por um aleatório" : r.item === "slot-golpe" ? "Use com <b>!slot pikachu</b>: ganha um 2º golpe aleatório" : `Equipe com <b>!segurar pikachu ${esc(limpa(ITENS[r.item].n))}</b>: +20% de dano na Raid com golpes do tipo`} (ou pelo botão na ficha do Pokémon no site)`, L);
      if (r.vara) return publicar("rancho:" + (r.vara === 2 ? "vara-super" : "vara-boa"), `🎣 ${nomeP(r.aco)} e ${nomeP(r.fogo)} forjaram uma <b>${r.vara === 2 ? "Super Vara" : "Vara Boa"}</b> para <b>${esc(N)}</b>! Peixes mais raros no <b>!pescar</b>`, L);
      marcarFita(L, N, "forjou");
      return publicar("bola:" + r.bola, `🔥 ${nomeP(r.aco)} e ${nomeP(r.fogo)} forjaram <b>${r.n} ${esc(USUM.BOLAS[r.bola])}s</b> para <b>${esc(N)}</b>!${r.bonus ? ` <small>(+${r.bonus} de bônus pela força deles 💪)</small>` : ""} Para usar: <b>!ball ${esc(r.bola)}</b>`, L);
    }
    if (cmd === "horta") {
      if (arg) escolherAjudantes(L, "horta", arg);
      const [ag, gr] = ajudantes(L, "horta"), hz = rancho(L).hz || [];
      const est = hz.slice(0, CFG.canteiros).map((c) => (c ? ["🌱", "🌿", "🌸", "🍎"][estagioDe(c)] : "▫️")).join(" ");
      return publicar("ic:horta", `🌱 Horta de <b>${esc(N)}</b>: ${ag ? "💧 " + nomeP(ag) : "<i>sem Água</i>"} + ${gr ? "🍃 " + nomeP(gr) : "<i>sem Grama</i>"} · ${est || "▫️ ▫️ ▫️"} · ${gr ? nomeP(gr) + " planta sozinho nos canteiros vazios" : "com um Pokémon de Grama ele planta sozinho"} (ou plante o seu com <b>!plantar azul</b>)`, L);
    }
    if (cmd === "plantar") {
      const cor = CORES[limpa(arg).replace(/apricorn|semente/g, "").trim().split(" ")[0]];
      if (!cor) return publicar("ic:horta", `🌱 <b>${esc(N)}</b>, diga a cor do Apricorn: <b>!plantar vermelho</b> (azul, amarelo, verde, rosa, branco, preto)`, L);
      const r = plantar(L, N, cor);
      if (r.erro === "ajudantes") return publicar("rancho:terra-seca", `🌱 <b>${esc(N)}</b>, a horta precisa de um Pokémon de <b>Água</b>${r.agua ? " ✓" : ""} para regar e um de <b>Grama</b>${r.grama ? " ✓" : ""} para adubar, na sua caixa`, L);
      if (r.erro === "semsemente") return publicar(r.id, `<b>${esc(N)}</b>, você não tem ${esc(ITENS[r.id].n)} para plantar`, L);
      if (r.erro === "cheia") return publicar("rancho:planta-frutos", `<b>${esc(N)}</b>, sua horta está cheia (${CFG.canteiros} canteiros). Use <b>!colher</b> quando der fruto`, L);
      return publicar("rancho:planta-broto", `🌱 <b>${esc(N)}</b> plantou um ${esc(ITENS[r.id].n)}! ${nomeP(r.agua)} rega e ${nomeP(r.grama)} aduba · dá fruto em ${r.total} min (<b>!colher</b>)`, L);
    }
    if (cmd === "colher") {
      const r = colher(L);
      if (r.erro) return publicar("rancho:planta-folhas", `<b>${esc(N)}</b>, nada pronto na horta ainda${r.prox != null ? ` (o próximo em ${r.prox} min)` : " (plante com <b>!plantar azul</b>)"}`, L);
      marcarFita(L, N, "colheu");
      return publicar("rancho:planta-frutos", `🍎 <b>${esc(N)}</b> colheu: ${Object.entries(r.ganhos).map(([id, n]) => `<img class="mini-item" src="${urlItem(id)}">${n}× ${esc(ITENS[id].n)}`).join(" · ")}`, L);
    }
    if (cmd === "pescar" || cmd === "pesca") {
      const r = pescar(L, N);
      const vara = ["vara-velha", "vara-boa", "vara-super"][r.vr || 0];
      if (r.erro === "cedo") return publicar("rancho:" + vara, `🎣 <b>${esc(N)}</b>, os peixes ainda estão assustados… tente de novo em ${r.falta >= 60 ? Math.ceil(r.falta / 60) + " min" : r.falta + " s"}`, L);
      if (r.nada) return publicar("rancho:boia", `🎣 <b>${esc(N)}</b> jogou a linha… e nada mordeu dessa vez`, L);
      if (r.item) return publicar(r.item, `🎣 <b>${esc(N)}</b> pescou um item: <b>${esc(ITENS[r.item].n)}</b>!`, L);
      if (r.cheio) return publicar("num:" + r.num, `🎣 <b>${esc(N)}</b> fisgou um ${nomeP(r.num)}, mas já tem o máximo dele e soltou de volta no lago`, L);
      return publicar("num:" + r.num + (r.shiny ? ":s" : ""), `🎣 <b>${esc(N)}</b> pescou um <b>${nomeP(r.num)}</b>${r.shiny ? " ✦ SHINY" : ""}! <small class="forca">força ${r.forca}%</small>`, L);
    }

    // TM / HM: ensina o golpe ESCOLHIDO. !ensinar pikachu thunderbolt g3 · o site e o Camaleão Online mandam com #código (IVs) para achar o Pokémon certo
    if (cmd === "comprartm" || cmd === "comprarhm") {
      const id = cmd === "comprartm" ? "tm-escolha" : "hm", preco = PRECO_TM[id], q = Math.max(1, Math.min(10, +(arg.match(/\d+/) || [1])[0]));
      const tem = qtd(L, "horda-din"); if (tem < preco * q) return publicar(id, `💿 <b>${esc(N)}</b>, ${q > 1 ? q + " " : "uma "}${ITENS[id].n} custa${q > 1 ? "m" : ""} <b>${preco * q} ₽ da Horda</b> (você tem ${tem}). Ou compre com ₽ na loja do Camaleão Online`, L);
      dar(L, "horda-din", -preco * q); dar(L, id, q);
      return publicar(id, `🛒 <b>${esc(N)}</b> comprou ${q}× <b>${ITENS[id].n}</b> por ${preco * q} ₽ da Horda (tem ${qtd(L, id)}). Use: <b>!ensinar pikachu thunderbolt</b>`, L);
    }
    if (cmd === "ensinar") {
      const SVx = S(), G = window.USUM_GOLPES || {};
      const ajuda = `💿 <b>${esc(N)}</b>, a <b>TM</b> ensina o golpe que você escolher (a <b>HM</b>, só Surf, Fly, Strength, Cut, Waterfall, Dive, Rock Smash...): <b>!ensinar pikachu thunderbolt</b> (<b>g2</b>, <b>g3</b> ou <b>g4</b> no fim escolhe qual golpe sai). No site e no Camaleão Online tem a lista do que cada um aprende. Você tem ${qtd(L, "tm-escolha")} TM e ${qtd(L, "hm")} HM`;
      if (!arg) return publicar("tm-escolha", ajuda, L);
      const mc = /#([0-9a-v]{6})\b/i.exec(arg), cod = mc ? mc[1].toLowerCase() : "";
      let qual = 0, pos = 0; const tk = [];
      limpa(arg.replace(/#[0-9a-v]{6}\b/ig, " ")).split(" ").filter(Boolean).forEach((w) => { const mg = /^g(?:olpe)?([1-4])$/.exec(w); if (mg) qual = +mg[1]; else if (/^\d{1,2}$/.test(w) && tk.length === 1) pos = +w; else tk.push(w); });
      // separa "pokémon" e "golpe": a primeira divisão em que os dois existem
      let num = 0, golpe = "", nomeDito = "";
      for (let i = 1; i < tk.length && !golpe; i++) { const g = SVx.golpePorNome(tk.slice(i).join(" ")); if (!g) continue;
        const p = USUM.lerPokemon(tk.slice(0, i).join(" ")), n = p && (USUM.formaPadraoAlola ? USUM.formaPadraoAlola(p) : p).num; if (n) { num = n; golpe = g; nomeDito = tk.slice(0, i).join(" "); } }
      if (!num) return publicar("tm-escolha", tk.length < 2 ? ajuda : `💿 <b>${esc(N)}</b>, não entendi o Pokémon ou o golpe (escreva o golpe em inglês, como no jogo: <b>!ensinar pikachu thunderbolt</b>)`, L);
      const lista = SVx.individuos(L, num);
      if (!lista.length) return publicar("tm-escolha", `💿 <b>${esc(N)}</b>, você não tem ${nomeP(num)} na caixa`, L);
      const parc = ler("usum_parceiros", {})[L];
      const ind = (cod && lista.find((x) => SVx.codIV(x.iv) === cod)) || (pos && lista[pos - 1]) || (parc && parc.num === num ? lista.find((x) => !!x.s === !!parc.shiny) : null) || lista[0];
      const hm = SVx.ehHM(golpe) && qtd(L, "hm") > 0, item = hm ? "hm" : "tm-escolha";
      if (qtd(L, item) < 1) return publicar("tm-escolha", `💿 <b>${esc(N)}</b>, você não tem ${SVx.ehHM(golpe) ? "TM nem HM" : "TM"}. Compre na loja do Camaleão Online (TM 3.000 ₽ · HM 1.500 ₽) ou com <b>!comprartm</b> (${PRECO_TM["tm-escolha"]} ₽ da Horda)${SVx.ehHM(golpe) ? ` / <b>!comprarhm</b> (${PRECO_TM.hm})` : ""}`, L);
      const r = SVx.ensinarGolpe(L, num, ind, golpe, qual);
      if (r.erro === "carregando") return publicar("tm-escolha", `💿 <b>${esc(N)}</b>, a lista de golpes ainda está carregando. Tente de novo em 1 minuto`, L);
      if (r.erro === "naoaprende") return publicar("tm-escolha", `💿 ${nomeP(num)} não aprende <b>${esc(golpe)}</b>. Veja o que ele aprende no site (Box → toque no Pokémon → Ensinar golpe)`, L);
      if (r.erro === "jasabe") return publicar("tm-escolha", `💿 ${nomeP(num)} de <b>${esc(N)}</b> já sabe ${esc(golpe)}`, L);
      if (r.erro === "qualslot") return publicar("tm-escolha", `💿 ${nomeP(num)} de <b>${esc(N)}</b> já tem 4 golpes: ${r.golpes.map((g, i) => `<b>g${i + 1}</b> ${esc(g)}`).join(", ")}. Diga qual sai: <b>!ensinar ${esc(nomeDito)} ${esc(golpe.toLowerCase())} g4</b>`, L);
      if (r.erro) return publicar("tm-escolha", `💿 <b>${esc(N)}</b>, não achei esse Pokémon na caixa`, L);
      dar(L, item, -1);
      const gi = G[golpe], info = gi ? ` <small>(${gi[0]}, poder ${gi[1]})</small>` : "";
      return publicar("num:" + num + (ind.s ? ":s" : ""), `💿 ${nomeP(num)} de <b>${esc(N)}</b> ${r.antes ? "esqueceu " + esc(r.antes) + " e " : ""}aprendeu <b>${esc(golpe)}</b>${info} com ${hm ? "a HM" : "a TM"}!`, L);
    }
    if (cmd === "tm" || cmd === "slot") {
      const item = cmd === "tm" ? "tm" : "slot-golpe";
      if (!arg) return publicar(item, cmd === "tm"
        ? `💿 <b>${esc(N)}</b>, a <b>TM Aleatória</b> troca o golpe de um Pokémon por outro aleatório que ele aprende: <b>!tm pikachu</b> (ou <b>!tm pikachu 2</b> para o 2º da lista; <b>g2</b>, <b>g3</b> ou <b>g4</b> no fim troca o 2º, 3º ou 4º golpe). Você tem ${qtd(L, "tm")}. Sai da forja: <b>!forjar tm</b>`
        : `💿 <b>${esc(N)}</b>, agora todo Pokémon já tem <b>4 golpes</b>. O <b>Slot de Golpe</b> só serve para quem ainda tem golpe vazio: <b>!slot pikachu</b>. Você tem ${qtd(L, "slot-golpe")}. Sai da forja: <b>!forjar slot</b>`, L);
      if (qtd(L, item) < 1) return publicar(item, `💿 <b>${esc(N)}</b>, você não tem ${ITENS[item].n}. Forje com <b>!forjar ${cmd === "tm" ? "tm" : "slot"}</b> (${listaCusto(RECEITAS[item].custo)})`, L);
      const tk = limpa(arg).split(" ");
      let qual = 1, pos = 0; const resto = [];
      tk.forEach((w) => { const mg = /^g(?:olpe)?([1-4])$/.exec(w); if (mg) qual = +mg[1]; else if (/^\d{1,2}$/.test(w) && resto.length) pos = +w; else resto.push(w); });
      const p = USUM.lerPokemon(resto.join(" ")), num = p && (USUM.formaPadraoAlola ? USUM.formaPadraoAlola(p) : p).num;
      const lista = num ? S().individuos(L, num) : [];
      if (!lista.length) return publicar(item, `💿 <b>${esc(N)}</b>, você não tem esse Pokémon na caixa. Ex: <b>!${cmd} pikachu</b>`, L);
      const parc = ler("usum_parceiros", {})[L];
      const ind = pos ? lista[pos - 1] : (parc && parc.num === num ? lista.find((x) => !!x.s === !!parc.shiny) : null) || lista[0];
      if (!ind) return publicar(item, `💿 <b>${esc(N)}</b>, ${nomeP(num)} #${pos} não existe (você tem ${lista.length})`, L);
      const r = S().mexerGolpe(L, num, ind, cmd === "tm" ? "tm" : "slot", qual);
      if (r.erro === "jatem4") return publicar(item, `💿 ${nomeP(num)} de <b>${esc(N)}</b> já tem os 4 golpes (${esc((r.golpes || []).join(", "))}). Use uma <b>TM</b> para trocar um deles`, L);
      if (r.erro) return publicar(item, `💿 <b>${esc(N)}</b>, não achei esse Pokémon na caixa`, L);
      dar(L, item, -1);
      const TPT = { normal: "Normal", fire: "Fogo", water: "Água", grass: "Grama", electric: "Elétrico", ice: "Gelo", fighting: "Lutador", poison: "Veneno", ground: "Terra", flying: "Voador", psychic: "Psíquico", bug: "Inseto", rock: "Pedra", ghost: "Fantasma", dragon: "Dragão", dark: "Sombrio", steel: "Aço", fairy: "Fada" };
      const G = window.USUM_GOLPES || {}, info = (g) => G[g] ? ` <small>(${TPT[G[g][0]] || G[g][0]}, poder ${G[g][1]})</small>` : "";
      return publicar("num:" + num + (ind.s ? ":s" : ""), cmd === "tm"
        ? `💿 ${nomeP(num)} de <b>${esc(N)}</b> esqueceu ${esc(r.antes || "o golpe")} e aprendeu <b>${esc(r.novo)}</b>${info(r.novo)}!`
        : `💿 ${nomeP(num)} de <b>${esc(N)}</b> ganhou um golpe novo: <b>${esc(r.novo)}</b>${info(r.novo)}! Agora tem ${esc((r.golpes || []).join(", "))}`, L);
    }
    if (cmd === "mel" || cmd === "hipermel") {
      const hiper = cmd === "hipermel" || /^hiper/.test(limpa(arg));
      const r = usarMel(L, N, hiper);
      if (r.erro) return publicar(r.id, `🍯 <b>${esc(N)}</b>, você não tem ${hiper ? "Hiper Mel" : "Mel"}. Ele vem do apiário do rancho (precisa de Cutiefly, Ribombee, Combee ou Vespiquen)`, L);
      return publicar(r.id, `🍯 <b>${esc(N)}</b> passou ${hiper ? "<b>Hiper Mel</b>" : "Mel"} numa árvore… um Pokémon selvagem vem chegando!${hiper ? " <small>(10% de chance de última forma, 0,1% de lendário)</small>" : ""}`, L);
    }
    // !segurar pikachu ima [2] · !segurar pikachu nada (tira e devolve para a mochila)
    if (cmd === "segurar" || cmd === "equipar") {
      const TPT = { normal: "Normal", fire: "Fogo", water: "Água", grass: "Grama", electric: "Elétrico", ice: "Gelo", fighting: "Lutador", poison: "Veneno", ground: "Terra", flying: "Voador", psychic: "Psíquico", bug: "Inseto", rock: "Pedra", ghost: "Fantasma", dragon: "Dragão", dark: "Sombrio", steel: "Aço", fairy: "Fada" };
      const ajuda = () => publicar("charcoal", `🎒 <b>${esc(N)}</b>, para equipar: <b>!segurar pikachu ímã</b> (ou <b>!segurar pikachu 2 ímã</b> para o 2º da lista; <b>!segurar pikachu nada</b> tira). O item dá +20% de dano na Raid com golpes do tipo dele. Os itens saem da forja`, L);
      if (!arg) return ajuda();
      const tk = limpa(arg).split(" "); let pos = 0, pk = null, resto = [];
      for (let i = tk.length; i >= 1 && !pk; i--) { const p = USUM.lerPokemon(tk.slice(0, i).join(" ")); if (p) { pk = p; resto = tk.slice(i); } }
      if (!pk) return ajuda();
      if (/^\d{1,2}$/.test(resto[0] || "")) pos = +resto.shift();
      const num = (USUM.formaPadraoAlola ? USUM.formaPadraoAlola(pk) : pk).num, lista = S().individuos(L, num);
      if (!lista.length) return publicar("charcoal", `🎒 <b>${esc(N)}</b>, você não tem ${nomeP(num)} na caixa`, L);
      const parc = ler("usum_parceiros", {})[L], ind = pos ? lista[pos - 1] : (parc && parc.num === num ? lista.find((x) => !!x.s === !!parc.shiny) : null) || lista[0];
      if (!ind) return publicar("charcoal", `🎒 <b>${esc(N)}</b>, ${nomeP(num)} #${pos} não existe`, L);
      const txtItem = resto.join(" ");
      if (/^(nada|nenhum|tirar|remover|sem)$/.test(txtItem)) {
        const r = S().segurarItem(L, num, ind, ""); if (r && r.antes) dar(L, r.antes, 1);
        return publicar("num:" + num, `🎒 ${nomeP(num)} de <b>${esc(N)}</b> ${r && r.antes ? `guardou ${esc(ITENS[r.antes] ? ITENS[r.antes].n : r.antes)} na mochila` : "não segurava nada"}`, L);
      }
      const it = itemSegurar(txtItem);
      if (!it) return publicar("charcoal", `🎒 <b>${esc(N)}</b>, não conheço esse item. Ex: <b>!segurar pikachu ímã</b>, carvão, água mística, semente milagrosa, lenço de seda…`, L);
      if (qtd(L, it) < 1) return publicar(it, `🎒 <b>${esc(N)}</b>, você não tem <b>${esc(ITENS[it].n)}</b>. Forje com <b>!forjar ${esc(limpa(ITENS[it].n))}</b> (${listaCusto(RECEITAS[it].custo)})`, L);
      dar(L, it, -1);
      const r = S().segurarItem(L, num, ind, it); if (r && r.antes) dar(L, r.antes, 1);
      return publicar(it, `🎒 ${nomeP(num)} de <b>${esc(N)}</b> agora segura <b>${esc(ITENS[it].n)}</b> (+20% de dano com golpes de ${TPT[ITENS[it].tp] || ITENS[it].tp} na Raid)${r && r.antes ? ` · ${esc(ITENS[r.antes] ? ITENS[r.antes].n : r.antes)} voltou para a mochila` : ""}`, L);
    }
    if (cmd === "dojo" || cmd === "treinar") {
      mudarR(L, (r) => { r.nm = N; });
      const a0 = limpa(arg || "");
      if (a0 && a0.split(" ").every((w) => NINGUEM.test(w))) { mudarR(L, (r) => { r.dj = Object.assign(r.dj || {}, { a: 0, b: 0 }); }); return publicar("ic:casa", `🥋 <b>${esc(N)}</b> deixou o dojo vazio`, L); }
      // !dojo ev ataque (os dois) · !dojo ev1 ataque (só o 1º) · !dojo ev2 velocidade (só o 2º)
      const mev = a0.match(/^ev\s*([12])?\s+(.+)$/);
      if (mev) {
        const st = EV_ALIAS[mev[2].trim()];
        if (!st) return publicar("ic:casa", `🥋 <b>${esc(N)}</b>, escolha o EV: <b>!dojo ev ataque</b> (os dois), <b>!dojo ev1 defesa</b> (só o 1º), <b>!dojo ev2 velocidade</b> (só o 2º). Opções: ataque, defesa, ataque especial, defesa especial, velocidade, hp`, L);
        const qual = mev[1], d0 = dojoDe(L);
        mudarR(L, (r) => { r.dj = r.dj || {}; if (qual === "1") r.dj.ea = st; else if (qual === "2") r.dj.eb = st; else { r.dj.ev = st; r.dj.ea = st; r.dj.eb = st; } });
        const quem = qual === "1" ? (d0.a ? nomeP(d0.a) : "o 1º") : qual === "2" ? (d0.b ? nomeP(d0.b) : "o 2º") : "os dois";
        return publicar("ic:casa", `🥋 No dojo de <b>${esc(N)}</b>, ${quem} agora treina${qual ? "" : "m"} <b>${S().EV_NOMES[st]}</b>`, L);
      }
      if (a0) {
        const tem = new Set(donos(L)), nums = [];
        palavrasPoke(arg).filter((w) => !NINGUEM.test(w)).forEach((w) => { const p = USUM.lerPokemon(w), n = p && (USUM.formaPadraoAlola ? USUM.formaPadraoAlola(p) : p).num; if (n && tem.has(n) && !nums.includes(n) && nums.length < 2) nums.push(n); });
        if (!nums.length) return publicar("ic:casa", `🥋 <b>${esc(N)}</b>, coloque até 2 Pokémon da sua caixa: <b>!dojo pikachu eevee</b>`, L);
        mudarR(L, (r) => { r.dj = Object.assign(r.dj || {}, { a: nums[0], b: nums[1] || 0 }); });
      }
      const d = dojoDe(L);
      if (!d.a && !d.b) return publicar("ic:casa", `🥋 <b>${esc(N)}</b>, o dojo está vazio. Coloque até 2 Pokémon: <b>!dojo pikachu eevee</b>. A cada hora de live eles ganham XP e EVs (escolha com <b>!dojo ev ataque</b>)`, L);
      const ev = (n) => { const i = melhorInd(L, n) || {}, e = i.ev || {}; return Object.keys(S().EV_NOMES).filter((k) => e[k]).map((k) => `${S().EV_NOMES[k]} ${e[k]}`).join(", ") || "sem EV"; };
      return publicar("num:" + (d.a || d.b), `🥋 Dojo de <b>${esc(N)}</b>: ${[[d.a, d.ea], [d.b, d.eb]].filter(([n]) => n).map(([n, e]) => `${nomeP(n)} treinando <b>${S().EV_NOMES[e]}</b> (${ev(n)})`).join(" e ")} · próximo treino em ${Math.max(1, Math.ceil((CFG.dojoMinutos * 60e3 - ((rancho(L).dj || {}).cr || 0)) / 60e3))} min de live (o dobro com a live desligada; o dojo treina mesmo offline)`, L);
    }
    if (cmd === "apiario" || cmd === "apiário") {
      if (arg && NINGUEM.test(limpa(arg))) { mudarR(L, (r) => { r.nm = N; r.ap = Object.assign(r.ap || {}, { n: -1 }); }); return publicar("mel", `🐝 <b>${esc(N)}</b> deixou o apiário vazio (ninguém fazendo mel)`, L); }
      if (arg) {
        const tem = new Set(donos(L)), n = palavrasPoke(arg).map((w) => (USUM.lerPokemon(w) || {}).num).find((x) => x && tem.has(x) && ABELHAS.includes(x));
        if (!n) return publicar("mel", `🐝 <b>${esc(N)}</b>, o apiário precisa de Cutiefly, Ribombee, Combee ou Vespiquen que você tem: <b>!apiario cutiefly</b>`, L);
        mudarR(L, (r) => { r.nm = N; r.ap = Object.assign(r.ap || {}, { n }); });
      }
      const n = abelha(L);
      if (!n) return publicar("mel", `🐝 <b>${esc(N)}</b>, o apiário precisa de uma abelha na sua caixa: Cutiefly, Ribombee, Combee ou Vespiquen`, L);
      return publicar("num:" + n, `🐝 ${nomeP(n)} está fazendo mel no apiário de <b>${esc(N)}</b> (1 a cada ${Math.round(CFG.apiarioMinutos * fatorTempo(forcaDe(L, n)) * 10) / 10} min de live) · Mel: ${qtd(L, "mel")} · Hiper Mel: ${qtd(L, "hiper-mel")}`, L);
    }
    if (cmd === "pedreira" || cmd === "minerar") {
      mudarR(L, (r) => { r.nm = N; });
      if (arg && NINGUEM.test(limpa(arg))) { mudarR(L, (r) => { r.pd = Object.assign(r.pd || {}, { n: -1 }); }); return publicar("hard-stone", `⛏️ <b>${esc(N)}</b> deixou a pedreira vazia (ninguém trabalhando)`, L); }
      if (arg) {
        const tem = new Set(donos(L)), n = palavrasPoke(arg).map((w) => (USUM.lerPokemon(w) || {}).num).find((x) => x && tem.has(x) && temTipo(x, TIPOS_PEDREIRA));
        if (!n) return publicar("hard-stone", `⛏️ <b>${esc(N)}</b>, a pedreira precisa de um Pokémon de <b>Pedra</b> ou <b>Terra</b> que você tem: <b>!pedreira geodude</b>`, L);
        mudarR(L, (r) => { r.nm = N; r.pd = Object.assign(r.pd || {}, { n }); });
      }
      const n = mineiro(L), pd = rancho(L).pd || {};
      if (!n) return publicar("hard-stone", `⛏️ <b>${esc(N)}</b>, a pedreira precisa de um Pokémon de <b>Pedra</b> ou <b>Terra</b> na sua caixa (Geodude, Rockruff, Sandshrew…)`, L);
      const min = Math.round(CFG.pedreiraMinutos * fatorTempo(forcaDe(L, n)) * 10) / 10;
      return publicar("num:" + n, `⛏️ ${nomeP(n)} está quebrando pedra na pedreira de <b>${esc(N)}</b>: acha alguma coisa a cada ${min} min de live (Minério, Pó Estelar e às vezes pedras de evolução)` + ((pd.ac || []).length ? ` · último achado: ${esc(ITENS[pd.ac[0][0]].n)}` : ""), L);
    }
    if (cmd === "bolha" || cmd === "bolhas") {
      const b = bolhasDe(L), tem = b.tem || [], a = limpa(arg);
      if (!a) { const faltam = Object.keys(BOLHAS).filter((id) => !tem.includes(id) && !id.startsWith("tp-"));
        return publicar("ic:casa", `🫧 <b>${esc(N)}</b>, suas bolhas: <b>Equipe</b> (Sol/Lua)${tem.filter((id) => BOLHAS[id]).map((id) => ", <b>" + BOLHAS[id].n + "</b> " + BOLHAS[id].ic).join("")}. Usando: <b>${bolhaDe(L) && BOLHAS[bolhaDe(L)] ? BOLHAS[bolhaDe(L)].n : "Equipe"}</b> · troque com <b>!bolha ${tem[0] || "rancho"}</b> ou <b>!bolha equipe</b>` + ` · tipos: <b>!bolha fogo</b>, <b>!bolha agua</b>, <b>!bolha planta</b>… (todos os 18, já vem com a borda)` + (faltam.length ? ` · faltam: ${faltam.map((id) => BOLHAS[id].n + " (" + BOLHAS[id].como + (id === "neon" ? `: ${shinyTotal(L)}/50` : id === "raid" ? `: ${rancho(L).rd || 0}/10` : "") + ")").join(", ")}` : ""), L); }
      // !bolha fogo / !bolha agua...: bolhas de TIPO são livres: libera, já usa e equipa a borda do tipo no parceiro atual
      { const TP = { normal: "tp-normal", lutador: "tp-lutador", lutadora: "tp-lutador", luta: "tp-lutador", fighting: "tp-lutador", voador: "tp-voador", voadora: "tp-voador", voo: "tp-voador", flying: "tp-voador", veneno: "tp-veneno", venenoso: "tp-veneno", poison: "tp-veneno", terra: "tp-terra", chao: "tp-terra", ground: "tp-terra", pedra: "tp-pedra", rocha: "tp-pedra", rock: "tp-pedra", inseto: "tp-inseto", bug: "tp-inseto", fantasma: "tp-fantasma", assombracao: "tp-fantasma", metal: "tp-metal", aco: "tp-metal", steel: "tp-metal", fogo: "tp-fogo", fire: "tp-fogo", chama: "tp-fogo", agua: "tp-agua", water: "tp-agua", planta: "tp-planta", grama: "tp-planta", grass: "tp-planta", eletrico: "tp-eletrico", eletrica: "tp-eletrico", electric: "tp-eletrico", eletric: "tp-eletrico", psiquico: "tp-psiquico", psiquica: "tp-psiquico", psychic: "tp-psiquico", gelo: "tp-gelo", ice: "tp-gelo", dragao: "tp-dragao", dragon: "tp-dragao", sombrio: "tp-sombrio", sombria: "tp-sombrio", noturno: "tp-sombrio", dark: "tp-sombrio", fada: "tp-fada", fairy: "tp-fada" }[a.replace(/ /g, "")];
        if (TP) { const todos = ler("usum_bolhas", {}), b = todos[L] || (todos[L] = { tem: [] });
          if (!(b.tem || []).includes(TP)) b.tem = (b.tem || []).concat(TP); b.usa = TP; gravar("usum_bolhas", todos);
          const pc = ler("usum_parceiros", {})[L];
          if (pc && pc.num) { const pf = ler("usum_perfil", {}), e = pf[L] = pf[L] || {}; e.bordas = e.bordas || {}; e.bordas[pc.num] = TP; gravar("usum_perfil", pf); }
          return publicar("ic:casa", `${BOLHAS[TP].ic} <b>${esc(N)}</b> agora usa a bolha e a borda <b>${BOLHAS[TP].n}</b>!`, L); } }
      const id = /^(equipe|time|sol|lua|nenhuma|padrao)$/.test(a) ? "" : Object.keys(BOLHAS).find((k) => k === "yinyang" ? /^(yin|ying|bw|black ?e? ?white)/.test(a) : k === "beautiful" ? a.replace(/ /g, "") === "beautifulthing" : k === "joyride" ? a.replace(/ /g, "") === "joyride" : k === "anonovo" ? /^(ano ?novo|reveillon|réveillon|virada|fogos|2027)$/.test(a) : (a.startsWith(k.slice(0, 4)) || limpa(BOLHAS[k].n).startsWith(a)));   // filme do Cineminha: só com o nome inteiro
      if (id === undefined) return publicar("ic:casa", `<b>${esc(N)}</b>, não conheço essa bolha. Use <b>!bolha ${Object.keys(BOLHAS).join("</b>, <b>!bolha ")}</b> ou <b>!bolha equipe</b>`, L);
      if (id && !tem.includes(id)) return publicar("ic:casa", `<b>${esc(N)}</b>, você ainda não tem a bolha ${BOLHAS[id].n}: ${BOLHAS[id].como}`, L);
      const todos = ler("usum_bolhas", {}); todos[L] = Object.assign({ tem: [] }, todos[L], { usa: id }); gravar("usum_bolhas", todos);
      return publicar("ic:casa", `🫧 <b>${esc(N)}</b> agora usa a bolha <b>${id ? BOLHAS[id].n + " " + BOLHAS[id].ic : "da equipe"}</b>`, L);
    }
    if (cmd === "daycare" || cmd === "creche") {
      if (/^(tirar|retirar|buscar|sair)$/i.test(limpa(arg))) {
        mudarR(L, (r) => { if (r.dc) { delete r.dc.a; delete r.dc.b; } });
        return publicar("ic:daycare", `🏠 <b>${esc(N)}</b> buscou os Pokémon do Day Care. Os ovos que já estavam lá continuam esperando o <b>!chocar</b>`, L);
      }
      if (arg) {
        const r = deixarNoDaycare(L, N, arg);
        if (r.erro === "dois") return publicar("ic:daycare", `🥚 <b>${esc(N)}</b>, diga <b>dois</b> Pokémon que você tem na caixa: <b>!daycare pikachu eevee</b>` + (r.achou.length ? ` (achei só ${nomeP(r.achou[0])})` : ""), L);
        if (r.erro === "lendario") return publicar("ic:daycare", `<b>${esc(N)}</b>, lendários não botam ovo no Day Care`, L);
        if (r.erro) return publicar("ic:daycare", `🥚 <b>${esc(N)}</b>, não deu: ${motivoDaycare(r)}`, L);
        return publicar("ic:daycare", `🥚 <b>${esc(N)}</b> deixou ${nomeP(r.a)}${r.sa ? " " + r.sa : ""} e ${nomeP(r.b)}${r.sb ? " " + r.sb : ""} no Day Care! A cada ${r.p} min aparece um ovo (até ${CFG.maxOvos}, mais rápido com pais fortes) e dele nasce <b>${nomeP(r.bebe)}</b> (a espécie da mãe)`, L);
      }
      porOvos(L);
      const dc = rancho(L).dc, ov = ovosVer(dc);
      if (!dc || !dc.a) return publicar("ic:daycare", `🥚 <b>${esc(N)}</b>, deixe dois Pokémon da sua caixa no Day Care com <b>!daycare pikachu eevee</b>. Eles botam até ${CFG.maxOvos} ovos, e é o único jeito de ter Pokémon bebê (Pichu, Togepi, Riolu…)` + (ov.length ? ` · você tem ${ov.length} ovo(s) esperando` : "") + url, L);
      return publicar("ic:daycare", `🥚 Day Care de <b>${esc(N)}</b>: ${nomeP(dc.a.n)} + ${nomeP(dc.b.n)} · ${ov.length}/${CFG.maxOvos} ovos` + (ov.length ? ` (${ov.filter((o) => o.pronto).length} prontos para <b>!chocar</b>)` : ""), L);
    }
    if (cmd === "chocar") {
      const r = chocar(L, N);
      if (r.erro === "semovo") return publicar("ic:daycare", `🥚 <b>${esc(N)}</b>, você não tem ovos. Deixe dois Pokémon no Day Care: <b>!daycare pikachu eevee</b>`, L);
      if (r.erro === "cedo") return publicar("ic:daycare", `🥚 <b>${esc(N)}</b>, os ovos ainda estão quentinhos… o primeiro choca em ${r.min} min`, L);
      if (!r.nasceram.length) return publicar("ic:daycare", `<b>${esc(N)}</b>, sua caixa já tem o máximo de ${r.cheios.map(nomeP).join(", ")}. Solte um com <b>!release</b> para o ovo chocar`, L);
      const b = r.nasceram[0];
      marcarFita(L, N, "chocou");
      return publicar("num:" + b.n + (b.s ? ":s" : ""), `🐣 Os ovos de <b>${esc(N)}</b> chocaram: ` + r.nasceram.map((x) => `<b>${nomeP(x.n)}</b>${x.s ? " ✦ SHINY" : ""} <small class="forca">${x.f}%</small>`).join(", ") + "!" + (r.cheios.length ? ` <small>(${r.cheios.length} ficou esperando: caixa cheia)</small>` : ""), L);
    }
    if (cmd === "fazer") {
      const k = acharMovel(arg);
      if (!k) return publicar("ic:casa", `🛋️ <b>${esc(N)}</b>, móveis da bancada: ${Object.values(MOVEIS).map((x) => esc(x.n)).join(", ")}. Ex: <b>!fazer sofá</b>` + url, L);
      const r = fazerMovel(L, N, k);
      if (r.erro === "jatem") return publicar("rancho:movel-" + k, `<b>${esc(N)}</b>, você já tem ${esc(MOVEIS[k].n)} na casinha`, L);
      if (r.erro === "falta") return publicar("rancho:bancada", `🛠️ <b>${esc(N)}</b>, falta para ${esc(MOVEIS[k].n)}: ${r.falta.map(esc).join(", ")}`, L);
      return publicar("rancho:movel-" + k, `🛠️ <b>${esc(N)}</b> fez <b>${esc(MOVEIS[k].n)}</b> na bancada e colocou na casinha! (${r.total}/${Object.keys(MOVEIS).length} móveis)`, L);
    }
  }
  if (USUM.aoMensagem && !site && !SO_BOLHA && S() && S().carregarGolpes) S().carregarGolpes();   // lista de golpes que cada Pokémon aprende
  if (USUM.aoMensagem && !site && !SO_BOLHA) setInterval(() => { if (!lider) return; try { treinadores().forEach((l) => { if (!RANCHO_NO_JOGO) fixarTrabalhadores(l); checarBolhas(l); try { S().consertarTimes(l); } catch (e) {} }); if (!RANCHO_NO_JOGO) { rodadaOvos(); rodadaAmizade(); rodadaPedreira(); rodadaHorta(); rodadaApiario(); rodadaDojo(); } if (S().garantirGolpes) treinadores().forEach((l) => S().garantirGolpes(l)); } catch (e) { console.error("[rancho]", e); } }, 60e3);
  // roda numa tela só: a líder na hora; se a líder estiver com o chat caído, outra tela assume depois de ~1,5 s
  function umaVezR(m, fn) {
    const k = (m.id || m.login + ":" + m.texto) + "", ler_ = () => ler("usum_rancho_feitos", []);
    const anotar = () => { const v = ler_(); v.push(k); gravar("usum_rancho_feitos", v.slice(-300)); };
    if (lider) { if (ler_().includes(k)) return; anotar(); fn(); return; }
    setTimeout(() => { if (ler_().includes(k)) return; anotar(); fn(); }, 1400 + Math.random() * 600);
  }
  if (USUM.aoMensagem && !site) USUM.aoMensagem((m) => {
    if (m.tipo) return;
    if (SO_BOLHA) { if (/^!bolhas?\b/.test(String(m.texto || "").trim().toLowerCase())) umaVezR(m, () => trata(m)); return; }
    if (!lider) { const lw = String(m.texto || "").trim().toLowerCase(); if (CMD.test(lw) || /^!(evento|hiper|hyper|honey)/.test(lw)) umaVezR(m, () => trata(m)); return; }
    umaVezR(m, () => trata(m));
  });
  function trata(m) {
    if (m.login) vistosR.set(m.login, Date.now());
    // bits: confere a bolha e a borda logo depois (as fitas somam os bits nessa mesma mensagem)
    if (m.bits && m.login && lider) setTimeout(() => { try { checarBolhas(m.login, m.nome); } catch (e) {} }, 1500);
    // bolha Sub: quem fala com o selo de sub ganha (uma vez só; quem grava é a tela líder do rancho)
    if (m.sub && m.login && lider && !((ler("usum_bolhas", {})[m.login] || {}).tem || []).includes("sub")) { try { darBolha(m.login, m.nome || m.login, "sub"); } catch (e) {} }
    try {
      const lw = String(m.texto || "").trim().toLowerCase();
      if (/^!evento\s+(fim|parar)\b/.test(lw) && (m.dono || m.ajudante || m.mod)) fimDoFilme();   // não depende do pk_sessao (outra tela pode já ter encerrado o evento)
      else if (/^!evento\s+filme\b/.test(lw)) localStorage.removeItem("usum_cine_sessao");
      else anotarCinema(m);
      checkin(m);
    } catch (e) { console.error("[rancho]", e); }
    if (!m.texto) return;
    // jeitos diferentes de pedir o mel: "!hiper mel", "!hiper", "!usar hiper mel", "!usar mel", "!mel hiper"
    const lw2 = String(m.texto).trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    if (/^!(hiper\s*mel|hiper|hypermel|hyper\s*mel|usar\s+(o\s+)?(hiper\s*mel|hipermel)|mel\s+hiper)\b/.test(lw2)) m = Object.assign({}, m, { texto: "!hipermel" });
    else if (/^!(usar\s+(o\s+)?mel|honey)\b/.test(lw2)) m = Object.assign({}, m, { texto: "!mel" });
    if (!CMD.test(String(m.texto).trim().toLowerCase())) return;
    if (RANCHO_NO_JOGO && RANCHO_FORA.test(String(m.texto).trim().toLowerCase())) {
      if (!lider) return;   // só uma tela responde (senão sai repetido, uma vez por tela do OBS)
      const ag = Date.now(); if (ag - (avisoJogo[m.login] || 0) < 10 * 60e3) return; avisoJogo[m.login] = ag;
      const j = USUM.pokedexUrl ? USUM.pokedexUrl.replace(/^https?:\/\//, "").replace(/\/?$/, "/") + "jogo/" : "";
      return publicarEv({ tipo: "rancho", img: "ic:casa", login: m.login, html: `🏡 <b>${esc(m.nome)}</b>, o rancho agora fica dentro do <b>Camaleão Online</b> (horta, forja, Day Care, pesca e itens)${j ? `: <b>${esc(j)}</b>` : ""}` });
    }
    try { comando(m); } catch (e) { console.error("[rancho]", e); }
    // manda para o site logo (em vez de esperar o minuto)
    clearTimeout(trata._pub); trata._pub = setTimeout(() => { try { USUM.backup && USUM.backup.enviarPublico && USUM.backup.enviarPublico(); } catch (e) {} }, 2500);
  }

  // soltar Pokémon dá essência: 2 por Pokémon (5 se shiny)
  function essenciaPorSoltar(inds) { return (inds || []).reduce((a, x) => a + (x && x.s ? 5 : 2), 0); }
  function ganharEssencia(login, nome, n) { if (n > 0) mudarR(login, (r) => { if (nome) r.nm = nome; r.it.essencia = (r.it.essencia || 0) + n; }); return qtd(login, "essencia"); }
  USUM.rancho = { EVO_FILHOS, EVO_ITENS, ondeAchar, itemParaEvoluir, darBolha, BOLHAS, bitsDe, itemSegurar, rodadaDojo, dojoDe, EV_ALIAS, bordaRaid, contarRaid, checarBolhas, shinyTotal, fixarTrabalhadores, seguir, maeDe, motivoDaycare, conferirCasal, vistosR, checkin, ABELHAS, abelha, rodadaApiario, usarMel, pedirSelvagem, rodadaHorta, corDoPlantador, PARES, TIPOS_PEDREIRA, mineiro, rodadaPedreira, BOLHAS, bolhasDe, bolhaDe, darBolha, fimDoFilme, anotarCinema, forcaDe, fatorTempo, quemTrabalha, rodadaAmizade, temBordaRancho, minEstagio, porOvos, deixarNoDaycare, chocar, ovosVer, rodadaOvos, raiz, essenciaPorSoltar, ganharEssencia, ITENS, RECEITAS, MOVEIS, JOHTO, PEIXES, ESTAGIOS, CFG, urlItem, itemParaEvoluir, tiposDe, rancho, qtd, dar, aoCapturar, sortearItem,
    BOLAS_HORDA, hordaCarteira, hordaGanhar, hordaEquipar, hordaBolaDaVez, hordaGastar, hordaComprar,
    evoluir, ajudantes, forjar, plantar, colher, pescar, fazerMovel, estagioDe, acharItem, comando, ehComando: (low) => CMD.test(low) };
})();
