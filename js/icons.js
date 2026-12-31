// Every icon and silhouette of the interface, in one place. Colours come from CSS (currentColor and classes).
const svg = (box, body, cls = "") => `<svg class="icon ${cls}" viewBox="0 0 ${box}" aria-hidden="true" focusable="false">${body}</svg>`;

const line = 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';

// Red band with two black cords, seen from behind.
const hero = (jump) => svg("64 64", `<path d="${jump ? "M26 46l-4 10M38 46l4 10" : "M27 46v12M37 44l5 8"}" stroke="#8a5a3a" stroke-width="6" stroke-linecap="round"/><path d="${jump ? "M22 26 10 12M42 26l12-14" : "M22 28 14 40M42 28l8 10"}" stroke="#fff8ea" stroke-width="7" stroke-linecap="round"/><path d="M25 24h14l5 25H20z" fill="#fff8ea" stroke="#d9cdb4"/><path d="${jump ? "M21 14c0-12 22-12 22 0l8 14H13z" : "M21 14c0-12 22-12 22 0l3 18H18z"}" fill="#c62828"/><path d="M22 11c5 3 15 3 20 0M22 15c5 3 15 3 20 0" fill="none" stroke="#1b1b1b" stroke-width="2.6"/><path d="M25 30h14l-2 10H27z" fill="#b98236"/><path d="M26 30c1-4 11-4 12 0z" fill="#E3A32B"/>`);
const drum = '<path d="M4 8v8c0 2 3.600 3.500 8 3.500s8-1.500 8-3.500V8" fill="#E3A32B"/><path d="M5 12l3.500 6L12 12.500l3.500 5.500L19 12" fill="none" stroke="#7A3E12" stroke-width="1.300"/><ellipse cx="12" cy="8" rx="8" ry="3.500" fill="#FFF6E3" stroke="#7A3E12" stroke-width="1.200"/>';

