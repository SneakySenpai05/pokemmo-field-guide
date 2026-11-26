/* PokeMMO Field Guide: single-page app, no build step. */
(() => {
  "use strict";
  const G = window.GUIDE;
  const DEX = window.POKEDEX.pokemon;
  const BY_ID = new Map(DEX.map(p => [p.id, p]));
  const BY_KEY = new Map(DEX.map(p => [p.key, p]));
  const view = document.getElementById("view");

  const REGIONS = ["Kanto", "Johto", "Hoenn", "Sinnoh", "Unova"];
  const TYPES = ["normal", "fire", "water", "electric", "grass", "ice", "fighting", "poison", "ground",
    "flying", "psychic", "bug", "rock", "ghost", "dragon", "dark", "steel"];
  const STATS = [["hp", "HP"], ["atk", "Atk"], ["def", "Def"], ["spa", "Sp. Atk"], ["spd", "Sp. Def"], ["spe", "Speed"]];
  const STAT_NAME = Object.fromEntries(STATS);

  // Gen 2-5 type chart (PokeMMO has no Fairy type). chart[attacker][defender] = multiplier.
  const CHART = (() => {
    const c = {}; TYPES.forEach(a => { c[a] = {}; TYPES.forEach(d => c[a][d] = 1); });
    const set = (a, m, list) => list.split(" ").forEach(d => c[a][d] = m);
    set("normal", .5, "rock steel"); set("normal", 0, "ghost");
    set("fire", 2, "grass ice bug steel"); set("fire", .5, "fire water rock dragon");
    set("water", 2, "fire ground rock"); set("water", .5, "water grass dragon");
    set("electric", 2, "water flying"); set("electric", .5, "electric grass dragon"); set("electric", 0, "ground");
    set("grass", 2, "water ground rock"); set("grass", .5, "fire grass poison flying bug dragon steel");
    set("ice", 2, "grass ground flying dragon"); set("ice", .5, "fire water ice steel");
    set("fighting", 2, "normal ice rock dark steel"); set("fighting", .5, "poison flying psychic bug"); set("fighting", 0, "ghost");
    set("poison", 2, "grass"); set("poison", .5, "poison ground rock ghost"); set("poison", 0, "steel");
    set("ground", 2, "fire electric poison rock steel"); set("ground", .5, "grass bug"); set("ground", 0, "flying");
    set("flying", 2, "grass fighting bug"); set("flying", .5, "electric rock steel");
    set("psychic", 2, "fighting poison"); set("psychic", .5, "psychic steel"); set("psychic", 0, "dark");
    set("bug", 2, "grass psychic dark"); set("bug", .5, "fire fighting poison flying ghost steel");
    set("rock", 2, "fire ice flying bug"); set("rock", .5, "fighting ground steel");
    set("ghost", 2, "psychic ghost"); set("ghost", .5, "dark steel"); set("ghost", 0, "normal");
    set("dragon", 2, "dragon"); set("dragon", .5, "steel");
    set("dark", 2, "psychic ghost"); set("dark", .5, "fighting dark steel");
    set("steel", 2, "ice rock"); set("steel", .5, "fire water electric steel");
    return c;
  })();

  // ── helpers ──
  const esc = s => String(s ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("pmg:" + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem("pmg:" + k, JSON.stringify(v)); } catch { /* private mode */ } },
  };
  let shinyOn = store.get("shiny", false);
  const sprite = (id, shiny = shinyOn) =>
    `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${shiny ? "shiny/" : ""}${id}.png`;
  const pad = n => "#" + String(n).padStart(3, "0");
  const typeTag = t => `<span class="type t-${esc(t)}">${esc(t)}</span>`;
  const img = (id, alt, size, shiny) => `<img src="${sprite(id, shiny)}" alt="${esc(alt)}" width="${size}" height="${size}" loading="lazy" onerror="this.style.visibility='hidden'">`;
  let caught = new Set(store.get("caught", []));
  const evText = evs => Object.entries(evs).map(([k, v]) => `${v} ${STAT_NAME[k]}`).join(", ") || "—";
  const when = l => [...(l.t || []), ...(l.s || [])].join(" · ");
  const fmt = n => n.toLocaleString("en-US");

  // All horde encounters flattened once, for the EV finder and XP ranker.
  const HORDES = [];
  DEX.forEach(p => p.locs.forEach(l => { if (l.rar === "Horde") HORDES.push({ p, l }); }));

  // ── router ──
  const routes = { start: renderStart, dex: renderDex, story: renderStory, maps: renderMaps, berries: renderBerries, breeding: renderBreeding, bp: renderBP, items: renderItems, money: renderMoney, ev: renderEV, xp: renderXP, about: renderAbout };
  function route() {
    const [tab, arg] = (location.hash.slice(1) || "start").split("/");
    document.querySelectorAll(".nav a").forEach(a => a.classList.toggle("on", a.dataset.tab === tab));
    if (tab === "dex" && arg) renderMon(arg);
    else (routes[tab] || renderStart)();
    if (!(tab === "dex" && !arg && dexState.restoring)) window.scrollTo(0, 0);
    view.focus({ preventScroll: true });
  }
  window.addEventListener("hashchange", route);

  // ── Start ──
  function renderStart() {
    const s = G.start;
    view.innerHTML = `
      <section class="hero">
        <h1>Getting started</h1>
        <p>Where to begin, which starter to take, and the habits that save you time and money in PokeMMO.</p>
      </section>
      <h2>Which region first?</h2>
      <div class="grid">${s.regions.map((r, i) => `
        <div class="card region-card">
          <h3><span>${esc(r.name)}</span>${i === 0 ? '<span class="pill accent">Recommended</span>' : `<span class="pill">${esc(r.rom)}</span>`}</h3>
          <p><b>${esc(r.verdict)}.</b> <span class="muted">${esc(r.why)}</span></p>
        </div>`).join("")}
      </div>
      <h2>Region rules to know</h2>
      <div class="card"><ul>${s.regionRules.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <h2>Starter picks</h2>
      <div class="grid tight">${s.starters.map(st => {
        const p = DEX.find(d => d.name === st.pick);
        return `<a class="card mon" href="#dex/${p ? p.id : ""}" style="align-items:flex-start;text-align:left">
          <div class="row">${p ? img(p.id, p.name, 56) : ""}<div><span class="pill">${esc(st.region)}</span><br><b>${esc(st.pick)}</b></div></div>
          <span class="muted small">${esc(st.why)}</span></a>`;
      }).join("")}</div>
      <p class="callout">${esc(s.starterNote)}</p>
      <h2>Utility Pokémon to catch early</h2>
      <div class="grid">${s.utility.map(u => `
        <div class="card"><h3>${esc(u.role)}</h3><p class="muted">${esc(u.why)}</p>
        <div class="row">${u.mons.map(m => monLink(m)).join("")}</div></div>`).join("")}
      </div>
      <h2>First steps</h2>
      <div class="card"><ol>${s.steps.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>
      <h2>Beginner mistakes</h2>
      <div class="card"><ul>${s.mistakes.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
      ${credit()}`;
  }
  function monLink(name) {
    const p = DEX.find(d => d.name.toLowerCase() === name.toLowerCase());
    return p ? `<a class="pill" href="#dex/${p.id}">${esc(p.name)}</a>` : `<span class="pill">${esc(name)}</span>`;
  }

  // ── Pokédex list ──
  const dexState = store.get("dexState", { q: "", type: "", region: "", sort: "id", wild: false, missing: false, limit: 60 });
  dexState.restoring = false;
  function filteredDex() {
    const q = dexState.q.trim().toLowerCase().replace(/^#/, "");
    let list = DEX.filter(p => {
      if (q && !(p.name.toLowerCase().includes(q) || String(p.id) === q.replace(/^0+/, ""))) return false;
      if (dexState.type && !p.types.includes(dexState.type)) return false;
      if (dexState.region && !p.locs.some(l => l.r === dexState.region)) return false;
      if (dexState.wild && !p.locs.length) return false;
      if (dexState.missing && caught.has(p.id)) return false;
      return true;
    });
    const s = dexState.sort;
    if (s === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    else if (s === "bst") list.sort((a, b) => b.bst - a.bst);
    else if (STAT_NAME[s]) list.sort((a, b) => b.stats[s] - a.stats[s]);
    return list;
  }
  function renderDex() {
    view.innerHTML = `
      <section class="hero"><h1>Pokédex</h1>
        <p>All ${DEX.length} Pokémon in PokeMMO (Gen 1–5) with stats, EV yield and where to catch them in each region. Tap ✓ on a Pokémon's page to mark it caught.</p></section>
      <div class="toolbar">
        <input id="dq" type="search" placeholder="Name or number" value="${esc(dexState.q)}">
        <select id="dtype"><option value="">All types</option>${TYPES.map(t => `<option value="${t}" ${dexState.type === t ? "selected" : ""}>${t[0].toUpperCase() + t.slice(1)}</option>`).join("")}</select>
        <select id="dregion"><option value="">Any region</option>${REGIONS.map(r => `<option ${dexState.region === r ? "selected" : ""}>${r}</option>`).join("")}</select>
        <select id="dsort">
          <option value="id">Sort: number</option><option value="name">Sort: name</option><option value="bst">Sort: total stats</option>
          ${STATS.map(([k, n]) => `<option value="${k}">Sort: ${n}</option>`).join("")}
        </select>
      </div>
      <div class="row" style="margin:-6px 0 14px">
        <label class="check"><input type="checkbox" id="dwild" ${dexState.wild ? "checked" : ""}> Catchable in the wild</label>
        <label class="check"><input type="checkbox" id="dmissing" ${dexState.missing ? "checked" : ""}> Not caught yet</label>
        <label class="check"><input type="checkbox" id="dshiny" ${shinyOn ? "checked" : ""}> ✦ Shiny sprites</label>
        <span class="muted small" id="dcount"></span>
      </div>
      <div class="dex-grid" id="dgrid"></div>
      <button class="btn more" id="dmore" hidden>Show more</button>
      ${credit()}`;
    document.getElementById("dsort").value = dexState.sort;
    const bind = (id, key, prop = "value") => document.getElementById(id).addEventListener("input", e => {
      dexState[key] = e.target[prop]; dexState.limit = 60; save(); drawGrid();
    });
    bind("dq", "q"); bind("dtype", "type"); bind("dregion", "region"); bind("dsort", "sort");
    bind("dwild", "wild", "checked"); bind("dmissing", "missing", "checked");
    document.getElementById("dmore").onclick = () => { dexState.limit += 90; save(); drawGrid(); };
    document.getElementById("dshiny").oninput = e => { shinyOn = e.target.checked; store.set("shiny", shinyOn); drawGrid(); };
    drawGrid();
  }
  function save() { const { restoring, ...rest } = dexState; store.set("dexState", rest); }
  function drawGrid() {
    const list = filteredDex();
    const shown = list.slice(0, dexState.limit);
    document.getElementById("dcount").textContent = `${list.length} shown`;
    document.getElementById("dgrid").innerHTML = shown.length ? shown.map(p => `
      <a class="mon" href="#dex/${p.id}">
        <span class="no">${pad(p.id)}</span>${caught.has(p.id) ? '<span class="caught" title="Caught">✓</span>' : ""}
        ${img(p.id, p.name, 80)}<b>${esc(p.name)}</b>
        <span class="types">${p.types.map(typeTag).join("")}</span>
      </a>`).join("") : `<p class="muted">No Pokémon match those filters.</p>`;
    document.getElementById("dmore").hidden = list.length <= shown.length;
  }

  // ── Pokémon detail ──
  function matchups(types) {
    const out = {};
    TYPES.forEach(a => { out[a] = types.reduce((m, d) => m * CHART[a][d], 1); });
    const group = m => TYPES.filter(t => out[t] === m);
    return { x4: group(4), x2: group(2), half: group(.5), quarter: group(.25), zero: group(0) };
  }
  function renderMon(arg) {
    const p = BY_ID.get(Number(arg)) || BY_KEY.get(arg);
    if (!p) { view.innerHTML = `<a class="back" href="#dex">← Pokédex</a><p>Pokémon not found.</p>`; return; }
    const mu = matchups(p.types);
    const statColor = v => v >= 120 ? "var(--good)" : v >= 80 ? "var(--accent-2)" : "var(--accent)";
    const byRegion = REGIONS.map(r => [r, p.locs.filter(l => l.r === r)]).filter(([, ls]) => ls.length);
    const evoFamily = p.evo.length ? p.evo : [];
    const isCaught = caught.has(p.id);
    view.innerHTML = `
      <a class="back" href="#dex">← Pokédex</a>
      <div class="detail-head">
        ${img(p.id, p.name, 140)}
        <div>
          <span class="muted">${pad(p.id)}</span>
          <h1>${esc(p.name)}</h1>
          <div class="row">${p.types.map(typeTag).join("")}
            ${p.tier ? `<span class="pill gold" title="PokeMMO PvP tier">PvP: ${esc(p.tier)}</span>` : ""}
            ${p.alpha ? '<span class="pill">Alpha form exists</span>' : ""}
            ${p.legend ? '<span class="pill accent">Legendary / Mythical</span>' : ""}
          </div>
          <div class="row" style="margin-top:10px">
            <button class="btn ${isCaught ? "primary" : ""}" id="caughtBtn">${isCaught ? "✓ Caught" : "Mark as caught"}</button>
            <button class="btn ${shinyOn ? "shiny-on" : ""}" id="shinyBtn" aria-pressed="${shinyOn}">✦ ${shinyOn ? "Shiny" : "Normal"}</button>
            ${prevNext(p)}
          </div>
        </div>
      </div>

      <div class="grid" style="margin-top:18px">
        <div class="card">
          <h3>Base stats <span class="muted small">· total ${p.bst}</span></h3>
          ${STATS.map(([k, n]) => `<div class="stat"><span class="muted">${n}</span><b class="num">${p.stats[k]}</b>
            <span class="bar"><i style="width:${Math.min(100, p.stats[k] / 1.8)}%;background:${statColor(p.stats[k])}"></i></span></div>`).join("")}
        </div>
        <div class="card">
          <h3>Training</h3>
          <table><tbody>
            <tr><th>EV yield</th><td><b>${esc(evText(p.evs))}</b></td></tr>
            <tr><th>Base XP</th><td class="num">${p.exp ?? "—"}</td></tr>
            <tr><th>Growth</th><td>${esc(p.growth)}</td></tr>
            <tr><th>Catch rate</th><td class="num">${p.catch ?? "—"} <span class="muted small">/ 255</span></td></tr>
            <tr><th>Egg groups</th><td>${esc(p.egg.join(", ") || "—")}</td></tr>
            <tr><th>Abilities</th><td>${p.abilities.map(a => esc(a.n) + (a.h ? ' <span class="pill">Hidden</span>' : "")).join("<br>")}</td></tr>
            ${p.held.length ? `<tr><th>Wild held items</th><td>${esc(p.held.join(", "))}</td></tr>` : ""}
          </tbody></table>
        </div>
        <div class="card">
          <h3>Type matchups <span class="muted small">· when defending</span></h3>
          ${mu.x4.length ? `<p><span class="muted small">Takes 4×</span><br>${mu.x4.map(typeTag).join(" ")}</p>` : ""}
          ${mu.x2.length ? `<p><span class="muted small">Takes 2×</span><br>${mu.x2.map(typeTag).join(" ")}</p>` : ""}
          ${mu.half.length || mu.quarter.length ? `<p><span class="muted small">Resists</span><br>${[...mu.quarter, ...mu.half].map(typeTag).join(" ")}</p>` : ""}
          ${mu.zero.length ? `<p><span class="muted small">Immune</span><br>${mu.zero.map(typeTag).join(" ")}</p>` : ""}
        </div>
      </div>

      ${evoFamily.length ? `<h2>Evolution</h2><div class="card evo">${evoFamily.map((e, i) => {
        const ep = BY_KEY.get(e.name) || BY_ID.get(e.id);
        const id = ep ? ep.id : e.id;
        return `${i && e.how ? `<span class="arrow">→<br>${esc(e.how)}</span>` : i ? '<span class="arrow">→</span>' : ""}
          <a href="#dex/${id}" class="${id === p.id ? "here" : ""}">${img(id, ep ? ep.name : e.name, 64)}${esc(ep ? ep.name : e.name)}</a>`;
      }).join("")}</div>` : ""}

      ${p.locs.length || p.alpha ? catchSection(p) : ""}

      <h2>Where to catch</h2>
      ${byRegion.length ? `<p class="muted small">${window.POKEDEX.ownExport ? "From your own client export." : "From community data (built from PokeMMO's Pokédex export, mid-2025). Spawns changed in the summer 2026 rework, so confirm in the in-game Pokédex."}</p>
        ${byRegion.map(([r, ls]) => `
        <div class="region-block"><h3>${r} <span class="pill">${ls.length}</span></h3>
          <div class="table-wrap"><table>
            <thead><tr><th>Location</th><th>Method</th><th>Level</th><th>Rarity</th><th>When</th></tr></thead>
            <tbody>${ls.map(l => `<tr>
              <td>${esc(l.p)}</td><td>${esc(l.m)}</td>
              <td class="num">${l.lo === l.hi ? l.lo : `${l.lo}–${l.hi}`}</td>
              <td>${l.rar === "Horde" ? '<span class="pill accent">Horde</span>' : l.rar === "Lure" ? '<span class="pill gold">Lure</span>' : esc(l.rar)}</td>
              <td class="muted">${esc(when(l)) || "Any time"}</td></tr>`).join("")}</tbody>
          </table></div></div>`).join("")}`
      : `<div class="card muted">${p.legend ? "Legendary: caught through special events, raids, roamers or story encounters rather than normal wild spawns." : "Not found in the wild. Get it by evolving, breeding, trading or the GTL."}</div>`}
      ${credit()}`;
    document.getElementById("caughtBtn").onclick = () => {
      caught.has(p.id) ? caught.delete(p.id) : caught.add(p.id);
      store.set("caught", [...caught]); renderMon(String(p.id));
    };
    document.getElementById("shinyBtn").onclick = () => {
      shinyOn = !shinyOn; store.set("shiny", shinyOn); renderMon(String(p.id));
    };
    if (document.getElementById("catchCalc")) bindCatch(p);
  }

  // ── Catch chance (PokeMMO uses the Gen 3/4 capture formula with four shake checks) ──
  // Matches the community PokeMMO calculator (c4vv.github.io/CatchCalc).
  const STARTER_MID = [2, 5, 8, 153, 156, 159, 253, 256, 259, 388, 391, 394, 496, 499, 502];
  const STARTER_FINAL = [3, 6, 9, 154, 157, 160, 254, 257, 260, 389, 392, 395, 497, 500, 503];
  function pmmoCatchRate(p) {
    // PokeMMO changed a few catch rates from the originals.
    if (STARTER_MID.includes(p.id)) return 30;
    if (STARTER_FINAL.includes(p.id)) return 15;
    return { 374: 25, 375: 20, 376: 15 }[p.id] ?? p.catch ?? 45;
  }
  function nextEvos(p) {
    const i = p.evo.findIndex(e => e.name === p.key || e.id === p.id);
    if (i < 0) return [];
    const out = [];
    for (let k = i + 1; k < p.evo.length && p.evo[k].stage > p.evo[i].stage; k++) {
      if (p.evo[k].stage === p.evo[i].stage + 1) out.push(p.evo[k]);
    }
    return out;
  }
  const STATUS = [["None", 1], ["Sleep", 2], ["Freeze", 2], ["Paralysis", 1.5], ["Burn", 1.5], ["Poison", 1.5]];
  const BALLS = [
    { n: "Poké Ball", m: () => 1 },
    { n: "Great Ball", m: () => 1.5 },
    { n: "Ultra Ball", m: () => 2 },
    { n: "Quick Ball", m: c => c.turn === 1 ? 5 : 1, note: "5× on the first turn only" },
    { n: "Timer Ball", m: c => 1 + Math.min(3, 0.3 * (c.turn - 1)), note: "+0.3× each turn, up to 4×" },
    { n: "Dusk Ball", m: c => c.dark ? 2.5 : 1, note: "2.5× at night or in caves" },
    { n: "Net Ball", m: (c, p) => p.types.some(t => t === "bug" || t === "water") ? 3.5 : 1, note: "3.5× on Bug and Water types" },
    { n: "Nest Ball", m: c => Math.min(Math.max(7 - 0.2 * (c.level - 1), 1), 4), note: "Best on low-level Pokémon" },
    { n: "Repeat Ball", m: c => Math.min(2.5, 1 + c.streak / 10), note: "Grows with your catch streak, up to 2.5×" },
    { n: "Dive Ball", m: c => c.where === "surf" ? 3.5 : 1, note: "3.5× while surfing" },
    { n: "Lure Ball", m: c => c.where === "fish" ? 4 : 1, note: "4× on fished Pokémon" },
    { n: "Fast Ball", m: (c, p) => p.stats.spe >= 100 ? 4 : 1, note: "4× if base Speed is 100+" },
    { n: "Moon Ball", m: (c, p) => nextEvos(p).some(e => /moon stone/i.test(e.how)) ? 4 : 1, note: "4× if it evolves with a Moon Stone" },
    { n: "Friend Ball", m: (c, p) => nextEvos(p).some(e => /friendship/i.test(e.how)) ? 2.5 : 1, note: "2.5× if it evolves by friendship" },
    { n: "Heal Ball", m: () => 1.25 },
    { n: "Premier Ball", m: () => 1.5 },
  ];
  function catchChance(rate, ball, hpPct, status) {
    const hp = hpPct <= 1 ? 0 : hpPct; // "1 HP" (False Swipe) is treated as almost no HP left
    const x = Math.max(1, (300 - 2 * hp) / 300 * rate * ball * status);
    if (x >= 255) return 1;
    const b = 1048560 / Math.sqrt(Math.sqrt(16711680 / x)) / 65536;
    return Math.min(1, b ** 4);
  }
  const pct = v => v >= 1 ? "100%" : (Math.round(v * 10000) / 100).toFixed(2) + "%";
  function catchSection(p) {
    const rate = pmmoCatchRate(p);
    const lvl = p.locs.length ? Math.round((p.locs[0].lo + p.locs[0].hi) / 2) : 30;
    const quick = [["Poké Ball", 1], ["Great Ball", 1.5], ["Ultra Ball", 2]].map(([n, m]) =>
      `<tr><td>${n}</td><td class="num">${pct(catchChance(rate, m, 100, 1))}</td><td class="num">${pct(catchChance(rate, m, 1, 1))}</td><td class="num">${pct(catchChance(rate, m, 1, 2))}</td></tr>`).join("");
    return `
      <h2>Catch chance</h2>
      <div class="card" id="catchCalc">
        <p>Base catch rate <b class="num" id="ccRate">${rate}</b> <span class="muted">/ 255</span>
          ${rate !== p.catch ? `<span class="pill gold" title="Original games: ${p.catch}">PokeMMO value</span>` : ""}
          ${p.alpha ? `<label class="check" style="display:inline-flex;margin-left:8px"><input type="checkbox" id="ccAlpha"> Alpha (catch rate 10)</label>` : ""}</p>
        <div class="table-wrap" style="margin-bottom:14px"><table>
          <thead><tr><th>Quick look</th><th>Full HP</th><th>1 HP</th><th>1 HP + asleep</th></tr></thead>
          <tbody id="ccQuick">${quick}</tbody></table></div>
        <div class="calc-controls">
          <label>HP left <b id="ccHpLbl">100%</b><input type="range" id="ccHp" min="1" max="100" value="100"></label>
          <label>Status<select id="ccStatus">${STATUS.map(([n, m]) => `<option value="${m}">${n}${m > 1 ? ` (${m}×)` : ""}</option>`).join("")}</select></label>
          <label>Turn<input type="number" id="ccTurn" min="1" max="30" value="1"></label>
          <label>Wild level<input type="number" id="ccLevel" min="1" max="100" value="${lvl}"></label>
          <label>Found by<select id="ccWhere"><option value="land">Grass / cave</option><option value="surf">Surfing</option><option value="fish">Fishing</option></select></label>
          <label>Catch streak<input type="number" id="ccStreak" min="0" max="99" value="0"></label>
          <label class="check"><input type="checkbox" id="ccDark"> Night or cave</label>
        </div>
        <div class="table-wrap"><table><thead><tr><th>Ball</th><th>Bonus</th><th>Chance per throw</th><th></th></tr></thead><tbody id="ccRows"></tbody></table></div>
        <p class="muted small" style="margin-top:10px">Uses the same formula as the community PokeMMO catch calculator. "1 HP" assumes False Swipe. The Master Ball always catches.</p>
      </div>`;
  }
  function bindCatch(p) {
    const $ = id => document.getElementById(id);
    const draw = () => {
      const rate = $("ccAlpha")?.checked ? 10 : pmmoCatchRate(p);
      $("ccRate").textContent = rate;
      const hp = Number($("ccHp").value);
      $("ccHpLbl").textContent = hp <= 1 ? "1 HP" : hp + "%";
      const c = { turn: Math.max(1, Number($("ccTurn").value) || 1), level: Number($("ccLevel").value) || 1,
        where: $("ccWhere").value, streak: Number($("ccStreak").value) || 0, dark: $("ccDark").checked };
      const status = Number($("ccStatus").value);
      $("ccQuick").innerHTML = [["Poké Ball", 1], ["Great Ball", 1.5], ["Ultra Ball", 2]].map(([n, m]) =>
        `<tr><td>${n}</td><td class="num">${pct(catchChance(rate, m, 100, 1))}</td><td class="num">${pct(catchChance(rate, m, 1, 1))}</td><td class="num">${pct(catchChance(rate, m, 1, 2))}</td></tr>`).join("");
      const rows = BALLS.map(b => { const m = b.m(c, p); return { ...b, mult: m, ch: catchChance(rate, m, hp, status) }; });
      const best = Math.max(...rows.map(r => r.ch));
      $("ccRows").innerHTML = rows.map(r => `<tr>
        <td><b>${esc(r.n)}</b>${r.note ? `<div class="muted small">${esc(r.note)}</div>` : ""}</td>
        <td class="num">${(Math.round(r.mult * 100) / 100)}×</td>
        <td class="num"><b style="color:${r.ch >= .9 ? "var(--good)" : r.ch >= .4 ? "var(--accent-2)" : "var(--text)"}">${pct(r.ch)}</b>
          ${r.ch < 1 ? `<span class="muted small"> · ~${Math.ceil(1 / Math.max(r.ch, .0001))} throws</span>` : ""}</td>
        <td style="width:28%"><span class="bar"><i style="width:${r.ch * 100}%;background:${r.ch === best ? "var(--good)" : "var(--accent-2)"}"></i></span></td></tr>`).join("") +
        `<tr><td><b>Master Ball</b></td><td class="num">—</td><td class="num"><b style="color:var(--good)">100%</b></td><td><span class="bar"><i style="width:100%;background:var(--good)"></i></span></td></tr>`;
    };
    document.querySelectorAll("#catchCalc input, #catchCalc select").forEach(el => el.addEventListener("input", draw));
    draw();
  }

  // ── Story walkthroughs ──
  function renderStory() {
    const S = window.STORY;
    let rid = store.get("storyRegion", "kanto");
    view.innerHTML = `
      <section class="hero"><h1>Story guide</h1><p>What to do next in each region, step by step from your starter to the Champion. ${esc(S.note)}</p></section>
      <div class="chips" id="schips">${S.regions.map(r => `<button class="chip ${r.id === rid ? "on" : ""}" data-r="${r.id}">${esc(r.name)}</button>`).join("")}</div>
      <div id="sbody"></div>${credit()}`;
    const draw = () => {
      const r = S.regions.find(x => x.id === rid);
      const done = new Set(store.get("story:" + rid, []));
      const next = r.steps.findIndex((_, i) => !done.has(i));
      const pctDone = Math.round(done.size / r.steps.length * 100);
      document.getElementById("sbody").innerHTML = `
        <div class="card">
          <div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(r.name)} <span class="muted small">· ${esc(r.game)}</span></h3>
            <span class="muted small">${done.size} of ${r.steps.length} steps done</span></div>
          <div class="progress"><i style="width:${pctDone}%"></i></div>
          <p class="muted" style="margin:10px 0 0">${esc(r.intro)}</p>
          <div class="row" style="margin-top:12px">
            ${next >= 0 ? `<button class="btn primary" id="sNext">Go to next step (${next + 1})</button>` : `<span class="pill good">Region complete!</span>`}
            <button class="btn" id="sReset">Reset progress</button>
          </div>
        </div>
        <h2>Gyms in order</h2>
        <div class="table-wrap"><table><thead><tr><th>#</th><th>Leader</th><th>City</th><th>Type</th><th>Use</th></tr></thead>
          <tbody>${r.gyms.map(g => `<tr><td class="muted">${g.n}</td><td><b>${esc(g.leader)}</b></td><td>${esc(g.city)}</td><td>${typeChips(g.type)}</td><td class="muted">${esc(g.use)}</td></tr>`).join("")}</tbody></table></div>
        <h2>Walkthrough</h2>
        <ol class="steps">${r.steps.map((s, i) => `
          <li class="step ${done.has(i) ? "done" : ""} ${i === next ? "next" : ""} ${s.tag ? "tag-" + s.tag : ""}" id="step-${i}">
            <label><input type="checkbox" data-i="${i}" ${done.has(i) ? "checked" : ""}>
            <span><span class="step-n">${i + 1}</span> <b>${esc(s.t)}</b>
              ${s.tag === "gym" ? '<span class="pill accent">Battle</span>' : s.tag === "key" ? '<span class="pill gold">Key item</span>' : s.tag === "optional" ? '<span class="pill">Optional</span>' : ""}
              <span class="step-d">${esc(s.d)}</span></span></label>
          </li>`).join("")}</ol>
        <h2>Elite Four</h2>
        <div class="table-wrap"><table><thead><tr><th>Opponent</th><th>Type</th><th>Use</th></tr></thead>
          <tbody>${r.e4.map(e => `<tr><td><b>${esc(e.n)}</b></td><td>${typeChips(e.type)}</td><td class="muted">${esc(e.use)}</td></tr>`).join("")}</tbody></table></div>`;
      document.querySelectorAll(".steps input").forEach(cb => cb.onchange = () => {
        const i = Number(cb.dataset.i);
        cb.checked ? done.add(i) : done.delete(i);
        store.set("story:" + rid, [...done]); draw();
        const n = document.querySelector(".step.next"); if (cb.checked && n) n.scrollIntoView({ block: "center", behavior: "smooth" });
      });
      const nb = document.getElementById("sNext");
      if (nb) nb.onclick = () => document.getElementById("step-" + next).scrollIntoView({ block: "center", behavior: "smooth" });
      document.getElementById("sReset").onclick = () => {
        if (confirm(`Clear your ${r.name} story progress?`)) { store.set("story:" + rid, []); draw(); }
      };
    };
    document.getElementById("schips").onclick = e => {
      const b = e.target.closest(".chip"); if (!b) return;
      rid = b.dataset.r; store.set("storyRegion", rid);
      document.querySelectorAll("#schips .chip").forEach(c => c.classList.toggle("on", c === b)); draw();
    };
    draw();
  }
  function typeChips(text) {
    const found = TYPES.filter(t => new RegExp("\\b" + t + "\\b", "i").test(text));
    return found.length && found.length <= 3 ? found.map(typeTag).join(" ") + (/double|counters|mixed/i.test(text) ? ` <span class="muted small">${esc(text.replace(/^[^(]*/, ""))}</span>` : "") : esc(text);
  }

  // ── Region maps ──
  function renderMaps() {
    const M = window.MAPS;
    let rid = store.get("mapRegion", "kanto");
    let sortBy = store.get("mapSort", "route");
    view.innerHTML = `
      <section class="hero"><h1>Region maps</h1><p>A simple map of each region with the number of trainers on every route. Tap a route, town or cave for details.</p></section>
      <div class="chips" id="mchipsR">${M.regions.map(r => `<button class="chip ${r.id === rid ? "on" : ""}" data-r="${r.id}">${esc(r.name)}</button>`).join("")}</div>
      <div id="mbody"></div>${credit()}`;
    const draw = () => {
      const r = M.regions.find(x => x.id === rid);
      const N = r.nodes;
      const routeTotal = r.routes.reduce((s, x) => s + x[3], 0);
      const areaTotal = Object.values(r.areaTrainers || {}).reduce((s, x) => s + x, 0) + Object.values(r.inTown || {}).flat().reduce((s, x) => s + x[1], 0);
      const short = n => n.replace(/^Route /, "").replace(" (south)", "S").replace(" (north)", "N").replace(" (west)", "W").replace(" (east)", "E");
      const heat = t => t === 0 ? "c0" : t <= 5 ? "c1" : t <= 10 ? "c2" : "c3";
      const lines = r.routes.map((rt, i) => {
        const [name, a, b, t, f = ""] = rt; const A = N[a], B = N[b];
        if (!A || !B) return "";
        const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
        const cls = f.includes("s") ? "sea" : f.includes("x") ? "path" : "land";
        return `<g class="rt" data-k="r${i}" tabindex="0" role="button" aria-label="${esc(name)}: ${t} trainers">
          <line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" class="ln ${cls}"/>
          <line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" class="hit"/>
          <circle cx="${mx}" cy="${my}" r="8.5" class="bub ${heat(t)}"/><text x="${mx}" y="${my + 3.3}" class="bubt">${t}</text>
          ${f.includes("x") ? "" : `<text x="${mx + 10.5}" y="${my - 6}" class="rtn">${esc(short(name))}</text>`}
          <title>${esc(name)}: ${t} trainers</title></g>`;
      }).join("");
      // Label position per node: optional 5th field "above" | "below" | "left" | "right".
      const lbl = (x, y, pos, gap) => ({
        above: [x, y - gap, "middle"], below: [x, y + gap + 7, "middle"],
        left: [x - gap, y + 3, "end"], right: [x + gap, y + 3, "start"],
      }[pos]);
      const dots = Object.entries(N).filter(([, n]) => n[3] !== "j").map(([id, n]) => {
        const [x, y, name, kind, pos] = n;
        const at = (r.areaTrainers || {})[id];
        const inT = (r.inTown || {})[id];
        if (kind === "a") {
          const [lx, ly, anc] = lbl(x, y, pos || "below", 9);
          return `<g class="nd area" data-k="n:${id}" tabindex="0" role="button" aria-label="${esc(name)}">
          <rect x="${x - 5}" y="${y - 5}" width="10" height="10" transform="rotate(45 ${x} ${y})" class="dia"/>
          <text x="${lx}" y="${ly}" class="an" style="text-anchor:${anc}">${esc(name)}${at ? ` · ${at}` : ""}</text><title>${esc(name)}</title></g>`;
        }
        const [lx, ly, anc] = lbl(x, y, pos || "above", 10);
        return `<g class="nd town" data-k="n:${id}" tabindex="0" role="button" aria-label="${esc(name)}">
          <circle cx="${x}" cy="${y}" r="6.5" class="tw ${inT ? "has" : ""}"/>
          <text x="${lx}" y="${ly}" class="tn" style="text-anchor:${anc}">${esc(name)}</text><title>${esc(name)}</title></g>`;
      }).join("");
      const rows = r.routes.map((rt, i) => ({ k: "r" + i, name: rt[0], from: N[rt[1]]?.[2] || "", to: N[rt[2]]?.[2] || "", t: rt[3], need: (r.needs || {})[rt[0]] || "" }));
      const others = [
        ...Object.entries(r.areaTrainers || {}).map(([id, t]) => ({ k: "n:" + id, name: N[id][2], from: "", to: "", t, need: "" })),
        ...Object.entries(r.inTown || {}).flatMap(([id, list]) => list.map(([n, t]) => ({ k: "n:" + id, name: n, from: N[id][2], to: "", t, need: "" }))),
        ...(r.extra ? r.extra.list.map(([n, t]) => ({ k: "", name: n, from: "", to: "", t, need: "" })) : []),
      ];
      let list = [...rows, ...others];
      if (sortBy === "most") list = list.slice().sort((a, b) => b.t - a.t);
      document.getElementById("mbody").innerHTML = `
        <div class="row" style="margin-bottom:10px">
          <span class="pill accent">${routeTotal} trainers on routes</span>
          <span class="pill">${areaTotal + (r.extra ? r.extra.list.reduce((s, x) => s + x[1], 0) : 0)} more in caves, towers and buildings</span>
          <span class="muted small">${esc(r.game)} data</span>
        </div>
        <div class="map-wrap card">
          <svg viewBox="-12 -12 ${r.w + 24} ${r.h + 24}" class="map" role="img" aria-label="${esc(r.name)} map">${lines}${dots}</svg>
          <div class="legend muted small">
            <span><i class="lg land"></i>Route</span><span><i class="lg sea"></i>Sea route</span><span><i class="lg path"></i>Cave / forest / bridge</span>
            <span><i class="sw c1"></i>1–5</span><span><i class="sw c2"></i>6–10</span><span><i class="sw c3"></i>11+</span><span>◆ cave or dungeon</span>
          </div>
        </div>
        <div class="card" id="minfo"><span class="muted">Tap a route, town or cave on the map to see details.</span></div>
        <div class="row" style="justify-content:space-between;margin-top:18px">
          <h2 style="margin:0">All routes and places</h2>
          <select id="msort" style="max-width:220px"><option value="route">Sort: route order</option><option value="most">Sort: most trainers</option></select>
        </div>
        <div class="table-wrap" style="margin-top:10px"><table><thead><tr><th>Place</th><th>Trainers</th><th>Connects</th><th>Needs</th></tr></thead>
          <tbody>${list.map(x => `<tr class="${x.k ? "link" : ""}" data-k="${x.k}"><td><b>${esc(x.name)}</b></td><td class="num"><b>${x.t}</b></td>
            <td class="muted">${esc([x.from, x.to].filter(Boolean).join(" ↔ "))}</td><td class="muted small">${esc(x.need)}</td></tr>`).join("")}</tbody></table></div>
        ${r.extra ? `<p class="muted small" style="margin-top:8px">${esc(r.extra.title)} are listed in the table but not drawn on the map.</p>` : ""}
        <p class="muted small">Counts are the regular trainers in the original ${esc(r.game)} game data, which PokeMMO uses. Story battles (rival, team bosses) and gym trainers aren't included${r.id === "unova" ? ", except rivals, which Serebii lists with the route trainers" : ""}. PokeMMO may differ slightly. Map layout is simplified, not to scale.</p>`;
      document.getElementById("msort").value = sortBy;
      document.getElementById("msort").oninput = e => { sortBy = e.target.value; store.set("mapSort", sortBy); draw(); };
      const info = k => {
        const box = document.getElementById("minfo");
        document.querySelectorAll(".map .sel").forEach(el => el.classList.remove("sel"));
        document.querySelectorAll(`.map [data-k="${k}"]`).forEach(el => el.classList.add("sel"));
        if (k.startsWith("r")) {
          const [name, a, b, t, f = ""] = r.routes[Number(k.slice(1))];
          box.innerHTML = `<h3>${esc(name)} <span class="pill accent">${t} trainer${t === 1 ? "" : "s"}</span></h3>
            <p class="muted" style="margin:0">${f.includes("s") ? "Sea route · " : ""}Connects ${esc(N[a][2] || "a junction")} and ${esc(N[b][2] || "the next route")}.
            ${(r.needs || {})[name] ? `<br><b>Needs:</b> ${esc(r.needs[name])}` : ""}</p>`;
        } else {
          const id = k.slice(2), n = N[id];
          const conn = r.routes.filter(x => x[1] === id || x[2] === id).map(x => `${x[0]} (${x[3]})`);
          const inT = (r.inTown || {})[id] || [];
          const at = (r.areaTrainers || {})[id];
          box.innerHTML = `<h3>${esc(n[2])} ${at !== undefined ? `<span class="pill accent">${at} trainers inside</span>` : ""}</h3>
            ${conn.length ? `<p class="muted" style="margin:0 0 6px">Routes: ${esc(conn.join(", "))}</p>` : ""}
            ${inT.length ? `<p style="margin:0">${inT.map(([nm, t]) => `<span class="pill">${esc(nm)}: ${t} trainers</span>`).join(" ")}</p>` : ""}`;
        }
        if (window.innerWidth < 800) box.scrollIntoView({ block: "nearest", behavior: "smooth" });
      };
      document.querySelectorAll(".map [data-k]").forEach(g => {
        g.addEventListener("click", () => info(g.dataset.k));
        g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); info(g.dataset.k); } });
      });
      document.querySelectorAll("#mbody tr.link").forEach(tr => tr.onclick = () => {
        info(tr.dataset.k); document.querySelector(".map-wrap").scrollIntoView({ block: "start", behavior: "smooth" });
      });
    };
    document.getElementById("mchipsR").onclick = e => {
      const b = e.target.closest(".chip"); if (!b) return;
      rid = b.dataset.r; store.set("mapRegion", rid);
      document.querySelectorAll("#mchipsR .chip").forEach(c => c.classList.toggle("on", c === b)); draw();
    };
    draw();
  }
  function prevNext(p) {
    const prev = BY_ID.get(p.id - 1), next = BY_ID.get(p.id + 1);
    return `${prev ? `<a class="btn" href="#dex/${prev.id}">← ${esc(prev.name)}</a>` : ""}${next ? `<a class="btn" href="#dex/${next.id}">${esc(next.name)} →</a>` : ""}`;
  }

  // ── Items ──
  function renderItems() {
    const it = G.items;
    view.innerHTML = `
      <section class="hero"><h1>Items</h1><p>Where to get the items that matter most, plus a search for items wild Pokémon carry.</p></section>
      <div class="chips" id="ichips">${["All", ...REGIONS].map((r, i) => `<button class="chip ${i ? "" : "on"}" data-r="${r}">${r}</button>`).join("")}</div>
      <div class="grid" id="igrid"></div>
      <h2>Evolution stones</h2>
      <div class="grid tight">${it.stones.map(s => `<div class="card"><b>${esc(s.item)}</b><br><span class="muted small">${esc(s.where)}</span></div>`).join("")}</div>
      <h2>Tips</h2><div class="card"><ul>${it.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>
      <h2>Wild held items</h2>
      <p class="muted">Type an item to see which wild Pokémon can carry it (catch them, or take it with Thief/Covet; Frisk shows it first).</p>
      <div class="toolbar"><input id="hq" type="search" placeholder="e.g. Lucky Egg, Leftovers, Nugget, Metal Coat"></div>
      <div id="hres"></div>
      ${credit()}`;
    const drawKey = r => {
      document.getElementById("igrid").innerHTML = it.key.map(k => {
        const spots = r === "All" ? k.spots : k.spots.filter(s => s.r === r);
        if (!spots.length) return "";
        return `<div class="card"><h3>${esc(k.item)}</h3><ul>${spots.map(s => `<li><span class="pill">${esc(s.r)}</span> ${esc(s.where)}</li>`).join("")}</ul></div>`;
      }).join("") || `<p class="muted">No key items listed for this region yet.</p>`;
    };
    document.getElementById("ichips").onclick = e => {
      const b = e.target.closest(".chip"); if (!b) return;
      document.querySelectorAll("#ichips .chip").forEach(c => c.classList.toggle("on", c === b));
      drawKey(b.dataset.r);
    };
    drawKey("All");
    const held = new Map();
    DEX.forEach(p => p.held.forEach(h => { if (!held.has(h)) held.set(h, []); held.get(h).push(p); }));
    const hq = document.getElementById("hq");
    const drawHeld = () => {
      const q = hq.value.trim().toLowerCase();
      if (q.length < 2) { document.getElementById("hres").innerHTML = `<p class="muted small">${held.size} different items are carried by wild Pokémon.</p>`; return; }
      const hits = [...held.entries()].filter(([h]) => h.toLowerCase().includes(q)).slice(0, 12);
      document.getElementById("hres").innerHTML = hits.length ? hits.map(([h, ps]) => `
        <div class="card" style="margin-bottom:10px"><h3>${esc(h)}</h3>
        <div class="row">${ps.map(p => `<a class="pill" href="#dex/${p.id}">${esc(p.name)}${p.locs.length ? "" : " (not wild)"}</a>`).join("")}</div></div>`).join("")
        : `<p class="muted">No wild Pokémon hold an item matching “${esc(hq.value)}”.</p>`;
    };
    hq.addEventListener("input", drawHeld); drawHeld();
  }

  // ── Money ──
  function renderMoney() {
    const m = G.money;
    view.innerHTML = `
      <section class="hero"><h1>Making money</h1><p>Every common way to earn PokéYen, from early game to end game. Incomes are community estimates and move with the GTL market.</p></section>
      <h2>Boost your income</h2>
      <div class="grid tight">${m.boosters.map(b => `<div class="card"><b>${esc(b.name)}</b> <span class="pill good">${esc(b.effect)}</span><p class="muted small" style="margin-top:6px">${esc(b.note)}</p></div>`).join("")}</div>
      <p class="callout">${esc(m.boosterNote)}</p>
      <h2>Methods</h2>
      <div class="chips" id="mchips">${["All", "Any", "Mid-game", "End-game"].map((r, i) => `<button class="chip ${i ? "" : "on"}" data-s="${r}">${r === "Any" ? "Early / any time" : r}</button>`).join("")}</div>
      <div class="stack" id="mlist"></div>
      ${credit()}`;
    const draw = s => {
      const list = m.methods.filter(x => s === "All" ? true
        : s === "End-game" ? /End|post|5 regions|Johto post/i.test(x.stage)
        : s === "Mid-game" ? /Mid|story/i.test(x.stage)
        : /Any|badges|Day Care/i.test(x.stage));
      document.getElementById("mlist").innerHTML = list.map(x => `
        <details class="card method">
          <summary><div><b>${esc(x.name)}</b><div class="row" style="margin-top:4px">
            <span class="pill good">${esc(x.income)}</span><span class="pill">${esc(x.level)}</span><span class="pill">${esc(x.stage)}</span></div></div></summary>
          <div class="body"><p><b>Needs:</b> ${esc(x.req)}</p><p><b>Cooldown:</b> ${esc(x.cd)}</p><p>${esc(x.how)}</p></div>
        </details>`).join("");
    };
    document.getElementById("mchips").onclick = e => {
      const b = e.target.closest(".chip"); if (!b) return;
      document.querySelectorAll("#mchips .chip").forEach(c => c.classList.toggle("on", c === b)); draw(b.dataset.s);
    };
    draw("All");
  }

  // ── EV training ──
  function renderEV() {
    const ev = G.ev;
    let stat = store.get("evStat", "hp");
    view.innerHTML = `
      <section class="hero"><h1>EV training</h1><p>Best horde spots for each stat, how EVs work in PokeMMO, and a finder that lists every horde for the stat you want.</p></section>
      <div class="chips stat-tabs" id="evchips">${ev.best.map(b => `<button class="chip ${b.key === stat ? "on" : ""}" data-k="${b.key}">${esc(b.stat)}</button>`).join("")}</div>
      <h2 style="margin-top:.6em">Top spots</h2>
      <div class="grid" id="evbest"></div>
      <h2>Horde finder</h2>
      <p class="muted">Every horde in the data whose Pokémon give <b id="evname"></b> EVs. Sorted by EVs per horde, then level.</p>
      <div class="toolbar">
        <select id="evregion"><option value="">All regions</option>${REGIONS.map(r => `<option>${r}</option>`).join("")}</select>
        <input id="evq" type="search" placeholder="Filter by place or Pokémon">
      </div>
      <div class="table-wrap"><table><thead><tr><th>Pokémon</th><th>EVs / horde</th><th>Location</th><th>Method</th><th>Level</th><th>When</th></tr></thead><tbody id="evrows"></tbody></table></div>
      <p class="muted small">Encounter data is from mid-2025; seasonal hordes changed in 2026, so check the in-game Pokédex's horde view.</p>
      <h2>How EVs work</h2>
      <div class="card"><ul>${ev.rules.map(r => `<li>${esc(r)}</li>`).join("")}</ul></div>
      <h2>Lowering EVs</h2>
      <div class="grid tight">${ev.reduce.map(r => `<div class="card"><b>${esc(r.berry)}</b><br><span class="muted small">−10 ${esc(r.stat)}</span></div>`).join("")}</div>
      <p class="callout">${esc(ev.reduceNote)}</p>
      ${credit()}`;
    const draw = () => {
      const b = ev.best.find(x => x.key === stat);
      document.getElementById("evname").textContent = b.stat;
      document.getElementById("evbest").innerHTML = b.spots.map((s, i) => `
        <div class="card spot"><div><b>${esc(s.mon)}</b> ${i === 0 ? '<span class="pill accent">Best</span>' : ""}<div class="where">${esc(s.where)} · ${esc(s.how)}</div>
        ${s.note ? `<div class="muted small">${esc(s.note)}</div>` : ""}</div>
        <div style="text-align:right"><span class="pill good">+${s.evs}</span><div class="muted small">${esc(s.when)}</div></div></div>`).join("");
      const region = document.getElementById("evregion").value;
      const q = document.getElementById("evq").value.trim().toLowerCase();
      const rows = HORDES.filter(({ p, l }) => p.evs[stat] && (!region || l.r === region)
        && (!q || l.p.toLowerCase().includes(q) || p.name.toLowerCase().includes(q)))
        .sort((a, b) => b.p.evs[stat] - a.p.evs[stat] || b.l.hi - a.l.hi);
      document.getElementById("evrows").innerHTML = rows.slice(0, 150).map(({ p, l }) => `
        <tr class="link" onclick="location.hash='dex/${p.id}'"><td><b>${esc(p.name)}</b></td><td class="num">${p.evs[stat] * 5}${Object.keys(p.evs).length > 1 ? ` <span class="muted small">(+ ${esc(evText(Object.fromEntries(Object.entries(p.evs).filter(([k]) => k !== stat).map(([k, v]) => [k, v * 5]))))})</span>` : ""}</td>
        <td>${esc(l.r)} · ${esc(l.p)}</td><td>${esc(l.m)}</td><td class="num">${l.lo}–${l.hi}</td><td class="muted">${esc(when(l)) || "Any"}</td></tr>`).join("")
        || `<tr><td colspan="6" class="muted">No hordes match.</td></tr>`;
    };
    document.getElementById("evchips").onclick = e => {
      const btn = e.target.closest(".chip"); if (!btn) return;
      stat = btn.dataset.k; store.set("evStat", stat);
      document.querySelectorAll("#evchips .chip").forEach(c => c.classList.toggle("on", c === btn)); draw();
    };
    document.getElementById("evregion").oninput = draw;
    document.getElementById("evq").oninput = draw;
    draw();
  }

  // ── XP farming ──
  function renderXP() {
    const x = G.xp;
    view.innerHTML = `
      <section class="hero"><h1>XP farming</h1><p>The fastest ways to level up at every stage, the boosts worth buying, and a ranking of horde spots by estimated XP.</p></section>
      ${x.stages.map(s => `<h2>${esc(s.stage)}</h2><div class="card"><ul>${s.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>`).join("")}
      <h2>XP boosts</h2>
      <div class="grid">${x.boosts.map(b => `<div class="card"><h3>${esc(b.name)}</h3><p>${esc(b.effect)}</p><p class="muted small">${esc(b.tip)}</p></div>`).join("")}</div>
      <div class="table-wrap" style="margin-top:12px;max-width:420px"><table><thead><tr><th>Setup</th><th>XP</th></tr></thead>
        <tbody>${x.multipliers.map(m => `<tr><td>${esc(m.setup)}</td><td class="num"><b>${esc(m.x)}</b></td></tr>`).join("")}</tbody></table></div>
      <h2>A good horde-farming team</h2>
      <div class="grid tight">${x.team.map(t => `<div class="card"><b>${esc(t.role)}</b><br><span class="muted small">${esc(t.mons)}</span></div>`).join("")}</div>
      <h2>Horde XP ranking</h2>
      <p class="muted">${esc(x.formulaNote)}</p>
      <div class="toolbar">
        <select id="xregion"><option value="">All regions</option>${REGIONS.map(r => `<option>${r}</option>`).join("")}</select>
        <select id="xmax"><option value="100">Any level</option><option value="30">Level 30 or lower</option><option value="45">Level 45 or lower</option><option value="60">Level 60 or lower</option></select>
      </div>
      <div class="table-wrap"><table><thead><tr><th>#</th><th>Pokémon ×5</th><th>Est. XP / horde</th><th>Location</th><th>Method</th><th>Level</th><th>Bonus EVs</th></tr></thead><tbody id="xrows"></tbody></table></div>
      ${credit()}`;
    const draw = () => {
      const region = document.getElementById("xregion").value;
      const max = Number(document.getElementById("xmax").value);
      const seen = new Set();
      const rows = HORDES.filter(({ l }) => (!region || l.r === region) && l.hi <= max)
        .map(h => ({ ...h, xp: Math.round((h.p.exp || 0) * ((h.l.lo + h.l.hi) / 2) / 5 * 5) }))
        .sort((a, b) => b.xp - a.xp)
        .filter(h => { const k = h.p.id + h.l.r + h.l.p; if (seen.has(k)) return false; seen.add(k); return true; })
        .slice(0, 40);
      document.getElementById("xrows").innerHTML = rows.map((h, i) => `
        <tr class="link" onclick="location.hash='dex/${h.p.id}'"><td class="muted">${i + 1}</td><td><b>${esc(h.p.name)}</b></td>
        <td class="num"><b>${fmt(h.xp)}</b></td><td>${esc(h.l.r)} · ${esc(h.l.p)}</td><td>${esc(h.l.m)}</td>
        <td class="num">${h.l.lo}–${h.l.hi}</td><td class="muted">${esc(evText(Object.fromEntries(Object.entries(h.p.evs).map(([k, v]) => [k, v * 5]))))}</td></tr>`).join("")
        || `<tr><td colspan="7" class="muted">No hordes match.</td></tr>`;
    };
    document.getElementById("xregion").oninput = draw;
    document.getElementById("xmax").oninput = draw;
    draw();
  }

  // ── Berries: recipes, seed checker, planting timers ──
  const B = window.BERRIES;
  const FL = ["s", "d", "w", "b", "o"];
  const parseSeeds = r => r ? r.split(" ").map(c => ({ v: c[0] === "V" ? 2 : 1, f: c[1] })) : null;
  const totals = seeds => { const t = { s: 0, d: 0, w: 0, b: 0, o: 0 }; seeds.forEach(x => t[x.f] += x.v); return t; };
  const tkey = t => FL.map(f => t[f]).join(",");
  const BERRY = B.list.map(([n, h, lo, hi, cat, recipe, note]) => {
    const seeds = parseSeeds(recipe);
    return { n, h, lo, hi, cat, recipe, note, seeds, t: seeds ? totals(seeds) : null };
  });
  const BY_TOTALS = new Map();
  BERRY.forEach(b => { if (b.t) { const k = tkey(b.t); BY_TOTALS.set(k, [...(BY_TOTALS.get(k) || []), b]); } });
  const seedChip = x => `<span class="seed fl-${x.f}">${x.v === 2 ? "Very" : "Plain"} ${B.flavors[x.f]}</span>`;
  const totalsText = t => FL.filter(f => t[f]).map(f => `${B.flavors[f]} ${t[f]}`).join(" · ");
  // Every 1–3 seed mix that adds up to the same flavour totals (Plain = 1, Very = 2).
  function altMixes(t) {
    const kinds = FL.flatMap(f => [{ v: 1, f }, { v: 2, f }]);
    const out = [], want = tkey(t);
    const rec = (start, picked) => {
      if (picked.length && tkey(totals(picked)) === want) out.push(picked.slice());
      if (picked.length === 3) return;
      for (let i = start; i < kinds.length; i++) { picked.push(kinds[i]); rec(i, picked); picked.pop(); }
    };
    rec(0, []);
    return out;
  }
  function waterWindows(h) {
    // Same defaults as pikammo's Berry Timer: [fromHour, toHour] after planting.
    const out = []; const [t0, iv, len] = h <= 20 ? [7, 12, 5] : [8, 15, 7];
    for (let t = t0; t < h; t += iv) out.push([t, Math.min(t + len, h - 1)]);
    return out.filter(([a, z]) => z - a >= 1); // a slot that closes right before ripening is pointless
  }
  const HOUR = 3600e3;
  const fmtLeft = ms => { const m = Math.max(0, Math.round(ms / 60000)); const d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), mm = m % 60;
    return (d ? d + "d " : "") + (d || h ? h + "h " : "") + mm + "m"; };
  const fmtClock = ms => new Date(ms).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" });
  let timers = store.get("berryTimers", []);
  const saveTimers = () => store.set("berryTimers", timers);

  function timerState(tm, now = Date.now()) {
    const b = BERRY.find(x => x.n === tm.berry); const grow = (tm.hours || b.h);
    const hrs = (now - tm.plantedAt) / HOUR;
    const wins = waterWindows(grow).map(([a, z], i) => {
      const done = (tm.watered || []).some(w => { const wh = (w - tm.plantedAt) / HOUR; return wh >= a - 1 && wh <= z; });
      return { i, a, z, done };
    });
    const ripeAt = tm.plantedAt + grow * HOUR;
    let status = "growing", next = null;
    if (hrs >= grow) status = "ripe";
    else {
      next = wins.find(w => !w.done && w.z > hrs);
      if (next && hrs >= next.a) status = "water";
    }
    return { b, grow, hrs, wins, ripeAt, status, next };
  }
  // Events that trigger a notification: each water window opening, and ripeness.
  function timerEvents(tm) {
    const s = timerState(tm);
    return [...s.wins.map(w => ({ id: "w" + w.i, at: tm.plantedAt + w.a * HOUR, done: w.done,
      title: `Water your ${tm.berry}${tm.label ? ` (${tm.label})` : ""}`, body: `Water within the next ${w.z - w.a} hours so it doesn't dry out.` })),
      { id: "ripe", at: s.ripeAt, title: `${tm.berry} berries are ready${tm.label ? ` (${tm.label})` : ""}!`, body: "Harvest now: ripe plants start dropping berries within a few hours." }];
  }
  async function notify(title, body, tag) {
    toast(title);
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    try {
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) await reg.showNotification(title, { body, tag, icon: "icons/icon-192.png", badge: "icons/icon-192.png", vibrate: [200, 100, 200] });
      else new Notification(title, { body, tag, icon: "icons/icon-192.png" });
    } catch { /* notifications unavailable */ }
  }
  function toast(msg) {
    let t = document.getElementById("toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("show"), 6000);
  }
  function checkTimers() {
    const now = Date.now(); let changed = false;
    timers.forEach(tm => {
      tm.fired = tm.fired || {};
      timerEvents(tm).forEach(ev => {
        if (tm.fired[ev.id] || ev.done || ev.at > now) return;
        tm.fired[ev.id] = true; changed = true;
        if (now - ev.at < 3 * HOUR) notify(ev.title, ev.body, tm.id + ev.id); // skip stale alerts after a long time away
      });
    });
    if (changed) saveTimers();
    if (location.hash.startsWith("#berries")) drawTimers();
  }
  setInterval(checkTimers, 20000);
  setTimeout(checkTimers, 1500);

  function icsFor(tm) {
    const stamp = ms => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//PMMO Field Guide//Berry Timer//EN", "CALSCALE:GREGORIAN"];
    timerEvents(tm).forEach(ev => {
      lines.push("BEGIN:VEVENT", `UID:${tm.id}-${ev.id}@pmmo-guide`, `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${stamp(ev.at)}`,
        `DTEND:${stamp(ev.at + 30 * 60000)}`, `SUMMARY:${ev.title.replace(/[,;]/g, " ")}`, `DESCRIPTION:${ev.body.replace(/[,;]/g, " ")}`,
        "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${ev.title.replace(/[,;]/g, " ")}`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `${tm.berry.toLowerCase()}-berries.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  function drawTimers() {
    const box = document.getElementById("btimers"); if (!box) return;
    if (!timers.length) { box.innerHTML = `<p class="muted">Nothing planted yet. Pick a berry above when you plant in game.</p>`; return; }
    const now = Date.now();
    box.innerHTML = timers.slice().sort((a, b) => timerState(a, now).ripeAt - timerState(b, now).ripeAt).map(tm => {
      const s = timerState(tm, now);
      const pctDone = Math.min(100, s.hrs / s.grow * 100);
      const pill = s.status === "ripe" ? `<span class="pill good">Ready to harvest!</span>`
        : s.status === "water" ? `<span class="pill gold">Water now</span>` : `<span class="pill">Growing</span>`;
      const nextLine = s.status === "ripe" ? `Ripe since ${fmtClock(s.ripeAt)}. Harvest now: it loses berries the longer it sits.`
        : s.status === "water" ? `Water before ${fmtClock(tm.plantedAt + s.next.z * HOUR)} (${fmtLeft(tm.plantedAt + s.next.z * HOUR - now)} left).`
        : s.next ? `Next watering: ${fmtClock(tm.plantedAt + s.next.a * HOUR)}–${fmtClock(tm.plantedAt + s.next.z * HOUR).replace(/^\w+ /, "")} (in ${fmtLeft(tm.plantedAt + s.next.a * HOUR - now)}).`
        : "No more watering needed. Wait for it to ripen.";
      return `<div class="card timer ${s.status}">
        <div class="row" style="justify-content:space-between">
          <div><b>${esc(tm.berry)} Berry</b> ${tm.plots > 1 ? `<span class="muted">× ${tm.plots} plots</span>` : ""} ${tm.label ? `<span class="muted">· ${esc(tm.label)}</span>` : ""}</div>${pill}</div>
        <div class="progress"><i style="width:${pctDone}%"></i></div>
        <div class="row small" style="justify-content:space-between;margin-top:6px">
          <span class="muted">Planted ${fmtClock(tm.plantedAt)}</span>
          <span>${s.status === "ripe" ? "Ripe" : `Ripe in <b>${fmtLeft(s.ripeAt - now)}</b> · ${fmtClock(s.ripeAt)}`}</span></div>
        <p class="small" style="margin:8px 0">${nextLine}</p>
        <div class="row small">${s.wins.map(w => `<span class="pill ${w.done ? "good" : ""}" title="Hours after planting">💧 ${w.a}–${w.z}h${w.done ? " ✓" : ""}</span>`).join("")}</div>
        <div class="row" style="margin-top:10px">
          ${s.status !== "ripe" ? `<button class="btn" data-act="water" data-id="${tm.id}">💧 I watered it</button>` : ""}
          <button class="btn ${s.status === "ripe" ? "primary" : ""}" data-act="done" data-id="${tm.id}">${s.status === "ripe" ? "✓ Harvested" : "Remove"}</button>
          <button class="btn" data-act="ics" data-id="${tm.id}" title="Download reminders for your phone's calendar">📅 Add to calendar</button>
        </div></div>`;
    }).join("");
    box.querySelectorAll("[data-act]").forEach(btn => btn.onclick = () => {
      const tm = timers.find(x => x.id === btn.dataset.id); if (!tm) return;
      if (btn.dataset.act === "water") { tm.watered = [...(tm.watered || []), Date.now()]; toast(`Watered ${tm.berry}.`); }
      if (btn.dataset.act === "done") timers = timers.filter(x => x !== tm);
      if (btn.dataset.act === "ics") { icsFor(tm); return; }
      saveTimers(); drawTimers();
    });
  }

  function renderBerries() {
    const cats = ["All", ...new Set(BERRY.map(b => b.cat))];
    view.innerHTML = `
      <section class="hero"><h1>Berry farming</h1>
        <p>Which seeds grow which berry, how to water, when to harvest, and a timer that reminds you when your plants need you.</p></section>

      <h2 style="margin-top:.4em">My plantings</h2>
      <div class="card">
        <div class="calc-controls" style="margin-bottom:10px">
          <label>Berry<select id="bpBerry">${BERRY.map(b => `<option value="${esc(b.n)}">${esc(b.n)} (${b.h}h)</option>`).join("")}</select></label>
          <label>Where (optional)<input type="text" id="bpLabel" class="input" placeholder="e.g. Mistralton row 2" maxlength="40"></label>
          <label>Plots<input type="number" id="bpPlots" min="1" max="99" value="1"></label>
          <label>Planted<select id="bpAgo"><option value="0">Just now</option><option value="15">15 min ago</option><option value="30">30 min ago</option>
            <option value="60">1 hour ago</option><option value="120">2 hours ago</option><option value="240">4 hours ago</option><option value="480">8 hours ago</option></select></label>
        </div>
        <div class="row">
          <button class="btn primary" id="bpAdd">🌱 Start timer</button>
          <button class="btn" id="bpNotify"></button>
        </div>
        <p class="muted small" id="bpNote" style="margin:10px 0 0"></p>
      </div>
      <div id="btimers" class="stack" style="margin-top:12px"></div>

      <h2>Seed checker</h2>
      <p class="muted">Pick the seeds you plan to put in one plot to see which berry you'll get.</p>
      <div class="card">
        <div class="seed-slots">${[0, 1, 2].map(i => `<select class="seedPick" data-i="${i}"><option value="">${i < 2 ? "Seed " + (i + 1) : "Seed 3 (optional)"}</option>
          ${FL.flatMap(f => [`<option value="P${f}">Plain ${B.flavors[f]}</option>`, `<option value="V${f}">Very ${B.flavors[f]}</option>`]).join("")}</select>`).join("")}</div>
        <div id="seedResult" style="margin-top:12px"></div>
      </div>

      <h2>Recipes</h2>
      <div class="toolbar"><input id="bq" type="search" placeholder="Find a berry or a use (e.g. Leppa, Speed, Fire)"></div>
      <div class="chips" id="bcats">${cats.map((c, i) => `<button class="chip ${i ? "" : "on"}" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div>
      <div class="table-wrap"><table class="recipes"><thead><tr><th>Berry</th><th>Seeds</th><th>Grows</th><th>Yield</th><th></th></tr></thead><tbody id="brows"></tbody></table></div>
      <p class="callout">${esc(B.notes)}</p>

      <h2>How berry planting works</h2>
      <div class="card"><ul>${B.howItWorks.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="grid" style="margin-top:12px">
        <div class="card"><h3>💧 Watering</h3><ul>${B.watering.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div class="card"><h3>🧺 Harvesting</h3><ul>${B.harvest.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
      </div>
      <h2>Where to plant</h2>
      <div class="grid tight">${B.plots.map(r => `<div class="card"><h3>${esc(r.region)} <span class="muted small">· ${r.spots.reduce((s, x) => s + x[1], 0)} plots</span></h3>
        <ul>${r.spots.map(([n, c]) => `<li>${esc(n)} <span class="muted">(${c})</span></li>`).join("")}</ul></div>`).join("")}</div>
      <h2>Farming tips</h2>
      <div class="card"><ul>${B.farmTips.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <footer class="credit">Recipes from the PokeMMO forum guide "The Ultimate Guide to Berry Farming Profits" (Dec 2024); seed and watering rules from the PokeMMO wiki, the forum's Advanced Berry Guide and pikammo.fr. <a href="#about">Sources</a></footer>`;

    // Planting form
    const note = document.getElementById("bpNote");
    const notifBtn = document.getElementById("bpNotify");
    const drawNotif = () => {
      const p = "Notification" in window ? Notification.permission : "unsupported";
      notifBtn.textContent = p === "granted" ? "🔔 Notifications on" : p === "denied" ? "🔕 Notifications blocked" : p === "unsupported" ? "🔕 No notifications here" : "🔔 Turn on notifications";
      notifBtn.disabled = p !== "default";
      note.textContent = p === "granted"
        ? "You'll get a notification when a plant needs water or is ready, while this app is open or running in the background. Phones may pause it when the app is closed, so also use “Add to calendar” for a guaranteed alarm."
        : p === "denied"
        ? "Notifications are blocked for this site. Allow them in your browser's site settings, or use “Add to calendar” on a planting for an alarm."
        : "Turn on notifications for alerts while the app is open. For alarms even when the app is closed, use “Add to calendar” on a planting.";
    };
    notifBtn.onclick = async () => { try { await Notification.requestPermission(); } catch { /* ignore */ } drawNotif(); };
    drawNotif();
    const pre = sessionStorage.getItem("pmg:plant"); if (pre) { document.getElementById("bpBerry").value = pre; sessionStorage.removeItem("pmg:plant"); }
    document.getElementById("bpAdd").onclick = () => {
      const berry = document.getElementById("bpBerry").value;
      timers.push({ id: "t" + Date.now().toString(36), berry, label: document.getElementById("bpLabel").value.trim(),
        plots: Math.max(1, Number(document.getElementById("bpPlots").value) || 1),
        plantedAt: Date.now() - Number(document.getElementById("bpAgo").value) * 60000, watered: [], fired: {} });
      saveTimers(); drawTimers(); toast(`Timer started for ${berry}.`);
      document.getElementById("bpLabel").value = "";
    };
    drawTimers();

    // Seed checker
    const picks = [...document.querySelectorAll(".seedPick")];
    const drawCheck = () => {
      const seeds = picks.map(p => p.value).filter(Boolean).map(c => ({ v: c[0] === "V" ? 2 : 1, f: c[1] }));
      const out = document.getElementById("seedResult");
      if (seeds.length < 2) { out.innerHTML = `<span class="muted">Choose at least 2 seeds.</span>`; return; }
      const t = totals(seeds); const hits = BY_TOTALS.get(tkey(t)) || [];
      out.innerHTML = `<p class="muted small" style="margin:0 0 6px">Flavour totals: ${esc(totalsText(t))}</p>` + (hits.length
        ? hits.map(b => `<div class="row"><span class="pill good">→ ${esc(b.n)} Berry</span><span class="muted small">${b.h}h · ${b.lo}–${b.hi} berries · ${esc(b.cat)}</span>
            <button class="btn" data-plant="${esc(b.n)}">Plant this</button></div>`).join("") + (hits.length > 1 ? `<p class="muted small">Two berries share these totals in our data; check in game which one grows.</p>` : "")
        : `<span class="pill">No known berry uses this mix</span> <span class="muted small">It may be an unlisted combination, or it won't plant.</span>`);
      out.querySelectorAll("[data-plant]").forEach(bt => bt.onclick = () => plantPrefill(bt.dataset.plant));
    };
    picks.forEach(p => p.oninput = drawCheck); drawCheck();

    // Recipe table
    let cat = "All";
    const drawRows = () => {
      const q = document.getElementById("bq").value.trim().toLowerCase();
      const rows = BERRY.filter(b => (cat === "All" || b.cat === cat) && (!q || b.n.toLowerCase().includes(q) || (B.uses[b.n] || "").toLowerCase().includes(q) || b.cat.toLowerCase().includes(q)));
      document.getElementById("brows").innerHTML = rows.map(b => {
        const dup = b.t && (BY_TOTALS.get(tkey(b.t)) || []).length > 1;
        const alts = b.t ? altMixes(b.t).filter(m => tkey(totals(m)) === tkey(b.t)
          && m.map(x => (x.v === 2 ? "V" : "P") + x.f).sort().join() !== b.recipe.split(" ").sort().join()) : [];
        return `<tr>
          <td><b>${esc(b.n)}</b><div class="muted small">${esc(B.uses[b.n] || b.cat)}</div></td>
          <td>${b.seeds ? b.seeds.map(seedChip).join(" ") : `<span class="muted">${esc(b.note)}</span>`}
            ${b.t ? `<div class="muted small" style="margin-top:4px">${esc(totalsText(b.t))}${dup ? ' · <span style="color:var(--accent-2)">shared recipe, check in game</span>' : ""}</div>` : ""}
            ${alts.length ? `<details class="alts"><summary class="small">Other seed mixes that work (${alts.length})</summary>${alts.map(m => `<div>${m.map(seedChip).join(" ")}</div>`).join("")}</details>` : ""}</td>
          <td class="num">${b.h}h</td><td class="num">${b.lo}–${b.hi}</td>
          <td><button class="btn" data-plant="${esc(b.n)}">Plant</button></td></tr>`;
      }).join("") || `<tr><td colspan="5" class="muted">No berries match.</td></tr>`;
      document.querySelectorAll("#brows [data-plant]").forEach(bt => bt.onclick = () => plantPrefill(bt.dataset.plant));
    };
    document.getElementById("bq").oninput = drawRows;
    document.getElementById("bcats").onclick = e => {
      const b = e.target.closest(".chip"); if (!b) return; cat = b.dataset.c;
      document.querySelectorAll("#bcats .chip").forEach(c => c.classList.toggle("on", c === b)); drawRows();
    };
    drawRows();
  }
  function plantPrefill(name) {
    const sel = document.getElementById("bpBerry");
    if (sel) { sel.value = name; sel.closest(".card").scrollIntoView({ block: "center", behavior: "smooth" }); toast(`${name} selected: press Start timer when you plant it.`); }
  }

  // ── Breeding & IVs ──
  const STAT6 = [["hp", "HP", "Power Weight"], ["atk", "Atk", "Power Bracer"], ["def", "Def", "Power Belt"],
    ["spa", "SpA", "Power Lens"], ["spd", "SpD", "Power Band"], ["spe", "Spe", "Power Anklet"]];
  const NATURE = ["nat", "Nature", "Everstone"];
  // Two parents that share every perfect stat but one each; each holds the item for its unique stat.
  function breedTree(stats) {
    if (stats.length === 1) return { stats, kids: [] };
    const left = stats.slice(0, -1), right = stats.slice(1);
    return { stats, kids: [{ node: breedTree(left), item: stats[0] }, { node: breedTree(right), item: stats[stats.length - 1] }] };
  }
  function treeHtml(n, depth = 0, item = null) {
    const ivs = n.stats.filter(s => s[0] !== "nat");
    const nat = n.stats.some(s => s[0] === "nat");
    const label = `${ivs.length ? `<b>${ivs.length}x31</b> ${ivs.map(s => s[1]).join(" · ")}` : "<b>Nature parent</b>"}${nat && ivs.length ? " + nature" : ""}`;
    const hold = item ? `<span class="pill ${item[0] === "nat" ? "gold" : "accent"}">holds ${esc(item[2])}</span>` : "";
    if (!n.kids.length) return `<li><span class="tnode leaf">${label}${n.stats.length === 1 && depth ? ' <span class="muted small">(buy / catch)</span>' : ""}</span> ${hold}</li>`;
    return `<li><details ${depth < 2 ? "open" : ""}><summary><span class="tnode">${label}</span> ${hold}</summary>
      <ul class="tree">${n.kids.map(k => treeHtml(k.node, depth + 1, k.item)).join("")}</ul></details></li>`;
  }
  function statCalc(base, iv, ev, lvl, nat, isHp) {
    const core = Math.floor((2 * base + iv + Math.floor(ev / 4)) * lvl / 100);
    return isHp ? core + lvl + 10 : Math.floor((core + 5) * nat);
  }

  function renderBreeding() {
    const BR = window.BREEDING, IV = window.IVS;
    let sub = store.get("breedSub", "breeding");
    view.innerHTML = `
      <section class="hero"><h1>Breeding & IVs</h1><p>How breeding works in PokeMMO, a planner that shows exactly which parents and items you need, and what IVs actually are.</p></section>
      <div class="chips" id="brChips"><button class="chip" data-s="breeding">Breeding</button><button class="chip" data-s="ivs">IVs explained</button></div>
      <div id="brBody"></div>${credit()}`;
    const draw = () => {
      document.querySelectorAll("#brChips .chip").forEach(c => c.classList.toggle("on", c.dataset.s === sub));
      const body = document.getElementById("brBody");
      if (sub === "ivs") {
        body.innerHTML = `
          <h2 style="margin-top:.4em">What are IVs?</h2>
          <div class="card"><ul>${IV.what.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
          <h2>IVs vs EVs vs nature</h2>
          <div class="table-wrap"><table><tbody>${IV.vs.map(([a, b]) => `<tr><th style="width:90px">${a}</th><td>${esc(b)}</td></tr>`).join("")}</tbody></table></div>
          <h2>See the difference</h2>
          <p class="muted">Change the numbers to see how much IVs, EVs and nature change a final stat.</p>
          <div class="card">
            <div class="calc-controls">
              <label>Pokémon<input type="text" id="scMon" class="input" list="scList" placeholder="e.g. Garchomp" value="Garchomp"></label>
              <label>Stat<select id="scStat">${STAT6.map(([k, n]) => `<option value="${k}" ${k === "spe" ? "selected" : ""}>${n}</option>`).join("")}</select></label>
              <label>Level<select id="scLvl"><option>50</option><option selected>100</option></select></label>
              <label>EVs<input type="number" id="scEv" min="0" max="252" value="252"></label>
              <label>Nature<select id="scNat"><option value="1.1">Boosts it (+10%)</option><option value="1" selected>Neutral</option><option value="0.9">Lowers it (−10%)</option></select></label>
            </div>
            <datalist id="scList">${DEX.map(p => `<option value="${esc(p.name)}">`).join("")}</datalist>
            <div id="scOut"></div>
          </div>
          <h2>Tips</h2>
          <div class="card"><ul>${IV.tips.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
        const run = () => {
          const p = DEX.find(d => d.name.toLowerCase() === document.getElementById("scMon").value.trim().toLowerCase());
          const out = document.getElementById("scOut");
          if (!p) { out.innerHTML = `<p class="muted">Type a Pokémon name.</p>`; return; }
          const k = document.getElementById("scStat").value, isHp = k === "hp";
          const lvl = Number(document.getElementById("scLvl").value), ev = Math.min(252, Math.max(0, Number(document.getElementById("scEv").value) || 0));
          const nat = isHp ? 1 : Number(document.getElementById("scNat").value);
          const rows = [31, 20, 10, 0].map(iv => [iv, statCalc(p.stats[k], iv, ev, lvl, nat, isHp)]);
          const best = rows[0][1];
          out.innerHTML = `<p class="muted small">${esc(p.name)} has base ${STAT6.find(s => s[0] === k)[1]} ${p.stats[k]}.</p>
            <div class="table-wrap"><table><thead><tr><th>IV</th><th>Final stat at Lv ${lvl}</th><th>vs a 31</th></tr></thead><tbody>
            ${rows.map(([iv, v]) => `<tr><td class="num"><b>${iv}</b></td><td class="num"><b>${v}</b></td><td class="num muted">${v === best ? "—" : "−" + (best - v)}</td></tr>`).join("")}</tbody></table></div>`;
        };
        body.querySelectorAll("#scMon,#scStat,#scLvl,#scEv,#scNat").forEach(el => el.addEventListener("input", run));
        run();
        return;
      }
      const sel = store.get("breedPlan", { stats: ["hp", "atk", "def", "spd", "spe"], nature: true, brace: 10000, base: 5000, gender: 0 });
      body.innerHTML = `
        <h2 style="margin-top:.4em">How it works</h2>
        <div class="card"><ul>${BR.basics.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div class="grid" style="margin-top:12px">
          <div class="card"><h3>How IVs pass down</h3><ul>${BR.ivRules.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
          <div class="card"><h3>Power items</h3>
            <table><tbody>${BR.powerItems.map(([s, i]) => `<tr><td>${s}</td><td><b>${i}</b></td></tr>`).join("")}<tr><td>Nature</td><td><b>Everstone</b></td></tr></tbody></table>
            <p class="muted small" style="margin-top:8px">${esc(BR.powerNote)}</p></div>
        </div>
        <h2>Breeding planner</h2>
        <p class="muted">Pick the stats you want at 31 (and whether you want a set nature). The planner shows how many 1x31 Pokémon you need, every breed in order, and which item each parent holds.</p>
        <div class="card">
          <div class="row" id="bpStats">${STAT6.map(([k, n]) => `<label class="check stat-box"><input type="checkbox" value="${k}" ${sel.stats.includes(k) ? "checked" : ""}> ${n}</label>`).join("")}
            <label class="check stat-box"><input type="checkbox" id="bpNat" ${sel.nature ? "checked" : ""}> Nature</label></div>
          <div class="calc-controls" style="margin-top:12px">
            <label>1x31 parent price<input type="number" id="bpBase" min="0" step="500" value="${sel.base}"></label>
            <label>Power item price<input type="number" id="bpBrace" min="0" step="500" value="${sel.brace}"></label>
            <label>Gender choice per breed<select id="bpGender"><option value="0">Don't pay</option><option value="5000">$5,000 (50/50 species)</option><option value="10000">$10,000 (75/25)</option><option value="25000">$25,000 (87.5/12.5)</option></select></label>
          </div>
          <div id="bpOut"></div>
        </div>
        <h2>Step by step</h2>
        <div class="card"><ol>${BR.steps.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>
        <div class="grid" style="margin-top:12px">
          <div class="card"><h3>Day Care locations</h3><ul>${BR.daycares.map(([r, w]) => `<li><b>${r}:</b> ${esc(w)}</li>`).join("")}</ul></div>
          <div class="card"><h3>Choosing the baby's gender</h3><table><tbody>${BR.gender.map(([r, c]) => `<tr><td>${r}</td><td class="num"><b>${c}</b></td></tr>`).join("")}</tbody></table>
            <p class="muted small" style="margin-top:8px">${esc(BR.genderNote)}</p></div>
        </div>
        <h2>Typical costs</h2>
        <div class="table-wrap"><table><thead><tr><th>Goal</th><th>1x31 parents</th><th>Breeds</th><th>Rough cost</th></tr></thead>
          <tbody>${BR.costTable.map(r => `<tr><td><b>${r[0]}</b></td><td class="num">${r[1]}</td><td class="num">${r[2]}</td><td class="num">${r[3]}</td></tr>`).join("")}</tbody></table></div>
        <p class="muted small">Estimates from pikammo.fr at average GTL prices. Prices move, so check the GTL.</p>
        <h2>Good to know</h2>
        <div class="card"><ul>${BR.extras.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <h2>Beginner mistakes</h2>
        <div class="card"><ul>${BR.mistakes.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
      document.getElementById("bpGender").value = String(sel.gender);
      const plan = () => {
        const stats = [...document.querySelectorAll("#bpStats input[value]")].filter(c => c.checked).map(c => c.value);
        const nature = document.getElementById("bpNat").checked;
        const base = Number(document.getElementById("bpBase").value) || 0, brace = Number(document.getElementById("bpBrace").value) || 0;
        const gender = Number(document.getElementById("bpGender").value) || 0;
        store.set("breedPlan", { stats, nature, base, brace, gender });
        const out = document.getElementById("bpOut");
        const list = STAT6.filter(s => stats.includes(s[0])).concat(nature ? [NATURE] : []);
        if (list.length < 2) { out.innerHTML = `<p class="muted" style="margin-top:10px">Pick at least 2 (stats or nature).</p>`; return; }
        const n = list.length, parents = 2 ** (n - 1), breeds = parents - 1;
        // Count the items each parent holds across the whole tree (Power items, plus Everstones for the nature).
        const tree = breedTree(list);
        let braces = 0, everstones = 0;
        (function walk(node) { node.kids.forEach(k => { k.item[0] === "nat" ? everstones++ : braces++; walk(k.node); }); })(tree);
        const cost = parents * base + braces * brace + breeds * gender;
        out.innerHTML = `
          <div class="row" style="margin:12px 0">
            <span class="pill accent">${parents} × 1x31 Pokémon</span><span class="pill">${breeds} breed${breeds === 1 ? "" : "s"}</span>
            <span class="pill">${braces} Power items</span>${nature ? `<span class="pill gold">${everstones} Everstone uses</span>` : ""}
            <span class="pill good">≈ $${fmt(cost)}</span></div>
          <p class="muted small">Read the tree from the bottom up: buy the 1x31s at the ends, breed each pair, and give each parent the item shown next to it. Each pair shares all its 31s except one, so nothing gets averaged away.</p>
          <ul class="tree root">${treeHtml(tree)}</ul>
          <p class="muted small">Cost = parents × parent price + Power items × item price${gender ? " + gender fee per breed" : ""}. Everstones are reused, so they aren't counted.</p>`;
      };
      body.querySelectorAll("#bpStats input, #bpBase, #bpBrace, #bpGender").forEach(el => el.addEventListener("input", plan));
      plan();
    };
    document.getElementById("brChips").onclick = e => { const b = e.target.closest(".chip"); if (!b) return; sub = b.dataset.s; store.set("breedSub", sub); draw(); };
    draw();
  }

  // ── Battle Points ──
  function renderBP() {
    const P = window.BP;
    const prices = store.get("bpPrices", {});
    let sortBy = "price";
    view.innerHTML = `
      <section class="hero"><h1>Battle Points</h1><p>How to earn BP, everything you can buy with it, and how to get the most PokéYen out of it.</p></section>
      <h2 style="margin-top:.4em">How to earn BP</h2>
      <div class="table-wrap"><table><tbody>${P.earn.map(([a, b]) => `<tr><th style="width:190px">${esc(a)}</th><td>${esc(b)}</td></tr>`).join("")}</tbody></table></div>
      <p class="callout">${esc(P.where)}</p>
      <h2>What to buy</h2>
      <div class="card"><ul>${P.advice.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <h2>BP shop</h2>
      <p class="muted">Type the current GTL price of any item to see how many PokéYen each BP is worth if you sell it. Your prices are saved on this device.</p>
      <div class="row" style="margin-bottom:10px"><select id="bpSort" style="max-width:240px"><option value="price">Sort: BP price</option><option value="value">Sort: best ¥ per BP</option></select>
        <input type="search" id="bpQ" placeholder="Find an item" style="max-width:240px"></div>
      <div class="table-wrap"><table><thead><tr><th>Item</th><th>BP</th><th>What it does</th><th>GTL price (¥)</th><th>¥ per BP</th></tr></thead><tbody id="bpRows"></tbody></table></div>
      <p class="muted small">Shop prices from the PokeMMO wiki (Battle Frontier, Hoenn). Check in game in case they've changed.</p>
      ${credit()}`;
    const draw = () => {
      const q = document.getElementById("bpQ").value.trim().toLowerCase();
      let rows = P.shop.filter(([n, , u]) => !q || n.toLowerCase().includes(q) || u.toLowerCase().includes(q))
        .map(([n, bp, u]) => ({ n, bp, u, gtl: prices[n] || 0, per: prices[n] ? prices[n] / bp : 0 }));
      rows.sort(sortBy === "value" ? (a, b) => b.per - a.per || a.bp - b.bp : (a, b) => a.bp - b.bp);
      const best = Math.max(0, ...rows.map(r => r.per));
      document.getElementById("bpRows").innerHTML = rows.map(r => `<tr>
        <td><b>${esc(r.n)}</b></td><td class="num">${fmt(r.bp)}</td><td class="muted small">${esc(r.u)}</td>
        <td><input type="number" class="gtl" data-n="${esc(r.n)}" min="0" step="500" value="${r.gtl || ""}" placeholder="—" style="width:110px"></td>
        <td class="num">${r.per ? `<b style="color:${r.per === best ? "var(--good)" : "var(--text)"}">${(Math.round(r.per * 10) / 10).toFixed(1)}</b>` : '<span class="muted">—</span>'}</td></tr>`).join("");
      document.querySelectorAll("#bpRows .gtl").forEach(inp => inp.onchange = () => {
        const v = Number(inp.value); if (v > 0) prices[inp.dataset.n] = v; else delete prices[inp.dataset.n];
        store.set("bpPrices", prices); draw();
      });
    };
    document.getElementById("bpSort").oninput = e => { sortBy = e.target.value; draw(); };
    document.getElementById("bpQ").oninput = draw;
    draw();
  }

  // ── About ──
  function renderAbout() {
    view.innerHTML = `
      <section class="hero"><h1>About this guide</h1>
      <p>An unofficial fan guide for PokeMMO. It doesn't connect to the game, read its memory or change its files: everything here comes from public community guides and data.</p></section>
      <div class="card stack">
        <p><b>Install it:</b> on your phone, open this page in Chrome (Android) or Safari (iPhone) and choose “Add to Home screen”. On PC, use the install icon in Chrome or Edge's address bar. It keeps working offline after the first visit.</p>
        <p><b>Your caught list</b> is saved on this device only (${caught.size} marked).</p>
        <p><b>Guide text last checked:</b> ${esc(G.updated)}. Catch data: ${esc(window.POKEDEX.source)}.</p>
        <p class="muted small">Pokémon names and sprites belong to Nintendo, Game Freak and The Pokémon Company. PokeMMO belongs to its developers. This guide isn't affiliated with either.</p>
      </div>
      <h2>Sources</h2>
      <div class="card"><ul>${G.sources.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a></li>`).join("")}</ul></div>
      <button class="btn" id="resetCaught" style="margin-top:16px">Clear my caught list</button>`;
    document.getElementById("resetCaught").onclick = () => {
      if (confirm("Clear every Pokémon you've marked as caught on this device?")) { caught = new Set(); store.set("caught", []); renderAbout(); }
    };
  }

  function credit() {
    return `<footer class="credit">Unofficial fan guide, not affiliated with PokeMMO or Nintendo. Info from community guides, checked ${esc(G.updated)}. <a href="#about">Sources</a></footer>`;
  }

  // ── global search box ──
  const gs = document.getElementById("globalSearch");
  gs.addEventListener("keydown", e => {
    if (e.key !== "Enter") return;
    const q = gs.value.trim();
    const exact = DEX.find(p => p.name.toLowerCase() === q.toLowerCase() || String(p.id) === q.replace(/^#?0*/, ""));
    if (exact) { location.hash = `dex/${exact.id}`; gs.value = ""; gs.blur(); return; }
    dexState.q = q; dexState.limit = 60; save();
    location.hash === "#dex" ? renderDex() : (location.hash = "dex");
  });

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => { /* offline support is optional */ });
  }
  route();
})();
