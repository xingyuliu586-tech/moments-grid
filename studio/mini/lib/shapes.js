'use strict'

// Contact sheets, asymmetric layouts, and panorama slicing. These have no
// words or extra decoration, so work equally well for many different subjects.
module.exports=function shapes({list,themes}){
  function put(id,name,create,options={}){
    list.push({id,name,family:options.family||id,caption:'',group:options.group||'拼图',
      theme:themes[options.palette||'city'],height:options.height||720,out:options.out||1,
      keywords:options.keywords||'极简 组合 拼接 无字',create})
  }
  const numbers='零一二三四五六七八九'
  for(const n of [2,3,4,6]){
    const cols=n===2||n===4?2:3, rows=n/cols
    put('cut-'+n,'一图'+numbers[n]+'切',(f,p)=>{
      f.pic(0,0,720,720,{slice:{i:p,cols,rows},repeat:p>0})
    },{family:'cut',group:'切图',out:n,keywords:'一张照片 全景 切割 横图 连屏 跨格'})
    list[list.length-1].theme=[61]
  }
  for(const out of [1,2,3,4,5,6,7,8,9]){
    put('original-'+out,out===1?'全幅方片':'满格方阵',f=>f.pic(0,0,720,720),
      {out,family:'original',palette:'mediterranean',keywords:'无缝 自由裁剪 正方形 无边框 大图'})
    if(out>1&&out!==9){
      put('rim-'+out,'白边方片',f=>{f.bg='#fff';f.pic(30,30,660,660)},{out,family:'rim',palette:'slow'})
    }
    if(out>1){
      put('duo-'+out,'上下双联',(f,p)=>{
        const a= p%3===1?420:352
        f.bg='#fff';f.pic(0,0,720,a);f.pic(0,a+12,720,708-a)
      },{out,family:'duo',palette:'hills',keywords:'双拼 电影感 对比 横向'})
      put('mosaic-'+out,'四格小集',(f,p)=>{
        f.bg='#fff'
        const a=p%2===0?354:436
        for(let i=0;i<4;i++)f.pic(i%2?366:0,i>1?a+12:0,354,i>1?708-a:a)
      },{out,family:'mosaic',palette:'petals',keywords:'四格 四图 碎片 组图'})
    }
  }
  // Each row describes a run of equal cells. Optional weights describe row
  // heights. Rotation applies to the geometry, not the source photographs.
  const runs=[
    ['上下对照',[1,1]],['主图在上',[1,1],[3,2]],['横向三联',[1,1,1]],['一主两副',[1,2],[3,2]],['双拼叠景',[2,1],[1,2]],
    ['三联一景',[1,3],[2,1]],['横向四帧',[1,1,1,1]],['二二方阵',[2,2]],['中间宽幅',[1,1,2],[1,2,1]],
    ['宽幅夹心',[2,1,2],[1,1.6,1]],['三下两上',[2,3],[1.5,1]],['四小一大',[1,4],[2.5,1]],['双幅三联',[3,3]],
    ['大小交错',[1,2,3],[1.6,1.2,1]],['一幅两排',[1,3,3],[2,1,1]],['列式画册',[2,3,2],[1.5,1,1.5]],
    ['双拼收尾',[3,3,2],[1,1,1.25]],['两侧留影',[3,2,3],[1,1.5,1]],['标准九格',[3,3,3]],['九图错落',[2,3,4],[1.8,1.3,1]],
    ['两排小幅',[4,2,4],[1,1.8,1]],['双层宽幅',[2,3,3,2],[1.4,1,1,1.4]],['十二图墙',[3,3,3,3]],['十六方阵',[4,4,4,4]],
    ['二十连拍',[4,4,4,4,4]],['二十五格',[5,5,5,5,5]],['三十六格',[6,6,6,6,6,6]],['六十四格',[8,8,8,8,8,8,8,8]],
    ['八十一格',[9,9,9,9,9,9,9,9,9]]
  ]
  const sideNames=['左右对照','主图在左','竖向三联','左大右双','左双右大','左一右三','竖向四帧','','纵向夹页','十字光影','双列五帧','左幅四帧','三排双列','纵向错落','一大六小','双列夹三','右侧双联','中间双幅','','阶梯九帧','左右四联','纵列拼贴','四列三排']
  runs.forEach(([name,rows,weights],i)=>{
    for(const side of (sideNames[i]?[0,1]:[0])){
      const palette=['city','roadtrip','slow','teatime','petals','hills'][i%6]
      const H=[6,10,13,14,19,22,24].includes(i)&&!side?960:720
      const total=rows.reduce((a,v)=>a+v,0)
      const gap=total>32?4:(total>12?7:12), border=gap*1.35
      put('run-'+i+'-'+side,side?sideNames[i]:name,f=>{
        f.bg='#fff'
        const width=side?H:720, height=side?720:H
        const unit=(height-2*border-(rows.length-1)*gap)/(weights?weights.reduce((a,v)=>a+v,0):rows.length)
        let y=border
        rows.forEach((n,j)=>{
          const w=(width-2*border-(n-1)*gap)/n, h=(weights?weights[j]:1)*unit
          for(let k=0;k<n;k++){
            const x=border+k*(w+gap)
            if(side)f.pic(y,x,h,w)
            else f.pic(x,y,w,h)
          }
          y+=h+gap
        })
      },{height:H,palette,keywords:total+'图 '+total+'张 拼接 白边 照片墙 '+(total>15?'年度总结':'')})
    }
  })
  for(const [key,title,shape] of [
    ['windmill','风车环绕',[[0,0,2,1],[2,0,1,2],[1,1,1,1],[0,1,1,2],[1,2,2,1]]],
    ['north','左上大图',[[0,0,2,2],[2,0,1,1],[2,1,1,1],[0,2,1,1],[1,2,1,1],[2,2,1,1]]],
    ['east','右上大图',[[0,0,1,1],[1,0,2,2],[0,1,1,1],[0,2,1,1],[1,2,1,1],[2,2,1,1]]],
    ['west','左下大图',[[0,0,1,1],[1,0,1,1],[2,0,1,1],[0,1,2,2],[2,1,1,1],[2,2,1,1]]],
    ['south','右下大图',[[0,0,1,1],[1,0,1,1],[2,0,1,1],[0,1,1,1],[1,1,2,2],[0,2,1,1]]],
    ['wide','上下错位',[[0,0,2,1],[2,0,1,1],[0,1,1,1],[1,1,1,1],[2,1,1,1],[0,2,1,1],[1,2,2,1]]],
    ['overlap','错层方片',[[0,0,1,2],[1,0,2,1],[1,1,1,1],[2,1,1,2],[0,2,2,1]]]
  ]){
    put(key,title,f=>{f.bg='#fff';shape.forEach(([x,y,w,h])=>f.pic(12+x*236,12+y*236,236*w-12,236*h-12))},{palette:'roadtrip'})
  }
  put('diagonal','对角拼接',f=>{
    f.bg='#fff';f.pic(0,0,716,716,{poly:[[0,0],[1,0],[0,1]]});f.pic(4,4,716,716,{poly:[[1,0],[1,1],[0,1]]})
  },{palette:'slow'})
  put('fan','扇面三联',f=>{
    f.bg='#fff'
    f.pic(0,0,342,720,{poly:[[0,0],[1,0],[.44,1],[0,1]]})
    f.pic(160,0,384,720,{poly:[[.5,0],[1,0],[.5,1],[0,1]]})
    f.pic(364,0,356,720,{poly:[[.54,0],[1,0],[1,1],[0,1]]})
  },{palette:'sea'})
  put('centerpiece','中心主图',f=>{
    f.bg='#fff'
    f.pic(186,186,348,348)
    for(let i=0;i<16;i++){
      const x=i%4,y=Math.floor(i/4)
      if(!x||!y||x===3||y===3)f.pic(8+x*178,8+y*178,170,170)
    }
  },{palette:'petals'})
}
