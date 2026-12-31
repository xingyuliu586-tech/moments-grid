'use strict'
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const {createCanvas,Image}=require('@napi-rs/canvas')
const S=require('../mini/lib/session')

module.exports=async function nativeTest(gwx){
  // Drive the native page controllers and the compiled WXML, substituting
  // only the platform boundary. Real mobile album permissions still need a device.
  let def,selected=0,limit=0,denied=true,authorized=false,saveAttempt=0
  const files=new Map(),saved=[],nav=[],storage={}
  const fixture=createCanvas(90,90)
  const ctx=fixture.getContext('2d')
  for(let i=0;i<81;i++){
    ctx.fillStyle='rgb('+i*3+',74,101)';ctx.fillRect(0,0,90,90)
    files.set('wxfile://photo-'+i,fixture.toBuffer('image/png'))
  }
  function surface(){
    const canvas=createCanvas(1,1)
    canvas.createImage=()=>{
      const img=new Image(),descriptor=Object.getOwnPropertyDescriptor(Image.prototype,'src')
      Object.defineProperty(img,'src',{set(value){
        const actual=files.get(value)||fs.readFileSync(path.join('mini',value))
        descriptor.set.call(this,actual)
      }})
      return img
    }
    return canvas
  }
  global.Page=x=>{def=x}
  global.wx={
    getWindowInfo:()=>({screenWidth:390,windowWidth:390,windowHeight:844,statusBarHeight:47}),
    getMenuButtonBoundingClientRect:()=>({height:32,width:87,left:296,top:53}),
    setStorageSync:(k,val)=>{storage[k]=JSON.parse(JSON.stringify(val))},
    getStorageSync:k=>storage[k],
    navigateTo:({url})=>nav.push(url),pageScrollTo:()=>{},showToast:()=>{},
    createSelectorQuery(){
      let measuring=false
      return {in(){return this},select(){return this},selectAll(){return this},fields(){return this},
        boundingClientRect(){measuring=true;return this},exec(args){
          if(!measuring){args([{node:surface(),width:315,height:315}]);return}
          args([{left:15,right:360,top:530,bottom:590},S.photos.map((p,i)=>({left:70+i*64,right:126+i*64,top:530,bottom:590})),
            {left:24,top:90,right:366,bottom:432}])
        }}
    },
    chooseMedia({count,success}){
      assert.ok(count<=20)
      const length=Math.min(limit,count)
      success({tempFiles:Array.from({length},()=>({tempFilePath:'wxfile://photo-'+(selected++)}))})
    },
    requirePrivacyAuthorize({success}){success({})},
    getImageInfo({success}){success({width:90,height:90})},
    canvasToTempFilePath(args){
      assert.equal(args.canvas.width,args.destWidth)
      assert.equal(args.canvas.height,args.destHeight)
      assert.equal(args.fileType,'jpg')
      const tmp='wxfile://output-'+files.size
      files.set(tmp,args.canvas.encodeSync('jpeg',90))
      args.success({tempFilePath:tmp})
    },
    showModal({success}){success({confirm:true})},
    openSetting({success}){authorized=true;success({authSetting:{'scope.writePhotosAlbum':true}})},
    saveImageToPhotosAlbum({filePath,success,fail}){
      if(denied){denied=false;fail({errMsg:'saveImageToPhotosAlbum:fail auth deny'});return}
      if(++saveAttempt===3){fail({errMsg:'cancel'});return}
      saved.push(filePath);success({})
    }
  }
  function instance(route,params){
    delete require.cache[require.resolve('../mini/'+route)]
    require('../mini/'+route)
    const page=Object.assign({},def,{data:JSON.parse(JSON.stringify(def.data)),
      setData(diff,cb){Object.assign(this.data,diff);if(cb)cb.call(this)}})
    page.vdom=()=>{
      const tree=gwx(route+'.wxml')(page.data,{})
      let images=0
      function check(node){
        if(typeof node!=='object'||!node)return
        const attrs=node.attr||{}
        for(const [key,method] of Object.entries(attrs)){
          if(key.startsWith('bind')||key.startsWith('catch'))assert.equal(typeof page[method],'function',route+' '+method)
        }
        if(attrs.src&&attrs.src.startsWith('/art/')){
          assert(fs.existsSync(path.join('mini',attrs.src)),attrs.src)
          images++
        }
        ;(node.children||[]).forEach(check)
      }
      check(tree);assert(images)
      return JSON.stringify(tree)
    }
    page.onLoad(params)
    if(page.onShow)page.onShow()
    return page
  }
  const wait=async pred=>{
    for(let i=0;i<1000;i++){if(pred())return;await new Promise(r=>setTimeout(r,10))}
    throw Error('Timed out waiting for native render')
  }
  const evt=(dataset={})=>({currentTarget:{dataset}})
  const home=instance('pages/home/home')
  assert.ok(home.vdom().includes('韩系随拍'))
  home.showFilter()
  home.selectInput(evt({n:81}))
  assert.ok(home.vdom().includes('筛选模板'))
  home.applyFilter()
  assert.ok(home.vdom().includes('跨格年号'))
  home.open(evt({id:'original-4'}))
  assert.deepEqual(nav,['/create/editor/editor?id=original-4'])
  const edit=instance('create/editor/editor',{id:'original-4'})
  await edit.onReady()
  assert.equal(edit.data.problem,'')
  assert.ok(edit.vdom().includes('选择 4 张照片'))
  limit=2
  await edit.pick()
  assert.equal(edit.data.ready,false)
  assert.equal(edit.data.lack,2)
  edit.loop()
  assert.equal(edit.data.ready,true)
  edit.loop()
  await edit.pick()
  assert.equal(edit.data.ready,true)
  assert.ok(edit.vdom().includes('生成作品'))
  const order=()=>S.photos.map(p=>p.uid)
  const original=order()
  const sample=(x,y)=>({touches:[{x,y}],changedTouches:[{x,y}]})
  const thumb=(index,x)=>({currentTarget:{dataset:{index}},touches:[{clientX:x,clientY:551}],changedTouches:[{clientX:x,clientY:551}]})
  const first=sample(edit.size.width*.25,edit.size.height*.25)
  const last=sample(edit.size.width*.75,edit.size.height*.75)
  edit.startDrag(first)
  await wait(()=>edit.data.carrying)
  edit.moveDrag(last)
  assert(edit.vdom().includes('松手交换第 1 和第 4 张'))
  edit.endDrag({changedTouches:[{identifier:1}]})
  assert.deepEqual(order(),[original[3],original[1],original[2],original[0]])
  assert.equal(edit.data.selected,3)
  edit.undoSwap()
  assert.deepEqual(order(),original)
  edit.thumbStart(thumb(1,145))
  await wait(()=>edit.data.carrying)
  edit.moveDrag(thumb(1,272))
  assert.equal(edit.data.overIndex,3)
  edit.endDrag(thumb(1,272))
  assert.deepEqual(order(),[original[0],original[3],original[2],original[1]])
  edit.undoSwap()
  edit.startDrag(first);edit.cancelDrag()
  await new Promise(r=>setTimeout(r,325))
  assert.equal(edit.data.carrying,false)
  assert.deepEqual(order(),original)
  limit=1
  await edit.pick(evt({replace:'yes'}))
  assert.equal(S.photos.length,4)
  assert.notEqual(S.photos[edit.data.selected].uid,original[edit.data.selected])
  assert.equal(edit.data.canUndo,false)
  console.log('PASS simulated canvas/thumbnail touches, undo, cancellation, replacement')
  for(const tool of ['type','colors','layout','photos']){
    edit.changeTool(evt({tool}));edit.vdom()
  }
  await edit.next()
  assert.ok(nav.at(-1).endsWith('output/output'))
  const out=instance('create/output/output')
  await out.onReady()
  await wait(()=>!out.data.working)
  assert.equal(out.data.problem,'')
  assert.equal(out.data.files.length,4)
  assert.ok(out.vdom().includes('保存到相册'))
  out.showSheet()
  assert.ok(out.vdom().includes('深色背景'))
  out.toggleNight()
  assert.equal(out.data.night,true)
  out.closeSheet()
  assert.equal(out.data.sheet,false)
  await out.saveAll()
  assert.ok(authorized)
  assert.equal(out.data.saved,2)
  assert.ok(out.vdom().includes('继续保存'))
  await out.saveAll()
  assert.deepEqual(saved,out.data.files.map(f=>f.path).reverse())
  assert.equal(out.data.saved,4)
  out.onUnload();edit.onUnload();S.clear()
  selected=0;limit=20
  const annual=instance('create/editor/editor',{id:'classic'})
  await annual.onReady()
  assert.equal(annual.data.problem,'')
  limit=9
  await annual.pick()
  assert.equal(annual.data.ready,false)
  assert.equal(annual.data.tileNo,1)
  await annual.next(evt({single:'yes'}))
  const single=instance('create/output/output')
  await single.onReady()
  await wait(()=>!single.data.working)
  assert.equal(single.data.files.length,1)
  assert.ok(single.data.files[0].name.endsWith('-01.jpg'))
  single.onUnload();annual.onShow()
  limit=20
  for(let i=0;i<4;i++)await annual.pick()
  assert.equal(S.photos.length,81)
  assert.equal(annual.data.ready,true)
  annual.changeTool(evt({tool:'type'}));annual.editYear({detail:{value:'2027'}})
  assert.ok(annual.vdom().includes('2027'))
  assert.ok(!JSON.stringify(storage).includes('wxfile:'))
  annual.onUnload();home.onUnload();S.clear()
  delete global.wx;delete global.Page
  console.log('PASS native page logic and WXML (simulated device), album denial and retry, batches to 81')
}
