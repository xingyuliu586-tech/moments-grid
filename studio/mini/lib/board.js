'use strict'

const layouts=require('./layouts')
const byId={}
layouts.list.forEach(t=>{byId[t.id]=t})

function sheet(id){return id<36?0:id<61?1:id===61?2:3+Math.floor((id-62)/16)}
function samplePics(template,atlases){
  const pictures=[]
  for(let i=0;i<template.count;i++){
    const id=template.theme[i%template.theme.length]
    const n=id>61?4:(id===61?1:(id>=36?5:6)), j=id>61?(id-62)%16:(id===61?0:(id>=36?id-36:id))
    const thumb=atlases[sheet(id)]
    const w=(thumb.naturalWidth||thumb.width)/n,h=(thumb.naturalHeight||thumb.height)/n
    const pad=n===1?0:Math.max(2,w*.017)
    const region=[j%n*w+pad,Math.floor(j/n)*h+pad,w-pad*2,h-pad*2]
    pictures.push({w:region[2],h:region[3],zoom:1,x:.5,y:.5,thumb,region})
  }
  return pictures
}

function pageGrid(count){
  const cols=count===1?1:(count===2||count===4?2:3)
  return {cols,rows:Math.ceil(count/cols)}
}
function geometry(template,gap=12,edge=0,mode='post'){
  const {out,height}=template, {cols,rows}=pageGrid(out)
  const width=cols*720+(cols-1)*gap+edge*2
  const h=rows*height+(rows-1)*gap+edge*2
  const panels=Array.from({length:out},(_,i)=>{
    const amount=Math.min(cols,out-Math.floor(i/cols)*cols)
    const offset=mode==='center'?(cols-amount)*(720+gap)/2:0
    return {x:edge+i%cols*(720+gap)+offset,y:edge+Math.floor(i/cols)*(height+gap),w:720,h:height}
  })
  return {width,height:h,panels,cols,rows}
}
function reset(c){
  if(c.setTransform)c.setTransform(1,0,0,1,0,0)
  c.imageSmoothingEnabled=true
  if('imageSmoothingQuality' in c)c.imageSmoothingQuality='high'
}
function panel(c,tile,pos,scale){
  c.save()
  c.scale(scale,scale)
  c.translate(pos.x,pos.y)
  c.beginPath();c.rect(0,0,pos.w,pos.h);c.clip()
  c.fillStyle=tile.bg;c.fillRect(0,0,pos.w,pos.h)
}
function clear(c,w,h,color){
  reset(c)
  c.fillStyle=color||'#ffffff';c.fillRect(0,0,w,h)
}
function resolve(pics,index,repeat){
  return pics[repeat&&pics.length?index%pics.length:index]
}
// All positions are in the same design units as the artwork, independent of DPR.
function paint(canvas,layout,pics,grid,options={}){
  const c=canvas.getContext('2d')
  const scale=canvas.width/grid.width
  clear(c,canvas.width,canvas.height,options.paper)
  layout.tiles.forEach((tile,i)=>{
    panel(c,tile,grid.panels[i],scale)
    for(const op of tile.ops){
      if(typeof op==='function')layouts.drawOp(c,op)
      else{
        const pic=resolve(pics,op.index,options.repeat)
        layouts.drawOp(c,op,pic,pic&&pic.thumb,options)
      }
    }
    c.restore()
  })
}
async function print(canvas,layout,pics,grid,options,load,index){
  const single=typeof index==='number'
  const poses=single?[{x:0,y:0,w:720,h:layout.tiles[index].height}]:grid.panels
  const scale=canvas.width/(single?720:grid.width), c=canvas.getContext('2d')
  clear(c,canvas.width,canvas.height,options.paper)
  let current=null,img=null
  for(let i=0;i<poses.length;i++){
    const tile=layout.tiles[single?index:i]
    panel(c,tile,poses[i],scale)
    try{
      for(const op of tile.ops){
        if(typeof op==='function'){layouts.drawOp(c,op);continue}
        const pic=resolve(pics,op.index,options.repeat)
        if(!pic||!pic.path)throw new Error('请先补齐照片')
        if(pic!==current){
          img=null
          img=await load(pic)
          current=pic
        }
        layouts.drawOp(c,op,pic,img,options)
      }
    }finally{c.restore()}
  }
}
function contains(op,u,v){
  if(u<0||u>1||v<0||v>1)return false
  if(op.circle)return Math.pow(u-.5,2)+Math.pow(v-.5,2)<=.25
  if(op.arch){
    const r=Math.min(op.h,op.w/2)/op.h
    return v>=r||Math.pow(2*u-1,2)+Math.pow(v/r-1,2)<=1
  }
  if(op.poly){
    let hit=false
    const pts=op.poly
    for(let i=0,j=pts.length-1;i<pts.length;j=i++){
      const [ax,ay]=pts[i], [bx,by]=pts[j]
      if((ay>v)!==(by>v)&&u<(bx-ax)*(v-ay)/(by-ay)+ax)hit=!hit
    }
    return hit
  }
  return true
}
function hitTest(layout,grid,x,y){
  const i=grid.panels.findIndex(p=>x>=p.x&&x<=p.x+p.w&&y>=p.y&&y<=p.y+p.h)
  if(i<0)return null
  const p=grid.panels[i], ops=layout.tiles[i].ops
  for(let j=ops.length-1;j>=0;j--){
    const o=ops[j]
    if(typeof o==='function')continue
    const a=-o.a*Math.PI/180, X=x-p.x-o.x-o.w/2,Y=y-p.y-o.y-o.h/2
    const u=(X*Math.cos(a)-Y*Math.sin(a))/o.w+.5
    const v=(X*Math.sin(a)+Y*Math.cos(a))/o.h+.5
    if(contains(o,u,v))return {index:o.index,tile:i,op:o}
  }
  return {tile:i}
}
function outputSize(grid,longSide){
  const scale=longSide/Math.max(grid.width,grid.height)
  return {width:Math.round(grid.width*scale),height:Math.round(grid.height*scale)}
}
module.exports={list:layouts.list,byId,build:layouts.build,samplePics,sheet,pageGrid,geometry,paint,print,hitTest,outputSize,resolve}
