'use strict'

// The browser renderer accepts only the native controls actually used in the
// three pages. Mutate keyed nodes in place so canvases, focus and scroll stay put.
const device=require('./device')
const tags={view:'div',text:'span',image:'img',button:'button',input:'input','scroll-view':'div',canvas:'canvas',slider:'input',block:'div'}
function h(tag,key,attrs,children){
  const flat=children.flat(Infinity).filter(v=>v!==null&&v!==undefined)
  const content=flat.map((c,i)=>typeof c==='object'?c:{tag:'#text',key:'t'+i,text:String(c)})
  return {tag,key,attrs,children:content}
}
const events={tap:'click',input:'input',change:'change',changing:'input',confirm:'keydown',touchstart:'touchstart',touchend:'touchend',touchmove:'touchmove',touchcancel:'touchcancel',focus:'focus',blur:'blur',error:'error',load:'load'}
function listen(el,a,page){
  // Only capture a drag on the actual drag handle. The home feed listens to
  // swipe starts on a parent, so its child links must still receive clicks.
  const draggable=!!(a.bindtouchmove||a.catchtouchmove)
  for(const key of Object.keys(a)){
    const match=key.match(/^(bind|catch):?(.+)$/)
    if(!match)continue
    const type=match[2], native=events[type]
    if(!native)throw Error('Unknown event '+key)
    const handler=e=>{
      if(native==='keydown'&&(e.key!=='Enter'||e.isComposing))return
      if(match[1]==='catch')e.stopPropagation()
      const rect=el.getBoundingClientRect()
      const point=t=>({clientX:t.clientX,clientY:t.clientY,x:t.clientX-rect.left,y:t.clientY-rect.top})
      const event={type,detail:{value:el.value,x:e.clientX-rect.left,y:e.clientY-rect.top},
        target:e.target,currentTarget:el,touches:e.touches?Array.from(e.touches,point):[point(e)],changedTouches:e.changedTouches?Array.from(e.changedTouches,point):[point(e)]}
      if(page[a[key]](event)===true&&e.cancelable)e.preventDefault()
    }
    el.addEventListener(native,handler,native.startsWith('touch')?{passive:native!=='touchmove'}:false)
    if(native.startsWith('touch')){
      const pointer=({touchstart:'pointerdown',touchmove:'pointermove',touchend:'pointerup',touchcancel:'pointercancel'})[native]
      el.addEventListener(pointer,e=>{
        if(e.pointerType==='touch'||(pointer==='pointermove'&&!e.buttons)||pointer==='pointerdown'&&e.button!==0)return
        if(pointer==='pointerdown'&&draggable)el.setPointerCapture(e.pointerId)
        handler(e)
      })
      if(native==='touchstart'&&draggable)el.addEventListener('contextmenu',e=>e.preventDefault())
    }
  }
  if(a['aria-role']==='button'&&el.tagName!=='BUTTON'){
    el.tabIndex=0
    el.addEventListener('keydown',e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();el.click()}
    })
  }
}
function attributes(el,node,old,page){
  const a=node.attrs,previous=old?old.attrs:{}
  if(!old){
    listen(el,a,page)
    if(node.tag==='image'){el.alt=a['aria-label']||'';el.decoding='async';el.draggable=false}
    if(node.tag==='slider')el.type='range'
  }
  for(const [k,v] of Object.entries(a)){
    if(k.startsWith('bind')||k.startsWith('catch'))continue
    if(previous[k]===v&&k!=='value')continue
    switch(k){
      case 'type':
        if(node.tag==='input'){
          if(v==='number'){el.inputMode='numeric';el.pattern='[0-9]*'}
          else el.type=v
        }
        break
      case 'value':if(el.value!==String(v)&&!el.composing)el.value=v;break
      case 'focus':if(v)setTimeout(()=>el.isConnected&&el.focus({preventScroll:true}),10);break
      case 'src':if(v)el.src=device.asset(v);else el.removeAttribute('src');break
      case 'lazy-load':el.loading=v?'lazy':'eager';break
      case 'mode':el.style.objectFit=({aspectFill:'cover',aspectFit:'contain'})[v]||'fill';break
      case 'aria-role':el.setAttribute('role',v);break
      case 'style':el.style.cssText=String(v||'').replace(/(-?[\d.]+)rpx/g,(_,n)=>(Number(n)/100)+'rem');break
      case 'disabled':el.disabled=!!v;break
      case 'scroll-x':case 'scroll-y':case 'enhanced':case 'show-scrollbar':case 'confirm-type':
      case 'activeColor':case 'backgroundColor':case 'block-size':case 'block-color':case 'show-value':break
      case 'scroll-into-view':
        if(v)setTimeout(()=>el.querySelector('#'+v)?.scrollIntoView({block:'nearest',inline:'nearest'}),10)
        break
      default:el.setAttribute(k,String(v))
    }
  }
}
function patch(parent,old,v,page){
  if(v.tag==='#text'){
    const el=old?old.el:document.createTextNode('')
    if(el.nodeValue!==v.text)el.nodeValue=v.text
    v.el=el;return el
  }
  if(!tags[v.tag])throw Error('Unknown element '+v.tag)
  const el=old?old.el:document.createElement(tags[v.tag])
  v.el=el
  attributes(el,v,old,page)
  const prev=new Map()
  if(old)for(const child of old.children)prev.set(child.key,child)
  let cursor=el.firstChild
  for(const child of v.children){
    const before=prev.get(child.key)
    const dom=patch(el,before,child,page)
    prev.delete(child.key)
    if(cursor!==dom)el.insertBefore(dom,cursor)
    cursor=dom.nextSibling
  }
  for(const node of prev.values())node.el.remove()
  return el
}
function render(page){
  if(page.closed||!page.ready)return
  const v=page.screen.render(page.data,h)
  const el=patch(page.root,page.tree,v,page)
  if(!page.tree)page.root.appendChild(el)
  page.tree=v
  if(!page.root.hidden)document.body.classList.toggle('lock-page',!!(page.data.sheet||page.data.busy||page.name==='editor'))
}
function create(screen,name,params){
  const root=document.createElement('section')
  root.className='screen screen-'+name
  const page=Object.assign({},screen.def,{
    screen,root,name,tree:null,data:JSON.parse(JSON.stringify(screen.def.data||{})),ready:false,
    setData(delta,done){
      if(page.closed)return
      Object.assign(this.data,delta)
      render(this)
      if(done)queueMicrotask(()=>!page.closed&&done.call(page))
    }
  })
  document.getElementById('app').appendChild(root)
  if(page.onLoad)page.onLoad(params)
  if(page.onShow)page.onShow()
  page.ready=true;render(page)
  if(page.onReady)requestAnimationFrame(()=>{if(!page.closed)page.onReady()})
  return page
}
module.exports=function start(screens){
  const stack=[]
  const current=()=>stack[stack.length-1]
  const controls=()=>{
    document.body.dataset.screen=current().name
    document.title=({home:'片刻拼图 · 朋友圈模板',editor:'编辑拼图 · 片刻',output:'保存作品 · 片刻'})[current().name]
  }
  function open(name,query,isNew){
    if(!screens[name])return
    const prev=current()
    if(prev){
      prev.y=window.scrollY
      if(prev.onHide)prev.onHide()
      prev.root.hidden=true
    }
    const params=Object.fromEntries(new URLSearchParams(query))
    if(isNew)history.pushState({depth:stack.length,name,query},'',name==='editor'?'#edit/'+encodeURIComponent(params.id||''):'#save')
    const page=create(screens[name],name,params)
    stack.push(page);controls();window.scrollTo(0,0)
  }
  function reveal(depth){
    while(stack.length>depth+1){
      const page=stack.pop()
      if(page.onUnload)page.onUnload()
      page.closed=true;page.root.remove()
    }
    const now=current()
    now.root.hidden=false
    if(now.onShow)now.onShow()
    render(now);controls()
    window.scrollTo(0,now.y||0)
  }
  const deep=location.hash.match(/^#edit\/([a-z\d-]+)$/)
  if('scrollRestoration' in history)history.scrollRestoration='manual'
  history.replaceState({name:'home',depth:0},'',location.pathname+location.search)
  open('home','',false)
  if(deep&&deep[1]!=='auto')open('editor','id='+deep[1],true)
  window.addEventListener('screen-change',({detail})=>{
    if(detail.action==='push')open(detail.page,detail.query,true)
    else if(detail.action==='home'&&stack.length>1)history.go(1-stack.length)
    else if(stack.length>1)history.back()
    else reveal(0)
  })
  window.addEventListener('popstate',e=>{
    const state=e.state||{depth:0}
    if(state.depth<stack.length)reveal(state.depth)
    else if(state.depth===stack.length)open(state.name,state.query,false)
    else reveal(0)
  })
  let frame=false
  window.addEventListener('scroll',()=>{
    if(frame)return
    frame=true
    requestAnimationFrame(()=>{
      const p=current()
      if(p.onReachBottom&&window.scrollY+innerHeight>document.documentElement.scrollHeight-470)p.onReachBottom()
      frame=false
    })
  },{passive:true})
  let timer
  window.addEventListener('resize',()=>{
    clearTimeout(timer)
    timer=setTimeout(()=>{for(const p of stack)if(p.onResize)p.onResize()},120)
  })
  document.addEventListener('keydown',e=>{
    const p=current()
    if(e.key==='Escape'&&!document.querySelector('dialog[open]')){
      if(p.data.sheet&&p.closeSheet)p.closeSheet()
      else if(p.data.search&&p.toggleSearch)p.toggleSearch()
      else if(p.name!=='home'&&!p.data.busy)device.back()
    }
  })
  document.addEventListener('wheel',e=>{
    const row=e.target.closest?.('.horizontal')
    if(row&&Math.abs(e.deltaY)>Math.abs(e.deltaX)&&e.shiftKey){row.scrollLeft+=e.deltaY;e.preventDefault()}
  },{passive:false})
}
