const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = a => [...a].sort(() => Math.random() - .5);
const T = { scene: 380, next: 2200 };          // timings (ms): scene change, reaction time before next question

/* ---------- Teddy illustrations (SVG) ----------
   moods: idle | happy | clap | love | star | sulk | back | pout | angry */
const PAL = {
  brown: { f: "#e6b88c", b: "#fbe6cf", m: "#d99f6c" }, cream: { f: "#f6e8d6", b: "#fffaf2", m: "#ecd2b4" },
  pink: { f: "#f7b5cb", b: "#ffe6ef", m: "#ee98b4" }, lav: { f: "#cfb8ea", b: "#f2eafb", m: "#b99bde" },
  white: { f: "#ffffff", b: "#fff1f4", m: "#f0dfe6" }, peach: { f: "#ffd2b0", b: "#fff0e3", m: "#f3b98f" },
  gray: { f: "#d9dfe8", b: "#f4f6fa", m: "#bcc5d4" }, sheep: { f: "#ffffff", b: "#ffdccf", m: "#e9b8aa" }
};
const GOOD_MOODS = ["smile", "wave", "clap", "hop", "hifiveR", "hifiveL"], BAD_MOODS = ["confused", "pout", "shrug", "sideeye"];
const OUT = 'stroke="#b07a52" stroke-width="2.5" stroke-linejoin="round"', INK = "#5a3a2a", PINK = "#ffc2d4";
const heart = (x, y, s, c = "#ff6f9c") => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -3C-6 -10 -13 0 0 9C13 0 6 -10 0 -3Z" fill="${c}"/>`;
const star = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10L3 -3L10 -3L4.5 2L6.5 9L0 5L-6.5 9L-4.5 2L-10 -3L-3 -3Z" fill="#ffd23f" stroke="#e8a800" stroke-width="1.4" stroke-linejoin="round"/>`;
const FACE = { bear: { x1: 58, x2: 102, y: 77, n: 83 }, bunny: { x1: 62, x2: 98, y: 84, n: 91 }, hamster: { x1: 58, x2: 102, y: 86, n: 93 }, cat: { x1: 60, x2: 100, y: 81, n: 88 }, sheep: { x1: 66, x2: 94, y: 85, n: 92 } };
const TOP = { bear: 34, bunny: 46, hamster: 44, cat: 42, sheep: 40 }, NECK = { bear: 116, bunny: 118, hamster: 128, cat: 118, sheep: 118 };
const ear = (x, y, rx, ry, r, P) => `<g class="ear"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${P.f}" transform="rotate(${r} ${x} ${y})"/><ellipse cx="${x}" cy="${y + 2}" rx="${rx * .45}" ry="${ry * .7}" fill="${PINK}" stroke="none" transform="rotate(${r} ${x} ${y})"/></g>`;
const HEAD = {
  bear: P => `<circle cx="32" cy="42" r="15" fill="${P.f}"/><circle cx="128" cy="42" r="15" fill="${P.f}"/><circle cx="32" cy="42" r="7" fill="${PINK}" stroke="none"/><circle cx="128" cy="42" r="7" fill="${PINK}" stroke="none"/><ellipse cx="80" cy="76" rx="52" ry="44" fill="${P.f}"/><ellipse cx="80" cy="90" rx="17" ry="12" fill="${P.b}" stroke="none"/>`,
  bunny: (P, fl) => ear(56, 30, 12, 30, -8, P) + (fl ? ear(118, 52, 12, 27, 62, P) : ear(104, 30, 12, 30, 8, P)) + `<ellipse cx="80" cy="84" rx="46" ry="40" fill="${P.f}"/><ellipse cx="80" cy="96" rx="14" ry="9" fill="${P.b}" stroke="none"/>`,
  hamster: P => ear(36, 52, 12, 12, 0, P) + ear(124, 52, 12, 12, 0, P) + `<ellipse cx="80" cy="88" rx="56" ry="46" fill="${P.f}"/><path d="M56 54q24-14 48 0q-4 17-24 17q-20 0-24-17z" fill="${P.m}" stroke="none"/><ellipse cx="80" cy="99" rx="14" ry="9" fill="${P.b}" stroke="none"/>`,
  cat: P => `<path d="M34 64L38 22L70 44Z" fill="${P.f}"/><path d="M126 64L122 22L90 44Z" fill="${P.f}"/><path d="M40 54L42 32L58 44Z" fill="${PINK}" stroke="none"/><path d="M120 54L118 32L102 44Z" fill="${PINK}" stroke="none"/><ellipse cx="80" cy="82" rx="50" ry="42" fill="${P.f}"/><ellipse cx="80" cy="95" rx="15" ry="10" fill="${P.b}" stroke="none"/><path d="M80 44v9M68 46l2 8M92 46l-2 8" stroke="${P.m}" stroke-width="3" stroke-linecap="round" fill="none"/>`,
  sheep: P => `<ellipse cx="38" cy="88" rx="15" ry="8" fill="${P.m}" transform="rotate(-25 38 88)"/><ellipse cx="122" cy="88" rx="15" ry="8" fill="${P.m}" transform="rotate(25 122 88)"/><ellipse cx="80" cy="88" rx="34" ry="32" fill="${P.b}"/>` + [[56, 52], [80, 44], [104, 52], [46, 68], [114, 68]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#fff"/>`).join("")
};
/* A critter = species (bear, bunny, hamster, cat, sheep) + palette + accessories + outfit + eye style + mood. */
function critter({ sp = "bear", fur = "brown", mood = "idle", acc = "", outfit = "none", oc = "#9ad0f5", eyes = "dot", fl = 0, dir = 1, cls = "" } = {}) {
  const P = PAL[fur], m = mood, g = FACE[sp], ty = TOP[sp], ny = NECK[sp], af = sp == "sheep" ? P.b : P.f, dy = sp == "hamster" ? 16 : 0;
  const { x1, x2, y, n } = g, my = n + 3;
  const L = (d, w = 2.4) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`;
  /* arms */
  const arm = (x, y0, r, rx, ry, c) => `<g class="${c}"><ellipse cx="${x}" cy="${y0 + dy}" rx="${rx}" ry="${ry}" fill="${af}" transform="rotate(${r} ${x} ${y0 + dy})"/></g>`;
  const down = [arm(47, 124, 20, 9, 15, "arm-l"), arm(113, 124, -20, 9, 15, "arm-r")];
  const A = {
    wave: [down[0], arm(124, 102, 35, 9, 15, "arm-r")], clap: [arm(62, 120, 75, 9, 15, "arm-l"), arm(98, 120, -75, 9, 15, "arm-r")],
    hop: [arm(36, 104, -35, 9, 15, "arm-l"), arm(124, 104, 35, 9, 15, "arm-r")], hifiveR: [down[0], arm(130, 108, 62, 9, 15, "arm-r")],
    hifiveL: [arm(30, 108, -62, 9, 15, "arm-l"), down[1]], confused: [down[0], arm(100, 112, -48, 9, 15, "arm-r")],
    shrug: [arm(32, 118, -60, 9, 15, "arm-l"), arm(128, 118, 60, 9, 15, "arm-r")],
    sideeye: [arm(80, 126, -8, 27, 8, "arm-l"), arm(80, 121, 8, 27, 8, "arm-r")]
  };
  const arms = (A[m] || down).join("");
  /* face */
  const lid = (cx, cy) => st => "";
  const dot = (x, dx = 0, dy2 = 0) => {
    const r = eyes == "sparkle" ? 5.2 : 4.5, cx = x + dx, cy = y + dy2;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${INK}"/><circle cx="${cx + 1.6}" cy="${cy - 1.7}" r="1.6" fill="#fff"/>` +
      (eyes == "sparkle" ? `<circle cx="${cx - 1.8}" cy="${cy + 1.8}" r="1" fill="#fff"/>` : "") +
      (eyes == "lash" ? L(`M${cx - 6} ${cy - 4}l-3-3M${cx + 6} ${cy - 4}l3-3`, 1.8) : "") +
      (eyes == "sleepy" ? `<path d="M${cx - 6} ${cy - 6}h12v5h-12z" fill="${P.f}" stroke="none"/>` + L(`M${cx - 6} ${cy - 1}h12`, 2.6) : "");
  };
  const happy = L(`M${x1 - 6} ${y + 2}q6-9 12 0M${x2 - 6} ${y + 2}q6-9 12 0`, 3);
  const smile = L(`M80 ${n + 2}v3M73 ${my + 2}q3.5 4 7 0q3.5 4 7 0`, 2.2);
  const open = L(`M80 ${n + 2}v2`, 2.2) + `<path d="M74 ${my + 2}q6 11 12 0z" fill="#ff8aa8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
  const F = {
    idle: [dot(x1) + dot(x2), smile], wave: [dot(x1) + dot(x2), smile], smile: [happy, smile],
    clap: [happy, open], hop: [happy, open], hifiveR: [happy, open], hifiveL: [happy, open],
    confused: [dot(x1) + dot(x2), L(`M${x1 - 6} ${y - 11}q6-5 12-1M${x2 - 6} ${y - 8}l12-3`, 2.2) + L(`M72 ${my + 3}q4-4 8 0q4 4 8 0`, 2.2)],
    pout: [dot(x1, -2, -2) + dot(x2, -2, -2), L(`M${x1 - 6} ${y - 8}l12 2M${x2 - 6} ${y - 6}l12-2`, 2) + `<ellipse cx="80" cy="${my + 4}" rx="3.2" ry="2.6" fill="#ff9bb0" stroke="${INK}" stroke-width="1.6"/>`],
    shrug: [L(`M${x1 - 6} ${y}h12M${x2 - 6} ${y}h12`, 3), L(`M${x1 - 6} ${y - 9}q6-4 12 0M${x2 - 6} ${y - 9}q6-4 12 0`, 2.2) + L(`M74 ${my + 3}q3-3 6 0t6 0`, 2.2)],
    sideeye: [[x1, x2].map(x => `<ellipse cx="${x}" cy="${y}" rx="6.2" ry="5" fill="#fff" stroke="${INK}" stroke-width="1.5"/><circle cx="${x + dir * 2.8}" cy="${y + .5}" r="3.2" fill="${INK}"/>`).join("") + L(`M${x1 - 7} ${y - 4}h14M${x2 - 7} ${y - 4}h14`, 2.4), L(`M75 ${my + 3}h10`, 2.2)]
  };
  const [E, R] = F[m] || F.idle;
  const nose = sp == "cat" ? `<path d="M75 ${n - 2}h10l-5 6z" fill="#ff9bb0" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>` : `<ellipse cx="80" cy="${n}" rx="${sp == "sheep" ? 4.5 : 5.5}" ry="${sp == "sheep" ? 3.2 : 3.8}" fill="${sp == "sheep" ? "#e98aa4" : INK}"/>`;
  const whisk = sp == "cat" ? `<path d="M30 86h16M32 94l14-3M130 86h-16M128 94l-14-3" stroke="${INK}" stroke-width="1.3" opacity=".5" fill="none"/>` : "";
  const pc = m == "pout" ? 13 : 9, cx1 = x1 - 17, cx2 = x2 + 17;
  const cheeks = `<ellipse cx="${cx1}" cy="${n + 8}" rx="${pc}" ry="6" fill="#ffa3bd" opacity=".6"/><ellipse cx="${cx2}" cy="${n + 8}" rx="${pc}" ry="6" fill="#ffa3bd" opacity=".6"/>`;
  /* accessories (comma separated) */
  const ACC = {
    bow: `<path d="M80 ${ty}L63 ${ty - 10}V${ty + 10}ZM80 ${ty}L97 ${ty - 10}V${ty + 10}Z" fill="#ff9ebb" ${OUT}/><circle cx="80" cy="${ty}" r="4.5" fill="#ff6f9c"/>`,
    party: `<path d="M64 ${ty + 6}L96 ${ty + 6}L80 ${ty - 23}Z" fill="#cdb4db" ${OUT}/><circle cx="80" cy="${ty - 22}" r="5" fill="${PINK}"/>`,
    beanie: `<path d="M55 ${ty + 6}q25-38 50 0z" fill="${oc}" ${OUT}/><rect x="52" y="${ty + 3}" width="56" height="9" rx="4.5" fill="#fff" ${OUT}/><circle cx="80" cy="${ty - 15}" r="6" fill="#fff" ${OUT}/>`,
    tophat: `<rect x="64" y="${ty - 20}" width="32" height="24" rx="4" fill="${oc}" ${OUT}/><rect x="64" y="${ty - 4}" width="32" height="6" fill="${PINK}" stroke="none"/><ellipse cx="80" cy="${ty + 4}" rx="24" ry="5" fill="${oc}" ${OUT}/>`,
    flower: [0, 72, 144, 216, 288].map(a => `<circle cx="${110 + 7 * Math.cos(a * Math.PI / 180)}" cy="${ty + 3 + 7 * Math.sin(a * Math.PI / 180)}" r="5" fill="#fff" stroke="#ffb3c8" stroke-width="1.5"/>`).join("") + `<circle cx="110" cy="${ty + 3}" r="3.8" fill="#ffd23f"/>`,
    glasses: `<g fill="none" stroke="${INK}" stroke-width="2"><circle cx="${x1}" cy="${y}" r="9.5"/><circle cx="${x2}" cy="${y}" r="9.5"/><path d="M${x1 + 9.5} ${y}h${x2 - x1 - 19}"/></g>`
  };
  /* outfit */
  const bd = sp == "hamster" ? { cy: 140, rx: 36, ry: 22 } : { cy: 128, rx: 33, ry: 28 };
  const sweater = outfit == "sweater" && sp != "sheep" ? `<ellipse cx="80" cy="${bd.cy}" rx="${bd.rx}" ry="${bd.ry}" fill="${oc}"/><path d="M${80 - bd.rx + 4} ${bd.cy - 5}q${bd.rx - 4} 8 ${2 * bd.rx - 8} 0M${80 - bd.rx + 2} ${bd.cy + 8}q${bd.rx - 2} 8 ${2 * bd.rx - 4} 0" stroke="#fff" stroke-width="4" opacity=".7" fill="none" stroke-linecap="round"/>` : "";
  const wear = outfit == "scarf" ? `<path d="M52 ${ny}q28 16 56 0l3 11q-31 15-62 0z" fill="${oc}" ${OUT}/><path d="M94 ${ny + 10}l8 22l-13-2z" fill="${oc}" ${OUT}/>`
    : outfit == "bowtie" ? `<path d="M80 ${ny + 6}L65 ${ny - 2}V${ny + 14}ZM80 ${ny + 6}L95 ${ny - 2}V${ny + 14}Z" fill="${oc}" ${OUT}/><circle cx="80" cy="${ny + 6}" r="4" fill="${oc}" ${OUT}/>` : "";
  /* body */
  const body = sp == "sheep"
    ? `<ellipse cx="62" cy="155" rx="8" ry="7" fill="${P.m}"/><ellipse cx="98" cy="155" rx="8" ry="7" fill="${P.m}"/>` + [[54, 128, 22], [106, 128, 22], [80, 134, 26], [66, 112, 20], [94, 112, 20]].map(([x, yy, r]) => `<circle cx="${x}" cy="${yy}" r="${r}" fill="#fff"/>`).join("")
    : (sp == "hamster"
      ? `<ellipse cx="60" cy="157" rx="11" ry="6" fill="${P.f}"/><ellipse cx="100" cy="157" rx="11" ry="6" fill="${P.f}"/><ellipse cx="80" cy="140" rx="36" ry="22" fill="${P.f}"/>${outfit == "sweater" ? "" : `<ellipse cx="80" cy="145" rx="20" ry="13" fill="${P.b}" stroke="none"/>`}`
      : `<ellipse cx="58" cy="154" rx="14" ry="8" fill="${P.f}"/><ellipse cx="102" cy="154" rx="14" ry="8" fill="${P.f}"/><ellipse cx="80" cy="128" rx="33" ry="28" fill="${P.f}"/>${outfit == "sweater" ? "" : `<ellipse cx="80" cy="133" rx="19" ry="17" fill="${P.b}" stroke="none"/>`}`);
  const tail = sp == "cat" ? `<g class="tail"><path d="M108 142q30-2 24-32" fill="none" stroke="#b07a52" stroke-width="13" stroke-linecap="round"/><path d="M108 142q30-2 24-32" fill="none" stroke="${P.f}" stroke-width="8" stroke-linecap="round"/></g>` : "";
  /* effects */
  const fx = { smile: `<g class="fx-h">${heart(18, 56, .8)}${heart(144, 46, .6)}</g>`, clap: `<g class="fx-s">${star(14, 44, .7)}${star(146, 52, .6)}</g>`, hop: `<g class="fx-s">${star(146, 36, .7)}</g>`,
    hifiveR: `<g class="fx-s">${star(150, 90, .6)}</g>`, hifiveL: `<g class="fx-s">${star(10, 90, .6)}</g>`,
    confused: `<text class="fx-q" x="118" y="30" font-size="26" font-weight="700" fill="#b79adf" font-family="Fredoka,sans-serif">?</text>`,
    sideeye: `<path class="fx-d" d="M128 52q-5 9 0 13q5-4 0-13z" fill="#a0c4ff"/>` }[m] || "";
  const tilt = m == "confused" ? ' transform="rotate(8 80 110)"' : "";
  return `<svg class="teddy sp-${sp} m-${m} ${cls}" viewBox="0 0 160 164" aria-hidden="true"><g ${OUT}>${tail}${body}${sweater}${arms}</g>
<g${tilt}><g ${OUT}>${HEAD[sp](P, fl)}</g>${cheeks}<g class="look"><g class="eyes">${E}</g></g>${R}${nose}${whisk}${acc.split(",").map(a => ACC[a] || "").join("")}</g>${wear}${fx}</svg>`;
}
const place = (root = document) => root.querySelectorAll("[data-mood]").forEach(el => {
  el.innerHTML = critter({ sp: el.dataset.sp, fur: el.dataset.fur, mood: el.dataset.mood, acc: el.dataset.acc, outfit: el.dataset.outfit, oc: el.dataset.oc, eyes: el.dataset.eyes, fl: +el.dataset.fl || 0, cls: el.dataset.cls }); });

