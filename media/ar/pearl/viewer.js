(() => {
'use strict';
const base = new URL('.',document.currentScript.src);
const panel=document.querySelector('#ar-assembly'), $=k=>panel.querySelector('.pw-'+k);
const video=panel.querySelector('video'),canvas=panel.querySelector('canvas'),split=$('split').querySelector('input');
const read=$('readout'), stage=$('viewport'),status=$('status');
const views=[
 ['Pearl White','The left temple houses the display driver, EEG board and battery. The slimmer right temple carries the electrode flex.'],
 ['Inside the frame','A translucent housing reveals the circuit boards and the flex that follows the brow to the right temple.'],
 ['Exploded assembly','Move the slider to separate the frame, optics, flex and electronics. The layers illustrate how the parts fit together.'],
 ['Left temple','The display driver sits nearest the projector, followed by the acquisition board and battery.'],
 ['Electrode routing','The short branch feeds the left electrode connector. The long branch crosses the brow to reach the right temple.'],
 ['Left-eye optics','The MicroLED projector sits beside the waveguide. A short flex connects it to the driver in the left temple.']
];
const filmText=['Assembly and EEG setup','See how the glasses fit together, where the EEG electrodes connect and how a visual cue appears in the display.'];
const points=[
 ['Waveguide','The waveguide directs the projected image toward the wearer’s left eye.',[34,0,0],[3,-58,-6]],
 ['Projector','The green JBD MicroLED module projects a 640 × 480 image into the waveguide.',[65,6,8],[8,0,7]],
 ['Display driver','The driver generates the display supplies and shifts the SPI signals to the module’s logic level.',[71,38,-3],[-12,34,7]],
 ['EEG board','Two ADS1298 converters record 16 channels. The nRF52840 sends the samples over Bluetooth Low Energy.',[74,89,1],[-12,44,7]],
 ['Battery bay','The rear tray reserves space for a removable cell. The battery shown here is a placeholder.',[73,134,3],[-12,57,7]],
 ['Brow flex','The longer branch of the electrode circuit crosses the brow in a covered channel.',[0,7,17.1],[0,0,53]],
 ['Left connector','The short branch ends at a nine-contact magnetic interface on the left temple.',[81,140,5],[0,0,53]],
 ['Right connector','The long branch reaches the matching magnetic interface on the right temple.',[-77,140,5],[0,0,53]],
 ['Board flex','The curved R4 flex links the acquisition board and the driver through an 18-pin interface.',[71,64,-5],[-16,35,-5]],
 ['Optical flex','The A2.1 flex connects the display driver to the projector. Its stiffened ends support the connectors.',[65,15,-5],[-16,28,-7]],
 ['Front frame','The printed front frame retains the waveguide on the left and a conventional lens on the right.',[0,0,6],[0,-84,-20]],
 ['Right lens','A conventional lens sits in front of the wearer’s right eye.',[-35,0,0],[-3,-58,-6]],
 ['Brow cover','The removable cover protects the electrode flex above the lenses.',[0,6,19],[0,0,83]],
 ['Right temple','The right temple contains a channel for the electrode flex and its magnetic connector.',[-76,85,-2],[-35,13,-28]]
];
const markSets=[[11,0,7],[3,4,0,7],[12,3,0,13],[2,3,4,8],[5,6,7],[0,1,9]];
const captions=(c)=>{read.children[0].textContent=c[0];read.children[1].textContent=c[1]};
let inView=false,stop=false,mode='film',index=0,labels=false,hot=-1,render=null,loading=false,failed=false;
let az=-25,el=17,zoom=1,spread=1,frame=0;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
function btn(b,label){b.setAttribute('aria-label',label);b.title=label}
function press(b,on){b.setAttribute('aria-pressed',String(on))}
function showPoster(){
 if(!video.hasAttribute('poster'))video.poster=video.dataset.poster;
}
function play(){showPoster();if(video.paused)video.play().catch(()=>playing())}
function playback(){
 if(mode==='film'&&inView)showPoster();
 if(mode==='film'&&inView&&!document.hidden&&!stop&&!panel.closest('article').hidden)play();
 else video.pause();
}
function playing(){panel.classList.toggle('pw-playing',!video.paused);btn($('toggle'),video.paused?'Play':'Pause')}
function time(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
const timeline=$('timeline'),durationLabel=timeline.nextElementSibling;
function syncDuration(){
 const seconds=video.duration;
 if(!Number.isFinite(seconds)||seconds<=0)return;
 timeline.max=String(seconds);
 const tenths=Math.round(seconds*10);
 durationLabel.textContent=time(tenths/10)+(tenths%10?'.'+tenths%10:'');
 progress();
}
function progress(){
 const duration=Number(timeline.max),t=clamp(video.currentTime,0,duration);
 timeline.value=t;
 timeline.style.setProperty('--v',(100*t/duration)+'%');
 const label=t>=duration?durationLabel.textContent:time(t);
 $('time').textContent=label;
 timeline.setAttribute('aria-valuetext',label+' of '+durationLabel.textContent);
}
video.addEventListener('loadedmetadata',syncDuration);
video.addEventListener('durationchange',syncDuration);
syncDuration();
function clock(){progress();if(!video.paused)requestAnimationFrame(clock)}
video.controls=false;
video.addEventListener('play',()=>{playing();clock()});
video.addEventListener('pause',playing);video.addEventListener('timeupdate',progress);
$('toggle').onclick=video.onclick=()=>{stop=!video.paused;if(stop)video.pause();else play()};
timeline.oninput=e=>{video.currentTime=+e.target.value;progress()};
document.addEventListener('visibilitychange',playback);
new IntersectionObserver(q=>{inView=q[0].intersectionRatio>=.24;playback()},{threshold:[0,.24]}).observe($('window'));
function syncNav(){
 const active=!document.querySelector('#ar').hidden;
 for(const id of ['assembly','bench','inspector'])document.querySelector('#ar-nav-'+id).hidden=!active;
 if(!active){video.pause();if(panel.classList.contains('pw-expanded'))leave()}
}
// The other project's demo should not compete with the assembly or inspector.
const cloudDemo=document.querySelector('#platform video');
function syncCloud(){
 if(!cloudDemo)return;
 if(cloudDemo.closest('article').hidden)cloudDemo.pause();
 else if(cloudDemo.preload==='none')cloudDemo.preload='metadata';
}
if(cloudDemo){
 new MutationObserver(syncCloud).observe(cloudDemo.closest('article'),{attributes:true,attributeFilter:['hidden']});
 document.addEventListener('DOMContentLoaded',syncCloud);
}
new MutationObserver(syncNav).observe(document.querySelector('#ar'),{attributes:true,attributeFilter:['hidden']});
let yBefore=0;
function expand(on){
 panel.classList.toggle('pw-expanded',on);btn($('full'),on?'Exit fullscreen':'Enter fullscreen');
 if(!on)window.scrollTo(0,yBefore);
 draw();
}
function leave(){if(document.fullscreenElement===panel)document.exitFullscreen().catch(()=>expand(false));else expand(false)}
$('full').onclick=async()=>{
 if(panel.classList.contains('pw-expanded')){leave();return}
 yBefore=window.scrollY;expand(true);
 if(panel.requestFullscreen)try{await panel.requestFullscreen()}catch{}
};
document.addEventListener('fullscreenchange',()=>expand(document.fullscreenElement===panel));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('pw-expanded'))leave()});
function draw(){if(frame||mode!=='model'||!render)return;frame=requestAnimationFrame(()=>{frame=0;if(mode==='model')render()})}
function info(k){
 hot=k;captions(k<0?views[index]:points[k]);
 for(const b of $('markers').children)press(b,+b.dataset.index===k);
}
function marks(){
 $('markers').replaceChildren();info(-1);press($('mark'),labels);btn($('mark'),labels?'Hide labels':'Show labels');
 if(!labels)return;
 markSets[index].forEach((k,i)=>{
  const b=document.createElement('button');b.type='button';b.className='pw-spot';b.dataset.index=k;b.textContent=i+1;
  b.setAttribute('aria-label',points[k][0]);press(b,false);
  const title=document.createElement('span');title.textContent=points[k][0];b.append(title);
  b.onclick=()=>info(hot===k?-1:k);$('markers').append(b)
 });
}
function setMode(which,v=0){
 mode=which;panel.dataset.mode=which;
 const film=mode==='film';video.hidden=!film;stage.hidden=film;
 $('filmbar').hidden=!film;$('orbitbar').hidden=film;$('controls').hidden=film;
 press($('film'),film);press($('inspect'),!film);
 if(film){showPoster();captions(filmText);playback();return}
 video.pause();choose(v);
 if(!loading&&!render&&!failed){
  loading=true;status.textContent='Loading model…';
  if(!$('fallback').hasAttribute('src'))$('fallback').src=video.dataset.poster;
  loadAssembly();
 }
}
$('inspect').onclick=()=>{if(mode!=='model')setMode('model',index)};
$('film').onclick=()=>{stop=false;setMode('film');play()};
$('mark').onclick=()=>{labels=!labels;marks();draw()};
const defaults=[[-25,17],[53,20],[-51,15.7],[-96,12],[39,42],[34,21]];
function reset(){
 [az,el]=defaults[index];zoom=1;spread=1;split.value=100;slider();info(-1);draw();
}
function slider(){
 spread=+split.value/100;split.style.setProperty('--v',split.value+'%');
 $('split').querySelector('output').value=split.value+'%';draw()
}
function choose(v){
 index=v;
 for(const b of $('views').children)press(b,+b.dataset.view===v);
 $('split').hidden=v!==2||failed;
 labels=v>0&&!failed;marks();reset();if(failed)still()
}
function still(){
 $('fallback').hidden=false;
 $('fallback').src=new URL(index===0?'pearl.webp':'view-'+index+'.webp',base);
 $('fallback').alt=views[index][0];
}
function fallback(){
 failed=true;render=null;canvas.hidden=true;labels=false;marks();still();
 for(const a of ['help','mark','out','in','reset','split'])$(a).hidden=true;
 status.textContent='Static preview · 3D unavailable';
}
split.oninput=slider;
$('reset').onclick=reset;
function magnify(z){zoom=clamp(z,.62,3.8);draw()}
$('out').onclick=()=>magnify(zoom/1.2);$('in').onclick=()=>magnify(zoom*1.2);
for(const b of $('views').children)b.onclick=()=>choose(+b.dataset.view);
for(const b of document.querySelectorAll('#ar [data-preset]'))b.onclick=()=>{
 setMode('model',+b.dataset.preset);
 panel.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
 $('views').children[index].focus({preventScroll:true});
};
function viaHash(){if(location.hash==='#ar-assembly')setMode('model',index)}
window.addEventListener('hashchange',viaHash);
document.querySelector('#ar-nav-assembly').addEventListener('click',()=>setMode('model',index));
const pointers=new Map();
function distance(){
 const [a,b]=pointers.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0;
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})};
canvas.onpointermove=e=>{
 const a=pointers.get(e.pointerId);if(!a)return;
 const d=distance(),dx=e.clientX-a.x,dy=e.clientY-a.y;
 a.x=e.clientX;a.y=e.clientY;
 if(pointers.size===1){az-=dx*230/canvas.clientWidth;el=clamp(el+dy*180/canvas.clientWidth,-86,86);draw()}
 else if(d>0)magnify(zoom*distance()/d)
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
canvas.addEventListener('wheel',e=>{
 if(!panel.classList.contains('pw-expanded')&&document.activeElement!==canvas&&!e.ctrlKey)return;
 e.preventDefault();magnify(zoom*Math.exp(-e.deltaY*.0017));
},{passive:false});
canvas.ondblclick=reset;
canvas.onkeydown=e=>{
 switch(e.key){
 case 'ArrowLeft':az-=8;break;case 'ArrowRight':az+=8;break;case 'ArrowUp':el+=6;break;case 'ArrowDown':el-=6;break;
 case 'Home':reset();break;
 case '+':case '=':magnify(zoom*1.15);break;case '-':magnify(zoom/1.15);break;default:return;
 }el=clamp(el,-86,86);e.preventDefault();draw()
};
new ResizeObserver(draw).observe(stage);
const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 xyz;
layout(location=1) in vec3 normal;
uniform mat3 R;
uniform vec3 aim,offset,base,properties;
uniform float ratio,wide;
out vec3 localPos; out vec3 norm; out vec3 view; flat out vec3 paint; flat out vec3 props;
void main(){
 localPos=xyz/128.;
 paint=base;
 props=properties;
 norm=R*normal;
 view=R*(localPos+offset-aim);
 float w=1.-view.z/(4.55*wide);
 gl_Position=vec4((view.xy*vec2(2.,2.*ratio))/wide,-view.z/512.,w);
}`;
const fragment=`#version 300 es
precision highp float;

in vec3 localPos;in vec3 norm;in vec3 view;flat in vec3 paint;flat in vec3 props;
uniform float wide,light,night,opacity;
out vec4 outColor;
float bell(float x){return exp(-x*x);}
float band(float x,float w,float b){return 1.-smoothstep(w,w+b,abs(x));}
float hash(vec3 p){
 p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
}
vec3 environment(vec3 a,float r){
 float t=a.y*.5+.5;
 vec3 col=mix(vec3(.21,.23,.28),vec3(.68,.79,.91),t);
 col*=.36+.44*t;
 col+=vec3(1.,.948,.884)*6.7*bell((a.x+.53+light*.23)/(.19+r*.52))*bell((a.y-.61)/(.33+r*.37))*smoothstep(-.25,.25,a.z);
 col+=vec3(.64,.83,1.)*4.8*bell((a.x-.91)/(.095+r*.38))*bell((a.y-.14)/.59)*smoothstep(-.6,.47,a.z);
 col+=vec3(.73,.88,1.)*5.2*band(a.y-.65-a.x*.24-light*.1,.024,r*.33+.03)*smoothstep(-.1,.4,-a.z);
 col+=vec3(1.,.97,.91)*3.2*band(a.y+.47+a.x*.17,.052,r*.31+.045)*smoothstep(-.5,.57,a.z);
 col+=vec3(.95,.94,1.)*2.7*band(a.x-.22+a.y*.45+light*.24,.013,r*.19+.027)*smoothstep(.42,.9,a.z);
 return col;
}
void main(){
 vec3 N=normalize(norm);
 if(!gl_FrontFacing)N=-N;
 vec3 V=normalize(vec3(-view.xy,4.55*wide-view.z)),R=reflect(-V,N);
 float nv=clamp(dot(N,V),0.,1.),edge=1.-nv,F=pow(edge,4.);
 int id=int(props.z); float metal=props.y,rough=props.x;
 vec3 base=paint;
 bool satin=id==1||id==2;
 bool glass=id==3||id==4;
 float pos=view.x/wide,level=view.y/wide;
 float sweep=bell((pos-.61*level+.26*light+.11)/.215);
 float noise=(hash(floor(localPos*9.6))-.5)*.065;
 vec3 cool=vec3(.71,.875,1.),warm=vec3(1.,.956,.896);
 vec3 key=normalize(vec3(-.57-.14*light,.89,.84));
 vec3 back=normalize(vec3(1.,.47,-.45));
 float l=clamp(dot(N,key)*.77+.23,0.,1.);
 float rim=max(0.,dot(N,back));
 vec3 ambient=mix(vec3(.21,.227,.28),vec3(.59,.71,.83),N.y*.5+.5);
 vec3 illum=ambient*(.84-.38*night)+warm*l*(.99+.12*sweep)+cool*rim*(.77+.42*night);
 if(satin){
  if(night>.5)base=id==1?vec3(.769,.721,.624):vec3(.53,.524,.489);
  base*=1.+noise;
  rough=clamp(rough+noise*.9,.14,.95);
 }
 if(id==7&&night>.5)base*=vec3(.77,.54,.48);
 vec3 spec=environment(R,rough);
 vec3 f0=mix(vec3(.034),base,metal);
 vec3 col=base*illum*(1.-metal*.9);
 col+=spec*(f0+(1.-f0)*F*(satin?.31:.81))*(1.-.77*rough)*(metal>.55?.94:.57);
 col+=cool*edge*edge*(.021+.021*night)*(.37+.63*rim);
 if(satin){
  col*=.75+.29*smoothstep(-21.,18.,localPos.z);
  col*=.76+.30*sweep+.13*bell((pos+.37)/.28);
  col+=cool*(.024*pow(rim,4.)+.055*pow(edge,3.8));
  col+=vec3(.92,.948,1.)*(.018*sweep+.006*bell((pos+.21-.48*level)/.47));
  col+=cool*.067*bell((N.y-.81)/.14)*(.44+.56*sweep);
  col*=1.+noise*.54;
 }else if(id==6){
  col+=vec3(1.,.62,.12)*(.1*bell(R.x*3.)+.18*bell((pos+level*1.52-light*.36)/.12)+.07);
 }else if(id==7)col+=base*(.24+.38*sweep);
 else if(id==9)col+=vec3(.018,.056,.052)*sweep;
 else if(id==5)col=mix(vec3(.006,.041,.045),vec3(.13,.96,.8),l)+spec*.115;
 float alpha=1.;
 if(glass){
  bool wave=id==3;
  vec2 p=vec2((localPos.x-(wave?34.6:-34.6))/54.,localPos.z/39.);
  float blend=smoothstep(-.52,.46,p.y);
  float q=p.x*.91+p.y*.55+R.x*.26+R.y*.29+.12+.16*light;
  float sheen=band(q,.044,.123)*(.53+.47*band(p.y-.24,.11,.21));
  float fine=band(q-.136,.005,.021);
  float sky=bell((p.y+.11+p.x*.15-R.y*.35)*2.);
  vec3 film=.49+.46*cos(vec3(2.4,4.35,6.12)+3.6*p.x+2.6*R.y+2.*p.y);
  vec3 tint=wave?mix(vec3(.044,.27,.39),film,.47):vec3(.218,.35,.422);
  tint*=.54+.62*blend;
  col=mix(tint,vec3(.90,.97,1.),clamp(.65*sheen+.27*fine+.23*sky+.07*blend+.29*F,0.,1.));
  col+=spec*.041;
  float border=pow(abs(p.x)*1.8,3.8)+pow(abs(p.y+.07)*1.99,3.4);
  float contour=smoothstep(.72,1.15,border);
  col*=1.-.28*contour;
  col+=vec3(.21,.32,.38)*pow(edge,3.8);
  alpha=((wave?.32:.245)+.11*contour+.21*blend+.22*sheen+.08*fine+.59*F)*mix(1.,.79,night);
 }
 if(opacity<.999)col=mix(vec3(.11,.29,.39),col,.44)+vec3(.22)*edge; vec3 hot=max(col-.68,vec3(0));
 col=min(col,vec3(.68))+hot/(1.+hot/.32);
 outColor=vec4(pow(max(col,vec3(.00001)),vec3(1./2.2)),clamp(alpha,0.,1.)*opacity);
}
`;
function setup(meta,bytes){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false});
 if(!gl)throw Error('WebGL 2 unavailable');
 const program=gl.createProgram();
 function compile(type,src){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s);
 }
 compile(gl.VERTEX_SHADER,vertex);compile(gl.FRAGMENT_SHADER,fragment);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const u={};for(const key of ['R','aim','offset','base','properties','ratio','wide','light','night','opacity'])u[key]=gl.getUniformLocation(program,key);
 function buffer(type,arr){gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,arr,gl.STATIC_DRAW)}
 let ptr=0;
 const parts=meta.map(row=>{
  const [nv,n,g]=row;
  const obj=gl.createVertexArray();gl.bindVertexArray(obj);
  buffer(gl.ARRAY_BUFFER,bytes.subarray(ptr,ptr+10*nv));ptr+=10*nv;
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,false,10,0);
  gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,10,6);
  const large=nv>65534,size=(large?4:2)*n;
  buffer(gl.ELEMENT_ARRAY_BUFFER,bytes.subarray(ptr,ptr+size));ptr+=size;
  return {obj,n,g,large,color:row.slice(3,6),surface:row.slice(6,9),offset:row.slice(9)}
 });
 if(ptr!==bytes.length)throw Error('Scene data mismatch');
 canvas.addEventListener('webglcontextlost',fallback);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 gl.clearColor(0,0,0,0);
 gl.uniform1f(u.night,1);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 // Values use the original assembly origin. Camera and labels use the same transform.
 const rad=Math.PI/180;
 const frames=[[0,84,-2.5,266],[0,80,-3,276],[0,75,12.5,451],[70,80,-2.4,184],[0,81,8,288],[40,4,-3,103]];
 const dot=(v,r)=>v[0]*r[0]+v[1]*r[1]+v[2]*r[2];
 function alpha(g){
  if(index===1)return [0,9].includes(g)?.125:g===8?.35:1;
  if(index===3)return [2,3,4,5,6,7].includes(g)?1:0;
  if(index===4)return g===1?1:g===0?.08:g===3?.5:0;
  if(index===5)return [6,7,8].includes(g)?1:g===9?.19:0;
  return 1
 }
 return ()=>{
  const W=stage.clientWidth,H=stage.clientHeight;if(!W||!H)return;
  const d=Math.min(2.2,Math.max(1.35,window.devicePixelRatio),2690/W);
  const w=Math.round(W*d),h=Math.round(H*d);
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
  const a=az*rad,b=el*rad,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  const X=[ca,sa,0],Y=[-sa*sb,ca*sb,cb],Z=[sa*cb,-ca*cb,sb];
  const k=index===2?spread:0;
  const pose=frames[index].map((p,i)=>index===2?p*k+(1-k)*frames[0][i]:p);
  const aim=pose.slice(0,3),aspect=W/H;
  const wide=pose[3]/zoom*Math.max(1,aspect/(index===4?1.49:1.75))*(W<=535?1.025:1);
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix3fv(u.R,false,X.flatMap((p,i)=>[p,Y[i],Z[i]]));
  gl.uniform3fv(u.aim,aim);gl.uniform1f(u.light,-.38+.28*Math.sin(a+.44));
  gl.uniform1f(u.ratio,aspect);gl.uniform1f(u.wide,wide);
  for(const pass of [0,1]){
   if(pass){gl.depthMask(false);gl.enable(gl.BLEND);gl.enable(gl.CULL_FACE)}
   for(const p of parts){
    if(index===5&&p.surface[2]===4)continue;const opacity=alpha(p.g);if(!opacity||Number(opacity<1||p.g===8)!==pass)continue;
    gl.uniform1f(u.opacity,opacity);
    gl.uniform3fv(u.offset,p.offset.map(x=>x*k));gl.uniform3fv(u.base,p.color);gl.uniform3fv(u.properties,p.surface);
    gl.bindVertexArray(p.obj);gl.drawElements(gl.TRIANGLES,p.n,p.large?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,0)
   }
  }
  gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(true);
  for(const m of $('markers').children){
   const [,,pos,off]=points[m.dataset.index],q=pos.map((p,i)=>p+k*off[i]-aim[i]);
   const scale=W/(wide-dot(q,Z)/4.55),x=W/2+dot(q,X)*scale,y=H/2-dot(q,Y)*scale;
   m.hidden=x<14||y<16||x>W-14||y>H-16;
   m.style.left=x+'px';m.style.top=y+'px';
   m.classList.toggle('edge-l',x<88);m.classList.toggle('edge-r',x>W-88);m.classList.toggle('edge-t',y<98);
  }
  canvas.hidden=false;$('fallback').hidden=true
 }
}
function decodeModel(raw) {
  const end = raw.indexOf(10);
  if (end < 0) throw Error("Invalid mesh header");
  const meta = JSON.parse(new TextDecoder().decode(raw.subarray(0, end)));
  const history = raw[end + 1], modes = end + 2;
  let vp = modes + meta.length, fp = vp, size = 0, cap = 0;
  for (const [n, m] of meta) {
    fp += n * 9;
    size += n * 10 + m * (n > 65534 ? 4 : 2);
    cap = Math.max(cap, n, m);
  }
  const bytes = new Uint8Array(size);
  const verts = new Uint8Array(cap * 10), hist = new Uint32Array(256);
  let order = new Uint32Array(cap), rank = new Uint32Array(cap), out = 0;
  for (let part = 0; part < meta.length; ++part) {
    const [n, m] = meta[part], mask = raw[modes + part];
    // Positions use two byte planes per axis. Normals use one.
    for (let c = 0; c < 6; ++c) {
      const pair = c < 3, delta = mask & (1 << c);
      let value = 0;
      for (let i = 0, p = pair ? c * 2 : c + 3; i < n; ++i, p += 10) {
        value = (delta ? value : 0) + raw[vp + i] + (pair ? raw[vp + i + n] << 8 : 0);
        verts[p] = value;
        if (pair) verts[p + 1] = value >>> 8;
      }
      vp += pair ? n * 2 : n;
    }
    // Restore the original unsigned bytewise sort and inverse permutation.
    for (let i = 0; i < n; ++i) order[i] = i;
    for (let k = 8; k >= 0; --k) {
      hist.fill(0);
      for (let i = 0; i < n; ++i) ++hist[verts[i * 10 + k]];
      for (let i = 0, sum = 0; i < 256; ++i) {
        const count = hist[i];
        hist[i] = sum;
        sum += count;
      }
      for (let i = 0; i < n; ++i) {
        const id = order[i];
        rank[hist[verts[id * 10 + k]]++] = id;
      }
      const tmp = order; order = rank; rank = tmp;
    }
    for (let i = 0; i < n; ++i) {
      const id = order[i];
      rank[id] = i;
      for (let j = 0; j < 10; ++j) bytes[out++] = verts[id * 10 + j];
    }
    // 0 introduces a vertex, small codes reference a recent index.
    let next = 0;
    for (let i = 0; i < m; ++i) {
      const code = raw[fp + i] | raw[fp + m + i] << 8 | raw[fp + 2 * m + i] << 16;
      const id = code === 0 ? next++ : code <= history ? order[i - code] : next + history - code;
      order[i] = id;
      const index = rank[id];
      bytes[out++] = index; bytes[out++] = index >>> 8;
      if (n > 65534) { bytes[out++] = index >>> 16; bytes[out++] = index >>> 24; }
    }
    if (next !== n) throw Error("Invalid mesh indices");
    fp += m * 3;
  }
  if (fp !== raw.length || out !== size) throw Error("Invalid mesh size");
  return {meta, bytes};
}

async function readGeometry(url, onProgress) {
  const response = await fetch(url, {cache:'force-cache', priority:'high'});
  if (!response.ok || !response.body) throw Error('Mesh request failed (' + response.status + ')');
  const size = Number(response.headers.get('content-length'));
  let received = 0, last = -1;
  let input = response.body;
  if (size && typeof TransformStream !== 'undefined') {
    input = input.pipeThrough(new TransformStream({
      transform(chunk, controller) {
        received += chunk.length;
        const percent = Math.floor(100 * received / size);
        if (percent !== last) onProgress(last = percent);
        controller.enqueue(chunk);
      }
    }));
  }
  const stream = input.pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
async function loadAssembly(){
 try{
  if(typeof DecompressionStream==='undefined'||!canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false})){
   fallback();return;
  }
  const raw=await readGeometry(new URL('assembly-863283aa8a.bin',base), n=>{
    status.textContent=n<100?'Loading '+n+'%':'Rendering…';
  });
  const {meta,bytes}=decodeModel(raw);
  render=setup(meta,bytes);status.textContent='';draw()
 }catch(err){console.warn(err);fallback()}
}
stop=reduce.matches||!!navigator.connection?.saveData;
captions(filmText);playing();progress();viaHash();
document.addEventListener('DOMContentLoaded',syncNav);
})();

(() => {
 const frame=document.querySelector('[data-study]');
 function load(){
   if(!frame.hasAttribute('src')){frame.loading='eager';frame.src=frame.dataset.study;}
 }
 if('IntersectionObserver' in window){
   const observer=new IntersectionObserver(items=>{
     if(items.some(item=>item.isIntersecting)){load();observer.disconnect()}
   },{rootMargin:'500px 0px'});
   observer.observe(frame);
 }else load();
 if(location.hash==='#ar-inspector')load();
 document.getElementById('ar-nav-inspector').addEventListener('click',load);
})();

(() => {
  // Avoid downloading offscreen PCB photos when opening a deep link to the 3D view.
  const photos=document.querySelectorAll('img[data-gallery-src]');
  function reveal(img){
    img.src=img.dataset.gallerySrc;
    img.removeAttribute('data-gallery-src');
  }
  if(!('IntersectionObserver' in window)){photos.forEach(reveal);return}
  const nearby=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      nearby.unobserve(entry.target);
      reveal(entry.target);
    }
  },{rootMargin:'140px 0px 480px'});
  photos.forEach(img=>nearby.observe(img));
})();
