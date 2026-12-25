import test from 'node:test'
import assert from 'node:assert/strict'
import {Chess,mirror,result,notation,points,code,parse} from './rules.js'
import {choose} from './bot.js'
function line(text,c=new Chess()){
 const seq=text.split(' ').map(s=>c.move({from:mirror(s.slice(0,2)),to:mirror(s.slice(2,4)),promotion:s[4]}))
 return {c,seq}
}
test('e1 king can cross four squares, d1 queen moves one and is checkmated on d8',()=>{
 const {c,seq}=line('d2d4 c7c6 e2e4 c6c5 d1e2 b7b5 e1a5')
 assert.equal(notation(seq[4]),'Qd1–e2')
 assert.equal(notation(seq[6]),'Ke1–a5#')
 assert.deepEqual(result(c),{reason:'Checkmate',winner:'w'})
 const r=new Chess()
 for(const m of seq)r.move(parse(code(m)))
 assert.equal(r.fen(),c.fen())
 assert.equal(points(7,2),2996)
})
test('king can fall without losing and queen cannot slide',()=>{
 assert.throws(()=>line('d2d4 b8c6 d1d3'))
 assert.equal(result(line('d2d4 b8c6 e1a5 c6a5').c),undefined)
})
test('queen castling and pawn promotion to king',()=>{
 let {c}=line('d1b1',new Chess('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1'))
 assert.equal(c.get(mirror('c1')).type,'r');assert.equal(c.get(mirror('b1')).type,'k')
 assert.equal(line('a7a8q',new Chess('4k3/7P/8/8/8/8/8/4K3 w - - 0 1')).c.get(mirror('a8')).type,'q')
})
test('en passant and draw by repetition',()=>{
 assert.equal(line('d2d4 a7a6 d4d5 c7c5 d5c6').c.get(mirror('c5')),undefined)
 assert.equal(result(line('g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8').c).reason,'Threefold repetition')
})
test('all three bots make legal moves on either side',()=>{
 for(let l=0;l<3;l++){let c=new Chess()
 for(let i=0;i<10&&!result(c);i++)assert.ok(c.move(choose(c.fen(),l)))}
})