/* ---------- Background decorations ---------- */
(() => {
  const g = ["♥", "★", "✿", "✦"], col = ["#ff9ebb", "#ffd166", "#a0c4ff", "#cdb4db"];
  for (let i = 0; i < 16; i++) {
    const s = document.createElement("i"); s.textContent = g[i % 4];
    s.style.cssText = `left:${(i * 37) % 100}%;top:${(i * 53) % 100}%;color:${col[i % 4]};font-size:${14 + (i * 7) % 18}px;animation-delay:${-i * .7}s`;
    $("#deco").appendChild(s);
  }
})();

/* ---------- Scene manager (intro → quiz → final) ---------- */
let busy = false;
function go(id, back = false) {
  const cur = $(".scene.active"), next = $("#" + id);
  if (busy || !next || cur === next) return;
  busy = true; cur.classList.add("out");
  setTimeout(() => {
    cur.classList.remove("active", "out");
    document.body.classList.toggle("back", back);
    next.classList.add("active"); next.scrollTop = 0;
    (enter[id] || (() => {}))();
    busy = false;
  }, T.scene);
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-go]");
  if (b && !b.disabled) go(b.dataset.go, "back" in b.dataset);
});
function burst(x, y, n = 8, glyphs = ["♥", "★", "✿"]) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span"); s.className = "pop"; s.textContent = glyphs[i % glyphs.length];
    s.style.cssText = `left:${x}px;top:${y}px;color:${["#ff6f9c", "#ffc233", "#7aa7ff"][i % 3]};--dx:${Math.random() * 260 - 130}px;--dy:${-50 - Math.random() * 170}px`;
    document.body.appendChild(s); setTimeout(() => s.remove(), 1100);
  }
}
function rain(n) {
  const g = ["♥", "★", "✿", "✦"], col = ["#ff6f9c", "#ffc233", "#7aa7ff", "#b79adf"];
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span"); s.className = "rain"; s.textContent = g[i % 4];
    s.style.cssText = `left:${Math.random() * 100}%;color:${col[i % 4]};font-size:${14 + Math.random() * 18}px;animation-duration:${3 + Math.random() * 3}s;animation-delay:${Math.random() * 2}s`;
    document.body.appendChild(s); setTimeout(() => s.remove(), 8000);
  }
}
const enter = { quiz: startQuiz, final: showFinal };

