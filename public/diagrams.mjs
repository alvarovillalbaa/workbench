const camera = `
 <g fill="#e0e5e9">
  <path d="M92 88l202-36 82 32-198 43z"/>
  <path d="M92 88l86 39v111l-86-45z" fill="#b9c3cf"/>
  <path d="M178 127l198-43v107l-198 47z" fill="#fbfcfc"/>
  <path d="M113 100v103m51-83v108M142 87l110-20 25 10-109 21z"/>
  <path d="M130 144l17 8v11l-17-8z" fill="#384454"/>
  <path d="M345 106l20-4v7l-20 4z" class="fill"/>
  <ellipse cx="294" cy="72" rx="18" ry="6" fill="#f3f5f8"/>
  <path d="M276 71v-7h36v7c-5 8-29 8-36 0" fill="#a4b0ba"/>
  <ellipse cx="294" cy="65" rx="18" ry="6" class="fill"/>
  <path d="M269 121l29 13 3 81-30-10C228 191 235 123 269 121" fill="#9ba9b5"/>
  <g transform="rotate(13 292 175)">
   <ellipse cx="292" cy="175" rx="40" ry="46" fill="#fff"/>
   <ellipse cx="292" cy="175" rx="33" ry="39" fill="#44566c"/>
   <ellipse cx="292" cy="175" rx="23" ry="28" fill="#142b44"/>
   <ellipse cx="282" cy="164" rx="7" ry="9" fill="#fff"/>
  </g>
 </g>
 <path d="M92 72V43m202-6V9M92 53l202-36M394 84h33m-33 107h33m-12-107v107"/>
 <text x="169" y="29" transform="rotate(-10 169 29)">65</text><text x="424" y="142">48</text>
 <path stroke-dasharray="6,5" d="M56 140l43-8m228 41l69 25M53 210l58-12M347 88l28-38"/>
`;
const robot = `
 <g transform="rotate(-8 225 136)">
  <rect x="181" y="135" width="86" height="82" rx="19" fill="#bfcbd8"/>
  <rect x="95" y="60" width="270" height="129" rx="46" fill="#c6ced8"/>
  <rect x="106" y="68" width="248" height="124" rx="42" fill="#fafbfb"/>
  <circle cx="170" cy="128" r="44" fill="#1d334a"/><circle cx="288" cy="128" r="44" fill="#1d334a"/>
  <circle cx="181" cy="122" r="23" class="fill"/><circle cx="299" cy="122" r="23" class="fill"/>
  <circle cx="189" cy="111" r="9" fill="white"/><circle cx="307" cy="111" r="9" fill="white"/>
  <path stroke-dasharray="4,4" d="M105 128H50m238-70V16M170 58V16M170 25h118M355 128h61"/>
  <text x="197" y="47">Ø 32,5</text>
 </g>
 <path d="M366 75q49 18 27 81m-4-10 4 10 10-7M93 185q-35-16-26-68m5 9-5-9-9 7" class="orange"/>
`;
const panel = `
 <path d="M118 176l85-16 112 31-90 22z" fill="#c8d1d8"/>
 <path d="M190 125l38 8v56l-38-11z" fill="#95a4b6"/>
 <g transform="translate(48 75) skewY(-6)">
 <rect x="0" y="6" width="350" height="110" rx="8" fill="#adbbc7"/>
 <rect x="8" y="0" width="350" height="110" rx="8" fill="#fafbfc"/>
 <rect x="18" y="10" width="330" height="90" rx="4" fill="#1d334a"/>
 <g stroke="white"><path d="M42 37h98m-98 13h50m-50 13h72m-72 13h32m92-46v50"/></g>
 <path class="orange" d="M184 77l21-20 27 8 24-37 12 30 18-11 13 22 33-37" style="stroke-width:4"/>
 <path d="M8-7v-24m350 24v-24M8-20h350M366 0h24m-24 110h24M382 0v110"/>
 <text x="164" y="-25">192</text><text x="389" y="61">60</text>
 </g>
`;
const mirror = `
 <rect x="108" y="24" width="235" height="208" rx="7" fill="#b7c3d0"/>
 <rect x="117" y="32" width="215" height="191" rx="5" fill="#edf1f3"/>
 <path d="M136 159L245 50m-75 100 48-48m-15 78 90-90" stroke="white" style="stroke-width:9"/>
 <path d="M299 79l19-14h26V47h-24l-21 17" fill="#bcc5ce"/>
 <rect x="242" y="80" width="131" height="85" rx="9" fill="#a0afbd"/>
 <rect x="235" y="75" width="131" height="85" rx="9" fill="#fff"/>
 <rect x="247" y="85" width="107" height="65" fill="#eaece6"/>
 <rect x="260" y="106" width="10" height="10" class="fill"/>
 <path d="M279 109h63m-82 18h69m-69 9h43"/>
 <text x="279" y="101" font-size="12">09.45</text>
 <path d="M235 178v24m131-24v24m-131-10h131M87 36H42m45 186H42m14 0V36"/>
 <text x="286" y="213">115</text>
`;
export function drawing(i) {
  return (
    '<svg class="shape" viewBox="0 0 470 260" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    [
      camera,
      robot,
      panel,
      mirror,
      `<path d="M104 84l132-53 132 53-132 57Z" fill="#fff"/><path d="M104 84v91l132 58v-92Z" fill="#c6ced8"/><path d="M368 84v91l-132 58v-92Z" fill="#e1e9ed"/><path class="orange" d="M236 141v92M104 84l132 57 132-57"/><path d="M236 31v91L104 175m132-53 132 53" stroke-dasharray="4,4"/>`,
    ][i] +
    "</svg>"
  );
}
