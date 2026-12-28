// The day you can drag through, and the homes that help each other
{
const $ = i => document.getElementById(i), cv = document.querySelector('canvas[data-v=day]'); let view = null;
const R = o => ({ring: 'off', mood: 'calm', yaw: 0, az: 12, el: 6, fit: 3.7, ty: 1.55, ...o});
const DAY = [
  ['7:00 am', '“Good morning. It’s 3 degrees and cloudy.”', 'His light came up slowly before the alarm did.', '#f3c98b', R({screen: 'alarm', ring: 'on', ringColor: '#ffb45c'})],
  ['7:40 am', '“Yes, take a coat. Snow’s coming later.”', 'You only asked about now. He looked at the whole day.', '#bcd5db', R({screen: 'weather', az: -10})],
  ['8:20 am', '“The drive is slow. Leave in five minutes.”', 'He put your calendar and the traffic together.', '#a9d5d3', R({screen: 'calendar', yaw: 14})],
  ['12:30 pm', 'Everyone’s out, so he keeps watch.', 'Nothing happens. He doesn’t message you about nothing.', '#b4c8a2', R({screen: 'guarding', yaw: -26})],
  ['5:45 pm', '“Next: fold in the spinach.”', 'One step at a time, while your hands are busy.', '#e9c08f', R({screen: 'cook', yaw: -10, fit: 2.6, ty: 2.0})],
  ['6:10 pm', 'The pasta timer runs round his face.', 'You can read it from the door.', '#ec9a7c', R({screen: 'timer', ring: 'timer', ringColor: '#ffb45c', yaw: 8})],
  ['8:00 pm', '“Here’s something calm.”', 'Slide a finger round the glass to turn it down.', '#9db7ad', R({screen: 'music', yaw: 12})],
  ['9:30 pm', '“Light at 30 percent.”', 'Say it, or turn the edge of his face.', '#7f9c9c', R({screen: 'lamp', yaw: -8})],
  ['11:00 pm', '“Good night. First up tomorrow is the dentist.”', 'Then he goes dark, and stays quiet until you need him.', '#5d7480', R({screen: 'blank', mood: 'sleepy', light: .7})]];
const show = () => { const i = +$('hour').value, [t, l, w, c, v] = DAY[i]; $('when').textContent = t; $('line').textContent = l; $('whyday').textContent = w; $('hour').setAttribute('aria-valuetext', t); $('day').style.setProperty('--d', c); $('day').classList.toggle('late', i > 7); view?.go({light: 1, ...v}); };
$('hour').oninput = show; show();
if (window.THREE && window.Ollie && !document.body.classList.contains('flat')) Ollie.load('').then(() => { view = new Ollie.View(cv, {skin: 'pebble', ...DAY[0][4]}); show(); }).catch(() => {});
const small = (x, y, c, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-20 0q2-34 20-34T20 0z" fill="${c}"/><circle cy="-46" r="24" fill="${c}"/><circle cy="-46" r="18" fill="#05080a"/><rect x="-9" y="-52" width="6" height="12" rx="3" fill="#e8fbff"/><rect x="3" y="-52" width="6" height="12" rx="3" fill="#e8fbff"/></g>`;
const home = (x, y, w, l) => `<g transform="translate(${x} ${y})"><path class="roof" d="M${-w - 14} -78 0 -138 ${w + 14} -78z"/><path class="wall" d="M${-w} -80H${w}V22H${-w}z"/>${l.map(([dx, c]) => small(dx, 22, c, 1)).join('')}</g>`;
$('homes').innerHTML = home(130, 250, 74, [[-32, '#a3b88f'], [32, '#cdcac6']]) + home(330, 190, 50, [[0, '#d98a68']]) + home(520, 260, 74, [[-32, '#9fd4d7'], [32, '#e0c79a']]);
}
