import {writeFileSync,readFileSync} from 'node:fs';
const page=process.argv[2]?readFileSync(process.argv[2],'utf8'):await (async()=>{
  const res=await fetch('https://github.com/users/afternoct/contributions',{signal:AbortSignal.timeout(30000)});
  if(!res.ok)throw Error(String(res.status));
  return res.text();
})();
const total=page.match(/id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contributions?/i)?.[1];
const days=[...page.matchAll(/<td [^>]*data-date="([\d-]+)"[^>]*data-level="([0-4])"/g)].sort((a,b)=>a[1].localeCompare(b[1]));
if(!total||days.length<365||days.length>371) throw Error('Unexpected calendar, preserving previous chart');
const colours=['#ded5ff','#c1a7ff','#a47bfb','#7442eb','#501dc5'];
let cells='';
for (let i=0;i<days.length;i++){
 const [,date,level]=days[i];
 cells+='<rect x="'+(349+Math.floor(i/7)*14)+'" y="'+(96+i%7*20)+'" width="12" height="17" rx="3" fill="'+colours[level]+'"><title>'+date+'</title></rect>\n';
}
let path='M365 204';
for(let j=1;j<48;j++)path+='H'+(365+14*j)+'V'+(164+40*Math.round(Math.sin(j*.38)));
const snake=Array.from({length:10},(_,i)=>'<g class="part" style="animation-delay:-'+(6+i*.21)+'s"><rect x="-9" y="-9" width="19" height="19" rx="5" fill="'+(i===9?'#31dfae':'#65edc6')+'"/>'+(i===9?'<path stroke="#10112d" stroke-width="4" d="M-3 -5v4M5 -5v4"/><path stroke="#ff5a76" stroke-width="3" d="M9 4h8l4 -3m-4 3 4 3"/>':'')+'</g>').join('');
writeFileSync('activity.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1122 332" width="1122" height="332">
<title>${total} public contributions in the past year</title>
<defs><linearGradient id="wave"><stop stop-color="#ffb773"/><stop offset=".27" stop-color="#ff90ce"/><stop offset=".5" stop-color="#9d7dff"/><stop offset=".76" stop-color="#58d8ff"/><stop offset="1" stop-color="#54edba"/></linearGradient></defs>
<style>.part{offset-path:path("${path}");offset-rotate:0deg;animation:travel 24s linear infinite} @keyframes travel{0%{offset-distance:0%;opacity:0}3%,97%{opacity:1}100%{offset-distance:100%;opacity:0}}@keyframes float{to{transform:translateY(9px)}}.wave{animation:float 3s ease-in-out infinite alternate}@media(prefers-reduced-motion:reduce){.part{display:none}.wave{animation:none}}@supports not (offset-path:path("M0 0H1")){.part{display:none}}</style>
<rect x="9" width="1104" height="266" rx="35" fill="#eee9ff"/>
<g font-family="Arial, sans-serif" font-weight="bold" fill="#10101c">
<text x="44" y="68" font-size="51" letter-spacing="-2">GitHub activity</text>
<rect x="424" y="29" width="154" height="42" rx="21" fill="#d5c7ff"/><text x="501" y="58" text-anchor="middle" font-size="23">Past year</text>
<text x="42" y="180" font-size="${total.length>5?63:88}" letter-spacing="-4">${total}</text>
<text x="45" y="224" font-size="27">public contributions</text></g>
${cells}${snake}
<g fill="url(#wave)"><path opacity=".47" d="M0 307Q120 258 260 299T540 300T820 299T1122 288V332H0Z"/><path class="wave" d="M0 309C205 208 234 372 478 299S784 379 1122 290V335H0Z"/></g></svg>`);
