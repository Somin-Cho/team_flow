/* Team Flow · 성장 캐릭터 '플로(물결 용)'
   프로젝트별 역할 미션으로 성장합니다. 평가 강점은 꾸미기 보상에 연결됩니다. */

const FLO_LEVELS = [
  { n: 1, name: "알", desc: "막 시작했어요", sky: "#f5faf7", halo: "#eef7f2", halo2: "#e9f4ee", sun: "#fbe6c4", glint: "#cfe6d8" },
  { n: 2, name: "아기 용",  desc: "한 걸음씩 걸어요", sky: "#f2f9f6", halo: "#eaf5ef", halo2: "#e3f2ea", sun: "#fbedc4", glint: "#d7edb6" },
  { n: 3, name: "어린 용",  desc: "날개를 펴요", sky: "#eef7f4", halo: "#e6f3ed", halo2: "#ddefe6", sun: "#fdf1c6", glint: "#f0c98a" },
  { n: 4, name: "물결 용",  desc: "아기 용들과 함께 날아올라요", sky: "#f7f9f0", halo: "#f3f4e2", halo2: "#eef0d0", sun: "#f6e0a0", glint: "#f0c98a" },
];

/* ---------- 얼굴 ---------- */
function floFace(cx, ey, my, cheekDx, face = "calm", blink = true) {
  const K = "#17383e";
  const cheeks = `<circle cx="${cx - cheekDx}" cy="${ey + 12}" r="5" fill="#f6b8a8" opacity="0.85"/><circle cx="${cx + cheekDx}" cy="${ey + 12}" r="5" fill="#f6b8a8" opacity="0.85"/>`;
  if (face === "happy") {
    return (
      `<path d="M${cx - 21} ${ey + 2} q7 -9 14 0 M${cx + 7} ${ey + 2} q7 -9 14 0" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>` +
      cheeks +
      `<path d="M${cx - 9} ${my - 2} q9 15 18 0 Z" fill="${K}"/><ellipse cx="${cx}" cy="${my + 3}" rx="4.5" ry="2.4" fill="#f08a7c"/>`
    );
  }
  if (face === "sleep") {
    return (
      `<path d="M${cx - 20} ${ey} q6 6 12 0 M${cx + 8} ${ey} q6 6 12 0" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>` +
      cheeks +
      `<path d="M${cx - 5} ${my} q5 3 10 0" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>` +
      `<text x="${cx + 40}" y="${ey - 24}" font-size="20" font-weight="800" fill="#5d6f74">z</text><text x="${cx + 56}" y="${ey - 40}" font-size="14" font-weight="800" fill="#5d6f74">z</text>`
    );
  }
  if (face === "hungry") {
    return (
      `<path d="M${cx - 23} ${ey - 8} l12 -6 M${cx + 23} ${ey - 8} l-12 -6" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>` +
      `<circle cx="${cx - 14}" cy="${ey + 1}" r="4.5" fill="${K}"/><circle cx="${cx + 14}" cy="${ey + 1}" r="4.5" fill="${K}"/>` +
      `<circle cx="${cx - 13}" cy="${ey + 3}" r="1.5" fill="#fff"/><circle cx="${cx + 15}" cy="${ey + 3}" r="1.5" fill="#fff"/>` +
      cheeks +
      `<path d="M${cx - 8} ${my + 2} q4 -4 8 0 q4 4 8 0" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M${cx + 9} ${my + 3} q2 6 0 8 q-2 -2 0 -8 Z" fill="#9fd3e6"/>`
    );
  }
  const r = face === "cheer" ? 5 : 4.5;
  let eyes =
    `<circle cx="${cx - 14}" cy="${ey}" r="${r}" fill="${K}"/><circle cx="${cx + 14}" cy="${ey}" r="${r}" fill="${K}"/>` +
    `<circle cx="${cx - 12.2}" cy="${ey - 2}" r="1.6" fill="#fff"/><circle cx="${cx + 15.8}" cy="${ey - 2}" r="1.6" fill="#fff"/>`;
  if (blink) eyes = `<g class="flo-blink">${eyes}</g>`;
  let out = eyes + cheeks;
  if (face === "cheer") {
    out +=
      `<path d="M${cx - 21} ${ey - 10} q7 -7 14 0 M${cx + 7} ${ey - 10} q7 -7 14 0" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M${cx - 8} ${my - 1} q8 9 16 0" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>` +
      `<path transform="translate(${cx + 52} ${ey - 26})" d="M0 -3 C-6 -10 -15 0 0 11 C15 0 6 -10 0 -3 Z" fill="#f08a7c"/>`;
  } else {
    out += `<path d="M${cx - 7} ${my} q7 6 14 0" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`;
  }
  return out;
}

