/* Shared original SVG accessories. Preview items never include an unreached dragon. */
let rewardArtSerial = 0;
function rewardDrawing(id) {
  const u = 'reward-' + (++rewardArtSerial);
  const defs = `<defs><linearGradient id="${u}-gold" x2=".8" y2="1"><stop stop-color="#fff1b8"/><stop offset=".45" stop-color="#e9bd65"/><stop offset="1" stop-color="#b77b32"/></linearGradient><linearGradient id="${u}-leather" x2="1" y2="1"><stop stop-color="#d9a975"/><stop offset="1" stop-color="#a5633f"/></linearGradient><linearGradient id="${u}-cloth" x2="1" y2="1"><stop stop-color="#a7a1e2"/><stop offset=".5" stop-color="#7773b8"/><stop offset="1" stop-color="#454876"/></linearGradient></defs>`;
  const gold = `url(#${u}-gold)`;
  if (id === 'star') return defs + `<path d="M33 35 C29 5 94 5 89 35" fill="none" stroke="#885937" stroke-width="7"/><path d="M34 33 C31 11 91 11 88 33" fill="none" stroke="#e1bc8b" stroke-width="2"/><rect x="24" y="29" width="74" height="76" rx="17" fill="url(#${u}-leather)" stroke="#885937" stroke-width="2"/><path d="M25 42 H97 V58 Q61 77 25 58Z" fill="#e7bc88" stroke="#a56f44" stroke-width="2"/><path d="M30 45 H92 M30 84 V93 Q30 99 37 99 H84" fill="none" stroke="#f6dbaf" stroke-width="1.5" stroke-dasharray="3 3"/><rect x="56" y="55" width="12" height="20" rx="3" fill="#98603e"/><rect x="56" y="61" width="12" height="10" rx="2" fill="${gold}"/><path d="M62 64 V68" stroke="#7a522e" stroke-width="2"/><g transform="rotate(-9 26 78)"><rect x="7" y="53" width="28" height="39" rx="4" fill="#f6f0da" stroke="#c6aa76" stroke-width="2"/><path d="M13 63 l3 3 6 -7 M13 75 l3 3 6 -7" fill="none" stroke="#4a8270" stroke-width="2" stroke-linecap="round"/><path d="M25 63 h5 M25 75 h5" stroke="#b3bca0" stroke-width="2"/></g><path d="M95 57 Q110 62 103 76" fill="none" stroke="${gold}" stroke-width="3"/><circle cx="102" cy="85" r="17" fill="${gold}" stroke="#a77735" stroke-width="2"/><circle cx="102" cy="85" r="12" fill="#fffae9"/><path d="M102 77 V85 L108 89" fill="none" stroke="#567266" stroke-width="2" stroke-linecap="round"/><circle cx="102" cy="85" r="2" fill="#a97938"/><path d="M44 35 h34" stroke="#fff5de" stroke-width="3" opacity=".55" stroke-linecap="round"/>`;
  if (id === 'scarf') return defs + `<path d="M38 20 Q60 32 82 20 C88 44 102 73 111 98 Q88 113 61 103 Q32 115 9 98 C23 72 32 43 38 20Z" fill="url(#${u}-cloth)" stroke="#55527e" stroke-width="2"/><path d="M38 25 Q60 40 82 25 L77 40 Q61 50 43 39Z" fill="#ddd8ef"/><path d="M38 40 Q30 70 19 96 M82 40 Q90 70 101 96 M15 99 Q36 108 61 98 Q85 108 106 99" fill="none" stroke="${gold}" stroke-width="2.5"/><path d="M45 47 L33 94 M76 47 L88 95 M61 49 V97" stroke="#ded5ed" stroke-width="2" opacity=".3"/><g fill="none" stroke="${gold}" stroke-width="4"><ellipse cx="54" cy="41" rx="9" ry="7" transform="rotate(-25 54 41)"/><ellipse cx="68" cy="41" rx="9" ry="7" transform="rotate(-25 68 41)"/></g><path d="M48 65 l3 5 6 1 -5 4 1 6 -5 -3 -5 3 1 -6 -5 -4 6 -1Z M79 81 l2 4 5 1 -4 3 1 5 -4 -2 -4 2 1 -5 -4 -3 5 -1Z" fill="#eee1bd" opacity=".7"/>`;
  if (id === 'hat') return defs + `<g fill="${gold}" stroke="#b48643" stroke-width="1.2"><path d="M56 84 C24 81 12 49 25 18 M64 84 C96 81 108 49 95 18" fill="none" stroke-width="3.5"/>${[[27,28,-28],[21,45,-46],[27,63,-58],[41,77,-70]].map(([x,y,r])=>`<ellipse cx="${x-5}" cy="${y}" rx="6.5" ry="13" transform="rotate(${r} ${x-5} ${y})"/><ellipse cx="${120-x+5}" cy="${y}" rx="6.5" ry="13" transform="rotate(${-r} ${120-x+5} ${y})"/>`).join('')}<path d="M60 61 L72 74 L60 87 L48 74Z" fill="#b5dace"/><path d="M60 63 V85 M49 74 H71" stroke="#f4edcb" stroke-width="1.5"/></g>`;
  if (id === 'belt') return defs + `<path d="M16 58 Q60 79 104 58 L108 75 Q60 97 12 75Z" fill="url(#${u}-leather)" stroke="#885937" stroke-width="2.2"/><path d="M18 63 Q60 83 102 63 M16 71 Q60 91 104 71" fill="none" stroke="#f6dbaf" stroke-width="1.4" stroke-dasharray="3 3"/><rect x="42" y="54" width="36" height="30" rx="8" fill="${gold}" stroke="#9d6d2b" stroke-width="2.2"/><rect x="49" y="60" width="22" height="18" rx="4" fill="#5e3c24"/><path d="M60 61 L67 69 L60 77 L53 69Z" fill="#9fe3cf" stroke="#fff3c8" stroke-width="1.2"/><circle cx="29" cy="69" r="3" fill="${gold}"/><circle cx="91" cy="69" r="3" fill="${gold}"/>`;
  if (id === 'staff') return defs + `<g transform="rotate(18 60 60)"><rect x="55" y="34" width="10" height="74" rx="5" fill="url(#${u}-leather)" stroke="#7c4e2f" stroke-width="2"/><path d="M44 36 Q60 22 76 36 Q60 44 44 36Z" fill="${gold}" stroke="#a77735" stroke-width="1.8"/><path d="M46 32 Q32 24 30 14 Q42 18 49 27Z M74 32 Q88 24 90 14 Q78 18 71 27Z" fill="#f7e6ad" stroke="#b98940" stroke-width="1.5"/><circle cx="60" cy="23" r="14" fill="#dff6ee" stroke="${gold}" stroke-width="3"/><path d="M60 12 L63 19 L70 22 L63 25 L60 32 L57 25 L50 22 L57 19Z" fill="#fff9d6"/><path d="M55 48 h10 M55 62 h10" stroke="${gold}" stroke-width="2.5"/></g>`;
  if (id === 'cloud') return defs + `<path d="M26 84 q-14 4 -18 -7 q-3 -9 6 -11 q7 -2 8 5" fill="none" stroke="${gold}" stroke-width="3.5" stroke-linecap="round"/><g fill="${gold}" stroke="${gold}" stroke-width="5"><circle cx="34" cy="74" r="15"/><circle cx="53" cy="61" r="20"/><circle cx="75" cy="65" r="18"/><circle cx="92" cy="75" r="14"/><rect x="34" y="69" width="58" height="20" rx="10"/></g><g fill="#fffaf0"><circle cx="34" cy="74" r="15"/><circle cx="53" cy="61" r="20"/><circle cx="75" cy="65" r="18"/><circle cx="92" cy="75" r="14"/><rect x="34" y="69" width="58" height="20" rx="10"/></g><path d="M40 77 q8 -6 16 0 M62 74 q8 -6 16 0" fill="none" stroke="#e8c37c" stroke-width="2.2" stroke-linecap="round"/><path d="M28 38 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z M92 34 l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2Z" fill="#f0c98a"/>`;
  return '';
}
function rewardArt(id, size = 130) {
  const r = FlowGrowth.rewards.find(r => r.id === id);
  return `<svg class="reward-object" width="${size}" height="${size}" viewBox="0 0 120 120" role="img" aria-label="${r?.name || '아이템'}"><ellipse cx="60" cy="111" rx="39" ry="5" fill="#273c35" opacity=".08"/>${rewardDrawing(id)}</svg>`;
}
function decoList(deco) {
  return Array.isArray(deco) ? deco : String(deco || '').split(',').filter(Boolean);
}
function rewardBack(level, deco) {
  const list = decoList(deco);
  if (level === 1 || !list.includes('scarf')) return '';
  const onCloud = list.includes('cloud');
  const hemY = onCloud ? 158 : 174, midY = onCloud ? 164 : 175, ctrlY = onCloud ? 172 : 188;
  return `<g class="flo-accessory cape-back"><path d="M68 98 Q100 90 132 98 L164 ${hemY} Q136 ${ctrlY} 100 ${midY} Q64 ${ctrlY} 36 ${hemY}Z" fill="#706ca9" stroke="#514d7b" stroke-width="2.2"/><path d="M70 107 L46 ${hemY-4} Q68 ${ctrlY-6} 100 ${midY-6} Q132 ${ctrlY-6} 154 ${hemY-4} L130 107" fill="none" stroke="#e4c98b" stroke-width="3"/><path d="M74 111 L62 ${hemY-9} M126 111 L138 ${hemY-9}" stroke="#bbb4d9" stroke-width="2" opacity=".55"/></g>`;
}
function rewardWearableSingle(level, id) {
  if (level === 1 || !id) return '';
  const [, y, r] = FLO_HEAD[level];
  if (id === 'star') return `<g class="flo-accessory"><path d="M72 ${y+r-5} Q90 124 140 144" fill="none" stroke="#875a3e" stroke-width="7.5"/><path d="M72 ${y+r-5} Q90 124 140 144" fill="none" stroke="#e0b584" stroke-width="2.5"/><g transform="translate(112 104) scale(.62)">${rewardDrawing(id)}</g></g>`;
  if (id === 'scarf') return `<g class="flo-accessory"><path d="M${100-r*.88} ${y+r*.72} Q100 ${y+r+12} ${100+r*.88} ${y+r*.72}" fill="none" stroke="#dcd5ed" stroke-width="12" stroke-linecap="round"/><path d="M${100-r*.88} ${y+r*.78} Q100 ${y+r+15} ${100+r*.88} ${y+r*.78}" fill="none" stroke="#aaa0ca" stroke-width="2.5"/><g fill="none" stroke="#ebc77e" stroke-width="4"><ellipse cx="94" cy="${y+r+2}" rx="9.5" ry="7" transform="rotate(-25 94 ${y+r+2})"/><ellipse cx="108" cy="${y+r+2}" rx="9.5" ry="7" transform="rotate(-25 108 ${y+r+2})"/></g></g>`;
  if (id === 'hat') return `<g class="flo-accessory"><g transform="translate(51 ${y-r-44}) scale(.82 .58)">${rewardDrawing(id)}</g></g>`;
  if (id === 'belt') {
    const bw = level === 2 ? 25 : 28, by = level === 4 ? 150 : 142;
    return `<g class="flo-accessory"><path d="M${100-bw} ${by} Q100 ${by+10} ${100+bw} ${by} L${100+bw+1} ${by+9} Q100 ${by+19} ${100-bw-1} ${by+9}Z" fill="#c78852" stroke="#85532f" stroke-width="1.8"/><path d="M${100-bw+2} ${by+4} Q100 ${by+13} ${100+bw-2} ${by+4}" fill="none" stroke="#f7dfb3" stroke-width="1.1" stroke-dasharray="2.5 2.5"/><rect x="${100+bw-10}" y="${by+2}" width="11" height="12" rx="3" fill="#b4713e" stroke="#7d4c29" stroke-width="1.5"/><path d="M${100+bw-9} ${by+6} h9" stroke="#f7dfb3" stroke-width="1.2"/><rect x="89" y="${by-1}" width="22" height="17" rx="5" fill="#f2cf7c" stroke="#9d6d2b" stroke-width="1.8"/><rect x="93" y="${by+2.5}" width="14" height="10" rx="2.5" fill="#5e3c24"/><path d="M100 ${by+3.5} L104 ${by+7.5} L100 ${by+11.5} L96 ${by+7.5}Z" fill="#9fe3cf" stroke="#fff3c8" stroke-width="1"/></g>`;
  }
  if (id === 'staff') {
    const sx = level === 2 ? 48 : 44;
    return `<g class="flo-accessory"><g transform="translate(${sx-60} 28) scale(.92)"><rect x="55" y="38" width="9" height="96" rx="4.5" fill="#b77748" stroke="#7c4e2f" stroke-width="2"/><path d="M44 40 Q60 26 76 40 Q60 48 44 40Z" fill="#efc874" stroke="#a77735" stroke-width="1.8"/><path d="M46 36 Q32 28 30 18 Q42 22 49 31Z M74 36 Q88 28 90 18 Q78 22 71 31Z" fill="#f7e6ad" stroke="#b98940" stroke-width="1.5"/><circle cx="60" cy="26" r="14" fill="#dff6ee" stroke="#efc874" stroke-width="3"/><path d="M60 15 L63 22 L70 25 L63 28 L60 35 L57 28 L50 25 L57 22Z" fill="#fff9d6"/></g></g>`;
  }
  if (id === 'cloud') {
    return `<g class="flo-accessory"><path d="M38 144 l2.5 5 5 2.5 -5 2.5 -2.5 5 -2.5 -5 -5 -2.5 5 -2.5Z M162 138 l2.5 5 5 2.5 -5 2.5 -2.5 5 -2.5 -5 -5 -2.5 5 -2.5Z" fill="#f5d48e"/></g>`;
  }
  return '';
}
function rewardWearable(level, deco) {
  if (level === 1 || !deco) return '';
  const list = decoList(deco);
  if (!list.length) return '';
  const order = ['cloud', 'belt', 'scarf', 'star', 'hat', 'staff'];
  return order.filter(id => list.includes(id)).concat(list.filter(id => !order.includes(id))).map(id => rewardWearableSingle(level, id)).join('');
}
