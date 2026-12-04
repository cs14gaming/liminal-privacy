/* LIMINAL Field Guide: every interactive on the page. No libraries. */
(() => {
"use strict";
const DISCORD = "";                       // the server invite (https://discord.gg/...) - empty until the server exists
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NS = "http://www.w3.org/2000/svg";
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmt = n => Math.round(n).toLocaleString("en-US");
const store = {
  get(k, d) { try { const v = localStorage.getItem("liminal_" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("liminal_" + k, JSON.stringify(v)); } catch (e) { } }
};
function el(tag, attrs = {}, html) {
  const e = document.createElement(tag);
  for (const k in attrs) k === "class" ? e.className = attrs[k] : k.startsWith("on") ? e.addEventListener(k.slice(2), attrs[k]) : e.setAttribute(k, attrs[k]);
  if (html != null) e.innerHTML = html; return e;
}
function svg(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e); return e;
}
let toastT; function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2200); }
function whenVisible(node, on, off) {
  if (!("IntersectionObserver" in window)) { on(); return; }
  new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? on() : off && off()), { rootMargin: "80px" }).observe(node);
}
function lerpColor(a, b, t) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "rgb(" + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",") + ")"; }

/* ------------------------------------------------------------------ Discord links */
$$("[data-discord]").forEach(a => {
  if (DISCORD) { a.href = DISCORD; a.target = "_blank"; a.rel = "noopener"; }
});
if (!DISCORD) { $("#discordSoon").textContent = "The server is opening very soon. Check back here for the invite."; $("#discordBig").setAttribute("aria-disabled", "true"); }

/* ------------------------------------------------------------------ hero: drifting dream shards */
(function dream() {
  const c = $("#dream"), x = c.getContext("2d"); let W, H, dpr, stars = [], shards = [], mx = 0, my = 0, run = false, raf;
  const cols = ["#c9a6ff", "#7be3ff", "#ff7ba7", "#ffd36b"];
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(W * H / 9000);
    stars = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.3 + .2, p: Math.random() * 6, z: Math.random() * .8 + .2 }));
    shards = Array.from({ length: Math.round(n / 7) + 8 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: Math.random() * 9 + 4, a: Math.random() * 6, va: (Math.random() - .5) * .01, vy: -(Math.random() * .25 + .08), z: Math.random() * .9 + .3, c: cols[Math.random() * 4 | 0] }));
  }
  function frame(t) {
    x.clearRect(0, 0, W, H);
    for (const s of stars) { const tw = .5 + .5 * Math.sin(t / 900 + s.p); x.globalAlpha = .25 + .6 * tw * s.z; x.fillStyle = "#fff"; x.beginPath(); x.arc(s.x + mx * s.z * 8, s.y + my * s.z * 8, s.r, 0, 7); x.fill(); }
    for (const s of shards) {
      s.y += s.vy * s.z * (reduce ? 0 : 1); s.a += s.va; if (s.y < -20) { s.y = H + 20; s.x = Math.random() * W; }
      const px = s.x + mx * s.z * 26, py = s.y + my * s.z * 26;
      x.save(); x.translate(px, py); x.rotate(s.a); x.globalAlpha = .55 * s.z; x.shadowColor = s.c; x.shadowBlur = 18; x.fillStyle = s.c;
      x.beginPath(); x.moveTo(0, -s.s); x.lineTo(s.s * .45, 0); x.lineTo(0, s.s); x.lineTo(-s.s * .45, 0); x.closePath(); x.fill(); x.restore();
    }
    x.globalAlpha = 1; if (run && !reduce) raf = requestAnimationFrame(frame);
  }
  size(); addEventListener("resize", () => { size(); if (!run) frame(0); });
  addEventListener("pointermove", e => { mx = (e.clientX / innerWidth - .5); my = (e.clientY / innerHeight - .5); }, { passive: true });
  whenVisible(c, () => { if (!run) { run = true; raf = requestAnimationFrame(frame); } }, () => { run = false; cancelAnimationFrame(raf); });
  frame(0);
})();

/* ------------------------------------------------------------------ ticker */
const NEWS = ["UPDATE 7: THE MIDNIGHT CARNIVAL IS OPEN - MIND THE PUPPET", "APE ESCAPES THE BACKROOMS, LEAVES WITH THE GRINNER'S FACE", "PRISMATIC CRYSTAL SPOTTED - EXPERTS 'CAN'T FIND IT AGAIN'",
  "MINER HELMETS NOW COME WITH REAL LIGHTS", "DUCK FLOATIE 'DOES NOT HELP YOU SWIM' - SHOPKEEPER", "ZIP LINE OPENS OVER CRYSTAL FALLS, NOBODY READS THE SAFETY SIGN",
  "POOLROOMS LIFEGUARD 'HAS NO FACE', SAYS SWIMMER", "BANANA PRICES HIT ALL-TIME HIGH", "LOCAL APE FALLS OFF ROOF, 'FINE', SAYS APE", "EXPERTS: IF IT WAVES, DO NOT WAVE BACK",
  "WEATHER: DARK. FOREVER.", "MICROWAVE STILL NOT DONE", "CAVE NOISES 'PROBABLY THE WIND'", "STAY IN YOUR TENT"];
$("#ticker").innerHTML = NEWS.map(n => "<b>CHIMP NEWS</b>" + n).join("<i>///</i>");

/* ------------------------------------------------------------------ reveal, counters, nav */
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach(r => io.observe(r));
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target); const n = +e.target.dataset.count, t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 1400); e.target.textContent = fmt(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    reduce ? e.target.textContent = fmt(n) : requestAnimationFrame(step);
  }));
  $$("[data-count]").forEach(c => cio.observe(c));
  const links = $$("#nav a"), nio = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => { const on = a.getAttribute("href") === "#" + e.target.id; a.classList.toggle("on", on); if (on) a.scrollIntoView({ block: "nearest", inline: "center" }); });
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("section.s").forEach(s => nio.observe(s));
} else { $$(".reveal").forEach(r => r.classList.add("in")); $$("[data-count]").forEach(c => c.textContent = fmt(+c.dataset.count)); }

/* ------------------------------------------------------------------ 01 controls */
const CTL = {
  arms: ["Your arms", "HOW YOU MOVE", "There's no walking stick. Plant your hands on the floor, a wall or a ledge and push. Push off hard to leap: the faster your hands are moving when they leave the surface, the further you fly. Climb by pulling yourself up walls and ledges."],
  gripL: ["Grip (left)", "GRAB & HOLD", "Hold GRIP to grab: pickaxes, crystals, your bag, zip ropes, ride bars, poles and chains. You only hold things while you keep holding GRIP. Let go of something <b>over your shoulder</b> and it goes on your back. Reach back and grip to take it again."],
  gripR: ["Grip (right)", "GRAB & HOLD", "Same as the left. You start in the caves with your best pickaxe on your back. Let go of a ride's bar or a zip rope and you keep its speed, which is great for flinging yourself across a room."],
  stick: ["Left stick click", "RAGDOLL", "Click the left stick and your ape goes limp and tumbles with the speed you had. Click again to get up where you landed, or it gets up by itself after 15 seconds. Everyone sees you flop. Your view follows the body's head but never spins."],
  meta: ["Meta button", "REPORT & PAUSE", "Opens the Meta menu, where <b>Report Abuse</b> goes straight to Meta. While the menu is open (or the headset is off), your body hides, movement freezes and your mic stops sending."],
  poke: ["Fingertip", "POKE TO PRESS", "Buttons in the world are pressed by touching them: terminal keys, shop and rack buttons, the pedestals, the green Bonk-a-Mole button. Poke a researcher and they'll jump (\"Personal space, subject!\")."],
  watch: ["Dream watch", "LEFT WRIST", "In a game, a little screen floats over your left hand: the mode, the time left and your points. Poke <b>LEAVE</b> twice with your right finger to go back to the Dream Gate. Under water in the caves it shows your air."]
};
(function controls() {
  const info = $("#ctlInfo"), list = $("#ctlList");
  function show(k) {
    const d = CTL[k]; info.innerHTML = `<div class="kicker" style="font:600 11px var(--mono);letter-spacing:.2em;color:var(--pink)">${d[1]}</div><h3>${d[0]}</h3><p class="muted">${d[2]}</p>`;
    $$(".ctl-svg .hot").forEach(h => h.classList.toggle("on", h.dataset.ctl === k)); $$("button", list).forEach(b => b.classList.toggle("on", b.dataset.k === k));
  }
  for (const k in CTL) list.appendChild(el("button", { class: "btn small", "data-k": k, onclick: () => show(k) }, CTL[k][0]));
  $$(".ctl-svg .hot").forEach(h => { h.addEventListener("click", () => show(h.dataset.ctl)); h.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(h.dataset.ctl); } }); });
  show("arms");
})();

/* ------------------------------------------------------------------ checklists (first night, prismatics, tickets) */
function checklist(box, bar, key, items, onChange) {
  let done = store.get(key, []);
  function paint() { bar.style.width = (100 * done.filter(Boolean).length / items.length) + "%"; onChange && onChange(done); }
  items.forEach((it, i) => {
    const lab = el("label", { class: "check" }); const cb = el("input", { type: "checkbox" }); cb.checked = !!done[i];
    cb.addEventListener("change", () => { done[i] = cb.checked; store.set(key, done); paint(); if (done.filter(Boolean).length === items.length) toast("All done. Nice work, subject."); });
    lab.append(cb, el("span", {}, it)); box.appendChild(lab);
  });
  paint(); return { get: () => done, set(i, v) { done[i] = v; store.set(key, done); box.querySelectorAll("input")[i].checked = v; paint(); } };
}
checklist($("#firstList"), $("#firstBar"), "first", [
  "Claim your welcome gift on the terminal's <b>GIFT</b> tab (1,000 bananas)",
  "Set your name and fur colour (<b>NAME</b> and <b>COLOR</b> tabs)",
  "Poke Dr. Doze on the spawn dais",
  "Try something on in the shop",
  "Take the white portal to the Dream Gate",
  "Win a round of Shard Rush",
  "Mine a crystal and feed the Crystal Press",
  "Ride the Big Wheel at the Midnight Carnival",
  "Escape the Backrooms",
  "Find a golden ticket"]);

