// Only publish a generated alias with plausible moves and a matching number
// of timing samples. No personal or administrative data goes to the log.
const {BOARD_PASSWORD:password,BOARD_ID:id='6W9LpOuRxBhJ'}=process.env
if(!password||!/^[\w-]{12}$/.test(id))throw Error('Missing scoreboard settings')
const admin='https://scores.htmlgamekit.dev/g/'+id+'/admin'
async function post(path,fields={}){
 const r=await fetch(admin+path,{method:'POST',body:new URLSearchParams({password,...fields}),redirect:'error',signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Error('Scoreboard unavailable')
 return r.text()
}
const html=await post('')
if(!html.includes('Game Settings'))throw Error('Check admin access')
let total=0
for(const m of html.matchAll(/<tr class="flagged">([\s\S]*?)<\/tr>/g)){
 const cells=[...m[1].matchAll(/<td[^>]*>([^<]*)<\/td>/g)].map(x=>x[1].trim())
 const [,name,score,n]=cells
 const key=m[1].match(/name="score_id" value="([\w-]{12})"/)?.[1]
 if(!key||!m[1].includes('title="Unflag"'))continue
 if(!/^(Sir|Duke|Lady|Count|Lord|Baron)(Fork|Pin|File|Rook|Pawn|Knight|Gambit|Castle)[1-9]\d\d$/.test(name))continue
 if(!/^\d{1,4}$/.test(score)||+score<1||+score>2999)continue
 const turns=1000-(+score%1000)
 if(turns<2||turns>999||!/^\d+$/.test(n)||+n<2||+n>Math.min(42,turns+2))continue
 await post('/flag',{score_id:key})
 if(++total>=50)break
}
console.log('Reviewed and approved '+total+' matching guest results.')
