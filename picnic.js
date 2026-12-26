'use strict';
const $=s=>document.querySelector(s), game=$('#game'), modal=$('#modal'), byId=id=>document.getElementById(id);
const waterIcon='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 132 90"><defs><linearGradient id="w" x2="0" y2="1"><stop stop-color="#e1fafc" stop-opacity=".65"/><stop offset="1" stop-color="#79abcd" stop-opacity=".55"/></linearGradient></defs><path d="M3 22Q1 13 66 13T129 22L129 77Q129 88 66 88T3 77Z" fill="url(#w)" stroke="#eefdfd" stroke-opacity=".6" stroke-width="2"/><ellipse cx="66" cy="21" rx="62" ry="7" fill="#e1ffff" fill-opacity=".38" stroke="white" stroke-width="2"/><path d="M10 45V32M18 61V40M102 20H86" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>');
const photos={}, url=id=>id==='water'?waterIcon:'a/'+id+'.webp', image=(id,cls='')=>'<img class="'+cls+'" draggable="false" alt="" src="'+url(id)+'">';
const types={cup:'燕麦杯',jar:'隔夜燕麦',ball:'燕麦球',bowl:'酸奶碗'}, vessels={cup:'glass',jar:'pot',ball:'scale',bowl:'dish'};
const db={water:['清水',0,20],glaze:['黑巧淋面',530,5],matchapow:['抹茶粉',324,2],turmeric:['姜黄粉',312,1],cinnamon:['肉桂粉',247,1],
oat:['燕麦片',379,15],yogurt:['原味酸奶',65,25],chia:['奇亚籽',486,3],acai:['巴西莓粉',420,3],soy:['豆浆粉',410,5],black:['黑芝麻粉',580,4],sesame:['黑芝麻酱',615,7],peanut:['花生酱',590,8],taro:['芋泥',155,22],
berry:['草莓',32,10],blue:['蓝莓',57,4],banana:['香蕉',89,9],orange:['蜜橘',53,12],mango:['芒果',60,9],fig:['无花果',74,16],crunch:['燕麦脆',450,7],chips:['黑巧碎',598,5],mint:['薄荷',44,1],grape:['葡萄',69,12],oreo:['奥利奥碎',485,7],
kaki:['柿子',70,18],apple:['苹果',52,15],chestnut:['板栗仁',210,12],pecan:['碧根果',691,6],almond:['巴旦木',579,6],wafer:['黄油薄脆',510,7],cheese:['奶酪',340,10],mochi:['米麻薯',225,16],coconut:['椰蓉',660,4],
yam:['红薯',90,20],pumpkin:['贝贝南瓜',75,20],kale:['羽衣甘蓝',35,4],crab:['蟹柳',105,15],egg:['溏心蛋',144,24],potato:['土豆泥',96,20],floss:['海苔肉松',435,5],yolk:['咸蛋黄',330,10],cheddar:['芝士片',350,10],cocoa:['可可粉',228,3]};
const shelves={'水果':'berry blue banana fig apple kaki mango orange grape','软糯':'taro mochi chestnut yam pumpkin potato cheese yogurt oat','咸口':'egg crab floss yolk cheddar kale potato cheese pumpkin','香脆':'pecan almond wafer crunch chips coconut chia chestnut oreo','粉和酱':'sesame peanut chia yogurt taro soy matchapow turmeric cinnamon acai cocoa black'};
const cupShelves=[
 ['打底','oat yogurt taro mochi yam pumpkin potato cheese chestnut'],
 ['水果',shelves.水果],
 ['香脆','crunch pecan almond wafer chips coconut chia oreo'],
 ['咸口','egg crab floss yolk cheddar kale'],
 ['粉和酱','sesame peanut acai black soy cocoa matchapow turmeric cinnamon']
];
const isPowder=k=>['matchapow','turmeric','cinnamon','acai','cocoa','black','soy'].includes(k);
const isSilk=k=>k==='mochi'||k==='taro';
const silk=k=>k==='mochi'?'riceSilk':'taroSilk';
const seeds=()=>S.seeds||S.base[2]==='chia';
function oatTexture(){
 if(S.type==='ball'&&S.base[1]==='water')return blend('disc',S.base[2]);
 if(seeds())return blend('soak',S.base[2]);
 if(!photos.fineOat&&photos.porridge?.naturalWidth){
 const tile=document.createElement('canvas');tile.width=tile.height=tile.naturalWidth=tile.naturalHeight=704;
 const c=tile.getContext('2d');
 c.save();c.translate(352,352);c.rotate(.31);c.scale(.87,.87);
 const mat=c.createPattern(photos.porridge,'repeat');c.translate(-187,-192);c.fillStyle=mat;c.fillRect(-610,-610,1450,1450);
 for(const x of [0,504])for(const y of [0,504]){
  c.save();c.translate(x,y);c.rotate(.7);
  for(let i=0;i<10;i++){
   c.save();spotPatch(245-i*10);c.globalAlpha=.23;c.drawImage(photos.porridge,-260,-260,520,520);c.restore()
  }
  c.restore()
 }
 function spotPatch(r){c.beginPath();c.arc(0,0,r,0,TAU);c.clip()}
 c.restore();
 photos.fineOat=tile
 }
 return blend('fineOat',S.base[2])
}
const layerGrams={oat:87,yogurt:228,crunch:90,taro:200,berry:146,banana:145,mango:147,mochi:196,cheese:160,chia:15,almond:74,pecan:67,wafer:62,floss:36,egg:194,kale:45,peanut:43,sesame:43,oreo:84,coconut:45,chips:75};
function layerMass(k){return isPowder(k)?k==='turmeric'||k==='cinnamon'?5:10:layerGrams[k]||153}
function seasonings(){
 let b=S.base[S.type==='bowl'?1:2];
 return [b&&getName(b),S.seeds?'奇亚籽':null].filter(Boolean).join(' · ')||'原味'
}
function editBase(k){
 S.history??=[];S.history.push([S.base.slice(),!!S.seeds]);
 if(baseNext())S.base.push(k);
 else if(k==='chia'&&S.type!=='bowl')S.seeds=!S.seeds;
 else S.base[S.type==='bowl'?1:2]=k
}
function turnShelf(ids){
 const sets=screen==='layer'?cupShelves:null,all=ids.split(' '),n=sets?sets.length:Math.ceil(all.length/9);
 S.page=clamp(S.page||0,0,n-1);
 let p=S.page,name=sets?sets[p][0]:p?'风味粉':'常用';
 let list=sets?sets[p][1]:n>1?all.slice(p*6,p*6+6).join(' '):all.join(' ');
 let paging=n>1?'<nav class="turn" aria-label="食材柜翻页">'+txt('page:'+((p+n-1)%n),'‹ 上一柜','turnKey')+'<strong aria-live="polite">'+name+'　'+(p+1)+' / '+n+'</strong>'+txt('page:'+((p+1)%n),'下一柜 ›','turnKey')+'</nav>':'';
 return paging+cupboard(list,S[screen])
}

const wash={glaze:'#432016',matchapow:'#74922e',turmeric:'#efa315',cinnamon:'#ac5222',acai:'#902365',black:'#302529',sesame:'#332221',peanut:'#bd6f2d',soy:'#e6bd80',taro:'#b271a9',cocoa:'#582118',chia:'#504849',yam:'#e99728',pumpkin:'#f6950d',potato:'#e9c27c'};
const getName=k=>db[k][0],txt=(id,str,cls='sub',dis=false)=>'<button data-do="'+id+'" class="'+cls+'" '+(dis?'disabled':'')+'>'+str+'</button>';
const icon=(id,pic,label,cls=id)=>'<button aria-label="'+label+'" title="'+label+'" data-do="'+id+'" class="'+cls+'">'+image(pic)+'</button>';
let S,screen='home',ctx,drag=null,muted=false,ac,timer,epoch=0,anim=0,saved=[],mem=true;
try{saved=JSON.parse(localStorage.getItem('oat-picnic-v3')||'[]');muted=localStorage.getItem('picnicMute')=='1'}catch{mem=false}
function sound(f=610,len=.08,vol=.052){if(muted)return;try{ac??=new AudioContext();if(ac.state=='suspended')ac.resume();let o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type='sine';o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(f*.58,n+len);g.gain.setValueAtTime(vol,n);g.gain.exponentialRampToValueAtTime(.0001,n+len);o.connect(g);g.connect(ac.destination);o.start();o.stop(n+len)}catch{}}
function note(t){let b=$('#toast');b.textContent=t;b.className='show';clearTimeout(timer);timer=setTimeout(()=>b.className='',1850)}
function panel(title,content){modal.innerHTML='<section class="sheet">'+txt('close','×','close')+'<h2>'+title+'</h2>'+content+'</section>';if(!modal.open)modal.showModal()}
function utilities(){return icon('audio',muted?'off':'on',muted?'打开声音':'关闭声音')+icon('book','book','我的食谱本')}
function topbar(){return '<header>'+txt('home','回餐桌','paper')+image('logo','logoMini')+'<div class="right">'+utilities()+'</div></header>'}
function home(){
 screen='home';drag?.ghost?.remove();drag=null;anim=0;ctx=null;S=null;epoch++;game.innerHTML='<div class="home">'+image('logo','logo')+image('question','question')+image('spoon','spoon')+image('cherries','cherries')+
 Object.keys(types).map(k=>'<button class="food '+k+'" aria-label="'+types[k]+'" data-do="make:'+k+'">'+image(k)+image(k+'Tag')+'</button>').join('')+utilities()+'<i class="glint g1">✦</i><i class="glint g2">✦</i><i class="glint g3">✦</i></div>';window.scrollTo(0,0)
}
function sizes(type){
 const n=S?.type==='ball'&&S.size||150;
 screen='size';epoch++;ctx=null;S={type};
 if(type==='ball'){
 S.size=n;
 game.innerHTML='<div class="frame portion">'+topbar()+'<h1 class="paper">这颗燕麦球，想做多重？</h1><div class="balance">'+image('scale','bodyScale')+'<div class="weighBall">'+image('globe')+'</div><output class="lcd" aria-live="polite"></output><button class="key minus" data-do="less" aria-label="减 10 克">−</button><button class="key plus" data-do="more" aria-label="加 10 克">+</button></div><div class="startScale">'+txt('weigh','就做这么大','main')+'</div></div>';
 adjust(0);return
 }
 game.innerHTML='<div class="frame">'+topbar()+'<h1 class="paper">挑一只'+({cup:'甜品杯',jar:'玻璃罐',bowl:'花边碗'})[type]+'</h1><div class="sizes">'+[200,300,400].map(n=>txt('size:'+n,image(vessels[type])+'<span class="paper">'+n+' ml</span>','')).join('')+'</div></div>'
}
const segments=['3,0 15,0 17,2 15,4 3,4 1,2','16,5 18,3 20,5 20,15 18,17 16,15','16,21 18,19 20,21 20,31 18,33 16,31','3,32 15,32 17,34 15,36 3,36 1,34','0,21 2,19 4,21 4,31 2,33 0,31','0,5 2,3 4,5 4,15 2,17 0,15','4,16 15,16 17,18 15,20 4,20 2,18'];
const digitMask=d=>d===' '?0:[63,6,91,79,102,109,125,7,127,111][+d];
function digits(n){
 let result='<svg viewBox="0 0 108 46" aria-hidden="true" fill="#282b1c">';
 [...String(n).padStart(3,' ')].forEach((d,i)=>{let on=digitMask(d);result+='<g transform="translate('+(i*24+9)+' 5) skewX(-5)">'+segments.map((a,j)=>'<polygon points="'+a+'" opacity="'+(on&(1<<j)?1:.07)+'"/>').join('')+'</g>'});
 return result+'<text x="86" y="33" font-size="20" font-family="monospace" font-weight="bold">g</text></svg>'
}
function adjust(d){
 S.size=Math.max(100,Math.min(200,S.size+d));
 $('.lcd').innerHTML='<span class="sr">'+S.size+' 克</span>'+digits(S.size);
 $('.weighBall').style.width=(41+((S.size-100)*.157))+'%';
 $('.minus').disabled=S.size<=100;$('.plus').disabled=S.size>=200
}

