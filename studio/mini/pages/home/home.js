'use strict'
const D=require('../../lib/device')
const S=require('../../lib/session')
const C=require('../../lib/catalog')
const year=String(new Date().getFullYear())
Page({
  data:{
    year,nav:'',busy:'',mode:'all',size:0,style:'',q:'',search:false,
    heading:'模板',albums:[],columns:[],count:0,more:false,match:0,selected:0,sheet:'',stars:0,total:C.all.length,
    reduced:false,hasFilters:false,
    photoSizes:[1,2,3,4,5,6,8,9,12,16,18,27,36,72,81],custom:'',slide:'',sStyle:'',sSize:0,sMatch:0
  },
  onLoad(){
    const sys=D.system()
    this.numCols=sys.columns||2
    this.setData({nav:sys.nav,web:sys.web,reduced:!!D.get('moment-reduced')})
    this.limit=20
  },
  onShow(){
    if(this.data.picked&&this.data.selected!==S.photos.length)this.setData({match:S.photos.length})
    this.refresh()
  },
  onResize(){
    const next=D.system()
    this.numCols=next.columns||2
    this.setData({nav:next.nav})
    this.refresh()
  },
  onUnload(){this.closed=true;clearTimeout(this.searchTimer)},
  onReachBottom(){this.moreCards()},
  moreCards(){
    if(!this.data.more||this.data.sheet)return
    this.limit+=18
    this.refresh()
  },
  refresh(){
    const d=this.data, faves=S.history('fav'), recent=S.history('recent')
    const {rows,count}=C.visible(Object.assign({},d,{faves,recent}))
    const columns=Array.from({length:this.numCols},(_,i)=>({i,cards:[],height:0}))
    const visible=rows.slice(0,this.limit)
    visible.forEach((t,i)=>{
      const col=columns.reduce((a,b)=>a.height<=b.height?a:b)
      const card=C.card(t,faves)
      col.cards.push(Object.assign({delay:(i%this.numCols)*34+'ms'},card))
      col.height+=card.ratio+.37
    })
    const n=S.photos.length
    const heading=d.mode==='fav'?'我的收藏':d.mode==='recent'?'最近使用':'模板'
    this.setData({
      albums:S.compact(S.photos.slice(0,3)),selected:n,heading,stars:faves.length,
      formats:C.formats.map((id,i)=>({id,label:C.sizeName[id],on:d.size===id,extra:i>3})),
      styles:C.styles.map((label,i)=>({label,val:i?label:'',extra:i>3||(i===3&&C.styles.indexOf(d.style)>3),on:(i?label:'')===d.style})),
      extraSize:C.formats.indexOf(d.size)>3?C.sizeName[d.size]:'',
      columns,more:rows.length>visible.length,count,
      hasFilters:!!(d.match||d.style||d.size||d.q),
      empty:!count&&d.mode==='fav'&&!faves.length?'还没收藏模板':!count&&d.mode==='recent'&&!recent.length?'还没有使用记录':'没有匹配的版式',
      inputs:d.photoSizes.map(k=>({n:k,on:k===d.match})),
      numCols:this.numCols
    })
  },
  filter(values,scroll=false){
    this.limit=20
    this.setData(values)
    this.refresh()
    if(scroll)D.scrollTop()
  },
  changeMode(e){
    this.filter({mode:e.currentTarget.dataset.mode,size:0,match:0,picked:false,q:'',search:false,style:'',sheet:''},true)
  },
  showHelp(){this.setData({sheet:'help'})},
  reduceMotion(){
    const reduced=!this.data.reduced
    this.setData({reduced});D.set('moment-reduced',reduced)
  },
  showFilter(){
    const d=this.data
    this.setData({sheet:'filter',custom:String(d.match||''),sMatch:d.match,sStyle:d.style,sSize:d.size})
    this.filterCount()
  },
  filterCount(){
    const d=this.data
    const {count}=C.visible(Object.assign({},d,{faves:S.history('fav'),recent:S.history('recent'),match:d.sMatch,size:d.sSize,style:d.sStyle}))
    this.setData({results:count})
  },
  draftItem(e){
    const {field,val}=e.currentTarget.dataset
    this.setData({[field]:field==='sSize'?Number(val):val||''})
    this.filterCount()
  },
  resetDraft(){this.setData({sStyle:'',sSize:0,sMatch:0,custom:''});this.filterCount()},
  closeSheet(){this.setData({sheet:''})},
  switchSize(e){this.filter({size:Number(e.currentTarget.dataset.size)})},
  switchStyle(e){this.setStyle(e.currentTarget.dataset.style||'')},
  setStyle(style){
    const old=Math.max(0,C.styles.indexOf(this.data.style))
    const next=Math.max(0,C.styles.indexOf(style))
    if(old===next)return
    this.filter({style,slide:(next>old?'forth':'back')+(this.data.slide.endsWith('a')?'b':'a')})
  },
  touchStart(e){
    const t=e.touches[0]
    this.down={x:t.clientX,y:t.clientY}
    this.swiped=false
  },
  touchEnd(e){
    if(!this.down)return
    const t=e.changedTouches[0],dx=t.clientX-this.down.x,dy=t.clientY-this.down.y
    this.down=null
    if(Math.abs(dx)<75||Math.abs(dx)<Math.abs(dy)*2)return
    const i=Math.max(0,C.styles.indexOf(this.data.style)),next=i+(dx<0?1:-1)
    if(next<0||next>=C.styles.length)return
    this.swiped=true
    this.setStyle(next===0?'':C.styles[next])
    setTimeout(()=>{this.swiped=false},360)
    D.scrollTop()
  },
  selectInput(e){
    const n=Number(e.currentTarget.dataset.n)||0
    this.setData({custom:String(n||''),sMatch:n})
    this.filterCount()
  },
  typeCount(e){
    const str=String(e.detail.value).replace(/[^0-9]/g,'').slice(0,2)
    this.setData({custom:str,sMatch:Number(str)||0})
    this.filterCount()
  },
  applyFilter(){
    const n=Number(this.data.custom)||0
    if(n>S.MAX){D.toast('可选范围为 1 到 81 张');return}
    this.filter({match:n,size:this.data.sSize,style:this.data.sStyle,sheet:'',picked:false},true)
  },
  clearFilter(){this.filter({q:'',match:0,size:0,style:'',picked:false,sheet:'',custom:''},true)},
  toggleSearch(){
    clearTimeout(this.searchTimer)
    this.filter({search:!this.data.search,q:''},true)
  },
  typeQuery(e){
    const q=e.detail.value
    this.setData({q})
    clearTimeout(this.searchTimer)
    this.searchTimer=setTimeout(()=>{if(!this.closed)this.filter({q})},96)
  },
  clearQuery(){clearTimeout(this.searchTimer);this.filter({q:''})},
  open(e){
    const id=e.currentTarget.dataset.id
    if(!C.byId[id]||this.data.busy||this.swiped)return
    D.nav('editor','id='+id)
  },
  favorite(e){
    const id=e.currentTarget.dataset.id
    const stars=S.toggle(id)
    if(this.data.mode==='fav'||stars.includes(id))D.toast(stars.includes(id)?'已收藏':'已取消收藏')
    this.refresh()
  },
  async choose(){
    const added=await S.choose(this)
    if(added)this.filter({mode:'all',match:S.photos.length,picked:true,size:0,style:'',q:'',sheet:'',search:false},true)
  },
  useAuto(){
    const out=this.data.size<=S.photos.length?this.data.size:1
    if(S.photos.length)D.nav('editor','id=auto&out='+(out||1))
  },
  toggleMatch(){this.filter({match:this.data.match?0:S.photos.length,picked:!this.data.match},true)},
  async clearPhotos(){
    if(await D.confirm('清空已选照片？','将从本次创作中移除所有照片，手机相册里的原图会保留。','清空')){
      S.clear();this.clearFilter()
    }
  },
  clearRecent(){D.set('moment-recent',[]);this.refresh()},
  noop(){},
  onShareAppMessage(){return {title:'片刻拼图 · 做一组专属朋友圈',path:'/pages/home/home'}}
})