/* ------------------------------------------------------------------ 02 lobby map (north to the right: svg x = z, svg y = x) */
const LOBBY = [
  { id: "rot", n: "ROTUNDA", circle: [0, 0, 14.5], k: "You spawn here", t: "The round main hall. Dr. Doze sits on the spawn dais and greets new subjects by name. The south side looks out of the observation window over the Dreamfield. In front of that window is the glowing striped arch to <b>the Midnight Carnival</b>. The <b>WHAT'S NEW</b> and <b>ESCAPE ARTISTS</b> boards stand either side of the north corridor.", img: "img/l1_carnival_gate.jpg" },
  { id: "shop", n: "SHOP", rect: [22.45, 0, 16, 16], k: "East", t: "Every cosmetic for sale, on a spinning mannequin, with the shopkeeper on a stool behind the counter. One cart takes bananas and Moonstones together. Earned items show how to get them. See <a href='#cosmetics'>Cosmetics</a>." },
  { id: "term", n: "TERMINAL", rect: [-22.45, 0, 16, 16], k: "West", t: "The Somnus OS research terminal: <b>ROOM</b> (private rooms with friends), <b>NAME</b>, <b>COLOR</b>, <b>GIFT</b> (the daily gift), <b>QUESTS</b> and <b>APES</b> (mute and report). Dr. Lumen and Dr. Rem work at the lab benches, and Dr. Nod wanders with a clipboard. The <b>white portal</b> here leads to the Dream Gate." },
  { id: "wing", n: "TEST WING", rect: [0, 68.9, 5.2, 110], k: "North corridor", t: "The long corridor north from the rotunda that joins all six dream wings and ends at Star Lake.<br><br><span class='tag gold'>RUMOUR</span> Some subjects say one wall along here isn't quite solid. Read <a href='#backrooms'>the Backrooms</a> if you want the answer." },
  { id: "pool", n: "POOLROOMS", rect: [-26, 33, 40, 30], k: "Dream wing 01", t: "White tiles, barrel vaults with round skylights, and three pools to swim in. Swimming is low gravity everywhere: push off the bottom and you float up in a long, slow arc.", img: "../home/img/ss_4_pool.jpg" },
  { id: "mall", n: "SUNSET MALL", rect: [32, 34, 52, 32], k: "Dream wing 02", t: "An empty shopping mall stuck at sunset.", img: "../home/img/ss_5_mall.jpg" },
  { id: "giant", n: "GIANT'S BEDROOM", rect: [-21, 67, 30, 30], k: "Dream wing 03", t: "A bedroom where everything is four times too big. Climb the furniture." },
  { id: "play", n: "CLOUD PLAYGROUND", rect: [24, 72, 36, 36], k: "Dream wing 04", t: "A playground in the sky: slides, a climbing frame, soft hills and a giant rainbow." },
  { id: "hotel", n: "RED HOTEL", rect: [-28, 100.3, 44, 28.6], k: "Dream wing 05", t: "A maze of red hotel corridors. Easy to get lost in." },
  { id: "lake", n: "STAR LAKE", circle: [0, 154, 30], k: "Dream wing 06", t: "The end of the test wing: a lake under the stars. In the FROSTBOUND season it freezes over and the aurora comes out." }
];
const LPINS = [
  { x: 0, z: -12.9, n: "Carnival arch", go: "rot" }, { x: -27.5, z: 0, n: "Dream Gate portal", go: "term" },
  { x: -6.2, z: 10.7, n: "What's New board", go: "rot" }, { x: 6.2, z: 10.7, n: "Escape Artists board", go: "rot" }
];
const SHORTS = { rot: "ROTUNDA", shop: "SHOP", term: "TERM.", wing: "TEST WING", pool: "POOLS", mall: "MALL", giant: "GIANT", play: "PLAY", hotel: "HOTEL", lake: "LAKE",
  camp: "CAMP", falls: "FALLS", shrooms: "FOREST", ice: "GROTTO", chasm: "CHASM", depths: "DEPTHS", sunken: "SUNKEN", geode: "GEODE", shafts: "SHAFTS",
  gate: "GATES", midway: "MIDWAY", games: "GAMES", top: "BIG TOP", wheel: "WHEEL", whirl: "WHIRL", car: "CAROUSEL", coaster: "COASTER", bump: "BUMPERS", fun: "FUNHOUSE" };
function mapWidget(svgEl, panel, areas, pins, toSvg, vb, fs, extra) {
  areas.forEach(a => a.short = a.short || SHORTS[a.id]);
  svgEl.setAttribute("viewBox", vb.join(" "));
  const [vx, vy, vw, vh] = vb;
  for (let gx = Math.ceil(vx / 10) * 10; gx < vx + vw; gx += 10) svg("line", { x1: gx, y1: vy, x2: gx, y2: vy + vh, class: "grid-bg" }, svgEl);
  for (let gy = Math.ceil(vy / 10) * 10; gy < vy + vh; gy += 10) svg("line", { x1: vx, y1: gy, x2: vx + vw, y2: gy, class: "grid-bg" }, svgEl);
  const under = svg("g", {}, svgEl); extra && extra.under && extra.under(under);
  const nodes = {}, texts = [];
  function relabel() {   // phones: shorter, bigger labels so they stay readable
    const w = svgEl.clientWidth || 800, k = w < 520 ? 1.75 : 1;
    texts.forEach(([t, a]) => { t.textContent = k > 1 && a.short ? a.short : (a.label || a.n); t.style.fontSize = ((a.fs || fs) * k) + "px"; });
  }
  addEventListener("resize", relabel);
  function show(a) {
    Object.values(nodes).forEach(n => n.classList.remove("on")); nodes[a.id] && nodes[a.id].classList.add("on");
    panel.innerHTML = `<div class="kicker">${a.k || ""}</div><h3>${a.n}</h3><div class="muted">${a.t}</div>${a.img ? `<img src="${a.img}" alt="${a.n}" loading="lazy">` : ""}`;
  }
  areas.forEach(a => {
    const g = svg("g", { class: "area", tabindex: 0, role: "button", "aria-label": a.n }, svgEl); let cx, cy;
    if (a.circle) { const [x, z, r] = a.circle; [cx, cy] = toSvg(x, z); svg("circle", { cx, cy, r }, g); }
    else if (a.ellipse) { const [x, z, rx, rz] = a.ellipse; [cx, cy] = toSvg(x, z); svg("ellipse", { cx, cy, rx, ry: rz }, g); }
    else { const [x, z, w, d] = a.rect; const p1 = toSvg(x - w / 2, z - d / 2), p2 = toSvg(x + w / 2, z + d / 2);
      const X = Math.min(p1[0], p2[0]), Y = Math.min(p1[1], p2[1]); svg("rect", { x: X, y: Y, width: Math.abs(p2[0] - p1[0]), height: Math.abs(p2[1] - p1[1]), rx: 1.2 }, g); cx = X + Math.abs(p2[0] - p1[0]) / 2; cy = Y + Math.abs(p2[1] - p1[1]) / 2; }
    if (a.fill) g.style.setProperty("--f", a.fill); if (a.stroke) g.style.setProperty("--s", a.stroke);
    const tx = svg("text", { x: cx + (a.lx || 0), y: cy + (a.ly || 0) }, g); texts.push([tx, a]);
    g.addEventListener("click", () => show(a)); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(a); } });
    nodes[a.id] = g;
  });
  extra && extra.over && extra.over(svgEl);
  const pinG = svg("g", {}, svgEl);
  pins.forEach(p => { const [x, y] = toSvg(p.x, p.z); const g = svg("g", { class: "pin" }, pinG); svg("circle", { cx: x, cy: y, r: fs * .55 }, g); svg("title", {}, g).textContent = p.n;
    g.addEventListener("click", () => show(areas.find(a => a.id === p.go))); });
  relabel(); show(areas[0]); return { show, nodes };
}
mapWidget($("#lobbyMap"), $("#lobbyInfo"), LOBBY, LPINS, (x, z) => [z, x], [-22, -58, 210, 120], 3.4);

/* ------------------------------------------------------------------ 03 modes + quiz */
const MODES = [
  { id: "shard", n: "Shard Rush", stars: 1, c: "#7be3ff", tags: ["1+ players", "3 min", "no monster"], t: "40 dream shards scattered across the dream wings. Grab the most in three minutes. A taken shard comes back somewhere else, so camping one spot doesn't pay. Solo is fine." },
  { id: "sleep", n: "Sleepwalkers", stars: 2, c: "#c9a6ff", tags: ["2+ players", "infection tag"], t: "Infection tag. A sleepwalker's touch puts you to sleep and you join them. Awake players earn a point every 5 seconds, and tags score 2." },
  { id: "run", n: "Dream Run", stars: 0, skill: true, c: "#ff7ba7", tags: ["solo", "speedrun", "3 checkpoints"], t: "An obstacle course in a pastel sky: cloud steps, a climbing wall, balance beams, a chimney climb, a bounce pad over a 16 m gap and falling stones, then ring the bell. A personal best pays +40 and goes on the FASTEST DREAMERS board." },
  { id: "heist", n: "Dream Heist", stars: 3, c: "#ffd36b", tags: ["the Beast", "banking"], t: "Steal shards in Backrooms Level 0 and bank them at the Shard Extractor by the EXIT. The Beast hunts you, and if it catches you, you drop everything you're carrying. Bank often." },
  { id: "night", n: "Nightmare", stars: 4, c: "#ff5a6e", tags: ["one life", "double pay"], t: "Level 0 again, but the lights fail every 32 seconds and the Beast is faster and sees and hears further. Shards pay double. You get one life." },
  { id: "mine", n: "Crystal Caverns", stars: 0, chill: true, c: "#8dffb0", tags: ["chill", "up to 10", "no monsters"], t: "No rounds and no monsters. Mine crystals across nine giant cave places, ride the zip lines and bounce on the mushrooms. Through the violet gate at the Dream Gate. <a href='#caverns'>Full guide</a>." },
  { id: "carn", n: "Midnight Carnival", stars: 0, chill: true, c: "#ffa25a", tags: ["rides", "minigames", "1 monster"], t: "Ride the Big Wheel, the coaster and more, play the midway games for bananas, and hunt the ten golden tickets. Stay out of the funhouse if you can. Through the arch in the lobby. <a href='#carnival'>Full guide</a>." }
];
(function modes() {
  const g = $("#modeGrid");
  MODES.forEach(m => {
    const st = m.skill ? `<span class="tag pink">SKILL</span>` : m.chill ? `<span class="tag green">CHILL</span>` : `<span class="stars">${"★".repeat(m.stars)}<span class="off">${"★".repeat(4 - m.stars)}</span></span>`;
    const c = el("article", { class: "card mode-card reveal", id: "mode-" + m.id, "data-search": m.n + " mode " + m.tags.join(" ") },
      `<div class="glow" style="background:${m.c}"></div>${st}<h3 style="color:${m.c}">${m.n}</h3><p class="muted" style="margin:0">${m.t}</p><div class="meta">${m.tags.map(x => `<span class="tag">${x}</span>`).join("")}</div>`);
    g.appendChild(c);
  });
  const ans = {};
  $$("#quiz .q").forEach(q => $$("button", q).forEach(b => b.addEventListener("click", () => {
    $$("button", q).forEach(x => x.classList.toggle("on", x === b)); ans[q.dataset.q] = b.dataset.v; score();
  })));
  function score() {
    if (Object.keys(ans).length < 3) { $("#quizOut").textContent = "Pick an answer in each row…"; return; }
    const s = { shard: 0, sleep: 0, run: 0, heist: 0, night: 0, mine: 0, carn: 0 };
    ({ no: () => { s.shard += 2; s.mine += 3; s.run += 2; s.sleep += 1; }, some: () => { s.carn += 3; s.heist += 2; s.sleep += 1; }, max: () => { s.night += 3; s.heist += 2; } })[ans.monster]();
    ({ solo: () => { s.run += 2; s.mine += 1; s.shard += 1; }, crew: () => { s.sleep += 3; s.carn += 1; s.heist += 1; s.night += 1; } })[ans.people]();
    ({ chill: () => { s.mine += 3; s.carn += 2; }, win: () => { s.shard += 2; s.sleep += 2; s.heist += 2; s.night += 1; }, fast: () => { s.run += 4; s.shard += 1; } })[ans.mood]();
    const best = Object.keys(s).sort((a, b) => s[b] - s[a])[0], m = MODES.find(x => x.id === best);
    $("#quizOut").innerHTML = `Tonight: <span style="color:${m.c}">${m.n}</span>`;
    $$(".mode-card").forEach(c => c.classList.toggle("match", c.id === "mode-" + best));
  }
})();