const routes={ball:['base','mix','press','fill','roll','coat','cut','finish'],jar:['base','mix','chill','top','sauce','finish'],cup:['layer','top','sauce','finish'],bowl:['base','spread','top','sauce','finish']};
function start(size){const type=S.type;S={type,size,plan:1,base:[],layer:[],fill:[],top:[],sauce:[],coat:[],tab:type==='ball'?'软糯':'水果',pen:'peanut',progress:0};go(routes[type][0])}
function go(sc){S.page=0;S.tie=0;falling=null;epoch++;drag?.ghost?.remove();drag=null;anim=0;screen=sc;S.progress=0;S.pointer=null;if(sc==='finish')S.date??=new Date().toLocaleDateString('zh-CN');render()}
function next(){let rt=routes[S.type];go(rt[rt.indexOf(screen)+1])}
function back(){let rt=routes[S.type],i=rt.indexOf(screen);if(i<=0)return sizes(S.type);let prev=rt[i-1];for(let k of rt.slice(i))if(Array.isArray(S[k]))S[k]=[];go(prev)}
function parts(){
 const {type:t,base,layer,top,fill,coat,sauce,size:n}=S,b=t==='ball',q=n/300,map=new Map();
 const add=(k,g)=>{if(k)map.set(k,(map.get(k)||0)+Math.round(g))};
 if(b){let f=Math.round(n*.31),c=coat.length?Math.round(n*.07):0,m=base[2]?Math.round(n*(isPowder(base[2])?.012:.035)):0,d=S.seeds?Math.round(n*.02):0,a=Math.round(n*.35);
 add(base[0],a);add(base[1],n-f-c-m-a-d);if(S.seeds)add('chia',d);add(base[2],m);fill.forEach(({k},i)=>add(k,Math.floor(f/fill.length)+(i<f%fill.length?1:0)));add(coat[0],c)
 }else{
 if(t==='cup'){for(const k of layer)add(k,Math.max(1,layerMass(k)*q/Math.max(layer.length,3)))}
 else if(t==='jar'){add(base[0],42*q);add(base[1],134*q);add(base[2],(isPowder(base[2])?2:7)*q);if(S.seeds)add("chia",4*q)}
 else{add(base[0],165*q);add(base[1],(isPowder(base[1])?2:8)*q)}
 let items=top.map(o=>o.k),total=items.reduce((a,k)=>a+db[k][2],0);
 items.forEach(k=>add(k,Math.max(1,db[k][2]*q*Math.min(1,72/total))));
 const doses={};for(let line of sauce){let units=line.pts.slice(1).reduce((sum,pt,i)=>sum+Math.hypot(pt[0]-line.pts[i][0],pt[1]-line.pts[i][1]),0);doses[line.k]=(doses[line.k]||0)+Math.max(1,units/95)}
 for(let [k,d] of Object.entries(doses))add(k,Math.min(14,d)*q||1)
 }
 let entries=[...map],g=entries.reduce((v,[,w])=>v+w,0),kcal=Math.round(entries.reduce((v,[k,w])=>v+db[k][1]*w/100,0));return {entries,g,kcal}
}
function baseNext(){const b=S.base,t=S.type;if(t==='bowl'&&!b.length)return 'yogurt';if(t!=='bowl'&&b.length<2)return ['oat',t==='ball'?'water':'yogurt'][b.length]}
function detail(){
 let t=S.type,ball=t==='ball',b=S.base,tab=S.tab,layer=S.layer,needs=baseNext(),flavor='taro chia peanut sesame soy black matchapow turmeric cinnamon acai cocoa',z=S.progress;
 if(screen==='base')return [needs==='water'?'把清水倒进燕麦片里':needs?'把'+getName(needs)+'拖进'+(t==='jar'?'罐':'碗')+'里':t==='bowl'?'挑个风味，或保留原味':'挑个风味，奇亚籽可另加',needs?'备好食材':'加一点味道',needs||flavor,t==='bowl'?'抹开酸奶':'开始搅拌',needs==='water'?'点一下清水，或拖到盆里':needs?'直接点食材也可以':seasonings(),!!needs];
 if(screen==='layer')return ['按喜欢的顺序往杯里铺','已铺 '+layer.length+' / 5 层',cupShelves[S.page||0][1],'装饰杯顶',layer.length?layer.map(getName).join(' · '):'铺 3 至 5 层，可重复添加',layer.length<3];
 if(screen==='top'||screen==='fill'){let arr=S[screen];return [ball?'把喜欢的馅放在中间':'拖到哪里，就摆在哪里',ball?'选 1 至 3 份夹心':'给早餐加点料',shelves[tab],ball?'包起来':'淋点酱',ball?'夹心分量按份均分':('已摆 '+arr.length+' / 12 份 · 可拖动换位置'),!arr.length]}
 if(screen==='coat')return ['想裹一层粉吗？','燕麦球外衣','cocoa coconut black soy matchapow turmeric cinnamon',S.coat.length?'切开看看':'跳过裹粉',S.coat.length?'已裹上'+getName(S.coat[0])+'，撤回后可跳过':'保留原味也可以直接切开',false];
 if(screen==='sauce')return ['在表面慢慢画出酱线','最后一笔','peanut sesame glaze','做好了',S.sauce.length?'可以换酱再画，也能撤回':'选酱后在食物上划线，也可以直接完成',false];
 const steps={mix:['沿着食材画圈','搅拌均匀','spatula',ball?'用刮刀转圈，让燕麦吸水成团。':'按住食材转圈，让燕麦慢慢吸饱酸奶。'],spread:['用勺背来回抹','铺开酸奶','spoon','在碗里来回移动，把酸奶推向碗边。'],press:['按住燕麦团','压一压','disc','长按到饼皮摊开，就能包馅了。'],roll:['来回揉动燕麦团','收口，搓圆','knead','左右来回滚动，把夹心藏进燕麦里。'],cut:['从上往下划一刀','切开燕麦球','knife','沿着燕麦球中心向下划，看看里面藏了什么。'],chill:['把盖子拖到罐口','放进冰箱','lid','盖好盖子，快进到第二天早上。']};
 return steps[screen]
}
function render(){
 let done=screen==='finish',d=done?[]:detail();
 game.innerHTML='<div class="frame">'+topbar()+'<div class="kitchen"><section class="station '+(done?'done':'')+'"><h1 class="paper">'+(done?'开动啦！':d[0])+'</h1><canvas id="dish" width="1200" height="1080" tabindex="0" aria-label="'+types[S.type]+'制作区"></canvas><small id="weight"></small></section><section id="operations" class="'+(done?'register':'pantry')+'"></section></div></div>';
 ctx=$('#dish').getContext('2d');ctx.scale(2,2);toolsUI();paint();window.scrollTo(0,0)
}
function toolsUI(){
 if(screen==='finish'){receipt();return}
 const [tip,title,ids,button,hint,disabled]=detail(), isBoard=['top','fill'].includes(screen),arr=S[screen];
 $('.station h1').textContent=tip;
 let html='<h2>'+title+'</h2>';
 if(Array.isArray(arr)){
 if(isBoard)html+='<nav class="tabs">'+Object.keys(shelves).map(k=>txt('tab:'+k,k,k===S.tab?'sel':'')).join('')+'</nav>';
 html+=turnShelf(ids);
 html+='<p class="tiny">'+hint+'</p><div class="actions">'+txt('back','上一步')+txt('undo','撤回','sub',!arr.length)+txt('next',button,'main',disabled)+'</div>'
 }else html+='<button class="utensil" data-tool="'+ids+'" aria-label="'+title+'">'+image(ids,'tool')+'</button><p class="guide">'+button+'</p><progress value="'+S.progress+'" max="1"></progress><div class="actions">'+txt('back','上一步')+txt('auto',screen==='chill'?'盖好冷藏':'帮我'+({press:'压平',roll:'搓圆',spread:'抹开',mix:'搅匀',cut:'切开'})[screen],'main')+'</div>';
 $('#operations').innerHTML=html;weigh()
}
function weigh(){let p=parts();$('#weight').textContent=types[S.type]+' · '+(S.type==='ball'?'约 '+p.kcal+' kcal':S.size+' ml · '+p.g+' g · 约 '+p.kcal+' kcal')}
const TAU=Math.PI*2, clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), spot=(x,y,r,h=r)=>{ctx.beginPath();ctx.ellipse(x,y,r,h,0,0,TAU)};
function photo(k,x,y,w,h,angle=0,alpha=1){
 let im=photos[k];if(!im?.naturalWidth||!w)return;h=h||w*im.naturalHeight/im.naturalWidth;ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.rotate(angle);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore()
}
function shade(x,y,w,h,a=.27){ctx.save();ctx.translate(x,y);ctx.scale(w,h);let g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(60,22,5,'+a+')');g.addColorStop(1,'rgba(50,19,10,0)');ctx.fillStyle=g;spot(0,0,1);ctx.fill();ctx.restore()}
function texture(k,x,y,rx,ry,rot=0){
 ctx.save();spot(x,y,rx,ry);ctx.clip();
 let base={oat:'dry',crunch:'dry',yogurt:'cream',taro:'mash',soak:'soak',wet:'soak'}[k]||'cream';
 photo(base,x,y,rx*2.09,ry*2.09,rot);
 if(wash[k]&&k!=='taro'){ctx.globalAlpha=.61;ctx.fillStyle=wash[k];ctx.fillRect(x-rx,y-ry,2*rx,2*ry)}
 ctx.restore()
}
function smear(k,x,y,w,r=0,q=1){
 if(q<=0)return;
 const u=w*(.25+.89*Math.sqrt(q)),v=w*(.24+.23*q);
 ctx.save();ctx.translate(x,y);ctx.rotate(r);shade(-1,6,u*.61,v*.65,.42);
 ctx.beginPath();
 for(let i=0;i<90;i++){
 let a=i*TAU/90,edge=1+.073*Math.sin(a*3)+.028*Math.sin(a*6);
 ctx.lineTo(.49*u*edge*Math.cos(a),.49*v*edge*Math.sin(a))
 }
 ctx.closePath();ctx.clip();photo(silk(k),0,0,u*1.18,v*1.36);
 let g=ctx.createLinearGradient(0,-v*.5,0,v*.53);
 g.addColorStop(0,'#fff9');g.addColorStop(.23,'#fff1');g.addColorStop(.7,'#fff0');g.addColorStop(1,'#5925154f');ctx.fillStyle=g;ctx.fillRect(-u,-v,2*u,2*v);ctx.restore()
}
function flecks(x,y,rx,ry,n){
 if(!seeds())return;
 ctx.save();
 for(let i=0;i<n;i++){
 let a=i*2.4,d=Math.sqrt((i*37.387%117)/117);
 ctx.beginPath();ctx.ellipse(x+Math.cos(a)*d*rx,y+Math.sin(a)*d*ry,2.48,1.65,i,0,TAU);
 ctx.fillStyle=i%4?'#312525bd':'#77604bbb';ctx.strokeStyle='#fee6c55c';ctx.lineWidth=1.8;ctx.stroke();ctx.fill()
 }
 ctx.restore()
}
const surfaceIds={oat:'dry',yogurt:'cream',taro:'taroSilk',mochi:'riceSilk',matchapow:'matchapow',turmeric:'turmeric',cinnamon:'cinnamon',crunch:'dry'};
// A continuous layer seen through the glass. Whole fruit is placed once on the exposed surface.
const purees={pumpkin:[242,165,60],yam:[231,164,91],potato:[244,216,152]};
const tints={
 apple:[246,226,181],berry:[235,140,129],kaki:[238,155,66],mango:[247,186,53],banana:[247,221,158],
 fig:[201,135,118],blue:[149,127,155],orange:[249,168,78],grape:[170,122,145],
 chestnut:[205,151,95],cheese:[244,220,164],egg:[254,227,162],crab:[245,170,141],
 floss:[196,132,62],yolk:[243,143,37],cheddar:[243,178,62],kale:[139,168,90],
 pecan:[175,114,69],almond:[206,157,100],wafer:[226,178,108],coconut:[249,240,224],
 chips:[113,72,52],oreo:[90,61,47],cocoa:[133,78,52]
};
const cupMats=new Map();
function material(k){
 const source=photos.taroSilk;
 if(cupMats.has(k))return cupMats.get(k);
 if(!source?.naturalWidth)return 'cream';
 const tone=purees[k]||tints[k],id='filling-'+k;
 let tile=document.createElement('canvas');tile.naturalWidth=tile.width=320;tile.naturalHeight=tile.height=320;
 let c=tile.getContext('2d');c.drawImage(source,0,0,320,320);
 let bits=c.getImageData(0,0,320,320),d=bits.data;
 for(let i=0;i<d.length;i+=4){
 let lum=(d[i]*.3+d[i+1]*.55+d[i+2]*.15),shade=(lum-169)*(purees[k]?.8:.57);
 for(let j=0;j<3;j++)d[i+j]=tone[j]+shade*(.51+tone[j]/480)+Math.max(0,lum-209)*.31
 }
 c.putImageData(bits,0,0);photos[id]=tile;cupMats.set(k,id);return id
}
function layerFood(k,x,y,rx,ry,side=false){
 if(rx<=0||ry<=0)return;
 ctx.save();ctx.translate(x,y);
 if(!side){spot(0,0,rx,ry);ctx.clip()}
 const tex=surfaceIds[k];
 if(tex)photo(tex,0,0,rx*2.25,ry*2.25);
 else if(purees[k]||tints[k]){
 photo(material(k),0,0,rx*2.14,ry*2.16);
 if(!side&&!purees[k]&&k!=='cocoa'){
  // Each image is already a portion, e.g. one fan of four apple slices.
  const angle=({egg:.13,apple:-.23,crab:.19,berry:.21,cheddar:-.1})[k]??-.14;
  const size=({apple:1.05,grape:.84,blue:.45,banana:.62,egg:.88,fig:.79,crab:.92,almond:.78,kale:.84})[k]||.86;
  ctx.scale(rx/200,ry/200);ctx.translate(-32,-22);
  shade(-5,31,109*size,75*size,.46);put(k,0,0,200*size,angle);
 }
 }else photo(k,0,.2*ry,rx*3.42,ry*3.58);
 ctx.restore()
}
function cupView(){
 photo('glass',300,278,342,460);
 let seq=S.layer;if(!seq.length)return;
 let bottom=315,span=Math.min(156,seq.length*52);
 const units=seq.map(k=>isPowder(k)||k==='chia'?.24:['sesame','peanut','floss','coconut'].includes(k)?.52:1);
 let step=span/Math.max(1.9,units.reduce((a,b)=>a+b,0));
 const radius=y=>56+(315-y)*.44;
 let layers=[];
 seq.forEach((k,i)=>{
  let amount=step*units[i]*(falling?.index===i?settling():1);
  if(!amount)return;
  if(layers.at(-1)?.k===k)layers.at(-1).height+=amount;
  else layers.push({k,height:amount})
 });
 for(const {k,height} of layers){
 let top=bottom-height,rb=radius(bottom),rt=radius(top);
 ctx.save();ctx.globalAlpha=Math.min(1,height/5);
 ctx.beginPath();ctx.moveTo(300-rb,bottom);ctx.bezierCurveTo(300-rb,bottom+45,300+rb,bottom+45,300+rb,bottom);
 ctx.lineTo(300+rt,top);ctx.bezierCurveTo(300+rt,top-43,300-rt,top-43,300-rt,top);ctx.closePath();ctx.clip();
 layerFood(k,300,(top+bottom)/2,rt,(bottom-top)/2+37,true);
 let gr=ctx.createLinearGradient(300-rt,0,300+rt,0);
 ['#350f0052','#fff6','#fff0','#43150022','#fff4','#40170344'].forEach((c,j)=>gr.addColorStop([0,.15,.32,.72,.86,1][j],c));ctx.fillStyle=gr;ctx.fillRect(0,0,600,540);ctx.restore();
 bottom=top
 }
 if(layers.length){
 const done=screen==='finish',cy=done?bottom-17:bottom,rx=radius(bottom)+(done?7:0);
 ctx.save();ctx.globalAlpha=Math.min(1,layers.at(-1).height/5);
 layerFood(layers.at(-1).k,300,cy,rx,done?55:35);
 ctx.restore();
 }
 photo('glass',300,278,342,460,0,.18);
 if(screen==='layer'){
 stream(bottom);
 if(falling&&falling.t>.54){
 let p=(falling.t-.54)/.46;
 photo('spatula',303+135*p,bottom-56-28*p**5,190,null,-.08,Math.min(1,p*9,(1-p)*9))
 }
 }else decorations(bottom-17,radius(bottom)+5)
}

function put(k,x,y,w,r=0){
 if(isSilk(k)){smear(k,x,y,w,r);return}
 if(isPowder(k)){sprinkle(k,x,y,w);return}
 if(['acai','soy','black','sesame','peanut','taro','yogurt','chia'].includes(k)){
 if(['acai','soy','black','chia','peanut','sesame','taro'].includes(k)){
 ctx.save();spot(x,y,w*.446,w*.34);ctx.clip();photo(k,x,y+w*.078,w,w,r);ctx.restore()
 }else photo('cream',x,y,w,w*.78,r)
 }else photo(k==='oat'?'flakes':k,x,y,w,null,r)
}
const tall=()=>S.type==='cup'||S.type==='jar',overhead=()=>tall()&&['top','sauce'].includes(screen);
function zone(){return S.type==='ball'?[300,277,115,77]:[300,266,191,191]}
function limit(x,y,f=1){let [cx,cy,a,b]=zone(),dist=Math.max(1,Math.hypot((x-cx)/a,(y-cy)/b)/f);return [cx+(x-cx)/dist,cy+(y-cy)/dist]}
const grain=k=>isPowder(k)||['chia','acai','black','soy','cocoa','coconut','floss','oreo'].includes(k);
const syrup=k=>['sesame','yogurt','peanut','water','glaze'].includes(k);
function sprinkle(k,x,y,size,p=1){
 let count=k==='oreo'?56:480;
 ctx.save();ctx.translate(x,y);ctx.rotate(.25);
 for(let i=0;i<count*p;i++){
 let a=i*2.4,d=(.55+.44*Math.cos(i*782))**.86*size*.53,b=k==='oreo'?size*.079:k==='chia'?size*.021:size*.024;
 ctx.fillStyle=k==='oreo'?(i%11?'#2d1b16':'#f8efde'):k==='floss'?'#ba6c26':wash[k]||'#fffbea';
 ctx.globalAlpha=.6+.35*Math.sin(i*39);ctx.beginPath();ctx.ellipse(Math.cos(a)*d,Math.sin(a)*d*.86,b*(1+.33*Math.cos(i)),b*.76,a,0,TAU);ctx.fill()
 }ctx.restore()
}
function portion(k,x,y,w,r,q=1){
 if(q<=0)return;
 if(isSilk(k)){smear(k,x,y,w,r,q);return}
 if(grain(k)){sprinkle(k,x,y,w,q);return}
 if(syrup(k)){
 let R=w*.32*Math.sqrt(q);ctx.save();ctx.translate(x,y);ctx.rotate(r);
 ctx.lineCap='round';
 for(let [color,dy,sw] of [['#54241660',3,.36],[wash[k]||'#fffbee',0,.34],['#fff8',-2,.05]]){
 ctx.strokeStyle=color;ctx.lineWidth=Math.max(.2,R*sw);ctx.beginPath();
 for(let i=0;i<90;i++){let a=i*.18,d=R*i/90;ctx.lineTo(Math.cos(a)*d,Math.sin(a)*d*.83+dy)}ctx.stroke()
 }ctx.restore();return
 }
 put(k,x,y,w,r)
}
function decorations(cupY=143,cupR=129){
 let front=tall()&&screen==='finish',jar=S.type==='jar',cx=300,cy=front?(jar?132:cupY):266,rx=front?(jar?132:cupR):199,ry=front?(jar?52:54):199;
 function pos(x,y){
 if(!S.plan&&tall())return [(x-300)/(jar?126:137),(y-(jar?134:138))/(jar?50:53)];
 return [(x-300)/191,(y-266)/191]
 }
 ctx.save();spot(cx,cy,rx,ry);ctx.clip();
 let list=S.top.map(o=>({o,p:pos(o.x,o.y)}));if(front)list.sort((a,b)=>a.p[1]-b.p[1]);
 for(const {o,p:[u,v]} of list){
 let {k,r}=o,q=falling?.item===o?settling():1;if(!q)continue;
 let w=({blue:53,berry:94,banana:82,fig:107,egg:127,mango:75,kale:105})[k]||96;
 w*=front?.63:1;
 let x=cx+u*rx*.95,y=cy+v*ry*(front?.66:.95);
 ctx.save();ctx.translate(x,y);if(front)ctx.scale(1,.79);
 if(!grain(k)&&!syrup(k)){ctx.globalAlpha=Math.min(1,q*4);ctx.translate(0,-18*(1-q));shade(-3,w*.19,w*.6,w*.34,.55)}
 portion(k,0,0,w,r,q);ctx.restore()
 }
 for(let line of S.sauce){
 ctx.lineCap='round';ctx.lineJoin='round';
 const strokes=line.k==='glaze'
 ?[['#27100861',15,-1,2],['#2b110c',13,0,0],['#492013',10,0,-.6],['#693326',5,.2,-1.8],['#f7ba926e',1.5,.5,-3]]
 :[['#5c261964',14,-2,3],[wash[line.k]||'#fff8e8',12,0,0],['#ffffff73',2,1,-3]];
 for(let [stroke,width,ox,oy] of strokes){ctx.strokeStyle=stroke;ctx.lineWidth=width*(front?.58:1);ctx.beginPath();let pts=line.pts.map(([x,y])=>{let [u,v]=pos(x,y);return [cx+rx*u+ox,cy+ry*v+oy]});
 if(!pts.length)continue;ctx.moveTo(...pts[0]);
 for(let i=1;i<pts.length-1;i++){let [x,y]=pts[i],[a,b]=pts[i+1];ctx.quadraticCurveTo(x,y,(a+x)*.5,(b+y)*.5)}
 ctx.lineTo(...pts.at(-1));ctx.stroke()}
 }
 ctx.restore();
 if(falling&&screen==='top'&&(grain(falling.k)||syrup(falling.k)||falling.k==='oat'||falling.k==='crunch'))stream(falling.item.y,falling.item.x)
}
function birdsEye(){
 const jar=S.type==='jar',n=jar?0:14;
 shade(291,281,269,252,.58);
 ctx.save();ctx.translate(300,266);
 function rim(rad,c,width,offset=0){
 ctx.beginPath();
 for(let i=0;i<=480;i++){let a=i*TAU/480,b=rad+(n?6*Math.cos(n*a):0);ctx.lineTo(b*Math.cos(a),b*Math.sin(a)+offset)}
 ctx.closePath();ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke()
 }
 if(jar){
 ctx.save();ctx.translate(-149,155);ctx.rotate(.7);
 for(let j of [1,-1]){ctx.save();ctx.scale(j,1);ctx.clip(new Path2D('M0 0 Q-120 -57 -99 -3 Q-79 33 0 0 L-78 36 L-61 50Z'));ctx.fillStyle='#afc7f6';ctx.fillRect(-120,-60,125,127);ctx.fillStyle='#234e9a91';for(let i=-120;i<80;i+=13){ctx.fillRect(i,-65,6,130);ctx.fillRect(-125,i,135,6)}ctx.restore()}
 ctx.restore()
 }
 let g=ctx.createLinearGradient(-177,-189,155,203);
 ['#fffeef','#896c55','#fffffd','#613825','#fffceb','#b5a693','#4a3428','#fff','#fff9dc'].forEach((v,i)=>g.addColorStop(i/8,v));
 rim(217,'#553529a6',34,4);rim(217,g,31);rim(230,'#fffdf3ab',4);rim(220,'#4a322570',5);rim(214,'#ffffedbb',4);
 spot(0,0,207);ctx.clip();ctx.fillStyle='#ebcb98';ctx.fillRect(-220,-220,440,440);
 if(jar)photo(oatTexture(),0,0,466,466);
 else{
 layerFood(S.layer.at(-1),0,0,211,211)
 }
 ctx.restore();decorations();
 ctx.save();ctx.translate(300,266);
 let shadow=ctx.createRadialGradient(0,0,168,0,0,208);shadow.addColorStop(0,'#4e260000');shadow.addColorStop(1,'#45180080');spot(0,0,208);ctx.fillStyle=shadow;ctx.fill();
 rim(205,'#fef7de99',3);rim(209,g,4);
 for(let a of [1.27,3.6,4.6,5.82]){ctx.beginPath();ctx.arc(0,0,223,a,a+.28);ctx.lineWidth=3;ctx.strokeStyle='#fff9';ctx.stroke()}
 ctx.restore()
}
let falling=null;
function pour(k,arr){
 let ref=falling={k,t:0,item:arr.at(-1),index:arr.length-1},born=performance.now(),view=epoch;
 function drop(now){
  if(view!==epoch||ref!==falling||arr.at(-1)!==ref.item){if(ref===falling)falling=null;return}
  ref.t=clamp((now-born)/(screen==='layer'?1030:grain(k)||syrup(k)||k==='oat'||isSilk(k)?780:490),0,1);paint();
  if(ref.t<1)requestAnimationFrame(drop);else falling=null
 }
 requestAnimationFrame(drop)
}
const settling=()=>falling?clamp((falling.t-.21)/.76,0,1):1;
const pourLevel=k=>falling?.k===k?settling():1;
// Clear water refracts the oats while leaving the flakes visible.
function waterFlow(x,y,t){
 const tip=clamp(t/.23,0,1),tail=clamp((t-.69)/.27,0,1);
 if(tail>=tip)return;
 ctx.save();
 const at=u=>[x+68*(1-Math.sqrt(u))**2+2*Math.sin(15*u-27*t),y*u],
 width=u=>Math.max(.2,(10-6*u+1.9*Math.sin(29*t-u*21))*Math.min(1,(tip-u+.045)*12,(u-tail+.028)*14));
 ctx.globalAlpha=Math.min(1,t*10,(1-t)*10);
 for(const [from,to,color] of [[-1,1,'#94b4b872'],[-.82,-.56,'#fffefae3'],[-.1,.52,'#fffcf573'],[.85,1,'#fffc']]){
 ctx.beginPath();
 for(let side of [0,1])for(let i=0;i<=35;i++){
 let u=tail+(tip-tail)*(side?35-i:i)/35,[px,py]=at(u);
 ctx.lineTo(px+width(u)*(side?to:from),py)
 }
 ctx.closePath();ctx.fillStyle=color;ctx.fill()
 }
 if(tip===1){
 for(let i=0;i<7;i++){
 let q=(t*3.7+i*.37)%1;
 ctx.beginPath();ctx.ellipse(x+(i%2?1:-1)*q*(16+5*i),y-Math.sin(q*Math.PI)*(6+2*i)+i,2,3.2,i,0,TAU);
 ctx.fillStyle='#fff9';ctx.fill()
 }
 }
 ctx.restore()
}
function dampOats(x,y,r,v){
 if(!r||!v)return;
 ctx.save();spot(x,y,r*v*.985,r*v*.54);ctx.clip();
 let g=ctx.createLinearGradient(x-r,y-r*.5,x+r,y+r*.6);
 g.addColorStop(0,'#fff1d433');g.addColorStop(.44,'#82532262');g.addColorStop(.83,'#98561355');g.addColorStop(1,'#fff5');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
 ctx.strokeStyle='#fffee3a8';ctx.lineWidth=2.2;
 for(let i of [0,1]){
 let q=falling?.k==='water'?(falling.t*2.35+i*.5)%1:.82+i*.14;
 ctx.beginPath();ctx.ellipse(x,y-7,r*q*.94,r*q*.48,0,.08+i*2.85,1.68+i*2.85);ctx.stroke()
 }
 ctx.restore()
}

function stream(y,x=300){
 if(!falling)return;
 const {k,t}=falling,sy=Math.max(6,y-234);if(k==='water'){waterFlow(x,y,t);return}
 ctx.save();
 if(k==='oat'||k==='crunch'||grain(k)){
 for(let i=0;i<168;i++){
 let q=(t-.68*((i*103+17)%169)/169)/.32;
 if(q<0||q>=1)continue;
 let xx=x+43*Math.sin(i*14.843)*(.30+q*.94),dy=sy+(y-sy)*q*q,big=!grain(k)||k==='oreo';
 ctx.fillStyle=!grain(k)?['#c4955a','#f4d6aa','#ead3a3','#ae7237'][i%4]:k==='oreo'?'#36221b':k==='floss'?'#b47535':wash[k]||'#fff';
 ctx.beginPath();ctx.ellipse(xx,dy,big?6:2.5,big?3.6:1.9,q*7+i,0,TAU);ctx.fill()
 }
 }else if(syrup(k)){
 let v=Math.min(1,t*3.7),y1=sy+Math.max(0,(t-.67)/.33)*(y-sy),x0=x+(23+Math.cos(t*12)*11)*Math.min(1,(1-t)*3);ctx.globalAlpha=Math.min(1,(1-t)*11);
 ctx.lineCap='round';for(let [a,c] of [[29,wash[k]||'#dbc5a8'],[24,wash[k]||'#fff8e6'],[6,'#ffffff77']]){
 ctx.strokeStyle=c;ctx.lineWidth=a*(1-.73*t);ctx.beginPath();ctx.moveTo(x0,y1);ctx.bezierCurveTo(x0-13,y1+(y-y1)*v*.25,x+14,y1+(y-y1)*v*.83,x,y1+(y-y1)*v);ctx.stroke()}
 }else if(t<.38&&!isSilk(k)){
 let q=t/.38;photo(k,x+22*(1-q),y-(y-sy)*(1-q*q),85,null,.56*(1-q),Math.min(1,(1-q)*7))
 }
 ctx.restore()
}

function steelBowl(){
 const p=S.progress,fl=S.base[2];
 photo('scale',300,332,365,349);photo('steel',300,201,398,300);
 let level=S.size/150;
 if(S.base.length){
 // Inside edge of the metal lip. The lower arc hides the front of every food layer.
 ctx.save();ctx.beginPath();ctx.moveTo(111,163);ctx.bezierCurveTo(106,106,200,57,300,57);ctx.bezierCurveTo(400,57,493,106,489,163);ctx.bezierCurveTo(487,224,404,277,300,277);ctx.bezierCurveTo(196,277,113,224,111,163);ctx.clip();
 let o=Math.sqrt(pourLevel('oat')),r=(122+level*23)*o,depth=250-o*(26+9*level),v=S.base.length>1?Math.sqrt(pourLevel('water')):0;
 shade(300,depth+16,r*1.32,r*.82,.86);
 if(r>0){
 photo('dry',300,depth+3,r*2,r*1.10);
 ctx.save();spot(300,depth+3,r*.96,r*.52);ctx.clip();
 for(let j=0;j<19;j++){
 let a=j*2.4,rad=r*Math.sqrt((18-j)/19),x=300+Math.cos(a)*rad,y=depth+Math.sin(a)*rad*.55;
 photo('dry',x,y,.78*r,.47*r,.19*Math.sin(j*25),.79)
 }
 ctx.restore()
 }
 let lift=depth-12;
 if(v>0){
 dampOats(300,depth+3,r,v);
 if(S.seeds&&p<.87)sprinkle('chia',329,lift+8,122,pourLevel('chia')*(1-p));
 if(fl&&p<.82){let b=pourLevel(fl);if(b>0){
 ctx.save();ctx.globalAlpha=1-p;let x=305+Math.sin(p*11)*34;
 shade(x-4,lift+11,62*b,33*b,.62);
 portion(fl,x,lift-10,115,0,b);ctx.restore()}}
 if(p>0){ctx.save();ctx.globalAlpha=Math.min(1,p*1.42);let rx=145+level*10;spot(300,196,rx,87);ctx.clip();photo(oatTexture(),300,198,367,228);flecks(300,196,rx*.98,78,119);
 let a=11*p;ctx.beginPath();ctx.ellipse(300,196,100,53,0,a,a+3.66);ctx.strokeStyle='#fff2cf8f';ctx.lineWidth=7;ctx.stroke();ctx.restore()}
 }
 let inner=ctx.createRadialGradient(299,173,75,300,178,187);
 inner.addColorStop(0,'#4e260000');inner.addColorStop(.64,'#51250717');inner.addColorStop(1,'#2a110968');ctx.fillStyle=inner;ctx.fillRect(101,65,397,221);
 ctx.restore();
 stream(S.base.length>1?lift:depth)
 }
 let lcd=photos.scale;if(lcd?.naturalWidth){
 let data=String(parts().g).padStart(3,' ');
 ctx.save();ctx.translate(262,418);ctx.transform(.85,0,-.062,.85,0,0);ctx.fillStyle='#252919';
 for(let d of data){
 const on=digitMask(d);
 segments.forEach((points,i)=>{ctx.globalAlpha=on&(1<<i)?1:.07;ctx.fill(new Path2D('M'+points+'Z'))});
 ctx.translate(24,0)
 }
 ctx.globalAlpha=1;ctx.font='bold 21px monospace';ctx.fillText('g',4,28);ctx.restore()}
}
function thinSkin(p){
 const scale=1+(S.size-150)*.0012,w=(211+187*p)*scale,h=(181+68*p)*scale;
 shade(297,284,w*.56,h*.56,.42);
 if(p<.23){photo('wet',300,271,w,h);flecks(300,271,w*.41,h*.4,62);return}
 ctx.save();ctx.translate(300,271);ctx.rotate(-.035);
 // Thin, uneven edge with a flatter top than the original mound.
 const edge=new Path2D();
 for(let i=0;i<150;i++){let a=i*TAU/150,f=1+.012*Math.sin(5*a)+.008*Math.cos(13*a)+.006*Math.sin(33*a);edge.lineTo(w*.493*f*Math.cos(a),h*.49*f*Math.sin(a))}
 edge.closePath();ctx.save();ctx.translate(0,4+23*(1-p));ctx.fillStyle='#aa6a32';ctx.fill(edge);ctx.restore();ctx.clip(edge);
 photo('disc',0,4,w*1.18,h*1.26);
 ctx.globalAlpha=.25;photo('dry',0,4,w*1.07,h*1.08);ctx.globalAlpha=1;
 if(S.base[2]){ctx.globalAlpha=.45;ctx.fillStyle=wash[S.base[2]];ctx.fillRect(-240,-170,480,340);ctx.globalAlpha=1}
 flecks(0,0,w*.48,h*.48,145);let g=ctx.createLinearGradient(0,-h*.5,0,h*.5);g.addColorStop(0,'#fff1b444');g.addColorStop(.8,'#ffde9300');g.addColorStop(1,'#73310729');ctx.fillStyle=g;ctx.fillRect(-230,-165,460,330);ctx.restore()
}
function jarInside(){
 const p=screen==='mix'?S.progress:['chill','finish'].includes(screen)?1:0,b=S.base;
 // Glass neck and base are sampled from the undecorated parts of the same vessel.
 ctx.save();ctx.beginPath();ctx.moveTo(153,133);ctx.bezierCurveTo(142,198,130,194,134,267);ctx.lineTo(139,420);
 ctx.bezierCurveTo(139,513,461,513,461,420);ctx.lineTo(466,267);ctx.bezierCurveTo(470,194,458,198,447,133);ctx.closePath();
 ctx.fillStyle='#f4f0df5c';ctx.fill();ctx.lineWidth=7;ctx.strokeStyle='#84634199';ctx.stroke();ctx.clip();
 ctx.save();ctx.beginPath();ctx.moveTo(120,416);ctx.bezierCurveTo(150,347,447,347,481,417);ctx.lineTo(481,508);ctx.lineTo(120,508);ctx.clip();photo('pot',293,265,350,444);ctx.restore();
 if(b.length&&pourLevel('oat')>0){
 let lift=pourLevel('oat'),surface=448-100*lift,topY=screen==='finish'?137:b.length>1?surface-109*pourLevel('yogurt'):surface;
 function band(key,y,bottom,rx,alpha){
 if(y>=bottom)return;ctx.save();ctx.globalAlpha=alpha;ctx.beginPath();ctx.ellipse(300,y,rx,59,0,Math.PI,TAU);
 ctx.lineTo(476,bottom);ctx.bezierCurveTo(467,bottom+86,133,bottom+86,124,bottom);ctx.closePath();ctx.clip();
 photo(key,300,(bottom+y)/2,421,(bottom-y+159)*1.17);
 ctx.restore()
 }
 band('dry',surface,416,168,1);texture('oat',300,surface,164,59);
 if(b.length>1&&pourLevel('yogurt')>0){band('cream',topY,surface,157,1);texture('yogurt',300,topY,152*Math.sqrt(pourLevel('yogurt')),58*Math.sqrt(pourLevel('yogurt')));if(S.seeds&&p<.85)sprinkle('chia',334,topY+7,100,pourLevel('chia')*(1-p));if(b[2]&&p<.83&&pourLevel(b[2])>0){ctx.save();ctx.globalAlpha=1-p;portion(b[2],300,topY-5,104,0,pourLevel(b[2]));ctx.restore()}}
 if(p>0){let m=oatTexture();band(m,topY,416,158,Math.min(1,p*1.29));ctx.save();ctx.globalAlpha=Math.min(1,p*1.39);spot(300,topY,155,59);ctx.clip();photo(m,300,topY,365,152,.03*Math.sin(10*p));ctx.restore()}
 }
 let ref=ctx.createLinearGradient(130,0,470,0);[[0,'#3c210b8a'],[.045,'#fff6d892'],[.083,'#52190033'],[.15,'#fff7e353'],[.21,'#ffffff17'],[.42,'#fff0'],[.75,'#5e351a19'],[.89,'#ffffff53'],[.95,'#65331542'],[1,'#fff9']].forEach(([t,c])=>ref.addColorStop(t,c));ctx.fillStyle=ref;ctx.fillRect(117,101,365,417);ctx.restore();
 ctx.save();ctx.beginPath();ctx.moveTo(115,35);ctx.lineTo(490,35);ctx.lineTo(490,166);ctx.lineTo(448,169);ctx.bezierCurveTo(424,225,185,225,151,170);ctx.lineTo(115,170);ctx.clip();photo('pot',293,53+214,350,428);ctx.restore();
 if(b.length)stream(b.length>1?342-110*pourLevel('yogurt'):448-103*pourLevel('oat'))
}

function ribbon(t){
 const ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
 const band=ease((t-.34)/.235),loop=ease((t-.525)/.35),drop=ease((t-.59)/.405);
 if(!band)return;
 // Use the photographed gingham as the cloth. Wind from both sides, then pull the loops tight.
 function cloth(outline,x,y,a,sx,sy){
 if(!sx||!sy)return;
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(sx,sy);ctx.translate(-x,-y);
 ctx.clip(new Path2D(outline));photo('readyJar',280,272,364,438);ctx.restore()
 }
 ctx.save();ctx.beginPath();ctx.rect(136,162,110*band,128);ctx.rect(454-225*band,162,225*band,128);ctx.clip();
 cloth('M145 182 Q157 208 237 238 Q336 256 446 186 L446 215 C411 262 311 275 240 257 Q143 226 145 182Z',0,0,0,1,1);
 ctx.restore();
 if(!loop)return;
 let sway=Math.sin(drop*Math.PI);
 cloth('M232 248 Q189 287 101 334 L115 346 L116 359 Q199 312 239 254Z',238,249,-.55*sway,drop,drop);
 cloth('M242 249 Q314 312 317 346 Q350 302 253 243Z',239,249,.53*sway,drop,drop);
 let pull=loop*(1+.11*Math.sin(loop*Math.PI));
 cloth('M237 245 C207 229 153 232 149 248 L148 273 Q151 289 235 253Z',238,249,.25*(1-loop),pull,pull);
 cloth('M244 245 C270 212 325 203 331 216 L345 246 Q339 270 247 254Z',239,249,-.28*(1-loop),pull,pull);
 cloth('M225 238 Q240 232 254 241 L251 259 Q225 267 225 238Z',239,249,0,1,1)
}
// Material maps preserve the contrast of each flake. Glass, ribbon and reflections keep their own colour.
const maps=new Map(),palette={yam:[226,156,82],pumpkin:[233,151,46],potato:[238,203,145],matchapow:[142,165,69],turmeric:[239,178,57],cinnamon:[180,111,68],acai:[158,82,131],soy:[220,176,112],black:[97,90,89],sesame:[81,72,70],taro:[192,143,181],peanut:[193,128,66],cocoa:[127,75,52],chia:[197,174,148]};
function blend(id,k){
 const name=id+'-'+k,source=photos[id],tone=palette[k];
 if(!tone||!source?.naturalWidth)return id;
 if(maps.get(id)===name)return name;
 const tmp=document.createElement('canvas'),w=tmp.width=Math.min(720,source.naturalWidth),h=tmp.height=Math.round(w*source.naturalHeight/source.naturalWidth),c=tmp.getContext('2d');
 c.drawImage(source,0,0,w,h);
 let pixels=c.getImageData(0,0,w,h),data=pixels.data;
 let seed=76,random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 for(let i=0;i<data.length;i+=4){
 if(!data[i+3])continue;
 let x=i/4%w/w,y=Math.floor(i/4/w)/h,r=data[i],g=data[i+1],b=data[i+2],lum=.29*r+.58*g+.13*b;
 let mask=1;
 if(id==='readyJar'){
 let u=x*364,v=y*438;
 let mouth=Math.hypot((u-197)/132,(v-73)/51);
 mask=mouth<1?1:clamp((v-124)/27,0,1)*clamp((u-38)/12,0,1)*clamp((358-u)/11,0,1)*clamp((433-v-49*((u-199)/161)**4)/12,0,1);
 if(b>r||v>117&&v<227&&b>g-3)mask=0;
 }
 let ref=id==='disc'?158:id==='cream'?224:['porridge','fineOat'].includes(id)?211:186,lit=lum/ref,glint=clamp((lum-ref-14)/(255-ref-14),0,1);
 let swirl=Math.sin(21*x+Math.sin(y*17)+y*9)*Math.sin(28*y+5*x);
 let speck=k==='chia'&&random()<.048?-.49:0;
 for(let j=0;j<3;j++){
 let dyed=tone[j]*(lit+swirl*.046+speck)+(data[i+j]-lum)*.34;
 dyed+=(255-dyed)*glint**2;
 data[i+j]+=mask*(dyed-data[i+j])
 }
 }
 c.putImageData(pixels,0,0);tmp.naturalWidth=w;tmp.naturalHeight=h;
 if(maps.has(id))delete photos[maps.get(id)];maps.set(id,name);photos[name]=tmp;return name
}
function lid(t){
 const fall=clamp(t/.157,0,1),turn=clamp((t-.157)/.177,0,1);
 let y=84+28*(1-(1-fall)**2)+6*turn;
 shade(299,159,158,55,.25+.35*fall);
 photo('lid',299,y,305);
 // The rim keeps its perspective. Ridges move across its projected cylindrical side.
 if(turn>0&&turn<1){
 ctx.save();ctx.lineWidth=1.7;
 for(let i=0;i<116;i++){
 let a=(i/116+turn*.65)*Math.PI%Math.PI,x=299-147*Math.cos(a),depth=Math.sin(a);
 ctx.strokeStyle='rgba(255,247,214,'+(.45*depth)+')';ctx.beginPath();ctx.moveTo(x,y+3+51*depth);ctx.lineTo(x,y+15+51*depth);ctx.stroke()
 }
 ctx.save();ctx.translate(299,y-13);ctx.scale(1,.416);ctx.beginPath();ctx.arc(0,0,126,turn*3.4,turn*3.4+.52);ctx.lineWidth=5;ctx.strokeStyle='#fff9';ctx.stroke();ctx.restore();ctx.restore()
 }
}
function jarDone(){
 if(screen==='finish'){jarInside();ctx.save();spot(300,131,134,53);ctx.clip();photo(oatTexture(),300,131,303,132);ctx.restore();decorations();ribbon(1);return}
 let t=S.tie||0;jarInside();if(S.progress>=1||t)lid(t);ribbon(t)
}

function glass(){
 if(overhead()){birdsEye();return}
 if(S.type==='jar'){if(screen==='base'||screen==='mix')jarInside();else jarDone();return}
 cupView()
}
function bowl(){
 photo('dish',300,266,482);if(!S.base.length)return;
 let p=screen==='base'?0:screen==='spread'?S.progress:1,r=(104+p*97)*Math.sqrt(pourLevel('yogurt')),k=S.base[1];
 if(r){shade(297,274,r*1.17,r*1.16,.33);texture('yogurt',300,266,r,r)}
 if(k&&p<1){ctx.save();ctx.globalAlpha=1-p;portion(k,300,266,137,0,pourLevel(k));ctx.restore()}
 if(p&&k){ctx.save();spot(300,266,r,r);ctx.clip();ctx.globalAlpha=Math.min(1,p*1.5);photo(blend('cream',k),300,266,r*2.1,r*2.1,p*2);ctx.restore()}
 if(screen==='spread'&&p>0){ctx.save();ctx.strokeStyle='#fff9';ctx.lineWidth=5;ctx.beginPath();ctx.arc(300,266,r*.72,p*11,4+p*11);ctx.stroke();ctx.restore()}
 if(screen==='base')stream(266);
 if(['top','sauce','finish'].includes(screen))decorations()
}
function oatball(){
 const p=S.progress,fl=S.base[2],c=S.coat[0],special=S.fill.map(v=>v.k).join()==='taro,mochi';
 function outer(id,x,y,w,rot=0){
 ctx.save();ctx.translate(x,y);ctx.rotate(rot);if(fl||c&&c!=='oat')ctx.filter=({matchapow:'hue-rotate(52deg) saturate(1.18) brightness(.89)',turmeric:'hue-rotate(14deg) saturate(1.9)',cinnamon:'saturate(1.32) brightness(.79)',acai:'hue-rotate(264deg)',taro:'hue-rotate(258deg) saturate(.6)',cocoa:'brightness(.54) saturate(1.3)',black:'grayscale(.9) brightness(.47)',coconut:'saturate(.17) brightness(1.3)',soy:'saturate(.6) brightness(1.15)',sesame:'grayscale(.85) brightness(.5)'})[c&&c!=='oat'?c:fl]||'none';
 photo(id,0,0,w);ctx.filter='none';flecks(0,0,w*.436,w*.422,110);
 if(c&&id==='knead'){ctx.filter='none';ctx.save();spot(0,0,w*.46,w*.452);ctx.clip();
 let colors={matchapow:'#739229',turmeric:'#eca619',cinnamon:'#a65425',cocoa:'#472013',soy:'#fff2be',black:'#2f2728',coconut:'#fffdf4'};
 ctx.globalAlpha=.52;ctx.fillStyle=colors[c]||'#cea675';ctx.fillRect(-w/2,-w/2,w,w);
 if(['matchapow','turmeric','cinnamon'].includes(c)){ctx.globalCompositeOperation='multiply';photo(c,0,0,w,w,0,.74);ctx.globalCompositeOperation='source-over'}
 for(let j=0;j<(c==='coconut'?650:1300);j++){let a=j*2.399963+Math.sin(j*27.3)*.14,rad=w*.45*Math.sqrt((j*71%1321)/1321),x=Math.cos(a)*rad,y=Math.sin(a)*rad;
 ctx.globalAlpha=(c==='coconut'?.38:.18)+.15*Math.sin(j*.35);ctx.fillStyle=j%7?'#fff9e9':(colors[c]||'#ebc990');ctx.beginPath();ctx.ellipse(x,y,c==='coconut'?6:1.6,.94,a+j,0,TAU);ctx.fill()}
 ctx.restore()}ctx.restore()}
 if(screen==='base'||screen==='mix'){
 steelBowl();return}
 if(['press','fill','roll'].includes(screen)){
 photo('board',300,275,536,397,.095);

 if(screen==='press'){thinSkin(p);return}
 if(screen==='roll'&&p>.23){outer(p<.55?'pinch':'knead',300+Math.sin(p*15)*52,269,273-p*47,p>.54?p*7:0);return}
 thinSkin(1);
 S.fill.forEach(({k},i)=>{let x=300+(i-(S.fill.length-1)/2)*62;shade(x,292,84,46,.41);portion(k,x,261+i*3,S.fill.length===1?155:119,(i-.5)*.12,falling?.index===i?settling():1)});if(screen==='fill'&&falling&&(grain(falling.k)||syrup(falling.k)))stream(267,300+(S.fill.length-1)*31);return
 }
 photo('plate',300,318,552,327,-.045);
 if(screen!=='finish'&&!(screen==='cut'&&p>=1)){
 let f=screen==='coat'&&c?clamp((performance.now()-S.coatTime)/680,0,1):1;
 outer('knead',300+Math.sin(f*TAU)*78,251,293,f*TAU);
 if(screen==='cut'){ctx.save();ctx.lineWidth=4;ctx.strokeStyle='#fff8eb';ctx.setLineDash([9,9]);ctx.beginPath();ctx.moveTo(300,81);ctx.lineTo(300,419);ctx.stroke();ctx.restore();photo('knife',380,113+p*284,240,195,-.12)}
 }else{
 for(let i of [-1,1]){
 let x=300+i*126,y=274+i*21;
 shade(x,y+100,141,50,.5);

 outer('knead',x,y,244,i*.22);ctx.save();spot(x,y,99,94);ctx.clip();if(special&&!fl){photo('cut',x,y,250,null,i*.17);ctx.restore();continue}photo(oatTexture(),x,y,248,242);flecks(x,y,96,92,62);
 const n=S.fill.length;
 S.fill.forEach(({k},j)=>{let angle=j*TAU/n,dx=n===1?0:Math.sin(angle+.7)*43,dy=n===1?0:Math.cos(angle+.7)*41;portion(k,x+dx,y+dy,n===1?182:157,i*.12)});ctx.restore();
 ctx.strokeStyle='#6b351e5c';ctx.lineWidth=6;spot(x,y,99,94);ctx.stroke()
 }
 }
}
function paint(){
 if(!ctx||!S)return;ctx.clearRect(0,0,600,540);
 let t=S.type;ctx.save();if(t==='ball')oatball();else if(t==='bowl')bowl();else glass();
 if(['mix','spread'].includes(screen)){
 let a=S.progress*TAU*1.7,jar=t==='jar',cy=jar?236:t==='ball'?196:270;
 let [x,y]=S.pointer||[300+80*Math.cos(a),cy+60*Math.sin(a)];if(t==='bowl')photo('spoon',x+82,y-44,246,null,-.32);else photo('spatula',x+85,y-75,242)
 }
 ctx.restore()
}
function point(e){let b=$('#dish').getBoundingClientRect();return [(e.clientX-b.left)*600/b.width,(e.clientY-b.top)*540/b.height]}
function add(k,pos){
 let arr=S[screen];if(!Array.isArray(arr))return;
 if(screen==='base'){editBase(k);falling=null}
 if(screen==='layer'){if(arr.length===5)return note('杯子满啦，撤回一层再放吧');arr.push(k)}
 if(screen==='coat'){S.coat=[k];S.coatTime=performance.now()}
 if(screen==='sauce')S.pen=k;
 if(screen==='fill'||screen==='top'){
 let i=arr.length;if(i>=(screen==='fill'?3:12))return note('放满啦，可以先撤回一份');
 let [x,y,a,b]=zone(),theta=i*2.399-2.2,m=i===0?.13:i<5?.54:.81;
 let [px,py]=pos?limit(...pos,.84):[x+Math.cos(theta)*a*m,y+Math.sin(theta)*b*m];
 arr.push({k,x:px,y:py,r:(i%5-2)*.146})
 }
 if(['base','top','layer','fill'].includes(screen)&&!(screen==='base'&&k==='chia'&&S.type!=='bowl'&&!S.seeds)&&!matchMedia('(prefers-reduced-motion: reduce)').matches)pour(k,arr);
 sound(245+arr.length*38,.14);toolsUI();paint();
 if(screen==='coat'){let seq=epoch;function roll(){if(seq!==epoch)return;paint();if(performance.now()-S.coatTime<720)requestAnimationFrame(roll)}roll()}
}
function advanceGesture(p){
 if(anim===-1)return;S.progress=clamp(p,0,1);let progress=$('progress');if(progress)progress.value=S.progress;paint();
 if(S.progress<1)return;
 drag?.ghost?.remove();drag=null;S.pointer=null;let key=epoch;anim=-1;sound(940,.17);
 if(screen==='chill'){$('.station h1').textContent='拧紧盖子，系上蝴蝶结';$('#operations').innerHTML='<h2>晚安，明天见</h2><p>冷藏一夜，让燕麦吸饱酸奶。</p><progress value="0" max="1"></progress>';let then=performance.now();function chill(now){if(key!==epoch)return;let t=(now-then)/3400;S.tie=clamp(t*1.62,0,1);paint();$('progress').value=t;$('#dish').style.filter='brightness('+(1-.48*Math.sin(clamp((t-.56)/.44,0,1)*Math.PI))+')';if(t<1)requestAnimationFrame(chill);else{next();note('早安！来加点喜欢的配料')}}requestAnimationFrame(chill)}
 else setTimeout(()=>{if(epoch===key)next()},screen==='cut'?530:310)
}
function auto(){
 if(anim||!$('progress'))return;
 let ep=epoch,started=performance.now(),start=S.progress;anim=1;
 function step(now){if(ep===epoch&&anim===1){advanceGesture(start+(now-started)/920);if(anim===1)requestAnimationFrame(step)}}
 requestAnimationFrame(step)
}
function drawSauce(pos){let arr=S.sauce.at(-1);if(!arr||arr.pts.length>=800)return;let p=limit(...pos);if(Math.hypot(p[0]-arr.pts.at(-1)[0],p[1]-arr.pts.at(-1)[1])>2)arr.pts.push(p);paint()}
function begin(e){
 if(!ctx||anim||modal.open||!e.isPrimary||e.button!==0||screen==='finish')return;
 let tile=e.target.closest('[data-add],[data-tool]'),dish=e.target.closest('#dish');if(!tile&&!dish)return;
 let pos=point(e),[x,y]=pos;
 if(!tile&&Array.isArray(S[screen])&&!['sauce','top'].includes(screen))return;
 const type=tile?.dataset.add?'food':tile?'tool':'gesture';
 let d=drag={type,id:e.pointerId,first:pos,last:pos,base:S.progress,at:performance.now(),ox:e.clientX,oy:e.clientY,k:tile?.dataset.add,stamp:epoch,moved:false};
 if(tile){d.tile=tile;d.ghost=tile.querySelector('img').cloneNode();d.ghost.className='dragging'+(d.k==='glaze'?' glazeDrop':'')}
 else if(screen==='top'){
 let close=S.top.findLastIndex(q=>Math.hypot(q.x-x,q.y-y)<78);if(close<0){drag=null;return}d.moving=S.top[close]
 }else if(screen==='sauce'){
 let [cx,cy,a,b]=zone();if(Math.hypot((x-cx)/a,(y-cy)/b)>1.45){drag=null;return}
 if(S.sauce.length>=12){drag=null;note('酱够多啦，先撤回一笔吧');return}
 let [sx,sy]=limit(x,y);S.sauce.push({k:S.pen,pts:[[sx,sy],[sx+1,sy]]});paint()
 }else if(screen==='press'){
 if(Math.hypot(x-300,y-270)>190){drag=null;return}
 let t=performance.now(),base=S.progress;function hold(now){if(d===drag){advanceGesture(base+(now-t)/800);if(d===drag)requestAnimationFrame(hold)}}requestAnimationFrame(hold)
 }else if(screen==='cut'&&(Math.abs(x-300)>205||y>300)){drag=null;note('从燕麦球上方向下划');return}
 e.preventDefault();try{e.target.setPointerCapture(e.pointerId)}catch{}
}
function moving(e){
 let d=drag;if(!d||e.pointerId!==d.id||d.stamp!==epoch)return;
 let [x,y]=point(e),[u,v]=d.last;d.last=[x,y];if(Math.hypot(e.clientX-d.ox,e.clientY-d.oy)>5)d.moved=true;
 if(d.tile&&d.moved){if(!d.ghost.isConnected)document.body.append(d.ghost);d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px'}
 if(d.type==='food'||x<0||x>600||y<0||y>540)return;
 if(d.moving){[d.moving.x,d.moving.y]=limit(x,y,.84);paint();return}
 if(screen==='sauce')return drawSauce([x,y]);
 let p=S.progress;
 if(['mix','spread'].includes(screen)){
 let cy=S.type==='ball'?196:S.type==='jar'?236:266;
 let [sx,sy]=[x-300,y-cy],dist=Math.hypot(sx,sy),r=S.type==='bowl'?216:164;if(dist>r+30)return;
 S.pointer=[x,y];
 if(screen==='mix'){let angle=Math.atan2(sy,sx)-Math.atan2(v-cy,u-300);if(dist>25)p+=Math.min(.35,Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle))))/(TAU*1.22)}
 else p+=Math.min(48,Math.hypot(x-u,y-v))/840
 }else if(screen==='roll')p+=Math.min(65,Math.hypot(x-u,y-v))/710;
 else if(screen==='cut'&&Math.abs(x-300)<158)p=Math.max(p,(y-Math.min(180,d.first[1]))/225);
 else return;
 if(Math.floor(p*7)>Math.floor(S.progress*7))sound(180+p*64,.057,.024);
 advanceGesture(p)
}
function end(e){
 let d=drag;if(!d||e.pointerId!==d.id)return;drag=null;d.ghost?.remove();if(d.stamp!==epoch)return;
 let [x,y]=point(e),inside=x>10&&x<590&&y>5&&y<535;
 if(e.type==='pointercancel'){if(screen==='sauce'&&!d.tile)S.sauce.pop();paint();return}
 if(d.type==='food'){if(!d.moved||inside){add(d.k,d.moved?[x,y]:null);if(screen==='sauce'&&d.moved&&inside&&S.sauce.length<12){let [cx,cy]=limit(x,y);S.sauce.push({k:d.k,pts:[[cx,cy],[cx+1,cy]]});toolsUI();paint()}}else note('把配料拖到食物上');return}
 if(screen==='chill'&&inside&&Math.abs(x-300)<184&&y<238){advanceGesture(1);return}
 if(d.type==='tool'&&(!d.moved||screen==='press'&&inside)){auto();return}
 if(screen==='sauce')toolsUI();
 if(screen==='press'&&!anim)advanceGesture(Math.max(S.progress,Math.min(1,(performance.now()-d.at)/750),d.base+.15));
 if(screen==='cut'&&S.progress<1)S.progress=0;
 S.pointer=null;paint()
}
document.addEventListener('pointerdown',begin);document.addEventListener('pointermove',moving);document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
function title(){let main=S.type==='ball'?S.fill:S.top;return [...new Set(main.map(o=>getName(o.k)))].slice(0,2).join('')+types[S.type]}
function cupboard(ids,arr){
 const options=ids.split(' '),single=options.length===1,wood=screen==='coat'||(screen==='layer'&&[0,2,4].includes(S.page))||screen==='sauce'||(screen==='base'&&options[0]!=='yogurt')||(['fill','top'].includes(screen)&&['香脆','粉和酱'].includes(S.tab));
 const rows=screen==='layer'?3:Math.ceil(options.length/3),height=(wood?[0,258,452,649]:[0,260,444,649])[rows];
 let html='<div class="shelves '+(wood?'oak':'cold')+' rows'+rows+'" style="--sh:'+height+';--sz:'+1254/height*100+'%" aria-label="'+(wood?'木橱柜':'冷藏柜')+'">';
 const places=single?[1]:options.length===4?[0,2,3,5]:options.map((_,i)=>i);
 options.forEach((k,i)=>{
 let j=places[i],x=(wood?[130,314,498]:[144,315,486])[j%3],y=(wood?[161,355,548]:[172,352,532])[Math.floor(j/3)],picked=arr.filter(o=>(o.k||o)===k).length;
 if(screen==='base'&&k==='chia'&&S.seeds)picked=1;
 let badge=screen==='sauce'?k===S.pen?'✓':'':picked||'';
 let thumb=k==='water'?'waterJar':k==='glaze'?'ground glazeJar':isPowder(k)||isSilk(k)||['acai','soy','black','chia','taro','sesame','peanut','yogurt'].includes(k)?'ground':'';
 let iconId=k==='glaze'?'peanut':isSilk(k)?silk(k):k==='oat'?'flakes':k;
 html+='<button style="left:'+x/627*100+'%;top:'+y/height*100+'%;height:'+(wood?162:146)/height*100+'%" data-add="'+k+'" aria-label="'+getName(k)+'" class="'+thumb+(badge?' picked':'')+'"><span class="foodIn">'+image(iconId)+'</span><b>'+getName(k)+'</b>'+(badge?'<sup>'+badge+'</sup>':'')+'</button>'
 });
 return html+'</div>'
}
function receipt(){
 let {entries,g,kcal}=parts(),code=String(g*1000+kcal).padStart(6,'0'),rows=entries.map(([k,w])=>'<div class="line"><span>'+getName(k)+'</span><span>'+w+' g</span><span>'+Math.round(db[k][1]*w/100)+'</span></div>').join('');
 let paper='<article class="ticket"><div class="serial"><span>'+S.date+'</span><span>№ '+code+'</span></div><h2>Oat Picnic</h2><p class="checkName">'+title()+'　'+S.size+(S.type==='ball'?' g':' ml')+'</p><div class="line headings"><span>品名</span><span>用量</span><span>kcal</span></div>'+rows+'<div class="line sum"><strong>合计</strong><b>'+g+' g</b><b>≈ '+kcal+'</b></div><p>热量按模拟用量估算</p><div class="bar"></div><small>OP　'+code.slice(0,3)+'　'+code.slice(3)+'　'+S.size+'</small></article>';
 $('#operations').innerHTML='<div class="till"><div class="printer" aria-hidden="true"></div><div class="feed">'+paper+'</div></div><div class="actions">'+txt('save',S.saved?'已收藏':'收进食谱本','main',S.saved)+txt('download','存图')+txt('again','再做一份')+'</div>';weigh();
 const stamp=epoch;
 if(!muted&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 for(let i=0;i<23;i++)setTimeout(()=>{if(epoch===stamp)sound(i===22?115:174+i%3*56,i===22?.19:.044,.035)},180+59*i)
 }
}

