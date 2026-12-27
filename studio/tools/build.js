'use strict'
const fs=require('node:fs')
const path=require('node:path')
const {parseDocument}=require('htmlparser2')
const esbuild=require('esbuild')
const read=file=>fs.readFileSync(file,'utf8')
const write=(file,str)=>fs.writeFileSync(file,str.trimEnd()+'\n')
const pages=['home','editor','output']

// Compile the small WXML subset this project uses into static JS. All
// expressions come from the checked-in templates. No run-time eval.
function compile(source){
  const roots=new Set()
  let key=0
  const expr=raw=>{
    const cleaned=raw.replace(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g,' ')
    for(const match of cleaned.matchAll(/(?<![.\w])([A-Za-z_$][\w$]*)/g)){
      if(!['true','false','null','undefined'].includes(match[1]))roots.add(match[1])
    }
    return '('+raw+')'
  }
  function value(s){
    const parts=[]
    let cursor=0
    for(const match of s.matchAll(/{{([^}]+)}}/g)){
      if(match.index>cursor)parts.push(JSON.stringify(s.slice(cursor,match.index)))
      parts.push(expr(match[1]))
      cursor=match.index+match[0].length
    }
    if(cursor<s.length||!parts.length)parts.push(JSON.stringify(s.slice(cursor)))
    return parts.length===1?parts[0]:'['+parts.join(',')+'].join("")'
  }
  function visit(node){
    if(node.type==='text'){
      return node.data.trim()?'String('+value(node.data)+')':''
    }
    if(node.type!=='tag')return ''
    const a=node.attribs, k=String(++key), tag=node.name
    const item=a['wx:for-item']||'item', i=a['wx:for-index']||'index'
    const attrs=[]
    for(const [name,v] of Object.entries(a)){
      if(!name.startsWith('wx:'))attrs.push(JSON.stringify(name)+':'+value(v))
      else if(!['wx:key','wx:if','wx:for','wx:for-item','wx:for-index'].includes(name))throw Error(name)
    }
    const children=node.children.map(visit).filter(Boolean).join(',')
    let id=JSON.stringify(k)
    if(a['wx:for']){
      const field=a['wx:key']==='*this'?item:(a['wx:key']?item+'.'+a['wx:key']:i)
      id+='+"_"+'+field
    }
    let out='h('+JSON.stringify(tag)+','+id+',{'+attrs.join(',')+'},['+children+'])'
    if(a['wx:if'])out='('+value(a['wx:if'])+'?'+out+':null)'
    if(a['wx:for'])out='('+value(a['wx:for'])+'||[]).map(('+item+','+i+')=>'+out+')'
    return out
  }
  const nodes=parseDocument(source,{xmlMode:true}).children
  const body=nodes.map(visit).filter(Boolean)
  if(body.length!==1)throw Error('Page must have a single root view')
  return '(data,h)=>{const {'+[...roots].join(',')+'}=data;return '+body[0]+'}'
}
function styles(s){
  return s.replace(/(^|[{},\s])page(?=\s*[{,])/g,'$1body')
    .replace(/(^|[^.\w-])(view|image|scroll-view|text)(?=[,\s.:>\[{+]|$)/g,(all,prev,tag)=>prev+({view:'div',image:'img','scroll-view':'div',text:'span'}[tag]))
    .replace(/(-?[\d.]+)rpx/g,(_,n)=>(parseFloat(n)/100)+'rem')
}
async function main(){
  let css=styles(read('mini/app.wxss'))
  const imports=[],entries=[]
  for(const name of pages){
    const file='mini/'+(name==='home'?'pages/':'create/')+name+'/'+name
    imports.push('require("./'+file+'.js");')
    css+='\n'+styles(read(file+'.wxss'))
    entries.push(name+':{def:defs['+(entries.length)+'],render:'+compile(read(file+'.wxml'))+'}')
  }
  css+='\n'+read('web/site.css')
  const script='const defs=[];window.Page=def=>defs.push(def);\n'+imports.join('\n')+'\ndelete window.Page;require("./web/runtime")({'+entries.join(',')+'})'
  const assetDir='dist'
  fs.mkdirSync(assetDir,{recursive:true})
  const result=await esbuild.build({
    stdin:{contents:script,resolveDir:process.cwd(),sourcefile:'screens.js'},bundle:true,minify:true,write:false,
    target:['safari14','chrome90'],format:'iife',legalComments:'eof',
    nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean),
    plugins:[{
      name:'shared-screens',
      setup(build){build.onResolve({filter:/\/device$/},args=>({path:path.resolve('web/device.js')}))}
    }]
  })
  write(assetDir+'/studio.js',result.outputFiles[0].text)
  write(assetDir+'/studio.css',esbuild.transformSync(css,{loader:'css',minify:true,target:'safari14'}).code)
  console.log('Built',pages.join(', '))
}
main().catch(e=>{console.error(e);process.exitCode=1})