/* ---------- 아기 용 (4단계 곁에 붙어 있는 친구들) ---------- */
function floBaby(face = "calm", body = "#2a9b8c", blink = false) {
  return (
    `<ellipse cx="62" cy="118" rx="9" ry="14" fill="#187c70" transform="rotate(-25 62 118)"/><ellipse cx="138" cy="118" rx="9" ry="14" fill="#187c70" transform="rotate(25 138 118)"/>` +
    `<ellipse cx="100" cy="130" rx="38" ry="34" fill="${body}"/><ellipse cx="100" cy="138" rx="23" ry="24" fill="#d7edb6"/>` +
    `<ellipse cx="78" cy="164" rx="13" ry="8" fill="#187c70"/><ellipse cx="122" cy="164" rx="13" ry="8" fill="#187c70"/>` +
    `<path d="M76 58 l6 -18 l10 16 Z" fill="#f0c98a"/><path d="M124 58 l-6 -18 l-10 16 Z" fill="#f0c98a"/>` +
    `<circle cx="100" cy="82" r="34" fill="${body}"/>` +
    floFace(100, 80, 91, 24, face, blink)
  );
}
function floPlace(x, y, k, inner, cls = "") {
  return `<g transform="translate(${x} ${y}) scale(${k}) translate(-100 -110)"><g class="${cls}">${inner}</g></g>`;
}


/* ---------- 꾸미기 (행동으로 얻는 장식) ---------- */
const FLO_HEAD = { 1: [100, 96, 30], 2: [100, 82, 34], 3: [100, 78, 36], 4: [100, 78, 38] };
const FLO_DECOS = FlowGrowth.rewards;

function floCloudSeat() {
  const c = [[28, 182, 18], [58, 172, 25], [100, 166, 30], [142, 172, 25], [172, 182, 18]];
  const shape = c.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("") + '<rect x="26" y="177" width="148" height="22" rx="11"/>';
  return `<g class="flo-cloud"><path d="M22 189 q-16 4 -19 -8 q-3 -9 6 -11 q7 -2 8 6" fill="none" stroke="#f0c98a" stroke-width="4.5" stroke-linecap="round"/><g fill="#f0c98a" stroke="#f0c98a" stroke-width="6">${shape}</g><g fill="#fffaf0">${shape}</g><g fill="#fde9c4" opacity="0.72"><ellipse cx="62" cy="188" rx="22" ry="6"/><ellipse cx="138" cy="188" rx="22" ry="6"/></g><path d="M44 185 q10 -7 20 0 M90 181 q10 -8 20 0 M136 185 q10 -7 20 0" fill="none" stroke="#efcf98" stroke-width="2.5" stroke-linecap="round"/></g>`;
}
function floDeco(level, deco) { return rewardWearable(level, deco); }

