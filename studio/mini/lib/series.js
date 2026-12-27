'use strict'

// A series is a set of art-directed photo pages. The cover and the follow-up
// pages change roles, margins, photo counts and ornaments within the set.
module.exports=function register(api){
  const {list,themes}=api
  Object.assign(themes,{
    city:[37,39,44,57,55,56,43,51,41,50,38,52,46,45,54,59,40,36,53,49,60,42,58,47,48],
    mediterranean:[61,2,5,0,11,41,4,15,21,16,59,9,10,12,17],
    petals:[36,37,49,38,9,14,3,60,16,40,45,41,2,8],
    teatime:[43,8,44,58,42,41,38,59,19,12,3,18,39,56],
    urban:[55,57,39,51,44,37,56,43,11,35,17,54,32],
    stage:[52,54,51,37,55,35,56,57,53,17,31],
    winter:[33,30,34,47,32,58,18,27,6,40,31,53],
    party:[53,37,54,38,41,36,3,17,52,40,45,9],
    vermilion:[47,46,37,48,42,50,49,58,54,55,39],
    bamboo:[50,48,58,49,22,46,26,47,42,25,27,34],
    pets:[45,40,20,7,1,40,45,7,20,1],
    slow:[60,14,24,9,2,8,41,37,28,22,18,33],
    lemon:[41,59,12,21,2,15,9,0,61,10,42,5,38],
    ink:[57,56,51,37,43,32,35,52,39,55],
    roadtrip:[4,2,15,0,5,11,61,17,21,10,41,31,32],
    hills:[27,28,31,6,60,22,24,25,29,13,34,26,14,32]
  })
  const add=(family,name,group,caption,palette,draw,options={})=>{
    for(const out of options.sizes||[1,4,9,3,6,2,5,7,8]){
      const height=out===1?(options.height||960):720
      const theme=themes[palette]
      list.push({id:family+'-'+out,family,name,group,out,caption,height,theme,exact:!!options.exact,keywords:options.keywords||'',
        create(f,p,year,title){
          const main=(hint='封面标题')=>f.txt('main',title,hint)
          const text=(value,hint='小字',key='note')=>f.txt(key,value,hint)
          const pic=(x,y,w,h,styles)=>f.pic(x,y,w,h,styles)
          draw({f,p,year,title,main,text,pic,h:height,n:out,first:p===0,last:p===out-1,num:api.two(p+1),art:fn=>f.art(fn)})
        }
      })
    }
  }
  require('./moods')(api,add)
  require('./special')(api,add)
  themes.pets=[75,40,45,20,7,1,75,45,40]
  themes.hills=[79,85,92,27,28,31,6,60,22,24,25,29,13,34]
  themes.party=[53,65,66,77,70,54,69,97,103,41,36,3,17,52]
  require('./journey')(api,add)
  require('./everyday')(api,add)
  require('./keepsakes')(api,add)
  require('./shapes')(api)
}
