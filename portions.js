const quantity=x=>{
 const w=Math.floor(x), f=['','','','¼','⅓','','½','','⅔','¾','',''][Math.round((x-w)*12)]
 return f?(w||'')+f:String(+x.toFixed(1))
}
const added={"norma": [[450.0, "g aubergine"], [45.0, "ml olive oil"], [90.0, "g onion"], [1.5, "garlic cloves"], [600.0, "g chopped tomatoes"], [0.75, "tsp sugar"], [270.0, "g penne"], [12.0, "g basil"], [12.0, "g capers"], [30.0, "g Parmesan"], [0.0, "Salt and chilli flakes to taste"]], "mushroom": [[225.0, "g pappardelle"], [360.0, "g peeled butternut squash"], [24.0, "ml olive oil"], [24.0, "g pine nuts"], [1.5, "garlic cloves"], [300.0, "g field mushrooms"], [195.0, "g spinach"], [0.0, "Parmesan and chilli flakes, optional"], [0.0, "Salt and pepper to taste"]], "salad": [[360.0, "g drained cooked chickpeas"], [300.0, "g ripe tomatoes"], [60.0, "g red onion"], [30.0, "ml lemon juice"], [45.0, "ml extra virgin olive oil"], [12.0, "g mint leaves"], [12.0, "g basil leaves"], [90.0, "g feta"], [0.0, "Fresh chilli, salt and pepper to taste"]], "quesadilla": [[3.0, "small sweet potatoes (about 200 g each)"], [3.0, "large wholemeal tortillas"], [60.0, "g Cheddar"], [6.0, "spring onions"], [180.0, "g cucumber"], [90.0, "g radishes"], [270.0, "g tomatoes"], [15.0, "ml red wine vinegar"], [30.0, "ml olive oil"], [15.0, "g fresh coriander"], [120.0, "g avocado flesh"], [60.0, "g natural yoghurt"], [30.0, "ml lime juice"], [0.0, "Chipotle hot sauce to taste"]], "plaice": [[420, "g skin-on plaice fillets"], [35, "g plain flour"], [30, "ml sunflower oil"], [65, "g unsalted butter"], [25, "ml fresh lemon juice"], [20, "g small capers, drained"], [0, "Salt and black pepper"]], "cod": [[450, "g skinless cod fillets"], [150, "g cooking chorizo"], [120, "g onion"], [10, "ml olive oil"], [300, "g tinned chopped tomatoes"], [300, "ml water"], [180, "g tinned butter beans, drained"], [10, "g fresh parsley"], [0, "Black pepper"]], "tray": [[600, "g skin-on salmon fillets"], [525, "g new potatoes"], [90, "g runner beans"], [90, "g green beans"], [100, "g peas"], [12, "g butter"], [15, "ml olive oil"], [1.5, "lemons, zest and juice"], [10, "g basil"], [10, "g dill"], [0, "Salt and black pepper"]], "haddock": [[675, "g floury potatoes, peeled"], [265, "g undyed smoked haddock"], [225, "ml milk"], [55, "ml sunflower oil"], [120, "g onion, finely diced"], [4, "g grated ginger"], [1.5, "tsp paprika"], [6, "g chopped fresh coriander"], [12, "ml lemon juice"], [40, "g beaten egg"], [75, "g jumbo oats"], [0, "Lemon wedges to serve"]]}
function amounts(type,n){
 if(added[type])return added[type].map(([a,b])=>a?(/^g |^ml /.test(b)?Math.round(a*n/3):quantity(a*n/3))+' '+b:b)

 const a=(x,s,p=s+'s')=>quantity(x)+' '+(x<=1?s:p)
 const g=(x,s)=>Math.round(x)+' g '+s
 const r=n/3
 return ({
 salmon:[a(n,'skin-on salmon portion')+' (130 g each)',n+' heaped tsp Cajun spice mix',a(2*n,'small tortilla'),g(80*n,'cherry tomatoes'),a(n/2,'small mango','small mangoes'),a(n/4,'small avocado'),a(n,'spring onion'),a(n,'lime')],
 fritters:[a(r,'tin','tins')+' of chickpeas (400 g each), drained',a(r,'red pepper')+' and '+a(2*r,'shallot'),a(2*r,'carrot'),a(2*r,'garlic clove')+' for the fritters, plus '+a(r,'clove')+' for the dip','Zest of '+a(r,'lemon'),a(r,'thumb-sized piece','thumb-sized pieces')+' of ginger',quantity(r)+' tsp each of cumin, ground coriander and garam masala',n%3?n+' tbsp beaten egg (approx. '+quantity(r)+(r<1?' of a large egg)':' large eggs)'):a(r,'large egg'),n+' tbsp plain flour','Vegetable oil for the pan',g(n*10,'fresh coriander'),n%3?g(n*50,'cucumber'):a(n/6,'cucumber'),g(n*50,'Greek yoghurt')],
 ricotta:[g(n*100,'dried orecchiette pasta'),g(n*75,'broccoli'),g(n*125,'cherry tomatoes'),g(n*50,'ricotta'),g(n*7.5,'Italian hard cheese'),a(n/2,'garlic clove'),a(1.5*n,'oregano sprig'),quantity(n/4)+' tsp chilli flakes',n+' tbsp olive oil',a(n/2,'lemon'),'Salt and black pepper to taste']
 })[type]
}
if(typeof document!=='undefined'){
const panel=document.querySelector('.portions'),kind=panel.dataset.kind,sel=panel.querySelector('select')
function update(n){
 sel.value=n
 const list=amounts(kind,n)
 document.querySelectorAll('section label input').forEach((box,i)=>box.nextSibling.textContent=list[i])
 document.querySelector('#yield').textContent='Serves '+n+(kind==='fritters'?' · '+4*n+' fritters':kind==='salmon'?' · '+2*n+' tacos':'')
 panel.querySelectorAll('button').forEach((b,i)=>b.disabled=n===(i?12:1))
}
sel.onchange=()=>update(+sel.value)
panel.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>update(+sel.value+(i?1:-1)))
update(3)
}