/* ------------------------------------------------------------------ 04 monsters */
const BEASTS = [
  { n: "The Beast", where: "Backrooms Level 0 · Dream Heist · Nightmare", eyes: "#ffd36b", img: "../home/img/ss_3_backrooms.jpg", dread: 80,
    looks: "The original. It stalks the yellow halls of Level 0.", caught: "In Heist you drop every shard you carry. In Nightmare you're out: one life. On a Backrooms run you go back to the start of Level 0.",
    tip: "In Nightmare the lights fail every 32 seconds, and it's faster and sees and hears further. Move when it's dark and keep walls between you." },
  { n: "The Grinner", where: "Backrooms Level 1: the Habitable Zone", eyes: "#ffffff", bg: "linear-gradient(160deg,#2a2a2e,#0b0b0d)", dread: 70,
    looks: "Three metres tall and stooped, with a glowing white grin floating in the dark of the warehouse.", caught: "Back to the start of Level 1.",
    tip: "Find one of the two MAINTENANCE doors. Escape the Backrooms once and you'll wear its face: the GRINNER MASK." },
  { n: "The Crawler", where: "Backrooms Level 2: Pipe Dreams", eyes: "#ff5a6e", bg: "linear-gradient(160deg,#2b1a10,#0d0805)", dread: 75,
    looks: "Six pipe legs, a red pressure-gauge eye and a grate for a jaw, built for narrow tunnels.", caught: "Back to the start of Level 2.",
    tip: "Listen for the knocking in the pipes, and look for the door that leaks water." },
  { n: "The Drowned", where: "The Poolrooms", eyes: "#bdefff", bg: "linear-gradient(160deg,#9fc4cf,#1b2f36)", dread: 65,
    looks: "Pale, with long black hair hanging over its face. It's at home in the water.", caught: "Back to the start of the Poolrooms.",
    tip: "The EXIT room is reached by swimming under a wall. Swimming is low gravity, so a big push off the bottom carries you a long way." },
  { n: "The Marionette", where: "The Midnight Carnival: House of Strings", eyes: "#ff7ba7", img: "img/c8_marionette.jpg", dread: 85,
    looks: "A 2.6 m jester puppet on strings. It lolls, twitches, then snaps round to look at you.", caught: "You're thrown out of the funhouse door.",
    tip: "It only hunts inside the funhouse mirror maze. Two golden tickets are hidden in there, and the MINER HELMET's headlamp helps a lot." }
];
(function bestiary() {
  const g = $("#beasts");
  BEASTS.forEach((b, i) => {
    const bg = b.img ? `background-image:url(${b.img})` : `background:${b.bg}`;
    const card = el("div", { class: "flip reveal", tabindex: 0, role: "button", "aria-label": b.n + ", flip for details", "data-search": b.n + " monster " + b.where, id: "beast-" + i },
      `<div class="flip-in"><div class="face front" style="${bg}">${b.img ? "" : `<div class="eyes" style="--c:${b.eyes}"><i></i><i></i></div>`}
        <span class="hint">CONTAINMENT FILE ${String(i + 1).padStart(2, "0")} · TAP TO FLIP</span><h3>${b.n}</h3><div class="muted" style="font-size:14px">${b.where}</div></div>
       <div class="face back"><span class="hint">${b.n.toUpperCase()}</span><div class="meter"><span>DREAD</span><div class="bar"><i style="width:${b.dread}%"></i></div></div>
        <p style="margin:4px 0 0;font-size:14px"><b>Looks:</b> <span class="muted">${b.looks}</span></p>
        <p style="margin:0;font-size:14px"><b>If it catches you:</b> <span class="muted">${b.caught}</span></p>
        <p style="margin:0;font-size:14px"><b>Survive:</b> <span class="muted">${b.tip}</span></p></div></div>`);
    const flip = () => card.classList.toggle("on");
    card.addEventListener("click", flip); card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } });
    g.appendChild(card);
  });
})();

/* ------------------------------------------------------------------ 05 backrooms route */
const BR = [
  { s: "THE WAY IN", n: "Noclip", c1: "#3a3350", c2: "#161022", lv: "#c9a6ff", fg: "#efeaf8", spoil: true,
    t: "Somewhere in the Institute is a patch of wall that doesn't belong.", sp: "Walk up the <b>Test Wing</b> (the north corridor). About halfway along, on the <b>west wall</b>, there's a patch of yellow Level 0 wallpaper. Press your face into it." },
  { s: "LEVEL 0", n: "The Lobby", c1: "#a8955a", c2: "#5e5230", lv: "#ffd36b", fg: "#1a1405", mon: "The Beast",
    t: "A 230 m maze of yellow wallpaper and damp carpet: moving walls, dark patches, red rooms and big atriums. Two <b>STAIRS</b> doors far apart lead down. Three walls are hidden noclip spots." },
  { s: "LEVEL 1", n: "The Habitable Zone", c1: "#3a3a40", c2: "#141416", lv: "#ffffff", fg: "#efeaf8", mon: "The Grinner",
    t: "A 216 m concrete warehouse with a low drone in the air. Find one of the two <b>MAINTENANCE</b> doors." },
  { s: "LEVEL 2", n: "Pipe Dreams", c1: "#3b2414", c2: "#0f0905", lv: "#ff5a6e", fg: "#efeaf8", mon: "The Crawler",
    t: "Narrow tunnels of hot pipes that knock. You're looking for <b>the door that leaks water</b>." },
  { s: "LEVEL 37", n: "The Poolrooms", c1: "#d7ecf2", c2: "#8fb6c2", lv: "#7be3ff", fg: "#0c1a1f", mon: "The Drowned",
    t: "White tiles, warm pools, too much echo. The <b>EXIT</b> room is reached by swimming under a wall." },
  { s: "THE EXIT", n: "You got out", c1: "#2a1d3e", c2: "#0b0814", lv: "#8dffb0", fg: "#efeaf8",
    t: "Your time shows when you escape, and you land in front of the ESCAPE ARTISTS board in the lobby. The first escape ever earns the <b>GRINNER MASK</b>. The first each day pays <b>400 bananas + 200 XP</b>." }
];
(function backrooms() {
  const steps = $("#brSteps"), box = $("#brLevel"); let revealed = false;
  function show(i) {
    const L = BR[i]; $$("button", steps).forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-selected", k === i); });
    box.style.background = `linear-gradient(135deg, ${L.c1}, ${L.c2})`; box.style.color = L.fg;
    let html = `<div class="hint" style="color:inherit;opacity:.7">${L.s}</div><h3 class="${i > 0 && i < 5 ? "flicker" : ""}">${L.n}</h3><p style="max-width:640px;opacity:.9">${L.t}</p>`;
    if (L.mon) html += `<p><span class="tag" style="color:inherit;border-color:currentColor">HUNTED BY: ${L.mon.toUpperCase()}</span></p>`;
    if (L.spoil) html += revealed ? `<p style="max-width:640px">${L.sp}</p>` : `<button class="btn small" id="brReveal">Reveal the way in</button>`;
    html += `<div style="display:flex;gap:8px;margin-top:18px">${i > 0 ? `<button class="btn small" data-go="${i - 1}">← Back</button>` : ""}${i < BR.length - 1 ? `<button class="btn small primary" data-go="${i + 1}">Next: ${BR[i + 1].n} →</button>` : ""}</div>`;
    box.innerHTML = html;
    $$("[data-go]", box).forEach(b => b.addEventListener("click", () => show(+b.dataset.go)));
    const r = $("#brReveal"); r && r.addEventListener("click", () => { revealed = true; show(i); });
  }
  BR.forEach((L, i) => { const b = el("button", { role: "tab", style: `--lv:${L.lv}`, onclick: () => show(i) }, `<small>${L.s}</small>${L.n}`); steps.appendChild(b); });
  show(0);
})();

