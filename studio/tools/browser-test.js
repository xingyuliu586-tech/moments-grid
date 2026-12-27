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
local(async(browser,url)=>{
  const only=process.env.CHECK
  if(!only||only==='first')await firstPass(browser,url)
  if(!only||only==='sets')await sets(browser,url)
  if(!only||only==='browse')await browse(browser,url)
  assert.deepEqual(errors,[])
}).catch(e=>{console.error(e);process.exitCode=1})