/* ---------- Quiz + شطورة counter (one shared score) ---------- */
/* Cast of characters: a different mix, sizes and order on every question. */
const ROSTER = [
  { sp: "bear", fur: "brown", acc: "bow", outfit: "scarf", oc: "#9ad0f5" },
  { sp: "bear", fur: "cream", acc: "beanie", outfit: "sweater", oc: "#ffb3c8", eyes: "sleepy" },
  { sp: "bear", fur: "pink", acc: "flower,glasses", outfit: "bowtie", oc: "#a79be0", eyes: "lash" },
  { sp: "bunny", fur: "white", acc: "bow", outfit: "scarf", oc: "#ffb3c8", eyes: "sparkle" },
  { sp: "bunny", fur: "lav", fl: 1, acc: "tophat", outfit: "bowtie", oc: "#9a86d6" },
  { sp: "bunny", fur: "peach", acc: "flower", outfit: "sweater", oc: "#b9e3c6", eyes: "sleepy" },
  { sp: "hamster", fur: "peach", acc: "flower", eyes: "sparkle" },
  { sp: "hamster", fur: "gray", acc: "party", outfit: "sweater", oc: "#ffd9a0" },
  { sp: "hamster", fur: "cream", acc: "beanie", oc: "#a8d8ff", eyes: "lash" },
  { sp: "cat", fur: "lav", acc: "bow", outfit: "bowtie", oc: "#ff9ebb", eyes: "sparkle" },
  { sp: "cat", fur: "gray", acc: "flower", outfit: "scarf", oc: "#ffe08a", eyes: "sleepy" },
  { sp: "sheep", fur: "sheep", acc: "bow", outfit: "scarf", oc: "#a8e0c5" },
  { sp: "sheep", fur: "sheep", acc: "flower", outfit: "bowtie", oc: "#ffb3c8", eyes: "sparkle" }
];
function pickCast(n) {
  const pool = shuffle(ROSTER), out = [], sz = shuffle([.82, 1, 1.16]);
  pool.forEach(p => { if (out.length < n && !out.some(o => o.sp === p.sp)) out.push(p); });
  pool.forEach(p => { if (out.length < n && !out.includes(p)) out.push(p); });
  return out.map((p, i) => ({ p, s: sz[i % 3], d: -(Math.random() * 6).toFixed(1) }));
}
let cast = [], shelf = [];
const dirOf = i => i === 0 ? 1 : i === 2 ? -1 : (Math.random() < .5 ? 1 : -1);
const drawStage = moods => $("#stage").innerHTML = cast.map((c, i) =>
  `<div class="pal" style="--s:${c.s};--d:${c.d}s">${critter({ ...c.p, mood: moods[i], dir: dirOf(i) })}</div>`).join("");