/* ------------------------------------------------------------------ 06 caverns: map, picks, calculator, prismatics */
const CAVE = [   // centre (x, z), half axes, floor height (from the game's own layout, the camp = origin)
  { id: "camp", n: "THE CAMP", c: [0, 0], h: [17, 15], y: 0, t: "Where you arrive. The <b>Crystal Press</b> (pour crystals in, bananas come out), the pickaxe rack, the <b>PACK RACK</b> (bigger backpacks), the <b>DIVE SHOP</b> (the diving mask), the waystone board, a campfire, tents and the way back to the Dream Gate." },
  { id: "falls", n: "CRYSTAL FALLS", c: [0, 72], h: [44, 38], y: -8, t: "The great cavern: a 10 m deep lake fed by three waterfalls, an island with a giant crystal under a moonbeam, and a crystal garden on the lake bed (you'll need the mask). A <b>zip line</b> runs from a tower on the shore to the island.", img: "img/m1_zip_falls.jpg" },
  { id: "shrooms", n: "GLOWSHROOM FOREST", c: [-80, 62], h: [32, 34], y: -10, t: "Giant glowing mushrooms you can climb, and a glowing waterfall into a pool. All <b>19 caps are bounce pads</b>. Fireflies and spores drift everywhere.", img: "img/m3_glowshroom_caps.jpg" },
  { id: "ice", n: "THE FROZEN GROTTO", c: [80, 58], h: [28, 28], y: -12, t: "Blue ice, icicles and a frozen waterfall. Its pool drops down into the flooded halls." },
  { id: "chasm", n: "THE GREAT CHASM", c: [0, 152], h: [20, 44], y: -58, t: "An 80 m deep rift with a rope bridge, scaffolds and lanterns, and crystals at the bottom. The <b>zip line</b> here drops 50 m at up to 13 m/s.", img: "img/m2_zip_chasm.jpg" },
  { id: "depths", n: "THE MOLTEN DEPTHS", c: [-66, 166], h: [34, 32], y: -58, t: "Lava pools and basalt columns, with topaz everywhere. Touch the lava and you're sent back to the last safe spot." },
  { id: "sunken", n: "THE SUNKEN HALLS", c: [84, 112], h: [30, 24], y: -41, wet: true, t: "Drowned ruins, all under water, with a fallen statue of an ape. Dreamhearts grow here. You need the <b>diving mask</b>." },
  { id: "geode", n: "THE HEART GEODE", c: [128, 160], h: [15, 15], y: -28, t: "A giant hollow geode lined with crystal. The only way in is through the flooded halls." },
  { id: "shafts", n: "THE OLD WORKINGS", c: [-78, 120], h: [9, 9], y: -22, t: "Timbered mine shafts with rails and carts. The long way round, and the dry way down to the depths.", label: "WORKINGS" }
];
const TUNNELS = [
  [[0, 12], [0, 24], [0, 36], [0, 42]], [[-14, 3], [-32, 12], [-50, 28], [-66, 44]], [[14, 3], [32, 12], [50, 28], [66, 46]],
  [[-10, -9], [-28, -24], [-50, -24], [-66, -6], [-76, 18], [-79, 36]], [[-36, 68], [-45, 67], [-55, 66]], [[36, 68], [46, 65], [59, 62]],
  [[0, 102], [0, 110], [0, 117]], [[-8, 160], [-22, 164], [-42, 166]], [[-80, 88], [-82, 106], [-78, 120]], [[-78, 120], [-60, 126], [-46, 122]],
  [[-78, 120], [-70, 140]], [[-78, 120], [-92, 132], [-97, 144], [-91, 152], [-84, 158]],
  [[16, 98], [34, 105], [56, 110], 1], [[88, 68], [90, 80], [88, 92], 1], [[104, 124], [114, 136], [121, 147], [126, 156], 1]
];
const PRISM = [
  { x: -70, z: 139, n: "At the end of the <b>dead-end shaft</b> in the Old Workings" },
  { x: 0, z: 106, n: "<b>Behind the big waterfall</b> at Crystal Falls, in its recess" },
  { x: 88, z: 66, n: "At the <b>bottom of the Frozen Grotto's pool</b>, under water" },
  { x: 0, z: 165, n: "At the <b>far end of the Great Chasm's floor</b>" },
  { x: 128, z: 160, n: "<b>High on the wall</b> of the Heart Geode" },
  { x: -56, z: 186, n: "<b>Past the furthest lava pool</b> in the Molten Depths" }
];
let prismPins = [];
(function caverns() {
  const depthCol = y => lerpColor("#7be3ff", "#ff7ba7", Math.min(1, -y / 58));
  const areas = CAVE.map(p => ({ id: p.id, n: p.n, k: `Floor ${p.y} m${p.wet ? " · flooded" : ""}`, t: p.t, img: p.img, label: p.label || p.n.replace("THE ", ""),
    ellipse: [p.c[0], p.c[1], p.h[0], p.h[1]], fill: depthCol(p.y).replace("rgb", "rgba").replace(")", ",.22)"), stroke: depthCol(p.y), fs: p.id === "geode" || p.id === "shafts" ? 4.2 : 5.5 }));
  const to = (x, z) => [x, -z];
  mapWidget($("#caveMap"), $("#caveInfo"), areas, [], to, [-118, -205, 262, 235], 5.5, {
    under(g) {
      TUNNELS.forEach(t => { const wet = t[3] === 1 || t.length && typeof t[t.length - 1] === "number"; const pts = t.filter(p => Array.isArray(p)).map(p => to(p[0], p[1]).join(",")).join(" ");
        svg("polyline", { points: pts, fill: "none", stroke: wet ? "#7be3ff" : "#5a4d78", "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": wet ? "3 3" : "none", opacity: .8 }, g); });
    },
    over(s) {
      svg("ellipse", { cx: 0, cy: -84, rx: 34, ry: 22, fill: "rgba(70,140,255,.35)", stroke: "#7be3ff", "stroke-width": .6, "pointer-events": "none" }, s);
      svg("circle", { cx: 12, cy: -80, r: 4.5, fill: "#c9a6ff", "pointer-events": "none" }, s);
      [[-70, 172, 6.5], [-50, 182, 5], [-86, 160, 4.5], [-58, 150, 4]].forEach(l => svg("circle", { cx: l[0], cy: -l[1], r: l[2], fill: "#ff7a2f", opacity: .85, "pointer-events": "none" }, s));
      [[[-4, 58], [11, 78]], [[-2, 127], [-2, 165]]].forEach(z => svg("line", { x1: z[0][0], y1: -z[0][1], x2: z[1][0], y2: -z[1][1], stroke: "#ffd36b", "stroke-width": 1.2, "stroke-dasharray": "2 1.5", "pointer-events": "none" }, s));
      const pg = svg("g", { id: "prismPins", style: "display:none" }, s);
      PRISM.forEach((p, i) => { const g = svg("g", { class: "pin" }, pg); svg("circle", { cx: p.x, cy: -p.z, r: 3.6 }, g); const t = svg("text", { x: p.x, y: -p.z }, g); t.textContent = i + 1; t.style.fontSize = "4px"; prismPins.push(g); });
    }
  });
  // pickaxes + crystals
  const PICKS = [{ n: "Rusty", p: "free", r: 12 }, { n: "Iron", p: "600 🍌", r: 16 }, { n: "Moonsilver", p: "1,800 🍌", r: 20 }, { n: "Dreamshard", p: "4,500 🍌", r: 25 }];
  const GEMS = [
    { n: "Amethyst", c: "#b47cff", b: 1, hits: [3, 2, 1, 1], g: "30 s" }, { n: "Aquamarine", c: "#7be3ff", b: 2, hits: [5, 3, 2, 2], g: "45 s" },
    { n: "Topaz", c: "#ffb347", b: 3, hits: [0, 4, 3, 2], g: "75 s" }, { n: "Dreamheart", c: "#ff7ba7", b: 5, hits: [0, 0, 5, 4], g: "150 s" },
    { n: "Prismatic", c: "#ffffff", b: 25, hits: [0, 0, 0, -1], g: "10 min", secret: true }];
  let pick = store.get("pick", 0);
  function paint() {
    $$("#picks .pick").forEach((b, i) => b.classList.toggle("on", i === pick));
    $("#gemTable").innerHTML = `<tr><th>Crystal</th><th>Bananas</th><th>Hits with ${PICKS[pick].n}</th><th>Grows back</th></tr>` + GEMS.map(g => {
      const h = g.hits[pick]; const can = h !== 0;
      return `<tr class="${can ? "" : "no"}"><td><span class="gem" style="color:${g.c}"></span>${g.n}${g.secret ? ' <span class="tag gold">SECRET</span>' : ""}</td><td class="mono">${g.b}</td><td>${can ? (h < 0 ? "Dreamshard only" : h + (h === 1 ? " hit" : " hits")) : "can't break it"}</td><td>${g.g}</td></tr>`;
    }).join("");
    store.set("pick", pick); calc();
  }
  PICKS.forEach((p, i) => $("#picks").appendChild(el("button", { class: "pick", onclick: () => { pick = i; paint(); } }, `<b>${p.n}</b><small>${p.p} · up to ~${p.r} 🍌/min</small>`)));
  function calc() {
    const m = +$("#mineMin").value, r = PICKS[pick].r, raw = m * r, got = Math.min(1200, raw);
    $("#mineMinL").textContent = m + " min"; $("#mineOut").textContent = fmt(got) + " 🍌";
    $("#mineNote").innerHTML = `At most about ${r} bananas a minute with the ${PICKS[pick].n} pick. The mine pays up to <b>1,200 a day</b>, which takes about ${Math.ceil(1200 / r)} minutes.${raw > 1200 ? " <b style='color:var(--gold)'>You'd hit the daily cap.</b>" : ""}`;
  }
  $("#mineMin").addEventListener("input", calc); paint();
  // prismatic checklist
  const pc = checklist($("#prismList"), $("#prismBar"), "prism", PRISM.map((p, i) => `<b class="mono" style="color:var(--gold)">#${i + 1}</b> ${p.n}`), d => prismPins.forEach((g, i) => g.classList.toggle("done", !!d[i])));
})();

/* spoiler boxes */
$$("[data-reveal]").forEach(b => b.addEventListener("click", () => {
  const box = document.getElementById(b.dataset.reveal), hidden = box.dataset.hidden === "1";
  box.dataset.hidden = hidden ? "0" : "1"; b.textContent = hidden ? "Hide" : "Reveal";
  if (b.dataset.reveal === "prismBox") $("#prismPins").style.display = hidden ? "" : "none";
  if (b.dataset.reveal === "ticketBox") $("#ticketPins").style.display = hidden ? "" : "none";
}));

