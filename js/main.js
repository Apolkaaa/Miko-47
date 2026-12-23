const dialog = document.querySelector('dialog');
const title = document.querySelector('#modalTitle');
for(const button of document.querySelectorAll('[data-book]')){
 button.addEventListener('click',()=>{
  title.textContent = button.dataset.book === 'project' ? 'Исследовательский проект' : 'Индивидуальное исследование';
  dialog.showModal();
 });
}
document.querySelector('#save').addEventListener('click',()=>{
 const text = ['Мико-47', title.textContent, document.querySelector('textarea').value].join('\n\n');
 const url = URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='Мико-47 — памятка.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),500);
});
document.querySelector('#menu').addEventListener('click',()=>document.querySelector('#menu').hidePopover());
function fitQuestions(){
 const ctx=document.createElement('canvas').getContext('2d');
 for(const summary of document.querySelectorAll('summary')){
  const label=summary.querySelector('.qtext'),style=getComputedStyle(summary);
  ctx.font='100px '+style.fontFamily;
  const space=summary.clientWidth-summary.querySelector('.qno').offsetWidth-parseFloat(style.columnGap)-3;
  label.style.fontSize=Math.min(parseFloat(style.fontSize),100*space/ctx.measureText(label.textContent).width)+'px';
 }
}
new ResizeObserver(fitQuestions).observe(document.querySelector('main'));
document.fonts.ready.then(fitQuestions);

const sample = document.querySelector('#tech .photo');
const lens = sample.querySelector('.loupe');
const sampleImage = sample.querySelector('img');
const locations = [[.38,.42], [.69,.54], [.48,.72]];
let fragment = 0;

function placeLens() {
  const [x,y] = locations[fragment];
  const width = sample.clientWidth;
  const height = sample.clientHeight;
  const diameter = lens.offsetWidth;
  const zoom = 2.2;
  const scale = Math.max(width / sampleImage.naturalWidth, height / sampleImage.naturalHeight);
  const imageWidth = sampleImage.naturalWidth * scale;
  const imageHeight = sampleImage.naturalHeight * scale;
  lens.style.left = (width * x - diameter / 2) + 'px';
  lens.style.top = (height * y - diameter / 2) + 'px';
  lens.style.backgroundSize = imageWidth * zoom + 'px ' + imageHeight * zoom + 'px';
  const offsetX = diameter / 2 - (width * x + (imageWidth - width) / 2) * zoom;
  const offsetY = diameter / 2 - (height * y + (imageHeight - height) / 2) * zoom;
  lens.style.backgroundPosition = offsetX + 'px ' + offsetY + 'px';
}
sampleImage.addEventListener('load', placeLens);
new ResizeObserver(placeLens).observe(sample);
sample.querySelector('.zoom').addEventListener('click', () => {
  fragment = (fragment + 1) % locations.length;
  placeLens();
});

const sphere = document.querySelector('.sphere');
const context = sphere.getContext('2d');
const size = sphere.width;
const center = size / 2;
const radius = center * .91;
const particles = Array.from({length: 100}, () => {
  const angle = Math.random() * Math.PI * 2;
  const z = Math.random() * 2 - 1;
  const depth = Math.cbrt(Math.random());
  const spread = Math.sqrt(1 - z * z) * depth;
  return {x: spread * Math.cos(angle), y: spread * Math.sin(angle), z: z * depth, phase: angle};
});
const globe = context.createRadialGradient(center*.73, center*.59, 3, center, center, radius);
globe.addColorStop(0, '#f7f7f5');
globe.addColorStop(.63, '#d3d4d7');
globe.addColorStop(.89, '#b8bac0');
globe.addColorStop(.97, '#dadbdc');
globe.addColorStop(1, '#fafaf9');
let speed = 1;
let elapsed = 0;
let lastFrame = 0;
let running = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let visible = false;
let frame = 0;

function renderSphere(now) {
  frame = 0;
  if (running && lastFrame) elapsed += Math.min(now - lastFrame, 50) * speed / 1000;
  lastFrame = now;
  const angle = elapsed * .12;
  const projected = particles.map(point => {
    const x = point.x * Math.cos(angle) - point.z * Math.sin(angle);
    const z = point.z * Math.cos(angle) + point.x * Math.sin(angle);
    return {x: center + radius * (.94*x + .018*Math.sin(elapsed+point.phase)),
            y: center + radius * (.94*point.y + .018*Math.cos(elapsed+point.phase)), z};
  });
  context.clearRect(0,0,size,size);
  context.beginPath();
  context.arc(center,center,radius,0,Math.PI*2);
  context.fillStyle = globe;
  context.fill();
  projected.forEach((point,index) => {
    for (let j = index + 1; j < projected.length; j++) {
      const other = projected[j];
      const distance = Math.hypot(point.x-other.x, point.y-other.y, radius*(point.z-other.z));
      const reach = speed > 1 ? 94 : 77;
      if (distance >= reach) continue;
      context.strokeStyle = 'rgba(77,65,88,' + (.48*(1-distance/reach)+.07) + ')';
      context.beginPath();
      context.moveTo(point.x,point.y);
      context.lineTo(other.x,other.y);
      context.stroke();
      if ((index+j)%7===0) {
        const t = (elapsed*.48 + index*.13)%1;
        context.fillStyle = '#fff';
        context.beginPath();
        context.arc(point.x+(other.x-point.x)*t,point.y+(other.y-point.y)*t,1.8,0,Math.PI*2);
        context.fill();
      }
    }
    context.fillStyle = point.z > 0 ? '#62586b' : '#a6a1a8';
    context.beginPath();
    context.arc(point.x,point.y,1.9+point.z,0,Math.PI*2);
    context.fill();
  });
  if (visible && running) frame = requestAnimationFrame(renderSphere);
}
function refreshSphere() {
  cancelAnimationFrame(frame);
  lastFrame = 0;
  renderSphere(performance.now());
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  refreshSphere();
}).observe(sphere);
const pause = document.querySelector('.stop');
function updatePlayback() {
  pause.textContent = running ? 'Ⅱ' : '▷';
  pause.setAttribute('aria-label', running ? 'Приостановить анимацию' : 'Продолжить анимацию');
  refreshSphere();
}
pause.addEventListener('click', () => { running = !running; updatePlayback(); });
updatePlayback();
for (const mode of document.querySelectorAll('[data-mode]')) {
  mode.addEventListener('click', () => {
    speed = mode.dataset.mode === 'task' ? 1.8 : 1;
    document.querySelectorAll('[data-mode]').forEach(item => item.setAttribute('aria-pressed',String(item===mode)));
    refreshSphere();
  });
}