const drawShelf = mood => $("#shelf").innerHTML = shelf.map(c =>
  `<div class="pal tiny" style="--s:${c.s};--d:${c.d}s">${critter({ ...c.p, mood })}</div>`).join("");
function reactMoods(ok) {                                  // gentle reactions; correct answers can include a high-five pair
  if (!ok) return shuffle(BAD_MOODS).slice(0, 3);
  const solo = ["smile", "wave", "clap", "hop"];
  if (Math.random() < .6) {
    const k = Math.random() < .5 ? 0 : 1, a = ["x", "x", "x"]; a[k] = "hifiveR"; a[k + 1] = "hifiveL";
    a[a.indexOf("x")] = shuffle(solo)[0]; return a;
  }
  return shuffle(solo).slice(0, 3);
}
let qs, qi, score, locked, lastMsg = "";
const pickMsg = list => { const m = shuffle(list.filter(x => x !== lastMsg))[0]; return lastMsg = m; };

function startQuiz() {
  qs = [...QUIZ.map(x => ({ q: x.q, opts: shuffle(x.a.map((t, k) => ({ t, ok: k === 0 }))) })),
    ...TF_QUIZ.map(x => ({ q: x.q, tf: true, opts: [{ t: "True", ok: x.a === true }, { t: "False", ok: x.a === false }] }))];
  qi = 0; score = 0; locked = false; lastMsg = "";
  $("#quizBody").innerHTML = `<div class="qtop"><div class="counter" id="counter"><div class="starnum"><svg viewBox="0 0 100 96" aria-hidden="true"><path d="M50 6L62 34L92 37L69 57L76 88L50 72L24 88L31 57L8 37L38 34Z" fill="#ffd84d" stroke="#e8a000" stroke-width="6" stroke-linejoin="round"/><path d="M50 18L58 38" stroke="#fff6bf" stroke-width="5" stroke-linecap="round"/></svg><b id="cnt">0</b></div><small class="ar">شطورة</small></div></div>
    <div class="stage" id="stage"></div><div class="say" id="say"></div>
    <div class="pbar"><i id="pfill"></i></div><p class="prog" id="prog"></p>
    <div class="qcard" id="qcard"></div><div class="shelf" id="shelf"></div>`;
  place($("#quizBody")); renderQ();
}
function renderQ() {
  const q = qs[qi]; locked = false;
  cast = pickCast(3); shelf = pickCast(3); drawStage(["idle", "idle", "idle"]); drawShelf("idle");
  $("#prog").textContent = `Question ${qi + 1} of ${qs.length}`;
  $("#pfill").style.width = (qi / qs.length * 100) + "%";
  const c = $("#qcard");
  c.innerHTML = `${q.tf ? '<span class="tf-tag">True or False?</span>' : ""}<p class="q">${esc(q.q)}</p><div class="opts${q.tf ? " tf" : ""}">${q.opts.map((o, k) => `<button class="opt" data-k="${k}">${esc(o.t)}</button>`).join("")}</div>`;
  c.className = "qcard enter";
  c.querySelectorAll(".opt").forEach(b => b.onclick = () => pick(b));
}
function pick(b) {
  if (locked) return; locked = true;                         // one submission per question
  const q = qs[qi], ok = q.opts[b.dataset.k].ok, all = [...document.querySelectorAll(".opt")];
  b.classList.add("picked", ok ? "right" : "wrong");
  if (!ok) all.forEach((o, k) => q.opts[k].ok && o.classList.add("right"));
  all.forEach(o => o.classList.add("dim"));
  $("#pfill").style.width = ((qi + 1) / qs.length * 100) + "%";
  const say = $("#say"); say.className = "say";
  if (ok) {
    score++; $("#cnt").textContent = score;                  // counter: +1 only when correct
    const cb = $("#counter"); cb.classList.remove("bump"); void cb.offsetWidth; cb.classList.add("bump");
    const r = cb.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 20, 8);
  }
  drawStage(reactMoods(ok)); drawShelf(ok ? "smile" : shuffle(["confused", "shrug"])[0]);
  say.textContent = pickMsg(ok ? GOOD_MSGS : BAD_MSGS);
  void say.offsetWidth; say.className = "say show " + (ok ? "good" : "bad");
  setTimeout(() => {
    $("#qcard").classList.add("leave");
    setTimeout(() => {
      say.className = "say";
      ++qi < qs.length ? renderQ() : go("final");
    }, 300);
  }, T.next);
}

