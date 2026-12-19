// Gezeichnete Figuren für „Rettet die Thesis“: die Thesis auf Beinen und der Aktenvernichter
const T = 'stroke="#1b2340" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';

export const THESIS = `<svg viewBox="0 0 90 100" aria-hidden="true">
<g class="beine"><path d="M34 80v13h-9" fill="none" ${T}/><path d="M56 80v13h9" fill="none" ${T}/></g>
<path d="M14 6h44l18 18v58H14z" fill="#fff" ${T}/><path d="M58 6v18h18" fill="#cddfe9" ${T}/>
<path d="M24 20h22M24 66h42M24 74h30" fill="none" stroke="#9fb4c4" stroke-width="4" stroke-linecap="round"/>
<circle cx="35" cy="40" r="8" fill="#fff" ${T}/><circle cx="56" cy="40" r="8" fill="#fff" ${T}/>
<circle cx="32" cy="40" r="3" fill="#1b2340"/><circle cx="53" cy="40" r="3" fill="#1b2340"/>
<ellipse cx="45" cy="56" rx="6" ry="4" fill="#7c1128"/></svg>`;

export const VERNICHTER = `<svg viewBox="0 0 110 100" aria-hidden="true">
<path d="M14 92l-6 6M80 92l6 6" ${T}/><rect x="8" y="20" width="78" height="72" rx="10" fill="#5d6b86" ${T}/>
<path d="M8 72h78v10q0 10-10 10H18q-10 0-10-10z" fill="#465270" ${T}/>
<path d="M22 12l20 12M72 12L52 24" ${T}/><circle cx="34" cy="38" r="9" fill="#ffc51f" ${T}/><circle cx="60" cy="38" r="9" fill="#ffc51f" ${T}/>
<circle cx="37" cy="39" r="3.5" fill="#e5252f"/><circle cx="63" cy="39" r="3.5" fill="#e5252f"/>
<g class="maul"><path d="M30 56h72v22H30z" fill="#7c1128" ${T}/><path d="M34 57l7 9 7-9 7 9 7-9 7 9 7-9 7 9 7-9 7 9M34 77l7-8 7 8 7-8 7 8 7-8 7 8 7-8 7 8" fill="#fff" stroke="#1b2340" stroke-width="2.5" stroke-linejoin="round"/></g></svg>`;