function storeBook(){
 if(S.saved)return;S.saved=true;let keep=JSON.parse(JSON.stringify(S));saved.unshift(keep);if(saved.length>60)saved.pop();
 try{localStorage.setItem('oat-picnic-v3',JSON.stringify(saved))}catch{mem=false}
 let key=$('[data-do=save]');key.disabled=true;key.textContent='已收藏';note(mem?'已收进右上角的食谱本':'浏览器限制，仅在本次打开时保留')
}
function notebook(){panel('我的食谱本',saved.length?'<p class="tiny">轻点一页，回看成品和配方</p>'+saved.map((s,i)=>txt('view:'+i,image(s.type)+'<span>'+types[s.type]+' · '+s.size+(s.type==='ball'?' g':' ml')+'<small>'+s.date+'　'+(s.type==='ball'?s.fill:s.top).slice(0,3).map(o=>getName(o.k)).join('、')+'</small></span>','entry')).join(''):'<p>第一张小票还没贴上来。</p><p class="tiny">做完早餐，点「收进食谱本」就能在这里翻到它。记录只保存在当前浏览器。</p>')}
function postcard(){
 let {entries,g,kcal}=parts(),canvas=document.createElement('canvas'),c=canvas.getContext('2d'),h=1100+entries.length*46;canvas.width=1000;canvas.height=h;
 c.drawImage(photos.cloth,0,0,1000,h);c.shadowColor='#58271857';c.shadowBlur=17;c.shadowOffsetY=9;c.fillStyle='#fff9e9';c.fillRect(90,55,820,h-110);c.drawImage(photos.logo,244,82,512,127);c.drawImage($('#dish'),180,190,640,576);c.shadowColor='transparent';
 function line(s,x,y,size=34,align='center'){c.fillStyle='#542e24';c.textAlign=align;c.font='bold '+size+'px "Noto Serif CJK SC",serif';c.fillText(s,x,y,770)}
 line(title(),500,820,42);line(S.date+'    ·    '+g+' g    ·    约 '+kcal+' kcal',500,881,31);
 entries.forEach(([k,w],i)=>{line(getName(k),200,954+i*46,30,'left');line(w+' g',800,954+i*46,30,'right')});line('用量与热量为游戏估算',500,h-96,25);
 let link=document.createElement('a');link.download=title()+'.png';link.href=canvas.toDataURL('image/png');link.click()
}
function confirmLeave(fn){if(screen==='home'||screen==='size'||screen==='finish')return fn();pending=fn;panel('先把这份放下吗？','<p>没做完的早餐不会保存。</p><div class="actions">'+txt('close','继续做')+txt('leave','放下','main')+'</div>')}
let pending;
document.addEventListener('click',e=>{
 let el=e.target.closest('button');if(!el)return;if(el.hasAttribute('data-add')){if(e.detail===0)add(el.dataset.add);return}if(el.dataset.tool){if(e.detail===0)auto();return}
 if(!el.dataset.do)return;let [cmd,v]=el.dataset.do.split(':');if(cmd!=='audio')sound();
 switch(cmd){
 case 'audio':muted=!muted;try{localStorage.setItem('picnicMute',muted?'1':'0')}catch{}el.outerHTML=icon('audio',muted?'off':'on',muted?'打开声音':'关闭声音');sound();break;
 case 'home':confirmLeave(home);break;
 case 'book':notebook();break;
 case 'close':modal.close();break;
 case 'leave':modal.close();pending?.();pending=null;break;
 case 'view':modal.close();confirmLeave(()=>{S=JSON.parse(JSON.stringify(saved[+v]));go('finish')});break;
 case 'make':sizes(v);break;
 case 'size':start(+v);break;case 'less':adjust(-10);break;case 'more':adjust(10);break;case 'weigh':start(S.size);break;
 case 'page':S.page=+v;toolsUI();break;
 case 'tab':S.page=0;S.tab=v;toolsUI();break;
 case 'undo':falling=null;if(screen==='base'&&S.history?.length){[S.base,S.seeds]=S.history.pop();S.page=0}else S[screen].pop();toolsUI();paint();break;
 case 'next':next();break;
 case 'back':back();break;
 case 'auto':auto();break;
 case 'save':storeBook();break;
 case 'download':postcard();break;
 case 'again':sizes(S.type);break
 }});
home();
for(let id of ["porridge","taroSilk","riceSilk","matchapow","turmeric","cinnamon","grape","oreo","readyJar","cup","jar","bowl","ball","cloth","book","bow","on","off","cherries","spoon","logo","question","cupTag","jarTag","ballTag","bowlTag","glass","pot","dish","lid","scale","steel","plate","board","knife","spatula","plain","parfait","overnight","globe","choco","matcha","vanilla","cocoa","berry","blue","banana","orange","mango","fig","crunch","chips","mint","oat","yogurt","chia","acai","soy","black","sesame","peanut","taro","kaki","apple","chestnut","pecan","almond","wafer","cheese","mochi","coconut","yam","pumpkin","kale","crab","egg","potato","floss","yolk","cheddar","soak","cream","dry","mash","flakes","wet","disc","filled","stuffed","pinch","knead","coat","cut"]){let im=new Image();photos[id]=im;im.onload=()=>{if(ctx)paint()};im.src=url(id)}
