const stages = {
  acquire: ['Acquisition board','Capture and check the signal','Read the biopotential channels, check electrode impedance and battery level, and stream samples wirelessly.'],
  monitor: ['Mobile and desktop','Follow the recording live','Watch incoming waveforms in the WeChat Mini Program or on a desktop. Use the phone interface to update device firmware.'],
  analyze: ['Cloud and experimental events','Find the response to a stimulus','Store recordings in Tencent Cloud and use stimulus markers to locate the EEG samples for an individual trial.']
};
const buttons = [...document.querySelectorAll('[data-step]')];
for (const button of buttons) {
  button.addEventListener('click', () => {
    const selected = stages[button.dataset.step];
    document.querySelector('#flow-kicker').textContent = selected[0];
    document.querySelector('#flow-quote').textContent = selected[1];
    document.querySelector('#flow-description').textContent = selected[2];
    for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
  });
}
const canvas = document.querySelector('#hero-wave');
const ctx = canvas.getContext('2d');
function draw() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr,dpr);
  ctx.strokeStyle = '#25453f';
  ctx.lineWidth = 1;
  for (let x=0; x<w; x+=23) {
    ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke();
  }
  for (let y=0; y<h; y+=23) {
    ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke();
  }
  const pulse = (t, center, width) => Math.exp(-(((t-center)/width)**2));
  ctx.beginPath();
  for (let x=0; x<=w; x+=1) {
    const t = ((x / w) * 3.35 + .06) % 1;
    const beat = .11*pulse(t,.19,.052)-.13*pulse(t,.343,.017)+pulse(t,.37,.013)
      -.28*pulse(t,.4,.019)+.22*pulse(t,.63,.079);
    const y = h*.60 - h*.38*beat + 1.4*Math.sin(x/13) + .65*Math.sin(x/4);
    if (x===0) ctx.moveTo(x,y);
    else ctx.lineTo(x,y);
  }
  ctx.strokeStyle='#a5e7aa'; ctx.lineWidth=2.2;
  ctx.lineJoin='round'; ctx.stroke();
}
if (ctx) {
  draw();
  new ResizeObserver(draw).observe(canvas);
}
