import {Chess} from './rules.js'
// Adapter for chess.js 1.4's compact 0x88 search representation, confined to the worker.
const val={k:0,q:940,r:500,n:315,b:330,p:100}
const square=i=>'abcdefgh'[i&7]+(8-(i>>4))
const center=i=>7-Math.abs((i&7)-3.5)-Math.abs((i>>4)-3.5)
function evaluate(c){
 let score=0
 for(let i=0;i<120;i++){
  if(i&8){i+=7;continue}
  const p=c._board[i];if(!p)continue
  const advance=p.color==='w'?7-(i>>4):i>>4
  const bonus=p.type==='p'?advance*6+center(i)*5:p.type==='k'?-center(i)*7:center(i)*({n:10,b:7,r:2,q:2}[p.type])
  score+=(p.color===c.turn()?1:-1)*(val[p.type]+bonus)
 }
 return score
}
const priority=m=>(m.captured?val[m.captured]*10-val[m.piece]:0)+(m.promotion?9000:0)
export function choose(fen,level){
 const c=new Chess(fen)
 function search(depth,a,b){
  const moves=c._moves()
  if(!moves.length)return c.isCheck()?-50000-depth:0
  if(depth===0)return evaluate(c)-(c.isCheck()?38:0)
  moves.sort((x,y)=>priority(y)-priority(x))
  let best=-Infinity
  for(const m of moves){
   c._makeMove(m);const v=-search(depth-1,-b,-a);c._undoMove()
   best=Math.max(best,v);a=Math.max(a,v);if(a>=b)break
  }
  return best
 }
 const options=c._moves().map(m=>{
  c._makeMove(m)
  const score=-search(level,-Infinity,Infinity)+Math.random()*[190,55,15][level]
  c._undoMove()
  return {score,move:{from:square(m.from),to:square(m.to),promotion:m.promotion}}
 }).sort((x,y)=>y.score-x.score)
 return options[level===0&&Math.random()<.34?Math.floor(Math.random()*options.length):0]?.move
}
if(typeof self!=='undefined')self.onmessage=e=>self.postMessage(choose(...e.data))
