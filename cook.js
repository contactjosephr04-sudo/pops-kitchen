const deck=document.querySelector('.deck'), cards=[...deck.children],back=document.querySelector('#back'),forward=document.querySelector('#forward'),progress=document.querySelector('#progress')
let step=0
function indicate(i){
 step=i;back.disabled=!i;forward.disabled=i===cards.length-1
 progress.textContent=i===cards.length-1?'Ready to serve':'Step '+(i+1)+' of 5'
}
function move(delta){
 deck.scrollTo({left:Math.max(0,Math.min(step+delta,cards.length-1))*deck.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
back.onclick=()=>move(-1)
forward.onclick=()=>move(1)
deck.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}}
deck.onscroll=()=>indicate(Math.max(0,Math.min(5,Math.round(deck.scrollLeft/deck.clientWidth))))
indicate(0)
const resizeDeck=()=>deck.style.height=cards[step].offsetHeight+'px'
new ResizeObserver(resizeDeck).observe(deck)
deck.addEventListener('scroll',resizeDeck)
window.addEventListener('load',resizeDeck)
resizeDeck()