/* ------------------------------------------------------------------ 07 carnival: map, rides, games, tickets */
const CARN = [
  { id: "gate", n: "THE GATES", rect: [0, -84, 36, 6], k: "South", t: "You arrive at the plaza by the gates under THE MIDNIGHT CARNIVAL sign. The WAY OUT gate is right behind you, and a clown statue stands in the plaza.", img: "img/c1_carnival_overview.jpg", label: "GATES" },
  { id: "midway", n: "THE MIDWAY", rect: [0, -5, 28, 120], k: "The main street", t: "Eleven booths under strings of bulbs run up the middle of the park, from the gates to the Big Top. The PRIZE BOOTH shows the four carnival cosmetics turning on pedestals.", img: "img/c6_midway_games.jpg", label: "MIDWAY", fs: 5 },
  { id: "games", n: "MIDWAY GAMES", rect: [-1, -40, 25, 11.7], k: "Pays bananas", t: "<b>BONK-A-MOLE:</b> slap the green button, then 30 seconds of moles. Gold ones count 3. 2 bananas a mole, up to 90.<br><b>HIGH STRIKER:</b> slap the red pad down as hard as you can, 3 strikes a go. 20 bananas per bell.<br>The midway pays up to 1,200 a day. Try them <a href='#moleGame'>below</a>.", label: "GAMES", fs: 4 },
  { id: "top", n: "THE BIG TOP", circle: [0, 72, 22], k: "North", t: "A striped circus tent with three trampolines in the ring, bleachers, and two trapeze platforms with a zip line between them.", img: "img/c7_big_top.jpg" },
  { id: "wheel", n: "THE BIG WHEEL", rect: [-48, 12, 10, 24], k: "34 m tall", t: "Twelve gondolas, one turn every 70 seconds. Grip a gondola's bar to ride to the top.", img: "img/c2_ferris_wheel.jpg", label: "WHEEL", fs: 4 },
  { id: "whirl", n: "THE WHIRL", circle: [-42, 52, 7], k: "Chair swings", t: "A chair-swing tower on a 50-second cycle. When it flies, the chairs swing out and up. Let go and you're flung off.", img: "img/c4_whirl.jpg", label: "WHIRL", fs: 4 },
  { id: "car", n: "THE CAROUSEL", circle: [40, -18, 9], k: "16 horses", t: "Sixteen horses rising and falling, one turn every 24 seconds, with an out-of-tune music box.", img: "img/c3_carousel.jpg", label: "CAROUSEL", fs: 3.6 },
  { id: "coaster", n: "THE LAST RIDE", rect: [68, 57, 90, 62], k: "Roller coaster", t: "Two cars. It waits 9 seconds in the station, climbs a chain lift to 22 m, drops at up to about 17 m/s and comes round the hills. About a minute a lap. Hold the lap bar.", img: "img/c5_coaster.jpg", label: "THE LAST RIDE", fs: 5 },
  { id: "bump", n: "BUMPER CARS", rect: [30, -62, 26.5, 16.6], k: "Abandoned", t: "The bumper-car pavilion. The power's off and the cars sit where they stopped.", label: "BUMPERS", fs: 3.6 },
  { id: "fun", n: "HOUSE OF STRINGS", rect: [-59, -49.5, 31, 26], k: "Funhouse · danger", t: "A dark mirror maze, 12 by 10 cells, with strings hanging from the ceiling. <b style='color:var(--pink)'>The Marionette</b> lives in here and only hunts inside. If it catches you, you're thrown out of the door.", img: "img/c8_marionette.jpg", label: "FUNHOUSE", fs: 4.2 }
];
const TICKETS = [
  { x: -13, z: -88, n: "Behind a <b>ticket booth at the gates</b>" }, { x: 40, z: -19, n: "On the <b>carousel</b>" },
  { x: -73, z: -61, n: "Deep in the <b>House of Strings</b> maze (south side)" }, { x: -73, z: -38, n: "Deep in the <b>House of Strings</b> maze (north side)" },
  { x: 42, z: -55, n: "Up on the <b>bumper-car pavilion</b>, about 5 m high" }, { x: -50, z: 12, n: "At the hub of <b>the Big Wheel</b>, 18 m up" },
  { x: -41, z: 52, n: "Near the top of <b>the Whirl's</b> tower, about 9 m up" }, { x: -14, z: 73, n: "Up in <b>the Big Top</b>, by a trapeze platform (about 8 m)" },
  { x: 64, z: 30, n: "Out on <b>the coaster</b>, about 5 m up" }, { x: -100, z: 100, n: "On top of the <b>north-west light tower</b>, nearly 20 m up" }
];
let ticketPins = [];
(function carnival() {
  const to = (x, z) => [x, -z];
  mapWidget($("#carnMap"), $("#carnInfo"), CARN, [], to, [-122, -122, 244, 244], 5.5, {
    under(g) {
      svg("rect", { x: -116, y: -116, width: 232, height: 232, rx: 3, fill: "none", stroke: "#3d3158", "stroke-width": 1, "stroke-dasharray": "4 3" }, g);
      for (let i = 0; i < 28; i++) svg("circle", { cx: -12 + (i % 2) * 24, cy: -(-60 + Math.floor(i / 2) * 8.5), r: .8, fill: ["#ffd36b", "#ff7ba7", "#7be3ff"][i % 3], opacity: .8 }, g);
    },
    over(s) {
      const pg = svg("g", { id: "ticketPins", style: "display:none" }, s);
      TICKETS.forEach((p, i) => { const g = svg("g", { class: "pin" }, pg); svg("circle", { cx: p.x, cy: -p.z, r: 3.8 }, g); const t = svg("text", { x: p.x, y: -p.z }, g); t.textContent = i + 1; t.style.fontSize = "4px"; ticketPins.push(g); });
    }
  });
  checklist($("#ticketList"), $("#ticketBar"), "tickets", TICKETS.map((p, i) => `<b class="mono" style="color:var(--gold)">#${i + 1}</b> ${p.n}`), d => {
    ticketPins.forEach((g, i) => g.classList.toggle("done", !!d[i]));
    if (d.filter(Boolean).length === 10) toast("All ten! Go claim the PRIZE BEAR.");
  });

  // ---- the rides, animated at their real periods
  const R = $("#rides"), anims = [];
  function rideCard(title, sub, build, data) { const c = el("div", { class: "card ride reveal", "data-search": title + " ride " + sub }); c.innerHTML = `<h3 style="margin:0">${title}</h3><div class="muted" style="font-size:13px">${sub}</div>`;
    const s = svg("svg", { viewBox: "0 0 200 160", role: "img", "aria-label": title + " animation" }); c.appendChild(s); R.appendChild(c); anims.push(build(s)); }
  rideCard("The Big Wheel", "one turn every 70 s · 12 gondolas", s => {
    svg("path", { d: "M100 80 L70 152 M100 80 L130 152 M62 152h76", stroke: "#6f6787", "stroke-width": 3, fill: "none" }, s);
    const rot = svg("g", {}, s); svg("circle", { cx: 100, cy: 80, r: 62, fill: "none", stroke: "#a79fbd", "stroke-width": 2 }, rot);
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; svg("line", { x1: 100, y1: 80, x2: 100 + 62 * Math.cos(a), y2: 80 + 62 * Math.sin(a), stroke: "#3d3158", "stroke-width": 1 }, rot); svg("circle", { cx: 100 + 62 * Math.cos(a), cy: 80 + 62 * Math.sin(a), r: 1.4, fill: ["#ffd36b", "#ff7ba7", "#7be3ff"][i % 3] }, rot); }
    svg("circle", { cx: 100, cy: 80, r: 5, fill: "#ff5a6e" }, s);
    const gons = Array.from({ length: 12 }, (_, i) => svg("rect", { width: 12, height: 9, rx: 2, fill: ["#8b5cff", "#ff5a6e", "#7be3ff", "#ffd36b"][i % 4] }, s));
    return t => { const a0 = t / 70000 * 360; rot.setAttribute("transform", `rotate(${a0} 100 80)`);
      gons.forEach((g, i) => { const a = (a0 + i * 30) * Math.PI / 180; g.setAttribute("x", 100 + 62 * Math.cos(a) - 6); g.setAttribute("y", 80 + 62 * Math.sin(a) + 1); }); };
  });
  rideCard("The Carousel", "one turn every 24 s · 16 horses", s => {
    svg("ellipse", { cx: 100, cy: 112, rx: 82, ry: 26, fill: "#3a2614", stroke: "#a0703a" }, s);
    svg("path", { d: "M18 52 Q100 6 182 52 Z", fill: "#c9364a" }, s);
    for (let i = 0; i < 8; i++) svg("path", { d: `M${18 + i * 20.5} 52 l10 9 l10 -9`, fill: "#ffd36b" }, s);
    const horses = Array.from({ length: 16 }, () => { const g = svg("g", {}, s); svg("line", { y1: -40, y2: 10, stroke: "#ffd36b", "stroke-width": 1.2 }, g); svg("ellipse", { rx: 6, ry: 3.6, fill: "#f2ece0" }, g); return g; });
    return t => { const a0 = t / 24000 * Math.PI * 2; const order = horses.map((h, i) => ({ h, a: a0 + i * Math.PI / 8 })).sort((p, q) => Math.sin(p.a) - Math.sin(q.a));
      order.forEach(({ h, a }, k) => { const x = 100 + 74 * Math.cos(a), y = 108 + 20 * Math.sin(a), bob = Math.sin(a * 3 + t / 500) * 5; h.setAttribute("transform", `translate(${x} ${y - 14 + bob}) scale(${.75 + .3 * (Math.sin(a) + 1) / 2})`); h.style.opacity = .55 + .45 * (Math.sin(a) + 1) / 2; s.appendChild(h); }); };
  });
  rideCard("The Whirl", "a 50 s cycle · the chairs fly out", s => {
    svg("rect", { x: 96, y: 40, width: 8, height: 112, fill: "#2d6b6b" }, s); svg("line", { x1: 70, y1: 152, x2: 130, y2: 152, stroke: "#6f6787", "stroke-width": 3 }, s);
    const top = svg("ellipse", { cx: 100, cy: 40, rx: 46, ry: 8, fill: "#c9a6ff" }, s);
    const chains = Array.from({ length: 10 }, () => { const g = svg("g", {}, s); svg("line", { x1: 0, y1: 0, x2: 0, y2: 0, stroke: "#a79fbd", "stroke-width": .8 }, g); svg("rect", { width: 7, height: 5, rx: 1, fill: "#ffd36b" }, g); return g; });
    return t => { const p = (t / 50000) % 1, fly = p < .15 ? 0 : p < .3 ? (p - .15) / .15 : p < .8 ? 1 : p < .95 ? 1 - (p - .8) / .15 : 0;
      const ang = t / 1600 * fly, lift = fly * 14; top.setAttribute("cy", 40 - lift);
      chains.forEach((g, i) => { const a = ang + i / 10 * Math.PI * 2, R = 40 + fly * 26, x = 100 + R * Math.cos(a), y = 92 - fly * 30 + 6 * Math.sin(a), ox = 100 + 42 * Math.cos(a), oy = 40 - lift + 4 * Math.sin(a);
        g.firstChild.setAttribute("x1", ox); g.firstChild.setAttribute("y1", oy); g.firstChild.setAttribute("x2", x); g.firstChild.setAttribute("y2", y);
        g.lastChild.setAttribute("x", x - 3.5); g.lastChild.setAttribute("y", y); g.style.opacity = .5 + .5 * (Math.sin(a) + 1) / 2; }); };
  });
  rideCard("The Last Ride", "about a minute · 22 m lift · ~17 m/s", s => {
    const path = svg("path", { d: "M10 140 H40 L75 30 Q82 22 88 34 L108 132 Q118 150 128 120 Q138 90 148 118 Q158 144 170 128 Q182 112 190 140 H10", fill: "none", stroke: "#c9364a", "stroke-width": 3, "stroke-linejoin": "round" }, s);
    for (let x = 20; x < 190; x += 10) svg("line", { x1: x, y1: 152, x2: x, y2: 142, stroke: "#3d3158" }, s);
    const car = svg("rect", { width: 12, height: 7, rx: 2, fill: "#ffd36b" }, s); const L = path.getTotalLength();
    const lift = 0.21, liftEnd = .38;   // fraction of the track: station -> chain lift -> drop
    return t => { const c = (t / 1000) % 60; let f;
      if (c < 9) f = .02 + c / 9 * .03; else if (c < 27) f = .05 + (c - 9) / 18 * (liftEnd - .05); else f = liftEnd + Math.pow((c - 27) / 33, .8) * (1 - liftEnd);
      const p = path.getPointAtLength(Math.min(L * f, L - .1)); car.setAttribute("x", p.x - 6); car.setAttribute("y", p.y - 8); };
  });
  let raf, on = false; const loop = t => { const now = Date.now(); anims.forEach(a => a(now)); if (on) raf = requestAnimationFrame(loop); };
  if (reduce) loop(); else whenVisible(R, () => { if (!on) { on = true; raf = requestAnimationFrame(loop); } }, () => { on = false; cancelAnimationFrame(raf); });

  // ---- BONK-A-MOLE
  const board = $("#moleBoard"), holes = [];
  for (let i = 0; i < 9; i++) { const h = el("div", { class: "hole" }); const m = el("button", { class: "mole", "aria-label": "mole", tabindex: -1 }); h.appendChild(m); board.appendChild(h); holes.push(m); }
  let score = 0, left = 0, timer, pops = [], best = store.get("moleBest", 0); $("#moleBest").textContent = best;
  holes.forEach(m => m.addEventListener("pointerdown", e => { e.preventDefault(); if (!m.classList.contains("up") || m.classList.contains("hit")) return;
    score += m.classList.contains("gold") ? 3 : 1; $("#moleScore").textContent = score; m.classList.add("hit"); setTimeout(() => m.classList.remove("up", "hit", "gold"), 120); }));
  function pop() { if (left <= 0) return; const free = holes.filter(m => !m.classList.contains("up")); if (free.length) { const m = free[Math.random() * free.length | 0];
      if (Math.random() < .14) m.classList.add("gold"); m.classList.add("up"); setTimeout(() => m.classList.remove("up", "gold"), 650 + Math.random() * 500); }
    pops.push(setTimeout(pop, Math.max(260, 620 - (30 - left) * 12) + Math.random() * 260)); }
  $("#moleStart").addEventListener("click", () => {
    clearInterval(timer); pops.forEach(clearTimeout); pops = []; score = 0; left = 30; $("#moleScore").textContent = 0; $("#moleTime").textContent = 30; $("#moleMsg").innerHTML = "GO GO GO";
    pop(); timer = setInterval(() => { left--; $("#moleTime").textContent = left; if (left <= 0) { clearInterval(timer); holes.forEach(m => m.classList.remove("up", "gold"));
      const bn = Math.min(90, score * 2); if (score > best) { best = score; store.set("moleBest", best); }
      $("#moleMsg").innerHTML = `${score} moles = <b style="color:var(--gold)">${bn} 🍌</b> in the headset · Best: <b>${best}</b>`; } }, 1000);
  });

  // ---- HIGH STRIKER
  let strikes = 3, bells = 0, ph = 0, last = 0, busy = false, sraf; const needle = $("#powerNeedle");
  function swing(t) { const dt = last ? t - last : 16; last = t; ph += dt * (0.0021 + (3 - strikes) * .0006); const v = (Math.sin(ph) + 1) / 2; needle.style.left = (v * 100) + "%"; needle.dataset.v = v; sraf = requestAnimationFrame(swing); }
  whenVisible($("#strikerGame"), () => { if (!sraf) { last = 0; sraf = requestAnimationFrame(swing); } }, () => { cancelAnimationFrame(sraf); sraf = 0; });
  function reset() { strikes = 3; bells = 0; $("#strLeft").textContent = 3; $("#strBells").textContent = 0; $("#strMsg").textContent = ""; $("#puck").style.bottom = "2%"; }
  $("#strReset").addEventListener("click", reset);
  $("#strike").addEventListener("click", () => {
    if (busy || strikes <= 0) return; busy = true; strikes--; $("#strLeft").textContent = strikes;
    const v = +needle.dataset.v || 0, hit = v >= .92, puck = $("#puck");
    puck.style.transition = "bottom .45s cubic-bezier(.2,.9,.3,1)"; puck.style.bottom = (hit ? 88 : 4 + v * 78) + "%";
    setTimeout(() => {
      if (hit) { bells++; $("#strBells").textContent = bells; $("#bell").classList.remove("ring"); void $("#bell").offsetWidth; $("#bell").classList.add("ring"); }
      $("#strMsg").innerHTML = hit ? "DING! +20 🍌" : `${Math.round(v * 100)}% power. ${v > .8 ? "So close." : "Harder!"}`;
      puck.style.transition = "bottom .6s ease-in"; puck.style.bottom = "2%";
      setTimeout(() => { busy = false; if (strikes <= 0) $("#strMsg").innerHTML = `Done: ${bells} bell${bells === 1 ? "" : "s"} = <b style="color:var(--gold)">${bells * 20} 🍌</b> in the headset.`; }, 620);
    }, 480);
  });
})();