export const icons = {
  heart: svg("24 24", '<path class="heart-shape" d="M12 21C5 15.6 2.5 12.300 2.500 8.600 2.500 5.700 4.700 3.600 7.400 3.600c1.900 0 3.600 1 4.600 2.700 1-1.700 2.700-2.700 4.600-2.700 2.700 0 4.900 2.100 4.900 5C21.500 12.300 19 15.600 12 21z"/>'),
  date: svg("24 24", '<ellipse cx="12" cy="14" rx="6" ry="8.500" fill="#E3A32B"/><path d="M9 10c-1 3-1 6 .3 8.500" fill="none" stroke="#FFE08A" stroke-width="1.800" stroke-linecap="round"/><path d="M8.500 6.500 12 2l3.500 4.500c-2 1.300-5 1.300-7 0z" fill="#7A5230"/>'),
  pause: svg("24 24", '<rect x="6" y="5" width="4" height="14" rx="1.500" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.500" fill="currentColor"/>'),
  soundOn: svg("24 24", `<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11" ${line} stroke-width="2"/>`),
  soundOff: svg("24 24", `<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9.500l5 5M20.500 9.500l-5 5" ${line}/>`),
  drumOn: svg("24 24", drum),
  drumOff: svg("24 24", `${drum}<path d="M3 3l18 18" ${line}/>`),
  back: svg("24 24", `<path d="M9 5l7 7-7 7" ${line}/>`),
  heroRun: hero(0), heroJump: hero(1),
  heroSlide: svg("64 64", `<path d="M24 16l3 14M40 16l-3 14" stroke="#8a5a3a" stroke-width="6" stroke-linecap="round"/><path d="M22 26h20l8 26H14z" fill="#fff" stroke="#d9cdb4"/><path d="M12 56c2-14 10-20 20-20s18 6 20 20z" fill="#c62828"/><ellipse cx="32" cy="42" rx="9" ry="4" fill="none" stroke="#1b1b1b" stroke-width="3"/><path d="M25 22h14l-2 10H27z" fill="#b98236"/><path d="M26 22c1-4 11-4 12 0z" fill="#E3A32B"/>`),
  dates: svg("64 64", [[22, 20], [44, 32], [20, 44]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="12" fill="#E3A32B" stroke="#a8701c"/><path d="M${x - 5} ${y - 9}l5-5 5 5z" fill="#7A5230"/>`).join("")),
  star: svg("24 24", '<path class="star-shape" d="M12 2.800l2.800 5.900 6.400.8-4.700 4.400 1.200 6.400L12 17.200l-5.700 3.100 1.200-6.400L2.800 9.500l6.400-.8z"/>'),
  lanes: svg("48 32", `<path d="M14 8 5 16l9 8M34 8l9 8-9 8M8 16h32" ${line}/>`),
  jump: svg("32 32", `<path d="M6 21 16 10l10 11" ${line} stroke-width="5"/>`),
  slide: svg("32 32", `<path d="M6 7h20" ${line} stroke-width="4"/><path d="M6 14l10 11 10-11" ${line} stroke-width="5"/>`),
  cross: svg("32 32", `<path d="M7 7l18 18M25 7 7 25" ${line} stroke-width="5"/>`),
  check: svg("24 24", `<path d="M5 12.500l4.500 4.500L19 7.500" ${line} stroke-width="3.400"/>`, "tick"),
  kleija: svg("24 24", '<circle cx="12" cy="12" r="9.500" fill="#C98A3D"/><circle cx="12" cy="12" r="6.500" fill="none" stroke="#8A5422" stroke-width="1.500"/><circle cx="12" cy="12" r="2.600" fill="none" stroke="#8A5422" stroke-width="1.500"/>'),
};

// Landmark silhouettes, 64 x 56, standing on the lower edge.
const shape = (body) => svg("64 56", `<g fill="currentColor">${body}</g>`, "silhouette");
export const silhouettes = {
  buraydah: shape('<circle cx="32" cy="20" r="18"/><path d="M19 32h26l-8 9H27z"/><path d="M27 40h10v16H27z"/><path class="cut" d="M14.800 24h34.400l-.9 3.500H15.700zM18 11h28l2 3.500H16z"/>'),
  unaizah: shape('<path d="M2 32h29v24H2z"/><path d="M31 16h31v40H31zM31 16l4-6 4 6zM54 16l4-6 4 6z"/><path class="cut" d="M2 35h29l-2.400 4-2.400-4-2.400 4-2.400-4-2.400 4-2.400-4-2.400 4-2.400-4-2.400 4-2.400-4-2.400 4L6.800 35 4.400 39 2 35zM12 44h7v12h-7zM36 24h5v7h-5zM44 24h5v7h-5zM52 24h5v7h-5zM42 42h8v14h-8z"/>'),
  bukayriyah: shape('<path d="M2 30l1-3 2-3 2 3 1 3 1-3 2-3 2 3 1 3 1-3 2-3 2 3 1 3 1-3 2-3 2 3 1 3 1-3 2-3 2 3 1 3v26H2z"/><path d="M33 14l3-6 3 5h17l3-5 3 6v42H33z"/><path class="cut" d="M8 42l3-6 3 6zM19 42l3-6 3 6zM43 28h7v8h-7zM42 43h9v13h-9z"/><path class="cut" d="M39 19h3v3h-3zM46 19h3v3h-3zM53 19h3v3h-3z"/>'),
  arrass: shape('<path d="M28 8h8l5 48H23z"/><path d="M26 4h2.500v3h2V4h3v3h2V4H38v6H26z"/><path class="cut" d="M27.500 15h9v1.200h-9zM26.500 23h11v1.200h-11zM25.500 31h13v1.200h-13zM25 39h14v1.200H25zM24 47h16v1.200H24z"/>'),
  riyadh: shape('<path d="M20 2c-2 16-3 36-2 54h28c1-18 0-38-2-54h-4c0 14-3 21-8 21S24 16 24 2z"/><path d="M22 3h20v3H22z"/><path d="M10 50h44v6H10z"/>'),
  jeddah: shape('<path d="M30 52C31 34 31 18 27 6c-3-4-11-4-14 1 5-2 8-1 9 3-6 0-9 4-9 8 4-4 8-4 10-2 3 11 4 24 4 36z"/><path d="M31 52c0-16 1-30 5-40 3-4 8-3 10 0-4 0-6 2-7 5 4 0 6 3 6 6-3-2-5-2-7 0-2 9-3 19-3 29z"/><path d="M4 50c5-3 9-3 14 0s9 3 14 0 9-3 14 0 9 3 14 0v6H4z"/>'),
  alula: shape('<path d="M0 40 9 22l8 8 10-18 9 13 9-9 19 24z" opacity=".45"/><path d="M4 32h56v24H4z"/><path class="cut" d="M9 45h6v11H9zM18 45h6v11h-6zM46 44h9v12h-9zM30 33l4 0-8 22h-4z"/>'),
  najran: shape('<path d="M10 56 13 20h20l2 36z"/><path d="M12 20l1-5 3-3 3 3 1 2 3-5 3 5 1-2 3-3 3 3 1 5z"/><path d="M32 56l1-24h27l2 24z"/><path d="M33 32v-4h4v2h4v-2h4v2h4v-2h4v2h3v-2h4v4z"/><path d="M52 6h2v22h-2z"/><path d="M41 7h11v8H41z"/><path class="cut" d="M13 25h20.200v1.500H12.900zM12.400 34h20.800v1.500H12.300zM17 29h4v4h-4zM25 29h4v4h-4zM17 38h4v5h-4zM25 38h4v5h-4zM42 56V46c0-6 10-6 10 0v10zM36 37h4v4h-4zM54 37h4v4h-4z"/>'),
};
