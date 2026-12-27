'use strict'
const D=require('../../lib/device')
const S=require('../../lib/session')
const HOLD=300, SLOP=7
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const within=(r,p)=>!!r&&p.x>=r.left&&p.x<=r.right&&p.y>=r.top&&p.y<=r.bottom
const screenPoint=t=>({x:t.clientX==null?t.pageX:t.clientX,y:t.clientY==null?t.pageY:t.clientY})
const clearCue={carrying:false,fromStrip:false,fromIndex:-1,overIndex:-1,sourceBox:'',targetBox:'',ghost:'',ghostPos:''}
function frame(page,hit){
  if(!hit||!hit.op)return ''
  const p=page.grid.panels[hit.tile],o=hit.op
  const w=page.grid.width,h=page.grid.height
  const radius=o.circle?'50%':o.arch?'50% 50% 0 0':'5px'
  const poly=o.poly?'clip-path:polygon('+o.poly.map(a=>100*a[0]+'% '+100*a[1]+'%').join(',')+');':''
  return 'left:'+100*(p.x+o.x)/w+'%;top:'+100*(p.y+o.y)/h+'%;width:'+100*o.w/w+'%;height:'+100*o.h/h+'%;transform:rotate('+o.a+'deg);border-radius:'+radius+';'+poly
}
function resolveIndex(page,hit){
  if(!hit||hit.index==null)return -1
  const n=S.photos.length
  if(!n)return -1
  return page.data.repeat?hit.index%n:(hit.index<n?hit.index:-1)
}
function target(page,d,p){
  if(!d.strip)return page.pictureAt(p.x,p.y)
  const b=d.bounds
  if(!b)return null
  if(within(b.stage,p))return page.pictureAt(p.x-b.stage.left,p.y-b.stage.top)
  if(!within(b.strip,p))return null
  const i=b.thumbs.findIndex(r=>within(r,p))
  return i<0?null:{index:i}
}
function ghostPosition(page,d,p){
  const w=d.strip?d.win:page.size.width,h=d.strip?d.high:page.size.height
  const x=clamp(p.x-26,1,w-53), y=clamp(p.y<75?p.y+18:p.y-70,1,h-53)
  return 'transform:translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0) rotate(-6deg)'
}
function updateCue(page,d,p,first){
  const hit=target(page,d,p),i=resolveIndex(page,hit)
  d.over=i===d.i?-1:i
  d.point=p
  const diff={ghostPos:ghostPosition(page,d,p)}
  if(first)Object.assign(diff,{
    carrying:true,fromStrip:d.strip,fromIndex:d.i,sourceBox:frame(page,d.hit),ghost:S.photos[d.i].small
  })
  const box=d.over<0?'':frame(page,hit)
  if(first||d.over!==page.data.overIndex||page.data.targetBox!==box){
    diff.overIndex=d.over
    diff.targetBox=box
  }
  if(first||diff.overIndex!=null||diff.ghostPos!==page.data.ghostPos)page.setData(diff)
}
function lift(page,d){
  if(page.drag!==d||page.closed||!S.photos[d.i]||d.uid!==S.photos[d.i].uid||d.panning||d.lifted)return
  if(d.strip&&(!d.bounds||!d.bounds.strip))return
  d.lifted=true
  page.ignoreTap=true
  D.buzz()
  updateCue(page,d,d.point,true)
}
function pan(page,d,t){
  const {i,x,y,op,px,py}=d, p=S.photos[i]
  if(!p||!op)return
  const k=page.grid.width/page.size.width, a=-(op.a*Math.PI/180+(p.rotate||0)*Math.PI/2)
  const w=op.w*(op.slice==null?1:(op.slice.cols||3)),h=op.h*(op.slice==null?1:(op.slice.rows||3))
  const ratio=p.rotate%2?h/w:w/h
  const dw=Math.min(p.w,p.h*ratio)/p.zoom,dh=dw/ratio
  const dx=((t.x-x)*Math.cos(a)-(t.y-y)*Math.sin(a))*k/(p.rotate%2?h:w)
  const dy=((t.x-x)*Math.sin(a)+(t.y-y)*Math.cos(a))*k/(p.rotate%2?w:h)
  p.x=p.w>dw+.001?clamp(px-dx*dw/(p.w-dw)):px
  p.y=p.h>dh+.001?clamp(py-dy*dh/(p.h-dh)):py
  page.schedule()
}
function begin(page,e,strip){
  page.cancelDrag()
  page.ignoreTap=false
  page.tapPoint=null
  if(!e.touches||e.touches.length!==1){page.ignoreTap=true;return}
  const p=strip?screenPoint(e.touches[0]):e.touches[0]
  // CanvasTouch uses the canvas origin. Regular thumbnail touches use the viewport.
  if(!strip)page.tapPoint={x:p.x,y:p.y}
  if(page.data.drawing||page.data.busy||page.data.tool!=='photos'||!S.photos.length)return
  const hit=strip?null:page.pictureAt(p.x,p.y)
  const i=strip?Number(e.currentTarget.dataset.index):resolveIndex(page,hit),pic=S.photos[i]
  if(!pic)return
  const d={i,x:p.x,y:p.y,point:p,hit,op:hit&&hit.op,px:pic.x,py:pic.y,strip,uid:pic.uid}
  page.drag=d
  if(S.photos.length<2||(!strip&&page.t.count===1))return
  if(strip){
    const sys=D.system()
    d.win=sys.win;d.high=sys.high
    D.thumbBounds(page).then(bounds=>{
      if(page.drag!==d)return
      d.bounds=bounds
      if(d.waiting)lift(page,d)
    }).catch(()=>{if(page.drag===d)page.cancelDrag()})
  }
  d.timer=setTimeout(()=>{d.waiting=true;lift(page,d)},HOLD)
}
function finish(page,cancel,e){
  const d=page.drag
  if(!d)return
  page.drag=null
  clearTimeout(d.timer)
  if(d.lifted){
    const end=e&&e.changedTouches&&e.changedTouches[0]
    // Some runtimes only expose a touch identifier on release. Keep the
    // last position in canvas coordinates instead of reading viewport values.
    const last=end&&(d.strip?screenPoint(end):end)
    const p=last&&Number.isFinite(last.x)&&Number.isFinite(last.y)?last:d.point
    const i=p?resolveIndex(page,target(page,d,p)):-1
    page.ignoreTap=true
    if(!page.closed)page.setData(clearCue)
    if(!cancel&&i>=0&&i!==d.i&&S.photos[d.i]&&d.uid===S.photos[d.i].uid)page.exchange(d.i,i)
    return
  }
  if(d.panning){
    const photo=S.photos[d.i]
    if(cancel&&photo&&photo.uid===d.uid){
      photo.x=d.px;photo.y=d.py
      if(!page.closed)page.schedule()
    }else if(!cancel)page.select(d.i)
  }
}
module.exports={
  startDrag(e){begin(this,e,false)},
  thumbStart(e){begin(this,e,true)},
  moveDrag(e){
    const d=this.drag
    if(!d)return
    if(e.touches.length!==1){this.cancelDrag();return}
    const p=d.strip?screenPoint(e.touches[0]):e.touches[0]
    if(!d.panning&&!d.lifted){
      if(Math.abs(p.x-d.x)+Math.abs(p.y-d.y)<SLOP)return
      clearTimeout(d.timer)
      this.ignoreTap=true
      if(this.data.swapping&&!d.strip&&this.t.count>1)lift(this,d)
      else if(d.strip){this.cancelDrag();return}
      else if(this.data.swapping){this.cancelDrag();return}
      else d.panning=true
    }
    if(d.lifted)updateCue(this,d,p,false)
    else if(d.panning)pan(this,d,p)
    return true
  },
  endDrag(e){finish(this,false,e)},
  cancelDrag(){
    if(this.drag)this.ignoreTap=true
    finish(this,true)
  },
  exchange(a,b,undo=false){
    const list=S.photos
    if(a===b||!list[a]||!list[b]){this.setData({swapping:false});return}
    const first=list[a]
    list[a]=list[b];list[b]=first
    this.sync(b)
    if(!undo){
      this.lastSwap={a,b,atA:list[a].uid,atB:list[b].uid}
      this.setData({canUndo:true})
    }
    this.prepare()
  },
  undoSwap(){
    const u=this.lastSwap
    if(!u||!S.photos[u.a]||!S.photos[u.b]||S.photos[u.a].uid!==u.atA||S.photos[u.b].uid!==u.atB)return
    this.exchange(u.b,u.a,true)
  }
}