/* ------------------------------------------------------------------ 08 cosmetics + wishlist + planner */
const SEASON_END = new Date("2027-03-01T00:00:00Z");
const COS = [  // [id, name, slot, price, desc, kind, season] - newest first, from the game's catalog
  ["PrizeBear", "PRIZE BEAR", "Body", 0, "A huge prize teddy that hugs your back. It watches whoever is behind you.", "EW"],
  ["JesterHat", "JESTER HAT", "Head", 1300, "Three floppy points with gold bells. They bounce when you move.", "BN"],
  ["PopcornHat", "POPCORN HAT", "Head", 700, "A striped popcorn bucket, worn as a hat, still full.", "BN"],
  ["ClownNose", "CLOWN NOSE", "Face", 250, "Honk.", "BN"],
  ["CrystalCrown", "CRYSTAL CROWN", "Head", 0, "Silver, set with every crystal in the caves, and a prismatic one at the front. Shards orbit above it.", "EW"],
  ["GrinnerMask", "GRINNER MASK", "Face", 0, "Its blank grey face, the hollow eyes and that grin. Proof you got out.", "EW"],
  ["MinerHelmet", "MINER HELMET", "Head", 1200, "A dented hard hat with a REAL working headlamp. Lights up the caves, the Backrooms and the carnival.", "BN"],
  ["PoolFloatie", "POOL FLOATIE", "Body", 900, "A rubber-duck swim ring. The duck's head wobbles. It does not help you swim. At all.", "BN"],
  ["DiveMask", "DIVING MASK", "Face", 1500, "A rubber dive mask with a snorkel and a glowing rebreather. Breathe under water in the caves. Sold at the camp's DIVE SHOP.", "BN"],
  ["LucidCrown", "LUCID CROWN", "Head", 50, "The highest clearance there is. A crown of dream crystal with an open eye.", "LV"],
  ["StarCape", "STARLIGHT CAPE", "Body", 30, "A cape cut from the night sky. The stars on it drift.", "LV"],
  ["OrbitMoons", "ORBIT MOONS", "Head", 15, "Three little moons that circle your head forever.", "LV"],
  ["DreamVisor", "DREAM VISOR", "Face", 5, "A glowing researcher's visor. Proof you've done the work.", "LV"],
  ["AuroraHalo", "AURORA HALO", "Head", 400, "Northern lights rippling round a ring above your head.", "MS", "winter"],
  ["YetiHood", "YETI CAP", "Head", 300, "Shaggy, horned and very warm. Smells faintly of snow.", "MS", "winter"],
  ["IceWings", "ICE WINGS", "Body", 2500, "Wings of glowing ice shards. They flap like the real thing.", "BN", "winter"],
  ["IcicleCrown", "ICICLE CROWN", "Head", 1400, "A frosted crown of icicles with snowflakes circling above.", "BN", "winter"],
  ["PenguinPal", "PENGUIN PAL", "Body", 1100, "A tiny penguin in a scarf rides on your backpack.", "BN", "winter"],
  ["SnowGoggles", "SNOW GOGGLES", "Face", 700, "Wrap-around ski goggles with a sunset mirror lens.", "BN", "winter"],
  ["Earmuffs", "EARMUFFS", "Head", 450, "Lilac fluff for cold ears. Blocks out zero monsters.", "BN", "winter"],
  ["FrostBeanie", "FROST BEANIE", "Head", 350, "A striped knit beanie with a snowflake band and a big pom.", "BN", "winter"],
  ["AngelWings", "ANGEL WINGS", "Body", 2000, "Feathered wings that flap faster the faster you move.", "BN"],
  ["SpaceHelmet", "SPACE HELMET", "Head", 1500, "Standard issue for Somnus researchers. Breathe easy.", "BN"],
  ["Jellyfish", "JELLYFISH", "Head", 1200, "A glowing jelly bell. The tentacles drift behind you.", "BN"],
  ["RainCloud", "RAIN CLOUD", "Head", 1000, "Your own little cloud. It rains on you. Forever.", "BN"],
  ["StarCrown", "STAR CROWN", "Head", 900, "Five gold stars, and tiny ones circling above.", "BN"],
  ["Halo", "HALO", "Head", 800, "A floating gold ring with sparkles going round it.", "BN"],
  ["StarBalloon", "STAR BALLOON", "Body", 700, "A foil star balloon tied to your backpack.", "BN"],
  ["GlowShroom", "GLOW SHROOM", "Head", 600, "A speckled mushroom cap with glowing gills.", "BN"],
  ["SleepMask", "SLEEP MASK", "Face", 450, "Satin, with the eyes stitched shut. Sweet dreams.", "BN"],
  ["MothAntennae", "MOTH ANTENNAE", "Head", 400, "Feathery antennae that bounce when you move.", "BN"],
  ["Nightcap", "NIGHTCAP", "Head", 300, "A striped knitted nightcap with a floppy pom-pom.", "BN"]
].map((a, i) => ({ id: a[0], n: a[1], slot: a[2], p: a[3], d: a[4], kind: a[5], season: a[6], order: i }));
const PHOTOS = new Set(["PrizeBear", "JesterHat", "PopcornHat", "ClownNose", "CrystalCrown", "GrinnerMask", "MinerHelmet", "PoolFloatie"]);
const EARN = { PrizeBear: "FIND ALL 10 GOLDEN TICKETS", CrystalCrown: "MINE A PRISMATIC CRYSTAL", GrinnerMask: "ESCAPE THE BACKROOMS" };
const GLYPH = {
  Head: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path d="M10 44 L14 18 L26 32 L32 12 L38 32 L50 18 L54 44 Z"/><path d="M10 52h44"/></svg>',
  Face: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3"><path d="M6 26c0-6 8-8 26-8s26 2 26 8c0 10-8 18-14 18-6 0-8-6-12-6s-6 6-12 6C14 44 6 36 6 26Z"/><circle cx="20" cy="28" r="4"/><circle cx="44" cy="28" r="4"/></svg>',
  Body: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path d="M32 14 C22 4 6 8 4 22 C14 20 20 26 22 36 C26 28 30 24 32 24 C34 24 38 28 42 36 C44 26 50 20 60 22 C58 8 42 4 32 14Z"/><path d="M32 24v30"/></svg>'
};
const KIND = { BN: ["#3d2d5e", "rgba(201,166,255,.7)"], MS: ["#123a4a", "rgba(123,227,255,.8)"], EW: ["#4a3a12", "rgba(255,211,107,.85)"], LV: ["#4a1a33", "rgba(255,123,167,.8)"], winter: ["#173450", "rgba(180,230,255,.85)"] };
(function cosmetics() {
  const grid = $("#cosGrid"); let slot = "all", kind = "all", sort = "new", q = ""; const wish = new Set(store.get("wish", []));
  const seasonOn = Date.now() < SEASON_END.getTime();
  function priceTag(c) {
    if (c.kind === "EW") return `<span class="tag gold">EARNED</span>`;
    if (c.kind === "LV") return `<span class="tag pink">CLEARANCE ${c.p}</span>`;
    return `<b style="color:${c.kind === "MS" ? "var(--cyan)" : "var(--gold)"}">${fmt(c.p)} ${c.kind === "MS" ? "💎" : "🍌"}</b>`;
  }
  function render() {
    let list = COS.filter(c => (slot === "all" || c.slot === slot) && (kind === "all" || (kind === "season" ? !!c.season : c.kind === kind)) && (!q || (c.n + " " + c.d).toLowerCase().includes(q)));
    const val = c => c.kind === "EW" || c.kind === "LV" ? 1e9 : c.kind === "MS" ? c.p * 10 : c.p;
    list.sort(sort === "lo" ? (a, b) => val(a) - val(b) : sort === "hi" ? (a, b) => val(b) - val(a) : sort === "az" ? (a, b) => a.n.localeCompare(b.n) : (a, b) => a.order - b.order);
    grid.innerHTML = "";
    if (!list.length) grid.innerHTML = `<p class="muted">Nothing matches. Try another filter.</p>`;
    list.forEach(c => {
      const tint = KIND[c.season ? "winter" : c.kind];
      const ribbon = c.season ? `<span class="tag ribbon" style="background:rgba(11,8,20,.8);color:#bfe9ff">${seasonOn ? "LIMITED // FROSTBOUND" : "SEASON OVER"}</span>`
        : c.order < 4 ? `<span class="tag ribbon gold" style="background:rgba(11,8,20,.8)">UPDATE 7</span>` : c.order < 8 ? `<span class="tag ribbon cyan" style="background:rgba(11,8,20,.8)">UPDATE 6</span>` : "";
      const art = PHOTOS.has(c.id) ? `<img src="img/cos/${c.id}.jpg" alt="${c.n} on a mannequin" loading="lazy">` : `<span style="color:${tint[1]}">${GLYPH[c.slot]}</span>`;
      const how = EARN[c.id] ? `<div class="tag gold" style="align-self:flex-start">${EARN[c.id]}</div>` : c.kind === "LV" ? `<div class="tag pink" style="align-self:flex-start">REACH LV ${c.p}</div>` : "";
      const card = el("article", { class: "cos", "data-search": c.n + " cosmetic " + c.slot, id: "cos-" + c.id },
        `<div class="art" style="--tint:${tint[0]};--tint2:${tint[1]}">${ribbon}${art}</div><div class="body"><span class="tag" style="align-self:flex-start">${c.slot.toUpperCase()}</span><div class="name">${c.n}</div><div class="desc">${c.d}</div>${how}
         <div class="price">${priceTag(c)}${c.kind === "BN" || c.kind === "MS" ? `<button class="wish ${wish.has(c.id) ? "on" : ""}" aria-pressed="${wish.has(c.id)}" aria-label="Wishlist ${c.n}">♥</button>` : ""}</div></div>`);
      const w = $(".wish", card); w && w.addEventListener("click", () => { wish.has(c.id) ? wish.delete(c.id) : wish.add(c.id); w.classList.toggle("on"); w.setAttribute("aria-pressed", wish.has(c.id)); saveWish(); });
      grid.appendChild(card);
    });
  }
  function saveWish() {
    store.set("wish", [...wish]); const items = COS.filter(c => wish.has(c.id));
    const bn = items.filter(c => c.kind === "BN").reduce((s, c) => s + c.p, 0), ms = items.filter(c => c.kind === "MS").reduce((s, c) => s + c.p, 0);
    $("#wishN").textContent = items.length; $("#wishBN").textContent = fmt(bn) + " 🍌"; $("#wishMS").textContent = fmt(ms) + " 💎";
    if (items.length) { $("#planTarget").value = bn; plan(); }
  }
  $$("#slotSeg button").forEach(b => b.addEventListener("click", () => { slot = b.dataset.v; $$("#slotSeg button").forEach(x => x.classList.toggle("on", x === b)); render(); }));
  $$("#kindSeg button").forEach(b => b.addEventListener("click", () => { kind = b.dataset.v; $$("#kindSeg button").forEach(x => x.classList.toggle("on", x === b)); render(); }));
  $("#cosSort").addEventListener("change", e => { sort = e.target.value; render(); });
  $("#cosQ").addEventListener("input", e => { q = e.target.value.trim().toLowerCase(); render(); });
  // planner
  const SRC = [
    { id: "gift", n: "Claim the daily gift", v: 300, note: "250 every 20 hours" }, { id: "mine", n: "Max out the caves", v: 1200, note: "1,200 a day cap" },
    { id: "mid", n: "Max out the midway games", v: 1200, note: "1,200 a day cap" }, { id: "esc", n: "Escape the Backrooms", v: 400, note: "first escape each day" },
    { id: "rounds", n: "Play 10 game rounds", v: 1000, note: "roughly 100 a round, depending on the mode and how you do" }];
  const on = store.get("plan", { gift: true, mine: true });
  SRC.forEach(s => { const lab = el("label", { class: "check" }); const cb = el("input", { type: "checkbox" }); cb.checked = !!on[s.id];
    cb.addEventListener("change", () => { on[s.id] = cb.checked; store.set("plan", on); plan(); });
    lab.append(cb, el("span", {}, `${s.n} <span class="muted" style="font-size:13px">≈ ${fmt(s.v)}/day · ${s.note}</span>`)); $("#planSources").appendChild(lab); });
  function plan() {
    const target = Math.max(0, +$("#planTarget").value || 0), per = SRC.filter(s => on[s.id]).reduce((a, s) => a + s.v, 0);
    if (!target) { $("#planOut").textContent = "Pick something!"; $("#planNote").textContent = ""; return; }
    if (!per) { $("#planOut").textContent = "∞ days"; $("#planNote").textContent = "Tick at least one thing you'll do each day."; return; }
    const d = target / per; $("#planOut").textContent = d < 1 ? "Today!" : "~" + Math.ceil(d) + " day" + (Math.ceil(d) === 1 ? "" : "s");
    $("#planNote").innerHTML = `${fmt(target)} bananas at about ${fmt(per)} a day. First time playing? The welcome gift is 1,000 on its own, and all ten golden tickets add 750.`;
  }
  $("#planTarget").addEventListener("input", plan);
  render(); saveWish(); plan();
})();

