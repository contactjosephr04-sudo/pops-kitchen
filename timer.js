(()=>{
const items={...{"smash":[[3,"Check toast",120]],"stilton":[[1,"Leek",300],[2,"Check potato",720],[3,"Florets",300]],"tortilla":[[1,"Turn slices",780],[1,"After turning",780],[3,"Check edges",360],[4,"Second side",240]],"pestosalmon":[[0,"Add greens",600],[2,"Drain veg",300],[3,"Skin side",240],[3,"Check centre",180]],"basilfish":[[1,"Fry",240],[1,"Covered",360],[2,"Sauce",600],[4,"Check fish",360]],"mintlinguine":[[0,"Adjust to packet",600],[2,"Courgettes",240]]},...{"wraps": [[2, "Each side", 120]], "courgette": [[0, "Drain", 600], [3, "Check each side", 180]], "tuna": [[0, "Pasta \u00b7 check packet", 600], [1, "Capers", 60], [1, "Garlic", 30], [2, "Tomatoes", 240]], "orzo": [[0, "Shallots", 240], [1, "Toast orzo", 60], [2, "Check orzo", 600], [3, "Check prawns", 180]], "bass": [[1, "Turn potatoes", 600], [1, "After turning", 600], [2, "Tomatoes", 300], [4, "Check sea bass", 600]], "oregano": [[0, "Potatoes", 1200], [2, "Chicken", 900], [3, "Check chicken", 900], [4, "Rest", 300]]},...{"norma": [[0, "Aubergine", 1800], [1, "Onion", 600], [1, "Garlic", 60], [2, "Tomatoes", 1200], [3, "Penne \u00b7 check packet", 660]], "mushroom": [[1, "Squash", 600], [1, "Pasta \u00b7 check packet", 480], [3, "Mushrooms", 180], [4, "Spinach", 120]], "salad": [], "quesadilla": [[0, "Potatoes \u00b7 check", 480], [3, "First side", 120], [4, "Other side", 60]], "plaice": [[2, "Skin side", 120]], "cod": [[1, "Soften onion", 300], [2, "Simmer tomatoes", 180], [4, "Check cod", 420]], "tray": [[1, "Check potatoes", 600], [2, "Boil beans", 240], [4, "Check salmon", 600]], "haddock": [[0, "Check potatoes", 900], [1, "Check haddock", 300], [3, "Chill fishcakes", 1800], [4, "Check first side", 240]]},salmon:[[2,'Salmon',300],[4,'Tomatoes',30]],ricotta:[[1,'Roast ricotta',1800],[2,'Pasta · check packet',720],[2,'Broccoli',180]],fritters:[[3,'Fritters · per side',180]]}
const kind=document.querySelector('.portions').dataset.kind
const bar=document.createElement('aside')
document.body.append(bar)
let sound,lock
async function enable(){
 try{
 sound??=new (window.AudioContext||window.webkitAudioContext)()
 await sound.resume()
 }catch{bar.textContent='Sound unavailable. Watch the timer.'}
}
const tunes={'Kitchen chime':[659,784,988,659,784,988],'Double bell':[1175,1568,0,1175,1568],'Soft marimba':[523,392,330,262],'Match day whistle':[1760,1976,1760,0,1760,1976,1760],'Classic beep':[880,880,880,0,880,880,880]}
let tone='Kitchen chime',voices=[]
try{const t=localStorage.getItem('pk-tone');if(Object.hasOwn(tunes,t))tone=t}catch{}
function ring(){
 voices.forEach(o=>{try{o.stop()}catch{}});voices=[]

 if(!sound||sound.state!=='running')return
 tunes[tone].forEach((hz,i)=>{if(!hz)return
 const o=sound.createOscillator(),g=sound.createGain(),t=sound.currentTime+i*.28
 voices.push(o);o.frequency.value=hz
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.26,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.26)
 o.connect(g);g.connect(sound.destination);o.start(t);o.stop(t+.27)
 })
}
const fmt=s=>[Math.floor(s/60),s%60].map(x=>String(x).padStart(2,'0')).join(':')
const timers=items[kind].map(([idx,name,seconds])=>{
 const card=document.querySelectorAll('.card')[idx],el=document.createElement('div')
 el.className='timer'
 card.append(el)
 el.innerHTML='<b>'+name+'</b><div><button aria-label="Remove 30 seconds">−</button><output></output><button aria-label="Add 30 seconds">+</button></div><button>Start</button> <button>Reset</button>'
 const [minus,plus,start,reset]=el.querySelectorAll('button'),out=el.querySelector('output')
 let left=seconds,end=0
 const tag=document.createElement('button');bar.append(tag)
 tag.onclick=()=>{const d=card.parentNode;d.scrollLeft=idx*d.clientWidth;el.scrollIntoView({block:'center'})}
 function draw(){
 if(end){left=Math.max(0,Math.ceil((end-Date.now())/1000))
 if(!left){end=0;ring();navigator.vibrate?.([150,100,150])}}
 const value=fmt(left)
 if(out.textContent!==value)out.textContent=value
 const label=end?'Pause':!left?'Start again':left===seconds?'Start':'Start / resume';if(start.textContent!==label)start.textContent=label
 tag.hidden=!end&&left>0
 const txt=name+' · '+(left?value:'Time’s up!');if(tag.textContent!==txt)tag.textContent=txt
 tag.classList.toggle('done',!left)
 minus.disabled=left<=30
 }
 function adjust(delta){left+=delta;if(end)end+=delta*1000;draw()}
 minus.onclick=()=>adjust(-30);plus.onclick=()=>adjust(30)
 reset.onclick=()=>{left=seconds;end=0;draw()}
 start.onclick=()=>{
 if(end){draw();end=0}else{enable();if(!left)left=seconds;end=Date.now()+left*1000;awake()}
 draw()
 }
 draw();return draw
})
async function awake(){try{if(!lock||lock.released)lock=await navigator.wakeLock.request('screen')}catch{}}
function tick(){
 timers.forEach(f=>f())
 if(lock&&!lock.released&&!bar.querySelector('button:not([hidden]):not(.done)'))lock.release()
}
setInterval(tick,500)
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();if(bar.querySelector('button:not([hidden]):not(.done)'))awake()}})
const dlg=document.querySelector('#sounds'),choices=document.querySelector('#choices'),message=document.querySelector('#choiceStatus')
document.querySelector('#gear').onclick=()=>dlg.showModal()
function mark(){for(const b of choices.children)b.setAttribute('aria-pressed',b.textContent===tone)}
for(const name of Object.keys(tunes)){
 const b=document.createElement('button')
 b.textContent=name
 b.onclick=async()=>{
 tone=name;mark()
 try{localStorage.setItem('pk-tone',name);message.textContent='Saved on this device'}catch{message.textContent='Selected for this page only'}
 await enable()
 if(sound?.state==='running')ring()
 else message.textContent='Audio unavailable. Check your device settings.'
 }
 choices.append(b)
}
mark()
})()