/* ---------- 캐릭터 본체 ---------- */
function floSVG(level = 2, { face = "calm", anim = true, size = 220, label, viewBox = "0 0 200 200", deco = "" } = {}) {
  const c = (n) => (anim ? ` class="${n}"` : "");
  const L = FLO_LEVELS[level - 1];
  const aria = label || `플로 ${level}단계: ${L.name}`;
  const hasCloud = Array.isArray(deco) ? deco.includes("cloud") : String(deco || "").split(",").includes("cloud");
  let s = `<svg class="flo" data-flo-level="${level}" width="${size}" height="${size}" viewBox="${viewBox}" role="img" aria-label="${aria}">`;
  if (hasCloud && level > 1) s += floCloudSeat();
  if (level === 1) {
    s += `<ellipse${c("flo-shadow")} cx="100" cy="174" rx="38" ry="7" fill="#17383e" fill-opacity="0.1"/><g${c("flo-bob")}>${rewardBack(level, deco)}<path d="M100 42 C76 42 52 101 52 130 C52 186 148 186 148 130 C148 101 124 42 100 42Z" fill="#f7f2dc" stroke="#dfd5b6" stroke-width="2.5"/><path d="M64 112 Q82 100 100 113 T138 113" fill="none" stroke="#b6d7b5" stroke-width="8" stroke-linecap="round"/><ellipse cx="79" cy="138" rx="9" ry="12" fill="#d6e5be"/><ellipse cx="119" cy="80" rx="6" ry="9" fill="#d6e5be"/><path d="M91 52 l8 15 -7 12 13 10" fill="none" stroke="#c5b99a" stroke-width="2.5"/>${floDeco(level, deco)}</g>`;
  } else if (level === 2) {
    s +=
      `<ellipse${c("flo-shadow")} cx="100" cy="174" rx="46" ry="7" fill="#17383e" fill-opacity="0.1"/><g${c("flo-bob")}>${rewardBack(level, deco)}` +
      `<g${c("flo-tail")}><path d="M132 142 q30 4 26 -20 q-2 -10 -12 -8" fill="none" stroke="#2a9b8c" stroke-width="12" stroke-linecap="round"/></g>` +
      `<g${c("flo-wing-l")}><ellipse cx="62" cy="118" rx="9" ry="14" fill="#187c70" transform="rotate(-25 62 118)"/></g>` +
      `<g${c("flo-wing-r")}><ellipse cx="138" cy="118" rx="9" ry="14" fill="#187c70" transform="rotate(25 138 118)"/></g>` +
      `<ellipse cx="100" cy="130" rx="38" ry="34" fill="#2a9b8c"/><ellipse cx="100" cy="138" rx="23" ry="24" fill="#d7edb6"/>` +
      `<ellipse cx="78" cy="164" rx="13" ry="8" fill="#187c70"/><ellipse cx="122" cy="164" rx="13" ry="8" fill="#187c70"/>` +
      `<path d="M76 58 l6 -18 l10 16 Z" fill="#f0c98a"/><path d="M124 58 l-6 -18 l-10 16 Z" fill="#f0c98a"/>` +
      `<circle cx="100" cy="82" r="34" fill="#2a9b8c"/>` +
      floFace(100, 80, 91, 24, face, anim) + floDeco(level, deco) +
      `</g>`;
  } else if (level === 3) {
    s +=
      `<ellipse${c("flo-shadow")} cx="100" cy="174" rx="50" ry="7" fill="#17383e" fill-opacity="0.1"/><g${c("flo-bob")}>${rewardBack(level, deco)}` +
      `<g${c("flo-wing-l")}><path d="M74 112 C50 114 26 100 22 66 Q34 76 42 70 Q42 82 52 84 Q52 94 62 96 Q64 104 74 104 Z" fill="#f0c98a" stroke="#e0a95a" stroke-width="2" stroke-linejoin="round"/><path d="M74 110 C58 110 42 100 36 82 Q46 88 52 84 Q54 94 62 96 Q64 104 74 104 Z" fill="#f7dfb3"/></g>` +
      `<g${c("flo-wing-r")}><path d="M126 112 C150 114 174 100 178 66 Q166 76 158 70 Q158 82 148 84 Q148 94 138 96 Q136 104 126 104 Z" fill="#f0c98a" stroke="#e0a95a" stroke-width="2" stroke-linejoin="round"/><path d="M126 110 C142 110 158 100 164 82 Q154 88 148 84 Q146 94 138 96 Q136 104 126 104 Z" fill="#f7dfb3"/></g>` +
      `<g${c("flo-tail")}><path d="M140 148 q32 6 28 -22" fill="none" stroke="#2a9b8c" stroke-width="14" stroke-linecap="round"/><path d="M166 124 l-9 -4 l12 -14 l6 16 Z" fill="#d7edb6"/></g>` +
      `<ellipse cx="100" cy="128" rx="44" ry="38" fill="#2a9b8c"/><ellipse cx="100" cy="136" rx="27" ry="27" fill="#d7edb6"/>` +
      `<path d="M82 128 h36 M80 138 h40 M84 148 h32" fill="none" stroke="#b9d89a" stroke-width="3" stroke-linecap="round"/>` +
      `<ellipse cx="76" cy="164" rx="14" ry="8" fill="#187c70"/><ellipse cx="124" cy="164" rx="14" ry="8" fill="#187c70"/>` +
      `<path d="M74 54 l4 -22 l16 18 Z" fill="#f0c98a"/><path d="M126 54 l-4 -22 l-16 18 Z" fill="#f0c98a"/>` +
      `<circle cx="100" cy="78" r="36" fill="#2a9b8c"/>` +
      floFace(100, 76, 87, 25, face, anim) + floDeco(level, deco) +
      `</g>`;
  } else {
    s +=
      `<ellipse${c("flo-shadow")} cx="100" cy="174" rx="54" ry="7" fill="#17383e" fill-opacity="0.1"/><g${c("flo-bob")}>${rewardBack(level, deco)}` +
      `<g${c("flo-wing-l")}><path d="M70 114 C42 118 14 100 10 58 Q24 70 34 62 Q32 76 44 78 Q42 90 54 92 Q54 102 70 102 Z" fill="#f0c98a" stroke="#e0a95a" stroke-width="2" stroke-linejoin="round"/><path d="M70 112 C50 114 32 104 26 84 Q38 90 44 86 Q46 96 56 96 Q58 104 70 104 Z" fill="#f7dfb3"/><path d="M72 108 C60 106 50 98 46 88 Q54 92 60 90 Q62 98 72 100 Z" fill="#fbecd0"/></g>` +
      `<g${c("flo-wing-r")}><path d="M130 114 C158 118 186 100 190 58 Q176 70 166 62 Q168 76 156 78 Q158 90 146 92 Q146 102 130 102 Z" fill="#f0c98a" stroke="#e0a95a" stroke-width="2" stroke-linejoin="round"/><path d="M130 112 C150 114 168 104 174 84 Q162 90 156 86 Q154 96 144 96 Q142 104 130 104 Z" fill="#f7dfb3"/><path d="M128 108 C140 106 150 98 154 88 Q146 92 140 90 Q138 98 128 100 Z" fill="#fbecd0"/></g>` +
      `<g${c("flo-tail")}><path d="M142 150 q34 6 32 -26" fill="none" stroke="#2a9b8c" stroke-width="15" stroke-linecap="round"/><path d="M172 122 l-10 -4 l13 -15 l6 17 Z" fill="#d7edb6"/><path d="M150 146 l4 -10 l5 10 Z M165 140 l7 -8 l2 10 Z" fill="#d7edb6"/></g>` +
      `<path d="M70 66 l-14 -8 l8 16 Z M66 82 l-16 -2 l12 12 Z" fill="#d7edb6"/><path d="M130 66 l14 -8 l-8 16 Z M134 82 l16 -2 l-12 12 Z" fill="#d7edb6"/>` +
      floPlace(166, 84, 0.25, floBaby("happy", "#3fb0a0"), anim ? "flo-bob flo-baby3" : "") +
      `<ellipse cx="100" cy="130" rx="44" ry="42" fill="#2a9b8c"/><ellipse cx="100" cy="140" rx="28" ry="30" fill="#d7edb6"/>` +
      `<path d="M82 126 h36 M80 158 h40" fill="none" stroke="#b9d89a" stroke-width="3" stroke-linecap="round"/>` +
      `<ellipse cx="76" cy="168" rx="15" ry="8" fill="#187c70"/><ellipse cx="124" cy="168" rx="15" ry="8" fill="#187c70"/>` +
      `<circle cx="100" cy="146" r="17" fill="#fff6dc" opacity="0.7"/><circle cx="100" cy="146" r="11" fill="#fff3d6" stroke="#f0c98a" stroke-width="2"/><circle cx="96" cy="142" r="3" fill="#fff"/>` +
      `<ellipse cx="85" cy="148" rx="8" ry="6" fill="#187c70" transform="rotate(-25 85 148)"/><ellipse cx="115" cy="148" rx="8" ry="6" fill="#187c70" transform="rotate(25 115 148)"/>` +
      `<path d="M80 50 C76 36 72 26 74 12 M76 32 C70 28 64 28 60 22" fill="none" stroke="#f0c98a" stroke-width="7" stroke-linecap="round"/><path d="M120 50 C124 36 128 26 126 12 M124 32 C130 28 136 28 140 22" fill="none" stroke="#f0c98a" stroke-width="7" stroke-linecap="round"/>` +
      `<path d="M86 48 l5 -11 l5 11 Z M95 45 l5 -14 l5 14 Z M104 48 l5 -11 l5 11 Z" fill="#d7edb6"/>` +
      `<circle cx="100" cy="78" r="38" fill="#2a9b8c"/>` +
      floFace(100, 78, 90, 26, face, anim) + floDeco(level, deco) +
      `<path d="M80 94 C66 98 58 90 46 100 M120 94 C134 98 142 90 154 100" fill="none" stroke="#187c70" stroke-width="2.5" stroke-linecap="round"/>` +
      `</g>` +
      floPlace(22, 162, 0.30, floBaby("calm", "#2a9b8c", anim), anim ? "flo-bob flo-baby1" : "") +
      floPlace(174, 164, 0.28, floBaby("happy", "#5bbcad"), anim ? "flo-bob flo-baby2" : "");
  }
  if (hasCloud && level > 1) s = s.replace(/<ellipse(?: class="flo-shadow")? cx="100" cy="17\d" rx="\d+" ry="7" fill="#17383e" fill-opacity="0.1"\/>/, "").replace(/<g((?: class="flo-bob")?)>/, '<g$1 transform="translate(0 -10)">');
  return s + `</svg>`;
}

