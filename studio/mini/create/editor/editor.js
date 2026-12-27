'use strict'
const B=require('../../lib/board')
const C=require('../../lib/catalog')
const S=require('../../lib/session')
const D=require('../../lib/device')
const tones=[
  {id:'normal',label:'原图',color:'#d5d4bd'},
  {id:'warm',label:'暖阳',color:'#ffbd75'},
  {id:'cool',label:'海盐',color:'#93badc'},
  {id:'mist',label:'柔雾',color:'#f2e6d0'},
  {id:'mono',label:'黑白',color:'#66635f'}
]
const papers=['#ffffff','#fff6e3','#ebd6d5','#e1ead8','#dce9f4','#928e82','#181818']
const tools=[
  {id:'photos',name:'照片',icon:'photo'},
  {id:'type',name:'文字',icon:'text'},
  {id:'colors',name:'样式',icon:'tone'},
  {id:'layout',name:'版式',icon:'gallery'}
]
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const status=(pics,t,repeat)=>{
  const used=Math.min(pics,t.count), lack=t.count-used
  return {
    used,lack,total:pics,remaining:Math.max(0,pics-t.count),
    ready:!!pics&&(!lack||repeat),
    progress:!pics?'样片预览':lack?(repeat?'已循环补齐':'还差 '+lack+' 张'):(pics>t.count?'取前 '+t.count+' 张':'已选齐')
  }
}
function reset(photo){Object.assign(photo,{x:.5,y:.5,zoom:1,rotate:0})}
function picData(index){
  const sel=S.photos[index]
  return {selected:index,zoom:sel?Math.round(sel.zoom*100):100,x:sel?Math.round(sel.x*100):50,y:sel?Math.round(sel.y*100):50,
    angle:sel?sel.rotate*90:0,into:sel?'pic-'+sel.uid:''}
}
function sceneSize(grid){
  const sys=D.system(),ratio=grid.width/grid.height
  const wide=sys.web&&sys.win>=880, scale=Math.min(sys.win/750,.6)
  const target=wide?Math.min(sys.high-sys.bar-135,740):Math.max(124,Math.min(sys.high*.48,sys.high-sys.bar-505*scale-46))
  const available=wide?Math.min(sys.win-516,734):Math.min(sys.win-48,490)
  const w=Math.max(64,Math.round(Math.min(available,target*ratio)))
  const h=Math.round(w/ratio)
  return {stage:'width:'+w+'px;height:'+h+'px;',width:w,height:h}
}
Page({
  data:{
    nav:'',web:false,name:'',id:'',out:1,count:0,photos:[],total:0,selected:0,lack:0,ready:false,
    year:String(new Date().getFullYear()),yearDraft:'',items:[],textPage:0,labels:[],hasYear:false,
    tools,tool:'photos',variants:[],others:[],favorite:false,repeat:false,swapping:false,
    tone:'normal',paper:'#ffffff',gap:14,edge:0,center:false,tones,papers,partial:false,
    stage:'',flip:'even',busy:'',drawing:true,problem:'',auto:false,reduced:false,zoom:100,x:50,y:50
  },
  onLoad(params){
    const sys=D.system()
    this.drafts={}
    this.cache={}
    this.atlas=null
    this.serial=0
    const isAuto=params.id==='auto'&&S.photos.length>0
    this.setData({nav:sys.nav,web:sys.web,auto:isAuto,reduced:!!D.get('moment-reduced')})
    const t=isAuto?S.smart(S.photos.length,Number(params.out)):C.byId[params.id]
    this.loadTemplate(t||C.byId['shore-1'])
  },
  onShow(){this.returning=false},
  async onReady(){
    try{
      this.canvas=await D.getCanvas(this,'preview')
      await this.prepare()
    }catch(e){this.fail(e)}
  },
  onResize(){
    if(this.grid){this.size=sceneSize(this.grid);this.setData({stage:this.size.stage})}
    this.setData({nav:D.system().nav})
  },
  onUnload(){
    this.closed=true
    this.serial++
    clearTimeout(this.debounce)
    this.atlas=null;this.cache={};this.pictures=[]
    if(this.canvas){this.canvas.width=1;this.canvas.height=1;this.canvas=null}
    S.job=null
  },
  fail(e){if(!this.closed)this.setData({problem:e.message||'预览加载失败，请重新选择',drawing:false})},
  retry(){this.onReady()},
  back(){if(!this.data.busy)D.back()},
  favorite(){
    if(this.data.auto)return
    const active=S.toggle(this.t.id).includes(this.t.id)
    this.setData({favorite:active})
    D.toast(active?'已加入收藏':'已取消收藏')
  },
  loadTemplate(t){
    this.t=t
    S.useTemplate(t.id)
    this.draft=this.drafts[t.family]||(this.drafts[t.family]={title:t.caption,texts:{}})
    const current=this.data
    const variants=t.family==='auto'?C.formats.filter(n=>n>0&&n<=S.photos.length).map(n=>S.smart(S.photos.length,n)):C.variants(t)
    const other=C.visible({size:t.out,style:'',mode:'all'}).rows.filter(x=>x.id!==t.id)
    other.sort((a,b)=>Number(b.count===S.photos.length)-Number(a.count===S.photos.length)||Number(b.group===t.group)-Number(a.group===t.group))
    const hasYear=Boolean(t.group==='年度'||t.caption||t.group==='节日')
    this.setData({
      id:t.id,name:t.name,out:t.out,count:t.count,auto:t.family==='auto',
      favorite:S.history('fav').includes(t.id),variants:variants.map(item=>({id:item.id,num:item.out,label:C.sizeName[item.out],count:item.count,on:t.id===item.id})),
      others:other.slice(0,16).map(v=>C.card(v,[])),partial:[5,7,8].includes(t.out),
      textPage:0,swapping:false,hasYear,yearDraft:current.year,
      flip:current.flip==='even'?'odd':'even',
      repeat:false
    })
    this.sync()
    this.build()
    if(this.canvas)this.prepare()
  },
  build(){
    const d=this.data,t=this.t
    this.layout=B.build(t,d.year,this.draft.title,this.draft.texts)
    this.grid=B.geometry(t,d.gap,d.edge,d.center?'center':'post')
    this.size=sceneSize(this.grid)
    this.setData({stage:this.size.stage})
    this.fields()
  },
  fields(){
    const texts=this.layout.texts
    const unique=[]
    texts.forEach(row=>{if(!unique.includes(row.tile))unique.push(row.tile)})
    let page=this.data.textPage
    if(!unique.includes(page))page=unique.length?unique[0]:0
    const grouped=texts.length>5&&unique.length>1
    const labels=grouped?unique.map(i=>({i,label:'第 '+(i+1)+' 张',on:i===page})):[]
    const items=texts.filter(row=>!grouped||row.tile===page)
    this.setData({labels,items,textPage:page,hasText:!!texts.length})
  },
  sync(active=this.data.selected){
    const count=S.photos.length, selected=clamp(active,0,Math.max(count-1,0))
    if(this.data.auto){
      const next=S.smart(count,this.t.out)
      if(!next){this.loadTemplate(C.byId['original-1']);return}
      if(next.id!==this.t.id){this.loadTemplate(next);return}
    }
    const repeat=this.data.repeat&&count>0&&count<this.t.count
    this.setData(Object.assign({
      repeat,photos:S.compact(S.photos),swapping:false
    },status(count,this.t,repeat),picData(selected)))
  },
  async prepare(){
    const token=++this.serial, canvas=this.canvas
    if(!canvas)return
    this.setData({drawing:true,problem:''})
    try{
      let pics
      if(!S.photos.length){
        const selected=this.t
        const atlas=this.atlas||[]
        const sheets=Array.from(new Set(selected.theme.slice(0,selected.count).map(B.sheet)))
        for(const i of sheets){
          if(!atlas[i])atlas[i]=await D.image(canvas,'/create/demo/sheet'+i+'.jpg')
          if(this.closed||this.serial!==token)return
        }
        this.atlas=atlas
        pics=B.samplePics(this.t,this.atlas)
      }else{
        this.atlas=null
        const used=S.photos.slice(0,this.t.count)
        const next={}
        pics=[]
        for(const p of used){
          if(this.closed||this.serial!==token)return
          const img=this.cache[p.uid]||await D.image(canvas,p.small)
          next[p.uid]=img
          pics.push(Object.assign({},p,{thumb:img}))
        }
        this.cache=next
      }
      if(this.closed||this.serial!==token)return
      this.pictures=pics
      this.paint()
      this.setData({drawing:false})
    }catch(e){if(token===this.serial)this.fail(e)}
  },
  options(){const d=this.data;return {repeat:d.repeat,paper:d.paper,tone:d.tone}},
  paint(){
    const c=this.canvas
    if(!c||!this.pictures||this.closed)return
    const size=B.outputSize(this.grid,Math.min(1520,Math.max(960,this.size.width*2)))
    if(c.width!==size.width||c.height!==size.height){c.width=size.width;c.height=size.height}
    const pics=S.photos.length?this.pictures.map((p,i)=>Object.assign({},p,S.photos[i])):this.pictures
    B.paint(c,this.layout,pics,this.grid,this.options())
  },
  schedule(){
    if(this.pending)return
    this.pending=true
    const run=()=>{this.pending=false;this.paint()}
    if(this.canvas&&this.canvas.requestAnimationFrame)this.canvas.requestAnimationFrame(run)
    else setTimeout(run,16)
  },
  async expand(){
    if(!this.canvas||this.data.drawing)return
    try{
      const path=await D.snapshot(this.canvas)
      D.preview([path],0)
      if(D.web)setTimeout(()=>D.release(path),120000)
    }catch(e){D.toast('暂时无法打开预览')}
  },
  changeTool(e){
    const tool=e.currentTarget.dataset.tool
    this.setData({tool,swapping:false})
  },
  changeTemplate(e){
    if(this.data.busy)return
    const {id,n}=e.currentTarget.dataset
    const t=id.indexOf('auto-')===0?S.smart(S.photos.length,Number(n)):C.byId[id]
    if(t&&t.id!==this.t.id)this.loadTemplate(t)
  },
  async pick(e){
    const replace=e&&e.currentTarget&&e.currentTarget.dataset.replace==='yes'?this.data.selected:-1
    const start=S.photos.length
    const n=await S.choose(this,replace)
    if(!n||this.closed)return
    this.sync(replace<0?Math.min(start,this.t.count-1):replace)
    await this.prepare()
  },
  select(index){
    if(index<0||index>=S.photos.length)return
    if(this.data.swapping){
      const s=this.data.selected
      const a=S.photos[s]
      S.photos[s]=S.photos[index];S.photos[index]=a
      this.sync(index);this.prepare()
    }else this.setData(picData(index))
  },
  selectPic(e){this.select(Number(e.currentTarget.dataset.index))},
  pictureAt(x,y){
    return B.hitTest(this.layout,this.grid,x/this.size.width*this.grid.width,y/this.size.height*this.grid.height)
  },
  canvasTap(e){
    if(this.dragged){this.dragged=false;return}
    if(this.data.drawing)return
    const hit=this.pictureAt(e.detail.x,e.detail.y)
    if(this.data.tool==='type'&&hit){this.setData({textPage:hit.tile});this.fields();return}
    if(!S.photos.length){this.pick();return}
    if(!hit||hit.index==null)return
    const i=this.data.repeat?hit.index%S.photos.length:hit.index
    this.setData({tool:'photos'})
    if(i>=S.photos.length){this.pick();return}
    this.select(i)
  },
  startDrag(e){
    this.dragged=false
    if(!S.photos.length||this.data.swapping||this.data.tool!=='photos'||this.data.drawing)return
    const point=e.touches[0]
    const hit=this.pictureAt(point.x,point.y)
    if(!hit||!hit.op)return
    const i=this.data.repeat?hit.index%S.photos.length:hit.index
    const pic=S.photos[i]
    if(!pic)return
    this.drag={x:point.x,y:point.y,i,op:hit.op,px:pic.x,py:pic.y}
  },
  moveDrag(e){
    if(!this.drag)return
    const t=e.touches[0], {i,x,y,op,px,py}=this.drag, p=S.photos[i]
    if(!p||Math.abs(t.x-x)+Math.abs(t.y-y)<5)return
    this.dragged=true
    const k=this.grid.width/this.size.width, a=-(op.a*Math.PI/180+(p.rotate||0)*Math.PI/2)
    const w=op.w*(op.slice==null?1:(op.slice.cols||3)),h=op.h*(op.slice==null?1:(op.slice.rows||3))
    const ratio=p.rotate%2?h/w:w/h
    const dw=Math.min(p.w,p.h*ratio)/p.zoom,dh=dw/ratio
    const dx=((t.x-x)*Math.cos(a)-(t.y-y)*Math.sin(a))*k/(p.rotate%2?h:w)
    const dy=((t.x-x)*Math.sin(a)+(t.y-y)*Math.cos(a))*k/(p.rotate%2?w:h)
    p.x=p.w>dw+.001?clamp(px-dx*dw/(p.w-dw)):px
    p.y=p.h>dh+.001?clamp(py-dy*dh/(p.h-dh)):py
    this.schedule()
  },
  endDrag(){if(this.drag&&this.dragged)this.setData(picData(this.drag.i));this.drag=null},
  swap(){
    if(S.photos.length<2){D.toast('选两张以上就能交换位置');return}
    this.setData({swapping:!this.data.swapping})
  },
  shuffle(){
    const a=S.photos,first=a[0]
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1)), temp=a[i]
      a[i]=a[j];a[j]=temp
    }
    if(a.length>1&&first===a[0])a.push(a.shift())
    this.sync(0);this.prepare()
  },
  remove(){
    S.remove(this.data.selected)
    if(!S.photos.length)this.cache={}
    this.sync();this.prepare()
  },
  rotate(){
    const p=S.photos[this.data.selected]
    if(!p)return
    p.rotate=(p.rotate+1)%4
    this.setData(picData(this.data.selected))
    this.paint()
  },
  centerPhoto(){
    const p=S.photos[this.data.selected]
    if(!p)return
    reset(p);this.setData(picData(this.data.selected));this.paint()
  },
  crop(e){
    const key=e.currentTarget.dataset.key,p=S.photos[this.data.selected]
    if(!p)return
    const value=Number(e.detail.value)
    p[key]=value/100
    if(e.type==='change')this.setData({[key]:value})
    this.schedule()
  },
  loop(){
    this.setData({repeat:!this.data.repeat})
    this.sync()
    this.paint()
  },
  editText(e){
    const id=e.currentTarget.dataset.id,value=e.detail.value
    if(id==='main')this.draft.title=value
    else this.draft.texts[id]=value
    this.build();this.schedule()
  },
  editYear(e){
    const v=String(e.detail.value).replace(/\D/g,'').slice(0,4)
    this.setData({yearDraft:v})
    if(/^[1-9]\d{3}$/.test(v)){this.setData({year:v});this.build();this.schedule()}
  },
  finishYear(){
    if(this.data.yearDraft!==this.data.year){this.setData({yearDraft:this.data.year});D.toast('年份需要 4 位数字')}
  },
  selectText(e){this.setData({textPage:Number(e.currentTarget.dataset.tile)});this.fields()},
  resetText(){
    this.draft.title=this.t.caption;this.draft.texts={}
    const year=String(new Date().getFullYear())
    this.setData({year,yearDraft:year})
    this.build();this.paint()
  },
  setTone(e){this.setData({tone:e.currentTarget.dataset.id});this.paint()},
  setPaper(e){this.setData({paper:e.currentTarget.dataset.col});this.paint()},
  spacing(e){
    this.setData({[e.currentTarget.dataset.key]:Number(e.detail.value)})
    this.build();this.schedule()
  },
  centerLast(){this.setData({center:!this.data.center});this.build();this.paint()},
  async next(){
    if(this.returning||this.data.busy)return
    if(!this.data.ready){this.setData({tool:'photos'});await this.pick();return}
    if(this.data.remaining>0&&!await D.confirm('使用前 '+this.t.count+' 张照片？','还有 '+this.data.remaining+' 张照片保留在本次相册里。可以返回调整顺序或换版式。','继续'))return
    this.returning=true
    S.job={t:this.t,layout:this.layout,grid:this.grid,options:this.options(),year:this.data.year,
      photos:S.photos.slice(0,this.t.count).map(p=>Object.assign({},p))}
    D.nav('output')
  },
  onShareAppMessage(){
    return {title:'片刻拼图 · '+this.t.name,path:this.data.auto?'/pages/home/home':'/create/editor/editor?id='+this.t.id}
  }
})
