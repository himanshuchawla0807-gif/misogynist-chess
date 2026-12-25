import {build} from 'esbuild'
import fs from 'node:fs'
for(const [font,weights] of [['fraunces',['900-normal','900-italic','700-normal']],['dm-sans',['500-normal','700-normal','900-normal']]]){
 for(const weight of weights){
 const f=font+'-latin-'+weight+'.woff2'
 fs.copyFileSync('node_modules/@fontsource/'+font+'/files/'+f,'docs/'+f)
 }
}
fs.writeFileSync('docs/credits.txt',['@fontsource/fraunces','@fontsource/dm-sans','chess.js','lucide','peerjs','htmlgamekit','esbuild','peerjs-js-binarypack','webrtc-adapter','sdp','eventemitter3'].map(p=>fs.existsSync('node_modules/'+p+'/LICENSE')?p+'\n'+fs.readFileSync('node_modules/'+p+'/LICENSE','utf8'):'').join('\n\n'))
fs.appendFileSync('docs/credits.txt','\nwebrtc-adapter\n'+fs.readFileSync('node_modules/webrtc-adapter/LICENSE.md')+'\n@msgpack/msgpack\n'+fs.readFileSync('node_modules/@msgpack/msgpack/LICENSE'))
await build({entryPoints:['app.js','bot.js'],bundle:true,minify:true,outdir:'docs',legalComments:'eof'})
