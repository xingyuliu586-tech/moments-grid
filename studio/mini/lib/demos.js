'use strict'
// Separate demo art direction from the layouts so none of these ids enter a user's export.
const annual=[
  [62,65,68,64,71,66,63,72,74],
  [16,19,22,24,25,26,28,27,29],
  [2,0,11,5,15,10,4,8,7],
  [39,55,51,57,56,35,73,76,94],
  [96,101,109,103,106,102,99,97,104],
  [36,37,44,53,40,43,45,17,38],
  [110,112,111,14,18,23,60,48,49],
  [78,79,84,90,82,80,87,88,92],
  [30,31,33,34,47,32,58,46,54]
]
function seasonFrames(out){
  const seasons=[[16,19,49,36,22],[2,10,15,0,78],[18,23,60,48,35],[33,34,30,31,47]]
  if(out===1)return seasons.map(row=>row[0])
  const picks=[]
  for(let p=0;p<out;p++){
    const row=seasons[Math.floor(p*4/out)]
    picks.push(row.shift())
    if(p%2)picks.push(row.shift())
  }
  return picks
}
module.exports=function curate(items){
  const whole=annual.reduce((flat,group)=>flat.concat(group),[])
  const choices={
    annual:[37,17,0,111,55,60,33,56,30],
    calendar:[33,47,16,49,26,112,0,11,60,18,35,30],
    confetti:[110,112,111,56,16,0,36,17,65,37,22,2],
    plug:[35,51,60,11,23,14,2,49,71,107,100,103],
    daybook:[17,66,40,39,56,44,9,73,37],
    paper:[24,26,111,60,23,36,58,31,49,19],
    summit:[136,28,135,27,26,29,6,22,24,25,13,111,23,18],
    flora:[26,25,28,22,24,6,27,29,19,23,129,130,131,134],
    still:[11,13,5,14,15,51,57,33,30,31,4],
    together:[60,14,48,0,111,10,17,23,56,112],
    stampbook:[111,5,110,53,7,50,35,2,49,43,54],
    night:[137,30,31,139,138,32,33,144,34,141,143,47,142,58,35,46,140,45],
    travel:[28,27,133,135,24,6,22,26,130,25,132,134,29,129,23,13,131,18],
    forest:[129,26,131,22,25,130,134,27,132,133,6,29],
    ceramic:[153,154,155,156,157,158,160,25,50],
    blue:[78,79,84,90,82,80,87,85,91,93,89,81,86,88,92,83,2,15,8,14,11,10,0,4,5,21,61],
    film:[82,81,79,85,87,88,90,80,83,78,86,92,89,91,93,84,0,14,4,15,5,2,10,11,21,13,61],
    letter:[2,5,4,0,15,21,10,11,16,9,3,12,6,79,85,87,81,82,92,91,86,61],
    lucky:[47,46,53,54,42,37,44,49,30],
    coffee:[113,114,115,116,117,118,119,120,121,122,123,124],
    bakery:[122,125,127,128,43,126,44,115,8,38,116,66,114,58,3,119,121,124],
    flower:[19,36,16,49,110,37,10,90,22,131,158,25,26,129,61,130,6,24],
    original:[2,10,11,0,5,15,8,14,61],
    paws:[45,40,7,1,20,75,146,150,149,147,151,152],
    petid:[145,75,147,150,40,7,20,148,45],
    snow:[33,30,34,137,32,138,139,141,140,31,143,58,144,142,47],
    moon:[159,160,157,48,50,153,49,46,158],
    taste:[42,44,127,41,38,58,8,59,12,125,126,122,43,128],
    live:[52,54,96,101,109,102,99],
    bw:[57,56,55,51,35,39,17,73],
    ccd:[62,26,17,36,111,65,56,37]
  }
  let variant=0
  const unique=sequence=>Array.from(new Set(sequence))
  for(const t of items){
    if(t.family==='quarter'){t.theme=seasonFrames(t.out);continue}
    if(t.family==='classic'||t.family==='book'){t.theme=whole;continue}
    if(t.group==='切图')continue
    if(choices[t.family])t.theme=choices[t.family]
    else if(t.group==='日系清透')t.theme=unique(t.theme.concat([2,11,0,5,15,61,14,9,4,10,3,12,8,16,19,22,27,26,131,130,28,21,128,17,111,134,7,1,79]))
    else if(t.group==='韩系随拍')t.theme=unique(t.theme.concat([37,39,17,36,56,35,51,38,45,44,53,114,127,111,128,47,20,23,40,49,55,120]))
    else if(t.group==='银黑 Y2K')t.theme=unique(t.theme.concat([51,56,39,35,17,55,57,52,54,73,77,37]))
    else if(t.group==='拼图'&&t.out===1){
      // Keep the same story together within one layout, change the lead frame on the next.
      const group=annual[variant%annual.length],s=Math.floor(variant/annual.length)%group.length
      t.theme=group.slice(s).concat(group.slice(0,s))
      variant++
    }
    if(t.count>t.theme.length||new Set(t.theme.slice(0,t.count)).size<t.count){
      t.theme=unique(t.theme.concat(whole))
    }
  }
}