/* ---------- 배경: 레벨이 오를수록 바다가 차오르고 하늘이 채워짐 ---------- */
function floWave(y, A, P = 180, x0 = -180, xend = 900) {
  let d = `M${x0} ${y} q${P / 4} ${-A} ${P / 2} 0`;
  for (let x = x0 + P / 2; x < xend; x += P / 2) d += ` t${P / 2} 0`;
  return d;
}
function floCloud(x, y, s, cls) {
  return `<g class="${cls}"><g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 C-14 0 -18 -20 -4 -24 C-2 -40 20 -46 30 -34 C38 -54 72 -52 76 -28 C92 -32 104 -14 96 0 Z" fill="#fff"/><path d="M2 0 H94 C92 6 86 8 80 8 H14 C8 8 3 5 2 0 Z" fill="#e3f1ea"/></g></g>`;
}
function floStar(x, y, s, fill, cls = "") {
  return `<g class="flo-twinkle ${cls}"><path transform="translate(${x} ${y}) scale(${s})" d="M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2 Z" fill="${fill}"/></g>`;
}
function floBackground(level) {
  const L = FLO_LEVELS[level - 1];
  const layers = [
    [292, 8, "#dff3e9", 0, "flo-w-a"],
    [312, 9, "#c2e8d5", 0, "flo-w-b"],
    [332, 10, "#98d6bb", 0.6, "flo-w-c"],
    [352, 9, "#62bd9c", 0.5, "flo-w-d"],
    [372, 8, "#2f9c7f", 0.4, "flo-w-e"],
  ];
  const sea = layers
    .map(([y, A, fill, crest, cls]) => {
      const d = floWave(y, A);
      return `<g class="${cls}"><path d="${d} V700 H-180 Z" fill="${fill}"/>${crest ? `<path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="${crest}"/>` : ""}</g>`;
    })
    .join("");
  const bubbles = [
    [120, 360, 4],
    [410, 366, 5],
    [190, 376, 3],
    [350, 372, 4],
    [470, 356, 3],
  ]
    .map(([x, y, r], k) => `<circle class="flo-bubble flo-b${(k % 3) + 1}" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="2" opacity="0.9"/>`)
    .join("");
  const birds = (d, cls) => `<g class="${cls}"><path d="${d}" fill="none" stroke="#8fb8a8" stroke-width="2.2" stroke-linecap="round"/></g>`;
  let sky =
    `<circle cx="452" cy="66" r="44" fill="${L.sun}" opacity="0.35"/><circle cx="452" cy="66" r="26" fill="${L.sun}"/>` +
    floStar(70, 60, 1.1, "#fff") +
    floStar(372, 40, 0.9, L.glint, "flo-t2") +
    floStar(500, 170, 0.7, "#fff", "flo-t3") +
    floCloud(150, 54, 0.55, "flo-drift flo-slow");
  if (level >= 2) sky += `<g class="flo-appear">${floCloud(26, 118, 1.05, "flo-drift")}</g>`;
  if (level >= 3) sky += `<g class="flo-appear">${floCloud(390, 150, 0.8, "flo-drift flo-slow")}${birds("M300 84 q6 -6 12 0 q6 -6 12 0 M332 70 q4 -4 8 0 q4 -4 8 0", "flo-drift")}</g>`;
  if (level >= 4)
    sky +=
      `<g class="flo-appear"><path d="M70 236 A200 200 0 0 1 470 236" fill="none" stroke="#f6dfa6" stroke-width="10" opacity="0.55"/><path d="M84 236 A186 186 0 0 1 456 236" fill="none" stroke="#d7edb6" stroke-width="10" opacity="0.6"/><path d="M98 236 A172 172 0 0 1 442 236" fill="none" stroke="#bfe6d8" stroke-width="10" opacity="0.6"/>` +
      floCloud(236, 30, 0.55, "flo-drift") +
      birds("M110 160 q5 -5 10 0 q5 -5 10 0 M86 148 q4 -4 8 0 q4 -4 8 0", "flo-drift flo-slow") +
      `</g>`;
  return (
    `<svg class="flobg" viewBox="0 0 540 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true">` +
    `<rect width="540" height="380" fill="${L.sky}"/><circle cx="270" cy="170" r="200" fill="${L.halo}"/><circle cx="270" cy="170" r="130" fill="${L.halo2}"/>` +
    sky +
    `<g class="flo-sea flo-sea${level}">${sea}${bubbles}</g></svg>`
  );
}

