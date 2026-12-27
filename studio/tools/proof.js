'use strict'
const B=require('../mini/lib/board')
const C=require('../mini/lib/catalog')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const fs=require('node:fs')
;(async()=>{
  const target=process.argv[2]||'proof'
  fs.mkdirSync(target,{recursive:true})
  const at=await Promise.all(['../samples.webp','tools/city.webp','../coast.webp','tools/seoul.webp','tools/tokyo.webp','tools/chrome.webp'].map(f=>loadImage(f)))
  const rows=C.visible({}).rows
  const width=226,height=251,count=25
  for(let page=0;page<Math.ceil(rows.length/count);page++){
    const c=createCanvas(width*5,height*5),g=c.getContext('2d')
    g.fillStyle='#f6f5f2';g.fillRect(0,0,c.width,c.height)
    for(let i=0;i<count;i++){
      const t=rows[page*count+i]
      if(!t)break
      const grid=B.geometry(t),sz=B.outputSize(grid,208)
      const frame=createCanvas(sz.width,sz.height)
      B.paint(frame,B.build(t),B.samplePics(t,at),grid)
      const x=i%5*width,y=Math.floor(i/5)*height
      g.drawImage(frame,x+(width-sz.width)/2,y+(218-sz.height)/2)
      g.fillStyle='#1c211f';g.font='bold 15px "Microsoft YaHei"';g.textAlign='center'
      g.fillText(t.name+'   '+t.count+' → '+t.out,x+width/2,y+235)
    }
    fs.writeFileSync(target+'/proof-'+page+'.jpg',c.encodeSync('jpeg',87))
  }
  console.log('cover families',rows.length)
})().catch(e=>{console.error(e);process.exitCode=1})