/* ---------- Final scene ---------- */
function showFinal() {
  const msg = [...RESULTS].reverse().find(r => score >= r.min).msg;
  const crowd = [[3, "hop"], [1, "clap"], [0, "wave"], [6, "smile"], [11, "hop"]]
    .map(([k, mood], i) => critter({ ...ROSTER[k], mood }).replace('class="teddy', `style="--d:${i * .15}s" class="teddy`)).join("");
  $("#finalBody").innerHTML = `<div class="crowd">${crowd}</div><h2>All done!</h2>
    <div class="tally"><div><small>Quiz score</small><b>${score}<em>/${qs.length}</em></b></div>
    <div><small class="ar">شطورة count</small><b>${score}</b></div></div>
    <p class="q">${esc(msg)}</p>
    <div class="paper-card finalmsg">
      <p class="punch seq" style="--d:1.2s">${esc(score > 10 ? FINAL_PASS : FINAL_FAIL)}</p>
    </div>
    <div class="seq" style="--d:2.4s"><button class="btn" id="replay" data-go="quiz" data-back>Play again 🧸</button></div>`;
  rain(26);
  [0, 700, 1500, 4300].forEach(t => setTimeout(() => burst(innerWidth / 2, innerHeight * .45, 22, ["♥", "★", "✿", "✦"]), t));
}
place();