/* ---------- 장면: 배경 + 캐릭터 ---------- */
function floScene(level, { face = "calm", size = 230, cls = "", burst = false, deco = "" } = {}) {
  return `<div class="floscene ${cls}">${floBackground(level)}${burst ? floBurstBack(level) : ""}<div class="flochar${burst ? " flo-jump" : ""}">${floSVG(level, { face, size, deco })}</div>${burst ? floBurstFront(level) : ""}</div>`;
}

/* ---------- 레벨업 연출 (단계가 높을수록 화려해짐) ---------- */
function floRays(cls, c1, c2, op, len = 16, offset = 0) {
  let s = `<g class="${cls}">`;
  for (let i = 0; i < 12; i++) s += `<path d="M100 110 L95 ${len} L105 ${len} Z" fill="${i % 2 ? c2 : c1}" opacity="${op}" transform="rotate(${i * 30 + offset} 100 110)"/>`;
  return s + `</g>`;
}
function floStars(n, colors, big = 2, cy = 104, size = 8) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const r = i % big === 0 ? size : size * 0.75;
    const d = `M0 ${-r} L${r * 0.3} ${-r * 0.3} L${r} 0 L${r * 0.3} ${r * 0.3} L0 ${r} L${-r * 0.3} ${r * 0.3} L${-r} 0 L${-r * 0.3} ${-r * 0.3} Z`;
    s += `<g transform="rotate(${(i * 360) / n} 100 ${cy})"><g class="flo-fly"><path transform="translate(100 ${cy})" d="${d}" fill="${colors[i % colors.length]}"/></g></g>`;
  }
  return s;
}
function floBurstBack(level) {
  let inner = "";
  if (level === 2) inner = `<circle class="flo-glow" cx="100" cy="124" r="52" fill="#f3ead3"/>`;
  else if (level === 3) inner = `<circle class="flo-glow" cx="100" cy="110" r="72" fill="#f7dfb3"/>` + floRays("flo-rays", "#f0c98a", "#d7edb6", 0.65);
  else if (level === 4)
    inner =
      `<circle class="flo-glow flo-big" cx="100" cy="108" r="92" fill="#f7dfb3"/>` +
      floRays("flo-rays", "#f0c98a", "#f7dfb3", 0.8, 4) +
      floRays("flo-rays2", "#d7edb6", "#bfe6d8", 0.7, 24, 15) +
      `<ellipse class="flo-splash" cx="100" cy="172" rx="30" ry="6" fill="none" stroke="#98d6bb" stroke-width="3"/><ellipse class="flo-splash flo-s2" cx="100" cy="172" rx="30" ry="6" fill="none" stroke="#c2e8d5" stroke-width="3"/>`;
  return `${level === 4 ? '<div class="flo-flash"></div>' : ""}<svg class="floburst" viewBox="0 0 200 200" aria-hidden="true">${inner}</svg>`;
}
function floBurstFront(level) {
  let inner = "";
  const rise = (list) => list.map(([x, y, r, c, d]) => `<circle class="flo-rise ${d}" cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join("");
  if (level === 2) {
    for (let i = 0; i < 6; i++)
      inner += `<g transform="rotate(${i * 60 + 15} 100 128)"><g class="flo-shard"><path transform="translate(100 128)" d="M-7 -5 L6 -7 L8 4 L-4 7 Z" fill="#f3ead3" stroke="#2a9b8c" stroke-width="1.5"/></g></g>`;
    inner += floStars(4, ["#f0c98a", "#98d6bb"], 1, 110);
  } else if (level === 3) {
    inner += floStars(8, ["#f0c98a", "#2a9b8c", "#f0c98a", "#98d6bb"]);
    inner += rise([
      [52, 168, 3.5, "#f0c98a", "flo-d1"],
      [146, 172, 3, "#d7edb6", "flo-d2"],
      [128, 166, 3.5, "#f0c98a", "flo-d4"],
      [36, 150, 3, "#d7edb6", "flo-d3"],
    ]);
  } else if (level === 4) {
    inner += floStars(12, ["#f0c98a", "#fff", "#f0c98a", "#2a9b8c"], 2, 104, 11);
    const cols = ["#f0c98a", "#2a9b8c", "#f4a9b8", "#98d6bb"];
    for (let i = 0; i < 16; i++)
      inner += `<g transform="rotate(${i * 22.5 + 11} 100 104)"><g class="flo-conf flo-c${(i % 4) + 1}"><rect x="97" y="100" width="6" height="10" rx="1.5" fill="${cols[i % 4]}"/></g></g>`;
    inner += rise([
      [52, 168, 4, "#f0c98a", "flo-d1"],
      [146, 172, 3.5, "#fff", "flo-d2"],
      [78, 176, 3, "#98d6bb", "flo-d3"],
      [128, 166, 4, "#f0c98a", "flo-d4"],
      [164, 150, 3, "#f0c98a", "flo-d2"],
    ]);
  }
  return `<svg class="floburst front" viewBox="0 0 200 200" aria-hidden="true">${inner}</svg>`;
}
