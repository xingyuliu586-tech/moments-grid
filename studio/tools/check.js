'use strict'

const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const {wxmlToJs,wxssToJs}=require('miniprogram-compiler')
const B=require('../mini/lib/board')
const C=require('../mini/lib/catalog')
const S=require('../mini/lib/session')
const root=path.resolve('mini')
function bytes(dir,skip){
  return fs.readdirSync(dir,{withFileTypes:true}).reduce((n,entry)=>{
    const file=path.join(dir,entry.name)
    if(entry.name===skip)return n
    return n+(entry.isDirectory()?bytes(file):fs.statSync(file).size)
  },0)
}
function compilation(){
  const config=require('../project.config.json'),app=require('../mini/app.json')
  assert.equal(config.appid,'touristappid')
  assert.equal(config.miniprogramRoot,'mini/')
  const gwx=new Function('window',wxmlToJs(root))({__webview_engine_version__:0.03})
  const css=wxssToJs(root)
  new Function('window',css)
  const pages=app.pages.concat(app.subpackages.flatMap(p=>p.pages.map(page=>p.root+'/'+page)))
  for(const key of pages){
    for(const suffix of ['js','json','wxml','wxss']){
      assert.ok(fs.existsSync(path.join(root,key+'.'+suffix)),key+'.'+suffix)
    }
    assert.equal(typeof gwx(key+'.wxml'),'function')
    assert.ok(css.includes(key+'.wxss'))
  }
  assert.equal(pages.length,3)
  const main=bytes(root,'create'),editor=bytes(path.join(root,'create'))
  assert.ok(main<2*1024*1024&&editor<2*1024*1024)
  console.log('PASS WCC/WCSC, 3 pages. Raw bytes',main,editor)
  return gwx
}
async function catalog(){
  const album=require('../mini/lib/album')
  const at=await Promise.all(album.sources.map((file,n)=>{
    assert(fs.existsSync(file),file)
    return loadImage(path.join(root,'create/demo/sheet'+n+'.jpg'))
  }))
  const seenFrames=new Set()
  for(let i=0;i<album.count;i++){
    const {n,sheet,j}=album.position(i)
    assert(j>=0&&j<n*n&&at[sheet]&&sheet===B.sheet(i))
    seenFrames.add(sheet+'/'+j)
  }
  assert.equal(seenFrames.size,album.count)
  assert.equal(new Set(B.list.flatMap(t=>t.theme.slice(0,t.count))).size,album.count)
  assert.equal(new Set(B.byId.classic.theme.slice(0,81)).size,81)
  const ids=new Set(), counts={},exact=new Map()
  let total=0
  for(const t of B.list){
    assert(!ids.has(t.id)&&/^[a-z0-9-]+$/.test(t.id),t.id)
    ids.add(t.id)
    const layout=B.build(t,'2026')
    const {count,tiles,texts}=layout
    assert.equal(count,t.count)
    assert.equal(tiles.length,t.out)
    assert(count>=1&&count<=81&&Number.isInteger(count))
    assert.equal(new Set(texts.map(row=>row.id)).size,texts.length,t.id)
    const grid=B.geometry(t)
    const dims=B.outputSize(grid,171)
    const canvas=createCanvas(dims.width,dims.height)
    const seen=new Set()
    const sample=B.samplePics(t,at)
    assert.equal(sample.length,count)
    assert.equal(new Set(t.theme.slice(0,count)).size,count,t.id+' repeated sample')
    for(const [i,tile] of tiles.entries()){
      assert.ok(tile.ops.length>0,'Empty panel '+t.id+' '+i)
      total++
      for(const op of tile.ops){
        if(typeof op==='function')continue
        assert.ok(op.index>=0&&op.index<count,t.id+' invalid index')
        assert.ok([op.x,op.y,op.a,op.w,op.h].every(Number.isFinite)&&op.w>0&&op.h>0,t.id+' geometry')
        assert.ok(op.x<720&&op.y<t.height&&op.x+op.w>0&&op.y+op.h>0,t.id+' photo off page')
        seen.add(op.index)
      }
    }
    assert.equal(seen.size,count)
    B.paint(canvas,layout,sample,grid)
    // Verify all output commands in the full-resolution path at preview scale.
    const check=createCanvas(dims.width,dims.height)
    const local=sample.map((p,i)=>Object.assign({path:'local-'+i},p))
    await B.print(check,layout,local,grid,{},p=>p.thumb)
    const pixels=(c)=>Buffer.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data)
    const before=pixels(canvas)
    assert.ok(pixels(check).equals(before),'preview differs from export '+t.id)
    const encoded=canvas.encodeSync('jpeg',65).toString('base64')
    if(exact.has(encoded))throw Error('Duplicate preview '+t.id+' '+exact.get(encoded))
    exact.set(encoded,t.id)
    const edits=Object.fromEntries(texts.map(row=>[row.id,'12 月，朋友们 / '+row.id]))
    const changed=B.build(t,'2027','换一个名字',edits)
    for(const row of changed.texts)assert.equal(row.value,row.isMain?'换一个名字':edits[row.id])
    B.paint(canvas,changed,[],grid)
    B.paint(canvas,changed,sample.slice(0,1),grid,{repeat:true,tone:'cool'})
    const card=C.card(t,[])
    for(const file of [path.join(root,card.thumb),path.join('web',card.thumb)]){
      assert.ok(fs.existsSync(file),file)
    }
    assert.ok(C.visible({mode:'all',size:t.out,style:t.group,match:t.count}).rows.includes(t),t.id)
    counts[t.out]=(counts[t.out]||0)+1
    if(t.family==='months'){
      assert.equal(t.count,12)
      assert.deepEqual(texts.filter(row=>row.label.startsWith('月份 ')).map(row=>+row.value),Array.from({length:12},(_,i)=>i+1))
    }
  }
  for(const n of C.formats.slice(1))assert.ok(counts[n]>0)
  for(let n=1;n<=81;n++)for(let k=1;k<=Math.min(n,9);k++){
    const t=S.smart(n,k), layout=B.build(t)
    assert.equal(layout.count,n)
    assert.equal(layout.tiles.length,k)
  }
  console.log('PASS',ids.size,'distinct previews + exports,',total,'panels,',new Set(B.list.map(t=>t.family)).size,'families.',counts)
}
function slicing(){
  for(const id of ['cut-2','cut-3','cut-4','cut-6','split']){
    const t=B.byId[id],layout=B.build(t),grid=B.geometry(t,0), w=grid.cols*64,h=grid.rows*64
    const src=createCanvas(w,h),s=src.getContext('2d')
    for(let i=0;i<t.out;i++){
      s.fillStyle='rgb('+(i*24)+',150,227)'
      s.fillRect(i%grid.cols*64,Math.floor(i/grid.cols)*64,64,64)
    }
    const dst=createCanvas(w,h),ctx=dst.getContext('2d')
    const pic={w,h,thumb:src,x:.5,y:.5,zoom:1,rotate:0}
    B.paint(dst,layout,[pic],grid)
    // The renderer uses high-quality resampling, even for integer crops.
    // Compare exact source rectangles and the solid interior of each block.
    const actual=ctx.getImageData(0,0,w,h).data,raw=s.getImageData(0,0,w,h).data
    for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
      if(x%64<2||x%64>61||y%64<2||y%64>61)continue
      const i=(y*w+x)*4
      assert.equal(actual[i],raw[i],id)
    }
    const {cover}=require('../mini/lib/layouts')
    const calls=[]
    const probe={drawImage:(_,sx,sy,sw,sh)=>calls.push([sx,sy,sw,sh])}
    for(const tile of layout.tiles)cover(probe,src,pic,0,0,720,720,tile.ops[0].slice)
    assert.deepEqual(calls,grid.panels.map(p=>[p.x/720*64,p.y/720*64,64,64]))
    // A one pixel shift at any seam changes this two-axis ramp by one.
    const ramp=s.createImageData(w,h)
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=(y*w+x)*4
      ramp.data[i]=x;ramp.data[i+1]=y;ramp.data[i+3]=255
    }
    s.putImageData(ramp,0,0)
    B.paint(dst,layout,[pic],grid)
    assert.ok(Buffer.from(ctx.getImageData(0,0,w,h).data).equals(Buffer.from(ramp.data)),id+' coordinate ramp')
    for(const p of grid.panels)assert.equal(B.hitTest(layout,grid,p.x+319,p.y+651).index,0)
    if(w===h){
      pic.rotate=1
      B.paint(dst,layout,[pic],grid)
      assert.equal(ctx.getImageData(16,16,1,1).data[0],16)
      assert.equal(ctx.getImageData(16,16,1,1).data[1],h-17)
    }
  }
  const diag=B.byId.diagonal,scene=B.build(diag)
  assert.equal(B.hitTest(scene,B.geometry(diag),115,83).index,0)
  assert.equal(B.hitTest(scene,B.geometry(diag),601,651).index,1)
  console.log('PASS panorama slices, rotation, photo hit testing')
}

async function main(){
  const gwx=compilation()
  if(!process.env.FAST)await catalog()
  slicing()
  await require('./native-test')(gwx)
}
main().catch(e=>{console.error(e);process.exitCode=1})
