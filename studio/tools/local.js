'use strict'
const path=require('node:path')
const fs=require('node:fs')
const http=require('node:http')
const {chromium}=require('@playwright/test')

async function local(run){
  const root=path.resolve(__dirname,'../..')
  const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.zip':'application/zip'}
  const srv=http.createServer((req,res)=>{
    const url=decodeURIComponent(req.url.split('?')[0])
    const file=path.resolve(root,'.'+url+(url.endsWith('/')?'index.html':''))
    const contentType=mime[path.extname(file)]
    if(!contentType||!file.startsWith(root+path.sep)||!fs.existsSync(file)){
      res.writeHead(404);res.end();return
    }
    res.setHeader('Content-Type',contentType)
    fs.createReadStream(file).pipe(res)
  })
  await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve))
  let browser
  try{
    const executablePath=process.env.CHROME||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium'].find(fs.existsSync)
    browser=await chromium.launch({headless:true,executablePath})
    await run(browser,'http://127.0.0.1:'+srv.address().port+'/studio/')
  }finally{if(browser)await browser.close();await new Promise(r=>srv.close(r))}
}

if(require.main===module){
  local(async(browser,url)=>{
    for(const [width,height] of [[390,844],[1440,955]]){
      const page=await browser.newPage({viewport:{width,height},hasTouch:width<500,isMobile:width<500})
      page.on('pageerror',e=>console.error(e.message))
      page.on('console',e=>{if(e.type()==='error')console.error(e.text())})
      await page.goto(url)
      await page.waitForTimeout(980)
      await page.screenshot({path:path.join(process.argv[2],'home-'+width+'.png')})
      await page.close()
    }
  }).catch(e=>{console.error(e);process.exitCode=1})
}
module.exports=local
