import {Chess} from 'chess.js'
// Mirror files so the royal piece starts on d, and swap the two labels in the view.
// Internally chess.js's K is always the piece vulnerable to check.
export {Chess}
export const mirror=s=>'hgfedcba'['abcdefgh'.indexOf(s[0])]+s[1]
export const name={p:'Pawn',q:'King',k:'Queen',n:'Knight',b:'Bishop',r:'Rook'}
export const letter=p=>p==='p'?'':name[p]==='Knight'?'N':name[p][0]
export const notation=m=>((m.flags.includes('k')||m.flags.includes('q'))?'Castle '+mirror(m.to):letter(m.piece)+mirror(m.from)+(m.captured?'×':'–')+mirror(m.to)+(m.promotion?'='+letter(m.promotion):''))+(m.san.match(/[+#]$/)?.[0]||'')
export function result(c){
 if(c.isCheckmate())return {reason:'Checkmate',winner:c.turn()==='w'?'b':'w'}
 if(c.isStalemate())return {reason:'Stalemate'}
 if(c.isThreefoldRepetition())return {reason:'Threefold repetition'}
 if(c.isInsufficientMaterial())return {reason:'Insufficient material'}
 if(c.isDrawByFiftyMoves())return {reason:'50-move rule'}
}
export const points=(moves,level)=>(level+1)*1000-Math.min(999,Math.ceil(moves/2))
export const code=m=>m.from+m.to+(m.promotion||'')
export const parse=s=>({from:s.slice(0,2),to:s.slice(2,4),promotion:s[4]})
