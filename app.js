import {Chess,mirror,notation,result,points,parse,code,name} from './rules.js'
import {piece} from './art.js'
import gameScores from 'htmlgamekit/scores'
import {Peer} from 'peerjs'
import {History,Volume2,VolumeX,ArrowRight,RotateCcw,Bot,UserRound,Check,Users,Shuffle,Link,Flag,Trophy,ChevronLeft,ChevronRight,Copy,ArrowDownUp,Crown,X,BookOpen,Swords} from 'lucide'
const icons={History,Volume2,VolumeX,ArrowRight,RotateCcw,Bot,UserRound,Check,Users,Shuffle,Link,Flag,Trophy,ChevronLeft,ChevronRight,Copy,ArrowDownUp,Crown,X,BookOpen,Swords}
const $=q=>document.querySelector(q),dlg=$('dialog')
const icon=(n,s=19)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" aria-hidden="true">${icons[n].map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')}</svg>`
const btn=(act,label,cls='secondary',attr='')=>`<button class="${cls}" data-act="${act}" ${attr}>${label}</button>`
const read=(key,d)=>{try{return JSON.parse(localStorage.getItem('mc1.'+key))??d}catch{return d}}
function save(key,value){try{localStorage.setItem('mc1.'+key,JSON.stringify(value))}catch{notify('Browser storage unavailable. This session is temporary.')}}
let toast
function notify(s){$('#toast').textContent=s;clearTimeout(toast);toast=setTimeout(()=>$('#toast').textContent='',3100)}
function modal(title,body){
 $('#modal').innerHTML='<div class="row"><h2>'+title+'</h2>'+btn('close',icon('X'),'close round','aria-label="Close"')+'</div>'+body
 if(!dlg.open)dlg.showModal()
}
const esc=s=>String(s).replace(/[&<>"']/g,m=>'&#'+m.charCodeAt(0)+';')
const random=a=>a[Math.floor(Math.random()*a.length)]
let id=read('id','')||random(['Sir','Duke','Lady','Count','Lord','Baron'])+random(['Fork','Pin','File','Rook','Pawn','Knight','Gambit','Castle'])+Math.floor(100+Math.random()*900)
save('id',id)
let sound=read('sound',true),ac
function tap(capture=false){
 if(!sound||!window.AudioContext)return
 try{
 ac??=new AudioContext();if(ac.state==='suspended')ac.resume()
 const osc=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime
 osc.type='triangle';osc.frequency.setValueAtTime(capture?440:830,t);osc.frequency.exponentialRampToValueAtTime(110,t+.055)
 g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.001,t+.08);osc.connect(g).connect(ac.destination);osc.start();osc.stop(t+.09)
 }catch{}
}
function audioButton(){$('.sound').innerHTML=icon(sound?'Volume2':'VolumeX');$('.sound').title=sound?'Mute':'Unmute';$('.sound').setAttribute('aria-pressed',sound)}
document.querySelectorAll('[data-i]').forEach(x=>x.innerHTML=icon(x.dataset.i));audioButton()
const levels=['Easy','Medium','Hard'],color=s=>s==='w'?'White':'Black',op=s=>s==='w'?'b':'w'
const board=$('#board'),panel=$('#panel')
let c=new Chess(),mode='bot',side='w',pref='w',level=1,phase='setup',flipped=false,moves=[],selected='',done,worker,drag,session,scoreStatus='',practice=false,review,peer,conn,invite='',timeout,guest=false
const rankings=()=>gameScores('6W9LpOuRxBhJ',{baseUrl:'https://scores.htmlgamekit.dev'})
const mine=()=>mode==='local'||c.turn()===side
const active=()=>phase==='play'&&mine()&&!done
const last=()=>moves.at(-1)
const options=(key,values,current,cls='')=>'<div class="buttons '+cls+'">'+values.map(([v,label])=>btn(key+':'+v,label,(cls?'':'option ')+(v===current?'active':''),'aria-pressed="'+(v===current)+'"')).join('')+'</div>'
function player(who,at){
 const bot=who!==side&&mode==='bot',me=who===side&&mode!=='local'
 const label=bot?'King Chad':mode==='local'?color(who):me?'You':'Friend'
 const turn=who===c.turn()&&!done&&phase!=='wait'
 const cap=moves.filter(m=>m.color===who&&m.captured).map(m=>piece(m.captured,op(who))).join('')
 $(at).innerHTML='<div class="avatar '+(bot?'':'me')+'">'+(bot?'<img src="king.webp" alt="">':piece('n',who))+'</div><div><div class="pname">'+label+(mode==='local'?'':'<small>'+(bot?levels[level]:color(who))+'</small>')+'</div><div class="caps">'+cap+'</div></div>'+
 (turn?'<span class="badge">'+(c.isCheck()?'Check!':me?'Your move':bot?'Thinking…':color(who)+' to move')+'</span>':at==='#top'?btn('flip',icon('ArrowDownUp',17),'flip','title="Flip board" aria-label="Flip board"'):'')
}
function draw(animate=false){
 const bottom=flipped?'b':'w';player(op(bottom),'#top');player(bottom,'#bottom')
 const targets=selected?c.moves({square:selected,verbose:true}).map(m=>m.to):[]
 let html=''
 for(let i=0;i<64;i++){
  let ix=flipped?63-i:i,x=ix%8,y=ix>>3,f='abcdefgh'[x],r=8-y,s=mirror(f+r),p=c.get(s),available=p&&p.color===c.turn()&&(active()||phase==='setup')
  let cls='sq'+((x+y)%2?' dark':'')+(selected===s?' selected':'')+(available?' free':'')+(targets.includes(s)?' target':'')+([last()?.from,last()?.to].includes(s)?' last':'')+(p?.type==='k'&&p.color===c.turn()&&c.isCheck()?' check':'')
  html+='<button class="'+cls+'" data-s="'+s+'" aria-label="'+f+r+(p?' '+color(p.color)+' '+name[p.type]:'')+'">'+(i%8===0?'<sup>'+r+'</sup>':'')+(i>55?'<small>'+f+'</small>':'')+(p?piece(p.type,p.color):'')+'</button>'
 }
 board.innerHTML=html
 if(animate&&last()&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const a=board.querySelector('[data-s="'+last().from+'"]'),b=board.querySelector('[data-s="'+last().to+'"]')
 const svg=b.querySelector('svg')
 if(svg){b.style.zIndex=2;svg.animate([{transform:'translate('+(a.offsetLeft-b.offsetLeft)+'px,'+(a.offsetTop-b.offsetTop)+'px)'},{transform:'none'}],{duration:190,easing:'ease-out'})}
 }
}
function show(animate=false){
 document.body.classList.toggle('playing',phase!=='setup')
 draw(animate)
 let quote='“I took her moves. She kept the responsibility.”'
 if(phase==='setup'){
 panel.innerHTML='<h2>New game</h2>'+options('mode',[['bot',icon('Bot')+'Vs Bot'],['friend',icon('Users')+'Vs Friend']],mode==='bot'?'bot':'friend','tabs')+
 (mode==='bot'?'<div><span class="label">Difficulty</span>'+options('level',levels.map((t,i)=>[i,t]),level)+'</div>':'<div><span class="label">Play together</span>'+options('place',[['online','Invite link'],['local','Same device']],mode)+'</div>')+
 (mode!=='local'?'<div><span class="label">Play as</span>'+options('side',[['w','<span class="disc"></span>White'],['random',icon('Shuffle',16)+'Random'],['b','<span class="disc b"></span>Black']],pref)+'</div>':'<p>Pass the device after each move. Use the arrows to flip the board.</p>')+
 btn('start',mode==='online'?'Create invite '+icon('Link'):'Play now '+icon('ArrowRight',22),'primary')
 }else if(phase==='wait'){
 panel.innerHTML='<h2>Challenge a friend</h2>'+(invite?'<p>Send this private link and keep this tab open. You play '+color(side)+'.</p><input aria-label="Invite link" readonly value="'+esc(invite)+'">'+btn('copy',icon('Copy')+' Copy invite','primary'):'<p id="connecting">Connecting…</p>')+'<p class="sub">Uses a direct connection. Only play with someone you trust. Both players must stay online.</p>'+btn('reset','Cancel')
 }else{
 const heading=done?done.winner?(mode==='local'?color(done.winner)+' wins':done.winner===side?'You won!':'You lost'):'Draw':c.isCheck()?'Queen in check!':mode==='local'?color(c.turn())+' to move':mine()?'Your move':mode==='bot'?'Chad is thinking…':'Friend’s move'
 $('#live').textContent=heading
 quote=done?done.winner===side?'“Excellent. I’ll take the credit.”':'“I demand a recount.”':last()?.captured==='q'?'“You can sacrifice ME?”':c.isCheck()?'“Protect her! I’m busy.”':last()?.piece==='q'?'“I invented the diagonal.”':['“She runs the kingdom. I run around.”','“I promoted myself.”','“Teamwork is my idea.”','“My best move? Taking hers.”'][Math.floor(moves.length/4)%4]
 let rows=''
 moves.forEach((m,i)=>{if(i%2===0)rows+='<div><span>'+(i/2+1)+'.</span><b>'+notation(m)+'</b><b>'+(moves[i+1]?notation(moves[i+1]):'')+'</b></div>'})
 panel.innerHTML='<h2>'+heading+'</h2><div><div class="label">'+(done?done.reason:mode==='bot'?'Chad · '+levels[level]+(practice?' · Practice':''):mode==='local'?'Same device':'Online friend')+'</div><div class="log">'+(rows||'<p class="sub">Choose a piece to see its moves.</p>')+'</div></div>'+
 (done?(scoreStatus?'<p class="sub" id="score">'+esc(scoreStatus)+'</p>':'')+btn('reset','New game '+icon('ArrowRight'),'primary')+btn('share','Copy result','text'):
 '<div class="buttons">'+(mode!=='online'?btn('undo',icon('RotateCcw',16)+' Undo','secondary',!moves.length||mode==='bot'&&side==='b'&&moves.length<2?'disabled':''):'')+btn('resign',icon('Flag',16)+' Resign')+'</div>'+ (mode!=='online'?btn('leave','New game','text'):''))
 let log=$('.log');log.scrollTop=log.scrollHeight
 }
 $('#quip').textContent=quote
}
function persist(){
 if(mode!=='online'&&phase==='play')save('match',{mode,side,level,moves:moves.map(code),practice})
}
function reset(){
 worker?.terminate();clearTimeout(timeout);phase='setup';$('#live').textContent='';window.scrollTo(0,0);conn=null;peer?.destroy();peer=null;invite='';session=null;scoreStatus='';moves=[];selected='';done=null;practice=false;guest=false;c=new Chess();pref=side='w';flipped=false;dlg.close()
 if(location.hash)history.replaceState(null,'',location.pathname)
 show()
}
function begin(resume=false){
 if(!resume){side=pref==='random'?random(['w','b']):pref;flipped=side==='b'}
 if(mode==="online"){connect();return}
 phase='play'
 if(!resume)window.scrollTo(0,0)
 if(mode==='bot'&&!practice){session=rankings();const svc=session;svc.fetchToken({attempts:2}).then(()=>svc.recordCheckin())}
 show();persist();bot()
}
function bot(){
 if(phase!=='play'||mode!=='bot'||mine()||done)return
 const start=Date.now(),w=worker=new Worker('bot.js')
 const reply=m=>setTimeout(()=>{if(w===worker&&!done&&phase==='play'){w.terminate();worker=null;play(m)}},Math.max(0,620-(Date.now()-start)))
 w.onmessage=e=>reply(e.data)
 w.onerror=()=>reply(random(c.moves({verbose:true})))
 w.postMessage([c.fen(),level])
}
async function publish(pts,svc){
 if(!svc?.token)return 'Saved locally. No active ranking session.'
 svc.recordCheckin()
 const ok=await svc.submitScore(id,pts)
 if(!ok)return 'Saved locally. Could not send score.'
 const rows=(await svc.fetchBest(100))?.scores
 const hit=rows?.find(r=>r.name===id&&r.score===pts)
 return hit?'Rank #'+hit.rank+' as '+id:'Saved locally. Outside the top 100 or pending review.'
}
function finish(outcome){
 if(done)return
 done=outcome;phase='end';selected='';worker?.terminate();dlg.close()
 const pts=mode==='bot'&&done.winner===side&&!practice?points(moves.length,level):0
 const record={...done,mode,level,side,moves:moves.map(code),date:Date.now(),pts}
 save('games',[record,...read('games',[])].slice(0,50))
 if(mode!=='online')save('match',null)
 if(pts){
 const current=session
 scoreStatus=pts+' pts · Checking rank…'
 publish(pts,current).then(msg=>{if(current===session&&done===outcome){scoreStatus=pts+' pts · '+msg;show()}})
 }
 show(true)
}
function play(m,send=false){
 let move
 try{move=c.move({from:m.from,to:m.to,promotion:m.promotion})}catch{return false}
 moves.push(move);selected='';tap(move.captured);if(send&&conn?.open)conn.send({move:code(move)})
 if(move.color===side&&moves.length<=80)session?.recordCheckin()
 const out=result(c);if(out)finish(out);else{persist();show(true);bot()}
 return true
}
function select(s){
 if(phase==='setup'){
 if(c.get(s)?.color!=='w')return
 begin()
 }
 if(!active())return
 if(selected&&c.moves({square:selected,verbose:true}).some(m=>m.to===s)){
 if(c.get(selected).type==='p'&&'18'.includes(s[1])){
 modal('Promote pawn','<p>Another king? That’s nepotism.</p><div class="buttons">'+['q','r','b','n'].map(p=>btn('promote:'+s+p,piece(p,c.turn()),'secondary','aria-label="'+name[p]+'"')).join('')+'</div>');return
 }
 play({from:selected,to:s},true);return
 }
 selected=selected!==s&&c.get(s)?.color===c.turn()?s:''
 draw()
}
board.addEventListener('pointerdown',e=>{
 if(e.button||drag)return
 const cell=e.target.closest('.free')
 if(cell)drag={x:e.clientX,y:e.clientY,cell,s:cell.dataset.s,pid:e.pointerId}
})
window.addEventListener('pointermove',e=>{
 if(!drag||drag.pid!==e.pointerId)return
 if(!drag.el&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7){
 const d=drag
 if(selected!==drag.s)select(drag.s)
 if(!active()||selected!==d.s){drag=null;return}
 d.el=board.querySelector('[data-s="'+d.s+'"] svg').cloneNode(true);d.el.setAttribute('class','drag');d.el.style.width=board.clientWidth/8+'px';document.body.append(d.el)
 }
 if(drag?.el){drag.el.style.left=e.clientX+'px';drag.el.style.top=e.clientY+'px'}
})
let dropped=0
function endDrag(e){
 if(!drag||drag.pid!==e.pointerId)return
 if(drag.el){
 drag.el.remove();dropped=Date.now()
 let s=document.elementFromPoint(e.clientX,e.clientY)?.closest('.sq')?.dataset.s
 if(e.type==='pointerup'&&s&&s!==drag.s)select(s)
 }
 drag=null
}
window.addEventListener('pointerup',endDrag);window.addEventListener('pointercancel',endDrag)
board.onclick=e=>{const s=e.target.closest('.sq')?.dataset.s;if(s&&(e.detail===0||Date.now()-dropped>240))select(s)}
function lost(message){
 if((phase!=='wait'&&phase!=='play')||mode!=='online')return
 if(phase==='play')finish({reason:'Disconnected · unranked'})
 else{reset();modal('Couldn’t connect','<p>'+message+'</p>'+btn('close','Back to game','primary'))}
}
function connect(target){
 guest=!!target;phase='wait';show()
 const key=guest?undefined:'mc-'+crypto.randomUUID()
 const own=peer=key?new Peer(key):new Peer()
 const fail=()=>{if(own===peer)lost('The invite may have expired or the network blocked a direct connection. Check that your friend still has the room open.')}
 timeout=setTimeout(fail,20000)
 function bind(ch){
 if(own!==peer||conn||phase!=='wait'){ch.close();return}
 conn=ch
 clearTimeout(timeout);timeout=setTimeout(fail,20000)
 ch.on('open',()=>{
 if(own!==peer||ch!==conn)return
 if(!guest){ch.send({you:op(side)});clearTimeout(timeout);phase='play';show()}
 })
 ch.on('data',data=>{
 if(own!==peer||ch!==conn||!data||done)return
 if(guest&&phase==='wait'&&['b','w'].includes(data.you)){
 clearTimeout(timeout);side=data.you;flipped=side==='b';phase='play';show();return
 }
 if(phase!=='play')return
 if(data.resign===true){finish({reason:'Resignation',winner:side});return}
 if(!mine()&&typeof data.move==='string'&&/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(data.move))play(parse(data.move))
 })
 ch.on('close',fail);ch.on('error',fail)
 }
 own.on('error',fail)
 own.on('connection',ch=>guest?ch.close():bind(ch))
 own.on('open',()=>{
 if(own!==peer)return
 if(guest)bind(own.connect(target,{reliable:true}))
 else{clearTimeout(timeout);invite=location.origin+location.pathname+'#play='+key;show()}
 })
}
const label=g=>g.mode==='local'?'Same device':g.mode==='online'?'Online friend':'Chad · '+levels[g.level]
function historyView(){
 const games=read('games',[])
 modal('Match history','<p class="sub">Last 50 games on this browser. Choose a game to replay it.</p><div class="list">'+(games.map((g,i)=>btn('review:'+i,icon('History')+'<span>'+label(g)+'<small>'+new Date(g.date).toLocaleDateString()+' · '+g.moves.length+' plies · '+g.reason+'</small></span><strong>'+(g.winner?g.mode==='local'?color(g.winner)+' wins':g.winner===g.side?'Won':'Lost':g.reason.startsWith('Disconnected')?'Ended':'Draw')+'</strong>','entry')).join('')||'<p>Finish your first game to see it here.</p>')+'</div>')
}
function replay(index){
 const b=new Chess()
 for(let s of review.moves.slice(0,index))b.move(parse(s))
 const tiles=b.board().flatMap(row=>row.reverse()).map((p,i)=>'<div style="background:'+((i+(i>>3))%2?'#cc7956':'#f7dcae')+'">'+(p?piece(p.type,p.color):'')+'</div>').join('')
 modal('Replay','<div class="mini">'+tiles+'</div><div class="row">'+btn('step:'+(index-1),icon('ChevronLeft'),'secondary','aria-label="Previous" '+(!index?'disabled':''))+'<span>'+(index?notation(b.history({verbose:true}).at(-1)):'Start')+' · '+index+' / '+review.moves.length+'</span>'+btn('step:'+(index+1),icon('ChevronRight'),'secondary','aria-label="Next" '+(index===review.moves.length?'disabled':''))+'</div>'+btn('history','Back to history','text'))
}
async function rank(local=false){
 const games=read('games',[]).filter(g=>g.pts).sort((a,b)=>b.pts-a.pts)
 modal('Leaderboard',options('rank',[['global','Global'],['local','My best']],local?'local':'global','tabs')+'<p class="sub">Guest <b>'+esc(id)+'</b> · Beat Chad for 1,000 / 2,000 / 3,000 points on Easy / Medium / Hard, minus one per turn. Undo makes a game unranked.</p><div id="scores" class="list">Loading…</div><p class="sub">Casual scores, one entry per win. Global scores use guest aliases. Held results are reviewed every 15 minutes. Updates may take longer.</p>')
 const list=$('#scores')
 const data=local?games.map((g,i)=>({rank:i+1,name:label(g)+' · '+new Date(g.date).toLocaleDateString(),score:g.pts})):(await rankings().fetchBest(50))?.scores
 list.innerHTML=!data?'Couldn’t reach the leaderboard. Try My best.':data.length?data.map(r=>'<div class="entry"><b>#'+Number(r.rank)+'</b><span>'+esc(r.name)+(r.name===id?' (you)':'')+'</span><strong>'+Number(r.score)+'</strong></div>').join(''):'No wins here yet. Take the first spot!'
}
function rules(){
 modal('How to play','<div class="rule">'+piece('q','w')+'<p><b>The king took her moves.</b>Slide any distance along a clear rank, file or diagonal. He can be captured.</p></div><div class="rule">'+piece('k','w')+'<p><b>The queen is royal.</b>One safe square in any direction. Checkmate your opponent’s queen to win.</p></div><p>Castle with the queen from d1 to b1 or f1 (d8 to b8 or f8 for Black). Usual safety rules apply. Pawns promote to a king, rook, bishop or knight.</p><p>Tap a piece, then a destination, or drag it. Remaining rules follow chess. Undo switches to practice.</p><p class="sub">This satire targets the king’s ego. Games and a random alias stay in your browser. Ranked bot games use HTMLGameKit for timing and public scores. Invite links use direct PeerJS connections, which can reveal your IP to your friend. Share privately.</p>'+btn('close','Got it','primary'))
}
async function copy(text){
 try{await navigator.clipboard.writeText(text);notify('Copied to clipboard')}catch{modal('Copy this link','<input readonly value="'+esc(text)+'">');$('#modal input').select()}
}
document.addEventListener('click',e=>{
 let a=e.target.closest('[data-act]')?.dataset.act;if(!a)return
 const [action,v]=a.split(':')
 switch(action){
 case 'rules':rules();break
 case 'close':dlg.close();break
 case 'history':historyView();break
 case 'review':review=read('games',[])[+v];replay(review.moves.length);break
 case 'step':replay(+v);break
 case 'ranking':case 'rank':rank(v==='local');break
 case 'sound':sound=!sound;save('sound',sound);audioButton();tap();break
 case 'flip':flipped=!flipped;draw();break
 case 'mode':mode=v==='bot'?'bot':'online';show();break
 case 'place':mode=v;if(mode==='local'){pref=side='w';flipped=false}show();break
 case 'level':level=+v;show();break
 case 'side':pref=v;side=pref==='b'?'b':'w';flipped=side==='b';show();break
 case 'start':tap();begin();break
 case 'promote':dlg.close();play({from:selected,to:v.slice(0,2),promotion:v[2]},true);break
 case 'resign':modal('Resign game?','<p>'+(mode==='local'?color(c.turn()):'You')+' will lose this game.</p>'+btn('confirm','Resign game','primary')+btn('close','Keep playing','text'));break
 case 'confirm':if(conn?.open)conn.send({resign:true});finish({reason:'Resignation',winner:op(mode==='local'?c.turn():side)});break
 case 'leave':if(!moves.length){save('match',null);reset()}else modal('Start over?','<p>This unfinished game will be discarded.</p>'+btn('discard','Discard game','primary')+btn('close','Keep playing','text'));break
 case 'discard':save('match',null);reset();break
 case 'reset':reset();break
 case 'copy':copy(invite);break
 case 'share':copy('Misogynist Chess · '+$('#panel h2').textContent+' in '+Math.ceil(moves.length/2)+' moves. '+location.origin+location.pathname);break
 case 'undo':if(!practice&&mode==='bot'){modal('Switch to practice?','<p>Undo a turn and finish without a leaderboard score.</p>'+btn('takeback','Undo turn','primary')+btn('close','Cancel','text'));break}
 case 'takeback':dlg.close();worker?.terminate();worker=null;selected='';practice=true;do{c.undo();moves.pop()}while(!mine()&&moves.length);persist();show();break
 }
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dlg.open){selected='';draw()}if(e.key==='f'&&!dlg.open&&document.fullscreenEnabled){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()}})
window.render_game_to_text=()=>JSON.stringify({phase,mode,turn:color(c.turn()),orientation:flipped?'a1 top right':'a1 bottom left',pieces:c.board().flat().filter(Boolean).map(p=>[mirror(p.square),p.color,name[p.type]]),selected:selected&&mirror(selected),legal:selected?c.moves({square:selected,verbose:true}).map(m=>mirror(m.to)):[],moves:moves.map(notation),done})
window.advanceTime=ms=>document.getAnimations().forEach(a=>a.currentTime+=ms)
const join=location.hash.match(/^#play=(mc-[0-9a-f-]{36})$/)
const saved=read('match',null)
show()
if(join){
 modal('Join a friend?','<p>You’ll connect directly to the other player. This may reveal your IP address. Only join someone you trust.</p>'+btn('join','Join game','primary')+btn('decline','Cancel','text'))
 $('[data-act=join]').onclick=()=>{dlg.close();mode='online';connect(join[1])}
 $('[data-act=decline]').onclick=()=>{location.replace(location.pathname)}
}else if(saved){
 try{mode=saved.mode;level=saved.level;side=saved.side;flipped=side==='b';practice=saved.practice;moves=saved.moves.map(s=>c.move(parse(s)));begin(true)}catch{save('match',null);reset()}
}
