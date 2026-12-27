'use strict'
// The grid used for each sheet is 4×4 except for the single panorama.
// Photo ids are stable across templates even if the files are rearranged.
const sources=['../samples.webp','tools/city.webp','../coast.webp','tools/seoul.webp',
  'tools/tokyo.webp','tools/chrome.webp','../seasons.webp','../winter.webp',
  'tools/cafe.webp','tools/forest.webp','tools/pets.webp']
const count=(sources.length-1)*16+1
const ranges=[
  {first:0,sheet:0},{first:16,sheet:6},{first:32,sheet:7},{first:48,sheet:1},
  {first:61,sheet:2},{first:62,sheet:3},{first:78,sheet:4},{first:94,sheet:5},
  {first:110,sheet:1,offset:13},{first:113,sheet:8},{first:129,sheet:9},{first:145,sheet:10}
]
function position(id){
  if(!Number.isInteger(id)||id<0||id>=count)throw new Error('Unknown sample '+id)
  let i=ranges.length-1
  while(i>0&&id<ranges[i].first)i--
  const r=ranges[i]
  return {sheet:r.sheet,n:r.sheet===2?1:4,j:id-r.first+(r.offset||0)}
}
function sheet(id){return position(id).sheet}
module.exports={sources,position,sheet,count}
