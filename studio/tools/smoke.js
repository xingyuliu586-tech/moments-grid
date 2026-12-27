'use strict'
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {unzipSync}=require('fflate')
const {loadImage}=require('@napi-rs/canvas')
const sharp=require('sharp')
const local=require('./local')
const destination=path.resolve(process.argv[2]||'.checks')
const address=process.argv[3]||''
const saved=path.join(destination,'片刻拼图-离线版.html')
fs.mkdirSync(destination,{recursive:true})
const offline=address==='offline'
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function shoot(page,label){
  await page.evaluate(()=>Promise.race([
    Promise.all(Array.from(document.images).filter(el=>{
      const r=el.getBoundingClientRect()
      return r.width>0&&r.height>0&&r.top<innerHeight&&r.bottom>0
    }).map(el=>el.decode().catch(()=>{}))),
    new Promise(resolve=>setTimeout(resolve,2500))
  ]))
  await delay(580)
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  assert(overflow<=2,'horizontal overflow '+label+' '+overflow)
  await page.screenshot({path:path.join(destination,label+'.png')})
}
local(async(browser,localUrl)=>{
  const url=offline?pathToFileURL(saved).href:address||localUrl
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,acceptDownloads:true,offline})
  const page=await ctx.newPage()
  page.setDefaultTimeout(18000)
  const failures=[]
  page.on('pageerror',e=>failures.push(e.message))
  page.on('console',m=>{if(m.type()==='error')failures.push(m.text())})
  page.on('response',r=>{if(r.status()>=400)failures.push(r.url()+' '+r.status())})
  page.on('request',r=>{
    if(['GET','HEAD'].indexOf(r.method())===-1)failures.push('Unexpected request '+r.method())
    if(offline&&r.url().startsWith('http'))failures.push(r.url())
    if(!offline&&r.url().startsWith('http')&&new URL(r.url()).origin!==new URL(url).origin)failures.push(r.url())
  })
  try{
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:50000})
    await page.locator('.work-tap[data-id="flash-1"]').waitFor()
    await shoot(page,'新版首页')
    assert(await page.locator('.work-img').first().evaluate(img=>img.naturalWidth>100))
    for(const [label,id] of [['日系清透','breeze-1'],['银黑 Y2K','mirror-1'],['韩系随拍','flash-1']]){
      await page.locator('.style-tab[data-style="'+label+'"]').click()
      await page.locator('.work-tap[data-id="'+id+'"]').waitFor()
      await shoot(page,label)
    }
    await page.locator('.more-tab').click()
    await shoot(page,'筛选面板')
    await page.locator('.style-chip[data-val="年度"]').click()
    await page.locator('.num-chip[data-n="81"]').click()
    await page.locator('.drawer-footer .accent').click()
    await page.locator('.work-tap[data-id="classic"]').click()
    await page.locator('.editor .stage-loading').waitFor({state:'hidden'})
    await page.locator('.tool-tab[data-tool="type"]').click()
    await shoot(page,'年号编辑')
    await page.locator('.editor .editbar .iconbtn').first().click()
    await page.locator('.home:visible').waitFor()
    await page.locator('.match-note .link').click()
    await page.locator('.work-tap[data-id="flash-1"]').click()
    await page.locator('.editor .stage-loading').waitFor({state:'hidden'})
    await page.locator('.tool-tab[data-tool="type"]').click()
    await shoot(page,'直闪编辑')
    await page.locator('.tool-tab[data-tool="layout"]').click()
    await page.locator('.version[data-n="4"]').click()
    await page.locator('.editor .stage-loading').waitFor({state:'hidden'})
    await shoot(page,'切换版式')
    await page.locator('.tool-tab[data-tool="photos"]').click()
    const clicked=page.waitForEvent('filechooser')
    await page.locator('.edit-footer .btn').click()
    const {width}=await sharp('../winter.webp').metadata(),step=width/4
    const demo=await Promise.all([5,7,4,8].map(async i=>({
      name:'demo-'+i+'.jpg',mimeType:'image/jpeg',
      buffer:await sharp('../winter.webp').extract({left:Math.round(i%4*step)+5,top:Math.round(Math.floor(i/4)*step)+5,width:Math.floor(step)-10,height:Math.floor(step)-10}).jpeg({quality:92}).toBuffer()
    })))
    await (await clicked).setFiles(demo)
    await page.locator('.photo-thumb').last().waitFor()
    await page.locator('.editor .stage-loading').waitFor({state:'hidden'})
    await page.waitForTimeout(360)
    const cdp=await ctx.newCDPSession(page)
    const r=await page.locator('.picture-canvas').boundingBox()
    const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x:r.x+r.width*x,y:r.y+r.height*y,id:1}]:[]})
    await touch('touchStart',.72,.24)
    await page.locator('.lift-photo').waitFor()
    await touch('touchMove',.73,.76)
    await page.locator('.swap-target').waitFor()
    await shoot(page,'手机拖动换位')
    await touch('touchEnd')
    await page.locator('.undo-swap').waitFor()
    assert.deepEqual(await page.locator('.photo-thumb').evaluateAll(els=>els.map(el=>Number(el.dataset.uid))),[1,4,3,2])
    await page.locator('.edit-footer .btn').click()
    await page.locator('.proof').first().waitFor()
    await page.locator('.check-post').click()
    assert.equal(await page.locator('.mock-img').count(),4)
    await page.locator('.night-toggle').click()
    await page.locator('.post-preview.night').waitFor()
    await shoot(page,'发圈预览')
    await page.locator('.post-preview .iconbtn').click()
    const transfer=page.waitForEvent('download')
    await page.locator('.save-zone .btn').click()
    const result=await transfer
    const files=unzipSync(fs.readFileSync(await result.path()))
    const names=Object.keys(files)
    assert.equal(names.length,4)
    for(const [i,name] of names.entries()){
      assert(name.endsWith('-0'+(i+1)+'.jpg'))
      const im=await loadImage(files[name]);assert.equal(im.width,1080);assert.equal(im.height,1080)
    }
    if(!address){
      const desktop=await browser.newPage({viewport:{width:1440,height:975},deviceScaleFactor:1.5})
      await desktop.goto(url);await shoot(desktop,'新版桌面')
      await desktop.close()
    }
    assert.deepEqual(failures,[])
    console.log('PASS',address||'local','styles, filter, editing, upload and ZIP, no unexpected requests')
  }catch(e){console.log(failures.slice(0,6));throw e}
  finally{await ctx.close()}
}).catch(e=>{console.error(e);process.exitCode=1})