/* ------------------------------------------------------------------ 09 levels + quests */
(function levels() {
  const UN = [[5, "DREAM VISOR"], [15, "ORBIT MOONS"], [30, "STARLIGHT CAPE"], [50, "LUCID CROWN"]];
  $("#unlocks").innerHTML = UN.map(u => `<div class="unlock" data-l="${u[0]}"><small>LV ${u[0]}</small><b>${u[1]}</b></div>`).join("");
  function paint() {
    const n = +$("#lvl").value, xp = 50 * n * (n - 1), next = 100 * n;
    let bn = 0; for (let l = 2; l <= n; l++) bn += 100 + 20 * l;
    $("#lvlBig").textContent = n; $("#lvlXp").innerHTML = `Reached at <b>${fmt(xp)} XP</b>${n < 50 ? `<br>Next level: <b>${fmt(next)} XP</b> more, and it pays <b style="color:var(--gold)">${fmt(100 + 20 * (n + 1))} 🍌</b>${(n + 1) % 5 === 0 ? " + 25 💎" : ""}` : "<br><b style='color:var(--gold)'>Max clearance.</b>"}`;
    $("#lvlBN").textContent = fmt(bn) + " 🍌"; $("#lvlMS").textContent = fmt(25 * Math.floor(n / 5)) + " 💎";
    $$(".unlock").forEach(u => u.classList.toggle("got", n >= +u.dataset.l));
  }
  $("#lvl").addEventListener("input", paint); paint();
  const Q = { d: ["COLLECT 30 SHARDS", "BANK 10 SHARDS IN LEVEL 0", "PUT 3 SUBJECTS TO SLEEP", "SURVIVE A NIGHTMARE ROUND", "FINISH THE DREAM RUN UNDER 1:30", "MINE 25 CRYSTALS", "EMPTY A FULL BAG INTO THE CRYSTAL PRESS", "MINE A DREAMHEART CRYSTAL", "ESCAPE THE BACKROOMS", "BONK 30 MOLES", "RING THE BELL TWICE", "FIND A GOLDEN TICKET"],
    w: ["MINE 300 CRYSTALS", "ESCAPE THE BACKROOMS 3 TIMES THIS WEEK", "BONK 250 MOLES THIS WEEK", "FINISH THE DREAM RUN UNDER 0:40"] };
  function qs(k) { $("#questList").innerHTML = Q[k].map(x => `<li class="mono" style="font-size:14px">${x}</li>`).join(""); }
  $$("#questSeg button").forEach(b => b.addEventListener("click", () => { $$("#questSeg button").forEach(x => x.classList.toggle("on", x === b)); qs(b.dataset.v); })); qs("d");
})();

