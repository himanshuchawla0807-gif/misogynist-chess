const designs={
 p:['M20 37Q26 31 24 25C13 17 20 6 28 6S43 17 32 25Q30 31 36 37Z','M19 26H37',16],
 r:['M15 38L17 21L12 17V7H19V13H25V7H31V13H37V7H44V17L39 21L41 38Z','M18 21H38M17 34H39',12],
 n:['M12 40Q13 33 23 27L28 20L15 27L8 22L17 12L24 9L22 3L32 7Q47 12 44 39Z','M33 13Q40 20 32 28Q26 33 26 38M19 16L21 15M13 22L14 21',11],
 b:['M17 38L22 28C10 20 23 11 28 6L32 10L25 18L35 13Q44 22 34 28L39 38Z','M19 29H37M20 33H36',13],
 k:['M16 37L8 14L20 23L18 10L26 21L28 7L31 21L39 10L37 23L48 14L40 37Z','M16 31Q28 28 40 31M18 35H38',12],
 q:['M18 37Q0 14 18 16L23 18Q28 10 33 18L38 16Q56 14 38 37Z','M18 31Q28 27 38 31M23 20L26 27M33 20L30 27',12]
}
export function piece(type,side){
 const [body,detail,x]=designs[type],ink='#291c27',ivory='#fffbeb',fill=side==='w'?ivory:ink
 return `<svg class="piece" viewBox="0 0 56 56" aria-hidden="true" stroke="${ink}" fill="${fill}" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.7">
 ${type==='q'?'<path d="M28 3V15M22 8H34" stroke-width="4.6"/>':''}
 <path d="${body}"/><path d="M${x+3} 38H${53-x}Q${56-x} 38 ${56-x} 42L${59-x} 47Q${60-x} 50 ${56-x} 50H${x}Q${x-4} 50 ${x-3} 47L${x} 42Q${x} 38 ${x+3} 38Z"/>
 ${type==='k'?[[8,14],[18,10],[28,7],[39,10],[48,14]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.8" stroke-width="1.8"/>`).join(''):''}
 <path fill="none" stroke="${side==='w'?ink:ivory}" stroke-width="${side==='w'?2.3:1.6}" d="${detail}M${x+2} 43H${54-x}${side==='b'?'M'+(x+5)+' 38H'+(51-x):''}"/></svg>`
}
