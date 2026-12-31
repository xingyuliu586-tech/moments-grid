'use strict'
const D=require('../../lib/device')
const B=require('../../lib/board')
const S=require('../../lib/session')
const two=n=>(n<10?'0':'')+n

Page({
  data:{
    web:false,nav:'',busy:'',mode:'tiles',out:1,name:'',quality:'standard',tip:'',
    cols:3,files:[],problem:'',working:false,progress:0,size:'',saved:0,complete:false,empty:false,
    reduced:false,sheet:false,night:false
  },
  onLoad(){
    this.job=S.job
    this.cache={}
    this.token=0
    this.saved={}
    const sys=D.system()
    this.setData({nav:sys.nav,web:D.web,reduced:!!D.get('moment-reduced')})
    if(!this.job){this.setData({empty:true});return}
    const {t,grid,tile}=this.job
    if(Number.isInteger(tile)){
      this.setData({out:1,cols:1,name:t.name+' · 第 '+(tile+1)+' 格',mode:'single',tileNo:tile+1})
    }else this.setData({out:t.out,cols:grid.cols,name:t.name,mode:t.out===1?'full':'tiles'})
  },
  async onReady(){
    if(!this.job)return
    try{
      this.canvas=await D.getCanvas(this,'exporter')
      this.run()
    }catch(e){this.setData({problem:e.message})}
  },
  onUnload(){
    this.closed=true;this.token++
    if(this.canvas){this.canvas.width=1;this.canvas.height=1}
    const paths=[]
    for(const key of Object.keys(this.cache))for(const item of this.cache[key])paths.push(item.path)
    if(D.web)setTimeout(()=>paths.forEach(D.release),1200)
    this.cache={}
    this.job=null
  },
  back(){if(!this.data.busy)D.back()},
  home(){if(!this.data.busy)D.home()},
  showSheet(){this.setData({sheet:true})},
  closeSheet(){this.setData({sheet:false})},
  toggleNight(){this.setData({night:!this.data.night})},
  noop(){},
  resizeMode(e){
    if(this.data.working||this.data.busy)return
    const {key,id}=e.currentTarget.dataset
    if(this.data[key]===id)return
    this.setData({[key]:id})
    this.run()
  },
  key(){return this.data.mode+'-'+this.data.quality},
  resolution(){
    const {t,grid}=this.job, high=this.data.quality==='hd'
    if(this.data.mode!=='full')return {width:high?2160:1080,height:high?2160:1080}
    const long=t.out===1?(t.height===960?(high?2880:1920):(high?2160:1440)):(high?3240:2160)
    return B.outputSize(grid,long)
  },
  finish(files){
    const saved=(this.saved[this.key()]||[]).length
    const used=files.reduce((all,f)=>all.concat(f.previews||[]),[])
    const nums=Array.from(new Set(used)).sort((a,b)=>a-b)
    const tip=nums.length?'第 '+nums.slice(0,4).join('、')+(nums.length>4?' 等 '+nums.length:'')+' 张原图暂时读不到，已用预览图生成。可直接保存，或返回编辑替换原图以提高清晰度。':''
    this.setData({working:false,completed:files.length,files,progress:100,saved,complete:saved===files.length,problem:'',tip})
  },
  async run(){
    if(!this.canvas||this.closed||!this.job||this.data.working)return
    const {grid,layout,t,photos,year,options}=this.job
    const tileMode=this.data.mode==='tiles', key=this.key(), canvas=this.canvas
    const length=tileMode?t.out:1,size=this.resolution()
    const {width,height}=size
    this.setData({completed:0,expected:length,files:[],problem:'',tip:'',size:width+' × '+height+' px',progress:0,working:true,complete:false,saved:0,
      frame:'padding-bottom:'+(100*height/width).toFixed(3)+'%'})
    if(this.cache[key]){this.finish(this.cache[key]);return}
    const token=++this.token
    const forms=[]
    const fallback=new Map()
    let previews
    const load=async pic=>{
      if(this.closed||this.token!==token)throw new Error('已停止')
      if(!fallback.has(pic)){
        try{return await D.image(canvas,pic.path)}catch(e){
          if(this.closed||this.token!==token)throw e
        }
        let preview=pic.thumb
        if(!preview&&pic.small&&pic.small!==pic.path){
          try{preview=await D.image(canvas,pic.small)}catch(e){/* identify the exact photo below */}
        }
        if(!preview)throw new Error('第 '+(photos.indexOf(pic)+1)+' 张照片读取失败。请返回编辑，选中这张照片，点「替换」重新选择。')
        fallback.set(pic,preview)
      }
      previews.add(photos.indexOf(pic)+1)
      return fallback.get(pic)
    }
    try{
      canvas.width=width;canvas.height=height
      for(let i=0;i<length;i++){
        previews=new Set()
        const panel=tileMode?i:this.data.mode==='single'?this.job.tile:undefined
        await B.print(canvas,layout,photos,grid,options,load,panel)
        if(this.closed||this.token!==token)break
        const path=await D.snapshot(canvas)
        const no=two((panel==null?i:panel)+1)
        forms.push({i,path,no,previews:Array.from(previews),name:'moment-'+year+'-'+(panel==null?'full':no)+'.jpg'})
        if(this.closed||this.token!==token)break
        this.setData({completed:i+1,progress:Math.round((i+1)*100/length)})
      }
      if(this.closed||this.token!==token){forms.forEach(f=>D.release(f.path));return}
      this.cache[key]=forms
      this.finish(forms)
    }catch(e){
      forms.forEach(f=>D.release(f.path))
      if(!this.closed)this.setData({working:false,problem:e.message||'生成失败，试试标准清晰度或换一张照片'})
    }finally{
      if(!this.closed){canvas.width=1;canvas.height=1}
    }
  },
  preview(e){
    if(this.data.files.length)D.preview(this.data.files.map(f=>f.path),Number(e.currentTarget.dataset.i))
  },
  record(i){
    const key=this.key(), saved=this.saved[key]||(this.saved[key]=[])
    if(!saved.includes(i))saved.push(i)
    const complete=saved.length===this.data.files.length
    this.setData({saved:saved.length,complete})
  },
  async saveOne(e){
    const i=Number(e.currentTarget.dataset.i)||0,file=this.data.files[i]
    if(!file||this.data.busy)return
    try{
      if(await D.save(file.path,file.name)){
        this.record(i)
        D.toast(D.web?'已发起下载':'已保存到相册')
      }
    }catch(err){D.toast(err.message||'保存失败，可点大图长按保存')}
  },
  async saveAll(){
    if(this.data.working||this.data.busy||!this.data.files.length)return
    const files=this.data.files
    if(files.length===1){await this.saveOne({currentTarget:{dataset:{i:0}}});return}
    try{
      if(D.web){
        this.setData({busy:'正在打包 '+files.length+' 张图片'})
        await D.zip(files,'moments-'+this.job.year+'-'+files.length+'.zip')
        for(let i=0;i<files.length;i++)this.record(i)
        D.toast('已发起下载，解压后按编号选择')
      }else{
        const seen=this.data.complete?[]:(this.saved[this.key()]||[]).slice()
        for(let i=files.length-1;i>=0;i--){
          if(seen.includes(i))continue
          this.setData({busy:'正在保存 '+(files.length-i)+' / '+files.length})
          if(!await D.save(files[i].path,files[i].name))return
          this.record(i)
        }
        D.toast('已保存 '+files.length+' 张到相册')
      }
    }catch(e){D.toast(e.message||'保存未完成，可逐张保存')}
    finally{if(!this.closed)this.setData({busy:''})}
  },
  retry(){if(this.canvas)this.run();else this.onReady()},
  onShareAppMessage(){return {title:'片刻拼图 · 做一组专属朋友圈',path:'/pages/home/home'}}
})
