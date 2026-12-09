/* Booster 30th Celebration (30C) — cartas, raridades e chances de um booster americano.
   O MESMO arquivo é usado no overlay (tela do booster), no joguinho (pasta de cartas) e no servidor (que sorteia de verdade).
   Pack inglês: 5 cartas (todas foil)
     1 e 2: cartas do set principal
     3: set principal, ou Illustration Rare (1 em 5) ou Coleção Clássica (1 em 10)
     4: Rara Holo (lendários), que pode virar Double Rare ex (1 em 4), Special Illustration Rare (1 em 20), Futuristic Rare (1 em 100) ou o Mew RGB (raríssimo)
     5: um dos 30 Pikachu (sempre)
   Imagens: pkmncards.com (me5-5 = principal, me5-5m = Mew RGB, me5-5c = Coleção Clássica). */
(function (raiz) {
  const NOMES = ["Exeggcute", "Alolan Exeggutor", "Volbeat", "Illumise", "Tropius", "Cherubi", "Cherrim", "Vivillon", "Vulpix", "Ninetales", "Moltres", "Ho-Oh", "Victini", "Reshiram",
    "Fuecoco ex", "Slowpoke", "Lapras", "Articuno", "Kyogre", "Palkia", "Greninja ex", "Wishiwashi"];
  for (let i = 23; i <= 52; i++) NOMES.push("Pikachu");
  NOMES.push("Pikachu ex", "Pikachu ex", "Zapdos", "Zekrom", "Zeraora", "Toxel", "Toxtricity", "Toxtricity", "Morpeko", "Miraidon", "Mewtwo", "Mewtwo ex", "Mew", "Mew ex", "Marill",
    "Azumarill", "Espeon", "Espeon ex", "Sylveon ex", "Unown", "Drifloon", "Cresselia", "Chandelure", "Xerneas", "Comfey", "Cosmog", "Cosmoem", "Lunala", "Gimmighoul", "Groudon", "Lucario",
    "Seismitoad", "Lycanroc", "Koraidon", "Nidoran♀", "Nidorina", "Alolan Meowth", "Gengar ex", "Umbreon", "Umbreon ex", "Murkrow", "Scraggy", "Zorua", "Zoroark", "Deino", "Zweilous",
    "Hydreigon", "Yveltal", "Galarian Meowth", "Jirachi ex", "Dialga", "Ferrothorn", "Solgaleo", "Zacian", "Zamazenta", "Gholdengo", "Salamence ex", "Jangmo-o", "Hakamo-o", "Kommo-o",
    "Meowth", "Kangaskhan", "Ditto", "Eevee", "Eevee", "Eevee", "Snorlax", "Igglybuff", "Lugia", "Hisuian Zorua", "Hisuian Zoroark", "Minior", "Maushold", "Poké Pad", "Switch", "Ultra Ball",
    "Alolan Exeggutor", "Moltres", "Lapras", "Articuno", "Zapdos", "Toxtricity", "Morpeko", "Drifloon", "Chandelure", "Lycanroc", "Alolan Meowth", "Scraggy", "Galarian Meowth", "Gholdengo",
    "Kommo-o", "Meowth", "Hisuian Zorua", "Maushold", "Fuecoco ex", "Greninja ex", "Pikachu ex", "Pikachu ex", "Mewtwo ex", "Mew ex", "Sylveon ex", "Gengar ex", "Jirachi ex", "Salamence ex",
    "Mewtwo ex", "Mew ex");
  const CLASSICAS = ["Pikachu", "Charizard", "Misty", "Erika's Jigglypuff", "Sneasel", "Shining Celebi", "Lugia", "Delcatty", "Dark Tyranitar", "Scizor ex", "Metagross", "Palkia LV.X",
    "Uxie", "Crobat G", "Gengar", "Darkrai & Cresselia LEGEND", "Darkrai & Cresselia LEGEND", "N", "Rayquaza-EX", "Genesect-EX", "M Gardevoir-EX", "Greninja BREAK", "Solgaleo-GX", "Buzzwole-GX",
    "Pikachu & Zekrom-GX", "Zacian V", "Raikou", "Mew VMAX", "Arceus VSTAR", "Magikarp"];
  // raridades: nome em português, XP extra por batalha quando a carta está equipada (30 a 50) e cor do brilho
  const RAR = {
    comum:    { nome: "Comum Holo", xp: 30, cor: "#9fd3ff", ordem: 0 },
    pikachu:  { nome: "Pikachu Holo", xp: 34, cor: "#ffd84a", ordem: 1 },
    rara:     { nome: "Rara Holo", xp: 36, cor: "#c7b8ff", ordem: 2 },
    dupla:    { nome: "Double Rare (ex)", xp: 40, cor: "#7ff0ff", ordem: 3 },
    ir:       { nome: "Illustration Rare", xp: 42, cor: "#ffb3e6", ordem: 4 },
    classica: { nome: "Coleção Clássica", xp: 44, cor: "#ffcf5c", ordem: 5 },
    sir:      { nome: "Special Illustration Rare", xp: 46, cor: "#ff8fd0", ordem: 6 },
    fur:      { nome: "Futuristic Rare", xp: 48, cor: "#8affc1", ordem: 7 },
    rgb:      { nome: "Mew RGB", xp: 50, cor: "#ffffff", ordem: 8 }
  };
  const DUPLAS = [15, 21, 53, 54, 64, 66, 70, 71, 90, 92, 102, 109];
  const LENDAS = [11, 12, 13, 14, 18, 19, 20, 55, 56, 57, 62, 63, 65, 74, 76, 80, 82, 86, 100, 103, 105, 106, 107, 121];
  const tres = (n) => String(n).padStart(3, "0");
  const CARTAS = {}, ORDEM = [];
  NOMES.forEach((nome, i) => {
    const n = i + 1, id = tres(n);
    const rar = n >= 23 && n <= 52 ? "pikachu" : DUPLAS.includes(n) ? "dupla" : LENDAS.includes(n) ? "rara" : n >= 129 && n <= 146 ? "ir" : n >= 147 && n <= 156 ? "sir" : n >= 157 ? "fur" : "comum";
    CARTAS[id] = { id, num: id + "/128", nome, rar, img: "https://pkmncards.com/wp-content/uploads/me5-5_en_" + id + "_std.jpg" }; ORDEM.push(id);
  });
  ["Vermelho", "Verde", "Azul"].forEach((c, i) => { const id = "m" + (i + 1);
    CARTAS[id] = { id, num: ["R", "G", "B"][i] + "/RGB", nome: "Mew (" + c + ")", rar: "rgb", img: "https://pkmncards.com/wp-content/uploads/me5-5m_en_" + tres(i + 1) + "_std.jpg" }; ORDEM.push(id); });
  CLASSICAS.forEach((nome, i) => { const id = "c" + String(i + 1).padStart(2, "0");
    CARTAS[id] = { id, num: "Clássica " + (i + 1), nome, rar: "classica", img: "https://pkmncards.com/wp-content/uploads/me5-5c_en_" + tres(i + 1) + "_std.jpg" }; ORDEM.push(id); });
  const DE = (r) => ORDEM.filter((id) => CARTAS[id].rar === r);
  const POOL = { comum: DE("comum"), pikachu: DE("pikachu"), rara: DE("rara"), dupla: DE("dupla"), ir: DE("ir"), classica: DE("classica"), sir: DE("sir"), fur: DE("fur"), rgb: DE("rgb") };
  // chances (por pack) tiradas das aberturas contadas pelos colecionadores (a Pokémon Company não publica)
  const CHANCE = { ir: 1 / 5, classica: 1 / 10, dupla: 1 / 4, sir: 1 / 20, fur: 1 / 100, rgb: 1 / 4000 };
  function abrir(rnd) {
    rnd = rnd || Math.random;
    const pega = (lista, fora) => { const ok = lista.filter((x) => !(fora || []).includes(x)); return ok[Math.floor(rnd() * ok.length)]; };
    const c1 = pega(POOL.comum), c2 = pega(POOL.comum, [c1]);
    let r3 = rnd(), c3;
    if (r3 < CHANCE.classica) c3 = pega(POOL.classica); else if (r3 < CHANCE.classica + CHANCE.ir) c3 = pega(POOL.ir); else c3 = pega(POOL.comum, [c1, c2]);
    let r4 = rnd(), c4;
    if (r4 < CHANCE.rgb) c4 = pega(POOL.rgb);
    else if ((r4 -= CHANCE.rgb) < CHANCE.fur) c4 = pega(POOL.fur);
    else if ((r4 -= CHANCE.fur) < CHANCE.sir) c4 = pega(POOL.sir);
    else if ((r4 -= CHANCE.sir) < CHANCE.dupla) c4 = pega(POOL.dupla);
    else c4 = pega(POOL.rara);
    const c5 = pega(POOL.pikachu);
    return [c1, c2, c3, c4, c5];
  }
  const xpDe = (id) => (CARTAS[id] ? RAR[CARTAS[id].rar].xp : 0);
  // imagens guardadas junto (pasta cartas30/ no jogo, assets/cartas30/ no overlay); se faltar, usa a do pkmncards
  const pasta = (typeof window !== "undefined" && window.C30_PASTA) || "assets/cartas30/";   // o jogo define window.C30_PASTA = "cartas30/"
  for (const id of ORDEM) { CARTAS[id].web = CARTAS[id].img; if (typeof window !== "undefined") CARTAS[id].img = pasta + id + ".webp"; }
  raiz.BOOSTER30 = { CARTAS, ORDEM, RAR, POOL, CHANCE, abrir, xpDe, TOTAL: ORDEM.length, PRECO_PONTOS: 300, BITS: 7 };
})(typeof window !== "undefined" ? window : globalThis);
