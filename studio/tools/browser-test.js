'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {unzipSync}=require('fflate')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const local=require('./local')
const out=process.argv[2]||path.join(process.cwd(),'.checks')
fs.mkdirSync(out,{recursive:true})
const palette=['#eb3532','#3fc644','#354fc2','#fcc824','#14b3bf','#e31dbd','#ff7950','#dfe3e1','#725036']
function files(n){
  return Array.from({length:n},(_,i)=>{
    const c=createCanvas(235,255),ctx=c.getContext('2d')
    ctx.fillStyle=palette[i%palette.length];ctx.fillRect(0,0,c.width,c.height)
    ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 55px Arial';ctx.fillText(String(i+1),117,142)
    return {name:'photo-'+String(i+1).padStart(2,'0')+'.png',mimeType:'image/png',buffer:c.toBuffer('image/png')}
  })
}
const errors=[]
function subscribe(page){
  page.setDefaultTimeout(7200)
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  page.on('console',c=>{if(c.type()==='error'){console.log(c.text());errors.push(c.text())}})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
}
async function choose(page,button,inputs){
  const chooser=page.waitForEvent('filechooser')
  await page.locator(button).first().click()
  await (await chooser).setFiles(inputs)
  await page.locator('.editor:visible .photo-thumb, .home:visible .album-bar').first().waitFor()
}
async function shot(page,name){
  await page.waitForTimeout(700)
  await page.screenshot({path:path.join(out,name+'.png')})
}
async function download(page,selector){
  const promise=page.waitForEvent('download',{timeout:30000})
  await page.locator(selector).first().click()
  const d=await promise
  const target=path.join(out,d.suggestedFilename())
  await d.saveAs(target)
  return fs.readFileSync(target)
}
async function status(page){
  await page.locator('.display:visible').waitFor()
  await page.locator('.editor .stage-loading').waitFor({state:'hidden'})
  await page.waitForTimeout(355)
}
async function view(page,url,id){
  await page.goto('about:blank')
  await page.goto(url+'#edit/'+id)
  await status(page)
}
async function firstPass(browser,url){
  for(const [width,height] of [[390,844],[1280,860]]){
    const page=await browser.newPage({viewport:{width,height},hasTouch:width<500,isMobile:width<500,acceptDownloads:true})
    subscribe(page)
    await page.goto(url)
    await page.locator('[aria-label="搜索模板"]').click()
    await page.locator('.search-input').fill('海岸刊物')
    await page.waitForFunction(()=>document.querySelectorAll('.work-card').length===1)
    await page.locator('.work-tap[data-id="shore-1"]').click()
    await status(page)
    await shot(page,'editor-'+width)
    await choose(page,'.editor .edit-footer .btn',path.resolve('../coast.webp'))
    await status(page)
    await page.locator('.tool-tab[data-tool="type"]').click()
    await page.locator('.edit-input[data-id="main"]').fill('Summer')
    await shot(page,'text-'+width)
    await page.locator('.editor .edit-footer .btn').click()
    await page.locator('.proof').first().waitFor()
    await shot(page,'saved-'+width)
    const img=await loadImage(await download(page,'.save-zone .btn'))
    assert.deepEqual([img.width,img.height],[1440,1920])
    await page.locator('.save-zone .flat').click()
    await page.locator('.editor:visible').waitFor()
    assert.equal(await page.locator('.edit-input[data-id="main"]').inputValue(),'Summer')
    await page.locator('.editor .editbar .iconbtn').first().click()
    await page.locator('.home:visible').waitFor()
    await page.close()
    console.log('PASS app, select, text edit, JPG and back',width)
  }
}
async function expectPixels(bytes,width,height,color){
  const im=await loadImage(bytes)
  assert.deepEqual([im.width,im.height],[width,height])
  if(color){
    const c=createCanvas(12,12),ctx=c.getContext('2d')
    ctx.drawImage(im,0,0,12,12)
    const rgb=ctx.getImageData(2,2,1,1).data
    for(let i=0;i<3;i++)assert.ok(Math.abs(rgb[i]-parseInt(color.slice(1+i*2,3+i*2),16))<15,
      'Wrong order, expected '+color+' got '+Array.from(rgb))
  }
}
async function checkZip(page,n,side,colors=[]){
  const raw=await download(page,'.save-zone .btn')
  const data=unzipSync(raw), names=Object.keys(data)
  assert.equal(names.length,n)
  for(let i=0;i<n;i++){
    assert.ok(names[i].endsWith('-0'+(i+1)+'.jpg'),names[i])
    await expectPixels(data[names[i]],side,side,colors[i])
  }
}
async function saveScreen(page){
  await page.locator('.edit-footer .btn').click()
  await page.locator('.proof').first().waitFor({timeout:30000})
}
async function recovery(browser,url){
  const page=await browser.newPage({viewport:{width:390,height:752},isMobile:true,hasTouch:true,acceptDownloads:true})
  page.setDefaultTimeout(30000)
  try{
    await page.addInitScript(()=>{
      const make=URL.createObjectURL.bind(URL)
      window.sources=[]
      URL.createObjectURL=f=>{
        const path=make(f)
        if(f instanceof File)window.sources.push(path)
        return path
      }
    })
    await view(page,url,'classic')
    await choose(page,'.edit-footer .btn',files(9))
    await status(page)
    assert.match(await page.locator('.stage-label').innerText(),/还差 72 张/)
    // Invalidate a real blob only after the editor has decoded it.
    await page.evaluate(()=>URL.revokeObjectURL(window.sources[2]))
    await page.locator('.one-tile').tap()
    await page.locator('.proof').waitFor()
    assert.match(await page.locator('.preview-tip').innerText(),/第 3 张/)
    await expectPixels(await download(page,'.save-zone .btn'),1080,1080,palette[0])
    await page.locator('.save-zone .flat').tap()
    await page.locator('.repeat-link').tap()
    await saveScreen(page)
    assert.equal(await page.locator('.proof').count(),9)
    assert.match(await page.locator('.preview-tip').innerText(),/第 3 张/)
    console.log('PASS completed panel export without loop, fallback on lost source, 9 repeated panels')
  }finally{await page.close()}
}
async function sets(browser,url){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  subscribe(page)
  for(const n of [4,9]){
    await view(page,url,'original-'+n)
    await choose(page,'.edit-footer .btn',files(n))
    await status(page)
    assert.equal(await page.locator('.photo-thumb').count(),n)
    const colors=palette.slice(0,n)
    if(n===4){
      await page.locator('.photo-actions .action').first().click()
      await page.locator('.photo-thumb').nth(2).click()
      ;[colors[0],colors[2]]=[colors[2],colors[0]]
      await page.locator('.photo-actions .action').nth(2).click()
      await page.locator('.tool-tab[data-tool="colors"]').click()
      await page.locator('.paper').nth(1).click()
      await page.locator('.tool-tab[data-tool="photos"]').click()
    }
    await shot(page,'photos-'+n)
    await saveScreen(page)
    await shot(page,'output-'+n)
    assert.equal(await page.locator('.proof').count(),n)
    await page.locator('.check-post').click()
    assert.equal(await page.locator('.mock-img').count(),n)
    await page.locator('.night-toggle').click()
    await page.locator('.post-preview.night').waitFor()
    await page.locator('.post-preview .iconbtn').click()
    await checkZip(page,n,1080,colors)
    if(n===4){
      await page.locator('[data-key="quality"][data-id="hd"]').click()
      await page.locator('.proof').first().waitFor({timeout:30000})
      await checkZip(page,4,2160,colors)
      await page.locator('.mode-btn[data-id="full"]').click()
      await page.locator('.proof').first().waitFor({timeout:30000})
      await expectPixels(await download(page,'.save-zone .btn'),3240,3240,colors[0])
    }
    console.log('PASS ordered tiles',n)
  }
  await view(page,url,'classic')
  await choose(page,'.edit-footer .btn',files(81))
  await status(page)
  await page.locator('.tool-tab[data-tool="type"]').click()
  await page.locator('.edit-input[aria-label="年份"]').fill('2027')
  await shot(page,'annual')
  await saveScreen(page)
  await checkZip(page,9,1080)
  await page.locator('.mode-btn[data-id="full"]').click()
  await page.locator('.proof').first().waitFor()
  await expectPixels(await download(page,'.save-zone .btn'),2160,2160)
  console.log('PASS 81 inputs, 2027, ZIP and sheet')
  await view(page,url,'cut-4')
  await choose(page,'.edit-footer .btn',path.resolve('../coast.webp'))
  await status(page)
  await page.locator('.tool-tab[data-tool="layout"]').click()
  await page.locator('.version[data-id="split"]').click()
  await status(page)
  await shot(page,'cut')
  await saveScreen(page)
  await checkZip(page,9,1080)
  await shot(page,'nine-cuts')
  console.log('PASS one picture, cut to 4 then switch to 9')
  await view(page,url,'ribbon-4')
  await choose(page,'.edit-footer .btn',files(2))
  await status(page)
  assert.ok((await page.locator('.stage-label').innerText()).includes('还差 3 张'))
  await page.locator('.repeat-link').click()
  await saveScreen(page)
  await checkZip(page,4,1080)
  console.log('PASS explicit loop fill')
  await page.close()
}
async function browse(browser,url){
  const page=await browser.newPage({viewport:{width:360,height:740},isMobile:true,hasTouch:true})
  subscribe(page)
  await page.goto(url)
  await page.locator('.style-tab[data-style="日系清透"]').click()
  await shot(page,'second')
  await page.locator('.size-tab[data-size="4"]').click()
  await page.locator('.filter-button').click()
  await page.locator('.style-chip[data-val="美食"]').click()
  await page.locator('.drawer-footer .accent').click()
  assert.equal(await page.locator('.work-card').count(),3)
  await page.locator('.favorite').first().click()
  await page.locator('.nav-item[data-mode="fav"]').click()
  assert.equal(await page.locator('.work-card').count(),1)
  await page.reload()
  await page.locator('.nav-item[data-mode="fav"]').click()
  assert.equal(await page.locator('.work-card').count(),1)
  await page.locator('.nav-item[data-mode="all"]').click()
  await page.locator('.filter-button').click()
  await page.locator('.num-chip[data-n="81"]').click()
  await page.locator('.drawer-footer .accent').click()
  assert.ok(await page.locator('.work-card').count()>=2)
  await page.locator('.match-note .link').click()
  await page.locator('[aria-label="搜索模板"]').click()
  await page.locator('.search-input').fill('毛茸茸')
  await page.waitForTimeout(280)
  assert.ok(await page.locator('.work-tap[data-id^="paws"]').count()>=1)
  await page.locator('.cancel').click()
  await choose(page,'.pick-main',files(11))
  await page.locator('.auto').click()
  await status(page)
  await saveScreen(page)
  await expectPixels(await download(page,'.save-zone .btn'),1440,1440)
  console.log('PASS filter, favorite, search, smart grid')
  await page.close()
}
// Use Chromium's touch pipeline so scrolling, click synthesis and touchcancel
// behave like a phone. Verify the actual pixels of the ZIP, not only the UI.
async function gestures(browser,url){
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,acceptDownloads:true})
  subscribe(page)
  const input=await page.context().newCDPSession(page)
  const send=(type,p)=>input.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:p.x,y:p.y,id:8}]:[]})
  const point=async(selector,i=0,x=.5,y=.5)=>{
    const r=await page.locator(selector).nth(i).boundingBox()
    return {x:r.x+r.width*x,y:r.y+r.height*y}
  }
  const ids=()=>page.locator('.photo-thumb').evaluateAll(els=>els.map(x=>Number(x.dataset.uid)))
  const check=async arr=>assert.deepEqual(await ids(),arr)
  const drag=async(a,b,hold=true,action='touchEnd',label)=>{
    await send('touchStart',a)
    if(hold)await page.locator('.lift-photo').waitFor({timeout:2600})
    for(let i=1;i<=6;i++)await send('touchMove',{x:a.x+(b.x-a.x)*i/6,y:a.y+(b.y-a.y)*i/6})
    if(label){
      await page.locator('.swap-label').waitFor()
      assert.match(await page.locator('.swap-label').innerText(),/松手交换/)
      await shot(page,label)
    }
    await send(action)
    await page.locator('.lift-photo').waitFor({state:'hidden'})
    await page.waitForTimeout(200)
  }
  try{
    await view(page,url,'original-4')
    await choose(page,'.edit-footer .btn',files(4))
    await status(page)
    const cell=(x,y)=>point('.picture-canvas',0,x,y)
    const a=await cell(.23,.23),b=await cell(.75,.24),z=await cell(.75,.75)
    await check([1,2,3,4])
    await drag(a,z,true,'touchEnd','swap-preview')
    await check([4,2,3,1])
    await page.locator('.undo-swap').tap()
    await check([1,2,3,4])
    await drag(a,b,true,'touchCancel')
    await check([1,2,3,4])
    await drag(a,{x:12,y:z.y})
    await check([1,2,3,4])
    await drag(a,await cell(.28,.35),false)
    await check([1,2,3,4])
    assert.notEqual(await page.locator('[aria-label="上下位置"]').inputValue(),'50')
    await page.locator('.tool-row .reset:visible').first().tap()
    const thumb=async i=>point('.photo-thumb',i)
    await drag(await thumb(0),await thumb(2),true,'touchEnd','swap-rail')
    await check([3,2,1,4])
    await drag(await thumb(3),b)
    await check([3,4,1,2])
    await page.locator('.photo-actions .action').first().tap()
    await drag(a,b,false)
    await check([4,3,1,2])
    await page.touchscreen.tap(a.x,a.y)
    assert.equal(await page.locator('.photo-thumb.chosen').getAttribute('data-uid'),'4')
    await choose(page,'.photo-actions [data-replace="yes"]',[files(5)[4]])
    await page.locator('.photo-thumb[data-uid="5"]').waitFor()
    await check([5,3,1,2])
    await saveScreen(page)
    await checkZip(page,4,1080,[palette[4],palette[2],palette[0],palette[1]])
    console.log('PASS touch drag, tap, quick pan, swap mode, cancel, rail to canvas, undo, replace and JPEG order')
    await view(page,url,'classic')
    await choose(page,'.edit-footer .btn',files(81))
    await page.locator('.photo-thumb').nth(80).waitFor({state:'attached'})
    await status(page)
    const before=await ids()
    await drag(await cell(1/18,1/18),await cell(17/18,17/18))
    const after=before.slice()
    ;[after[0],after[80]]=[after[80],after[0]]
    assert.deepEqual(await ids(),after)
    await page.waitForFunction(()=>document.querySelector('.photo-thumb.chosen').getBoundingClientRect().right<=document.querySelector('.photos-scroll').getBoundingClientRect().right+1)
    await page.waitForTimeout(110)
    const rail=page.locator('.photos-scroll')
    const offset=()=>rail.evaluate(el=>el.scrollLeft)
    const x0=await offset()
    assert(x0>300,'selected photo should be visible at end of strip')
    await drag(await point('.photos-scroll',0,.28),await point('.photos-scroll',0,.88),false)
    assert((await offset())<x0-25,'quick swipe should still scroll')
    assert.deepEqual(await ids(),after)
    console.log('PASS first to 81st and flick-to-scroll thumbnails')
  }catch(e){
    await page.screenshot({path:path.join(out,'gesture-failure.png')})
    throw e
  }finally{await page.close()}
}
local(async(browser,url)=>{
  const only=process.env.CHECK
  if(!only||only==='recovery')await recovery(browser,url)
  if(!only||only==='gestures')await gestures(browser,process.argv[3]||url)
  if(!only||only==='first')await firstPass(browser,url)
  if(!only||only==='sets')await sets(browser,url)
  if(!only||only==='browse')await browse(browser,url)
  assert.deepEqual(errors,[])
}).catch(e=>{console.error(e);process.exitCode=1})