/* ------------------------------------------------------------------ 10 the APES terminal (a practice copy) */
(function terminal() {
  const apes = [{ n: "YOU", self: true, mic: true }, { n: "BANANAKING" }, { n: "dreamer_07" }, { n: "xXgorillaXx" }, { n: "MOTHMAN" }];
  const REASONS = ["HARASSMENT OR HATE", "CHEATING", "BAD NAME", "SOMETHING ELSE"];
  let sel = 0, reporting = false, msg = "PRACTICE MODE. NOTHING HERE IS SENT.";
  function draw() {
    const rows = apes.map((a, i) => { const st = a.self ? (a.mic ? "MIC ON" : "<span class='warn'>MIC OFF</span>") : (a.reported ? "<span class='warn'>REPORTED</span> " : "") + (a.muted ? "<span class='warn'>MUTED</span>" : "");
      const line = `${i}  ${a.n.padEnd(12, " ")} ${st}`; return i === sel ? `<span class="sel">${line}</span>` : line; }).join("\n");
    const help = reporting ? `<span class="warn">REPORT ${apes[sel].n}: WHY?</span>\n${REASONS.map((r, i) => `[${i + 1}] ${r}`).join("\n")}\n[0] CANCEL` : `<span class="dim">[0-9] PICK   [M] MUTE   [R] REPORT</span>`;
    $("#term").innerHTML = `<pre style="margin:0;font:inherit;white-space:pre-wrap">SOMNUS OS // <b>APES</b>   ROOM: K7Q2   APES: ${apes.length}\n────────────────────────────────\n${rows}\n────────────────────────────────\n${help}\n\n&gt; ${msg}</pre>`;
  }
  function key(k) {
    if (reporting) {
      if (k === "0") { reporting = false; msg = "REPORT CANCELLED"; }
      else if (/[1-4]/.test(k)) { const a = apes[sel]; a.reported = true; reporting = false; msg = `THANKS. ${a.n} REPORTED: ${REASONS[+k - 1]}.`; if (k === "1") { a.muted = true; msg += " ALSO MUTED."; } }
      draw(); return;
    }
    if (/[0-9]/.test(k)) { if (+k < apes.length) { sel = +k; msg = "SELECTED " + apes[sel].n; } else msg = "NOBODY IN SLOT " + k; }
    else if (k === "M") { const a = apes[sel]; if (a.self) { a.mic = !a.mic; msg = a.mic ? "YOUR MIC IS ON" : "YOUR MIC IS OFF"; } else { a.muted = !a.muted; msg = (a.muted ? "MUTED " : "UNMUTED ") + a.n; } }
    else if (k === "R") { if (apes[sel].self) msg = "YOU CAN'T REPORT YOURSELF"; else { reporting = true; msg = "PICK A REASON"; } }
    draw();
  }
  ["0", "1", "2", "3", "4", "M", "R"].forEach(k => $("#keys").appendChild(el("button", { onclick: () => key(k), "aria-label": "Key " + k }, k)));
  draw();
})();

/* ------------------------------------------------------------------ 11 FAQ */
const FAQ = [
  ["What is LIMINAL?", "A multiplayer VR game for Meta Quest where you move like an ape, using only your arms. You're a test subject at the Somnus Institute, a sleep lab where the dreams are leaking out. It's in early access, so it changes fast."],
  ["Which headsets can play it?", "Meta Quest 2, Quest Pro, Quest 3 and Quest 3S. The original Quest isn't supported. You need an internet connection."],
  ["How do I get it?", "LIMINAL is coming to the Meta Horizon Store. Join the Discord to hear the moment it's out."],
  ["Does it cost anything?", "LIMINAL is planned as a free game. Bananas and Moonstones are both earned in-game. Buying Moonstones with real money isn't switched on yet."],
  ["Can I play solo?", "Yes. Shard Rush, the Dream Run, the Crystal Caverns, the Midnight Carnival and the Backrooms all work alone. Sleepwalkers needs at least two players."],
  ["How do I play with my friends?", "Everyone types the same code on the terminal's ROOM tab. Then take any gate together and you'll all land in the same game."],
  ["Why didn't I get any bananas?", "The server has limits so nobody can cheat: at most 2,500 an hour overall, and 1,200 a day each from the caves and the midway games. It also refuses results that are faster than humanly possible."],
  ["What happens to FROSTBOUND items when winter ends?", "They leave the shop when the season ends (1 March 2027). If you own one, you keep it forever."],
  ["Does it make people motion sick?", "Comfort is rated Moderate. The ragdoll view follows your body's position but never spins your view. If you're new to VR, play in short sessions."],
  ["I got banned. What now?", "The ban screen shows the reason and how long is left. If you think it's a mistake, email forzacc19@outlook.com."],
  ["Someone's being horrible. What do I do?", "Mute them on the terminal's APES tab (pick them, press M), report them (R then 1–4), or use the Meta button's Report Abuse. See <a href='#safety'>Safety</a>."]
];
$("#faqList").innerHTML = FAQ.map(f => `<details data-search="${f[0]}"><summary>${f[0]}</summary><div>${f[1]}</div></details>`).join("");

/* ------------------------------------------------------------------ search */
(function search() {
  const dlg = $("#searchDlg"), inp = $("#searchIn"), out = $("#searchOut"); let idx = [], sel = 0, hits = [];
  function build() {
    idx = [];
    $$("section.s").forEach(s => idx.push({ t: s.dataset.title, sub: "Section", el: s, k: (s.dataset.title + " " + s.textContent.slice(0, 400)).toLowerCase() }));
    $$("[data-search]").forEach(e => { const h = e.querySelector("h3, summary, .name"); const t = h ? h.textContent.trim() : e.dataset.search;
      const sec = e.closest("section.s"); idx.push({ t, sub: sec ? sec.dataset.title : "", el: e, k: (t + " " + e.dataset.search + " " + e.textContent).toLowerCase() }); });
  }
  function find(q) {
    q = q.trim().toLowerCase(); if (!q) return idx.filter(i => i.sub === "Section");
    const words = q.split(/\s+/);
    return idx.map(i => { let s = 0; for (const w of words) { if (!i.k.includes(w)) return null; if (i.t.toLowerCase().includes(w)) s += 5; s += 1; } if (i.sub === "Section") s -= 2; return { i, s }; })
      .filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 12).map(x => x.i);
  }
  function paint() { hits = find(inp.value); sel = Math.min(sel, Math.max(0, hits.length - 1));
    out.innerHTML = hits.length ? "" : `<li class="muted" style="padding:12px">No results. Try "zip", "tickets" or "grinner".</li>`;
    hits.forEach((h, i) => { const li = el("li"); const b = el("button", { class: i === sel ? "on" : "" }, `${h.t}<small>${h.sub}</small>`); b.addEventListener("click", () => go(h)); li.appendChild(b); out.appendChild(li); }); }
  function go(h) {
    close(); const d = h.el.closest("details"); if (d) d.open = true;
    if (h.el.classList.contains("cos")) { $$("#slotSeg button")[0].click(); $$("#kindSeg button")[0].click(); }
    const target = document.getElementById(h.el.id) || h.el;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); target.classList.remove("flash"); void target.offsetWidth; target.classList.add("flash");
  }
  function open() { build(); dlg.classList.add("open"); inp.value = ""; sel = 0; paint(); setTimeout(() => inp.focus(), 20); }
  function close() { dlg.classList.remove("open"); }
  $("#searchBtn").addEventListener("click", open);
  dlg.addEventListener("click", e => { if (e.target === dlg) close(); });
  inp.addEventListener("input", () => { sel = 0; paint(); });
  inp.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { sel = Math.min(hits.length - 1, sel + 1); paint(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { sel = Math.max(0, sel - 1); paint(); e.preventDefault(); }
    else if (e.key === "Enter" && hits[sel]) go(hits[sel]);
  });
  addEventListener("keydown", e => {
    if (e.key === "Escape") close();
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (!typing && (e.key === "/" || (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)))) { e.preventDefault(); open(); }
  });
})();
})();
