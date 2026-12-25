import {PROVINCES,CITIES} from '../data/world.js';
import {LAND} from '../data/geography.js';
// Shared edges, written once so neighboring provinces meet exactly.
const east='270,55 274,72 268,84 285,100 272,114 274,135 259,151 264,166 250,190';
const south='250,190 228,188 204,197 190,205 172,198 157,201 130,185';
const west='250,190 263,212 257,226 272,248 270,267 290,300';
const bend='290,300 271,312 269,322 240,340 245,353 232,375 235,399 230,420 207,417 196,427 170,430';
const ridge='170,430 158,417 145,400 129,396 120,380 100,370';
const rev=s=>s.split(' ').reverse().join(' ');
const shapes=[
 '130,185 138,170 132,153 143,141 123,131 109,112 118,103 124,84 147,65 155,69 169,54 186,56 201,47 218,53 228,47 246,51 259,45 '+east+' '+south,
 '270,55 286,45 309,46 312,64 327,78 325,86 311,97 319,109 332,104 338,90 330,76 349,60 369,69 366,92 380,112 377,134 392,153 391,173 410,182 401,203 418,221 400,245 405,264 392,278 400,300 373,329 350,326 340,360 320,344 307,318 '+rev(west)+' '+rev(east),
 rev(south)+' '+west+' '+bend+' '+ridge+' 111,356 109,341 123,326 116,301 129,273 128,252 136,232 127,209',
 rev(ridge)+' 151,445 148,465 125,461 104,470 85,453 76,432 58,424 64,400 56,388 79,383',
 rev(bend)+' 307,318 320,344 340,360 349,394 376,401 372,415 404,429 393,454 376,465 370,493 346,486 325,506 300,493 290,510 267,494 245,501 230,480 202,468 196,451'
];
const labels=[[200,148],[335,252],[209,300],[111,442],[301,404]];
const islands='M70 113l12 -9 14 3 -11 6Z M116 70l17 -8 7 2 -15 7Z M141 51l19 -5 8 3 -22 5Z M169 40l31 -6 -6 5 -23 5Z M205 35l14 -4 9 3 -20 5Z M232 34l24 -3 -4 4 -21 3Z M261 36l26 -5 5 3 -24 5Z M297 34l16 -5 6 4 -19 4Z';
export function atlas(){
 const land=LAND.map(p=>p.d.replace('L118.4,196.8 L81.0,95.4 L120.1,31.8 L287.2,15.5 L324.3,81.7 L460.1,-66.2','L118,197 139,179 145,121 203,78 268,84 310,122 355,98 356,55 391,37 405,47 428,9 449,4 438,-31 460,-66')
 .replace('L81.0,95.4 L118.4,196.8','L55,94 80,96 81,119 109,147 103,167 118,197'));
 return `<svg id="map" role="group" aria-label="Frisia">
 <defs>
 <linearGradient id="tide" x2=".3" y2="1"><stop stop-color="#23465b"/><stop offset="1" stop-color="#7fa8ab"/></linearGradient>
 <pattern id="chart" width="65" height="65" patternUnits="userSpaceOnUse"><path d="M65 0H0V65" fill="none" stroke="#faf1cd" opacity=".22" stroke-width=".65"/></pattern>
 <pattern id="field" width="46" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)"><path fill="#fff7db" opacity=".07" d="M0 0h20v18H0z M27 18h19v16H27z"/><path d="M0 18H46M24 0V34" fill="none" stroke="#463915" opacity=".1" stroke-width=".5"/></pattern>
 <g id="grove" fill="#384537" opacity=".29"><path d="M0 4l3 -7 3 7zM7 1l3 -7 3 7zM13 6l3 -7 3 7z"/></g>
 </defs>
 <rect x="-2200" y="-1500" width="4900" height="3500" fill="url(#tide)"/>
 <rect x="-2200" y="-1500" width="4900" height="3500" fill="url(#chart)"/>
 ${land.map((d,i)=>`<path class="foreign" d="${d}" fill="${['#c4af91','#c8b99e','#c3ae99','#c7a189','#abb8a8','#aec0a9','#aec0a9'][i]}" stroke="#80775f" stroke-width=".85"><title>${LAND[i].name}</title></path>`).join('')}
 <path d="${islands}" fill="#d4be8c" stroke="#ecdfbb" stroke-width=".7"/>
 <text x="112" y="13" class="sea" text-anchor="middle">NORTH SEA</text>
 <text x="-25" y="274" class="nation" transform="rotate(-15 -25 274)">NETHERLANDS</text><text x="536" y="338" class="nation">GERMANY</text>
 <text x="2" y="147" class="abroad">Groningen</text><text x="442" y="222" class="abroad">Bremen</text>
 ${PROVINCES.map((p,i)=>`<polygon class="province" tabindex="0" role="button" aria-label="${p.name}" data-p="${p.id}" points="${shapes[i]}"><title>${p.name}</title></polygon><polygon points="${shapes[i]}" fill="url(#field)" pointer-events="none"/>`).join('')}
 <g pointer-events="none">
 ${[[149,91],[228,75],[174,254],[196,267],[145,289],[205,366],[350,151],[308,288],[289,361],[325,431],[263,470],[72,415],[430,356],[470,320],[24,341],[495,155],[514,145]].map(([x,y])=>`<use href="#grove" x="${x}" y="${y}"/>`).join('')}
 <path class="river" d="M215 545 Q206 475 173 437T161 382 Q137 363 157 335T163 289 Q140 267 177 220 Q199 201 182 172 Q146 165 132 141 L104 135 M126 416 Q94 407 38 390 M337 201 Q365 216 400 181 Q390 128 372 103 L361 61"/>
 <path class="rail" d="M142 129L190 171 180 216 158 333 164 384 310 456 342 198 322 81 M114 411L164 384 M190 171L342 198 M196 99L142 129"/>
 ${labels.map(([x,y],i)=>`<text class="pname" x="${x}" y="${y}">${PROVINCES[i].name.toUpperCase()}</text><text class="metric" text-anchor="middle" x="${x}" y="${y+13}"></text>`).join('')}
 </g>
 ${CITIES.map(([name,x,y],i)=>`<g class="city" transform="translate(${x} ${y})" data-city="${i}" tabindex="0" role="button" aria-label="${name}"><circle r="10" opacity="0"/><circle r="${i?3.2:6}"/>${i?'':'<path d="M0 -4L1 -1 4 -1 2 1 3 4 0 2 -3 4 -2 1 -4 -1 -1 -1Z"/>'}<text x="${[1,6,8].includes(i)?-7:8}" text-anchor="${[1,6,8].includes(i)?'end':'start'}" y="4">${name}</text></g>`).join('')}
 </svg>`;
}
