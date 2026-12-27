'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {createCanvas}=require('@napi-rs/canvas')
const local=require('./local')
local(async(browser,url)=>{
  const root=process.argv[2]||new URL('../',url).href
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  page.setDefaultTimeout(24000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
  try{
    await page.goto(root+'#clean',{waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>document.querySelector('#caption')?.textContent.includes('示例照片'))
    assert.equal(await page.locator('#picker .card').count(),52)
    assert.equal(await page.locator('#notice').innerText(),'')
    if(process.env.MAKE_GALLERY==='yes'&&!process.argv[2]){
      const encoded=await page.evaluate(()=>{
        const picks=['diary','blue','film','classic','instant','calendar','clean','ccd','book',
          'travel','birthday','split','forest','heart','motion','player','coffee','flower']
        const canvas=document.createElement('canvas')
        canvas.width=1260;canvas.height=6*459+24
        const c=canvas.getContext('2d')
        c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height)
        for(let i=0;i<picks.length;i++){
          const btn=document.querySelector('#picker [data-template="'+picks[i]+'"]')
          const x=i%3*412+28,y=Math.floor(i/3)*459+24
          const name=btn.querySelector('.desc').firstChild.textContent,n=btn.querySelector('small').textContent
          c.drawImage(btn.querySelector('canvas'),x,y,380,380)
          c.fillStyle='#171719';c.textAlign='left';c.font='700 27px "Microsoft YaHei",sans-serif'
          c.fillText(name,x+1,y+419)
          c.fillStyle='#75767c';c.textAlign='right';c.font='23px "Microsoft YaHei",sans-serif'
          c.fillText(n,x+377,y+419)
        }
        return canvas.toDataURL('image/jpeg',.9).split(',')[1]
      })
      fs.writeFileSync('../templates.jpg',Buffer.from(encoded,'base64'))
    }
    const files=Array.from({length:9},(_,i)=>{
      const c=createCanvas(200,200),ctx=c.getContext('2d')
      ctx.fillStyle='rgb('+(i*25)+',100,180)';ctx.fillRect(0,0,200,200)
      return {name:(i+1)+'.png',mimeType:'image/png',buffer:c.toBuffer('image/png')}
    })
    await page.locator('#files').setInputFiles(files)
    await page.locator('.slot[data-photo="8"]:enabled').waitFor()
    const cdp=await page.context().newCDPSession(page)
    const drag=async selector=>{
      const items=page.locator(selector)
      const p=async i=>{
        const box=await items.nth(i).boundingBox()
        return {x:box.x+box.width/2,y:box.y+box.height/2,id:1}
      }
      const a=await p(0),b=await p(8)
      const send=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]})
      await send('touchStart',a)
      await page.locator('.classic-carry').waitFor({timeout:2400})
      await send('touchMove',b)
      await page.locator('.drag-into').waitFor({timeout:2400})
      await send('touchEnd')
      await page.waitForTimeout(180)
    }
    const color=()=>page.locator('#grid canvas').first().evaluate(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[0])
    await page.locator('#grid').scrollIntoViewIfNeeded()
    assert.equal(await color(),0)
    await drag('.slot')
    assert.equal(await color(),200)
    await page.locator('#manage').tap()
    await drag('#tray button')
    assert.equal(await color(),0)
    assert.deepEqual(errors,[])
    console.log('PASS classic, 52 covers, touch swaps on grid and library',root)
  }catch(e){console.log(errors);throw e}
  finally{await page.close()}
}).catch(e=>{console.error(e);process.exitCode=1})
