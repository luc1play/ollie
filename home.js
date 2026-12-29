// The homes that help each other, on the details page
{
const $ = i => document.getElementById(i);
const small = (x, y, c, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-20 0q2-34 20-34T20 0z" fill="${c}"/><circle cy="-46" r="24" fill="${c}"/><circle cy="-46" r="18" fill="#05080a"/><rect x="-9" y="-52" width="6" height="12" rx="3" fill="#e8fbff"/><rect x="3" y="-52" width="6" height="12" rx="3" fill="#e8fbff"/></g>`;
const home = (x, y, w, l) => `<g transform="translate(${x} ${y})"><path class="roof" d="M${-w - 14} -78 0 -138 ${w + 14} -78z"/><path class="wall" d="M${-w} -80H${w}V22H${-w}z"/>${l.map(([dx, c]) => small(dx, 22, c, 1)).join('')}</g>`;
$('homes').innerHTML = home(130, 250, 74, [[-32, '#a3b88f'], [32, '#cdcac6']]) + home(330, 190, 50, [[0, '#d98a68']]) + home(520, 260, 74, [[-32, '#9fd4d7'], [32, '#e0c79a']]);
}
