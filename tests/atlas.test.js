import {atlas} from '../js/ui/atlas.js';
import {PROVINCES,CITIES} from '../js/data/world.js';
import {CITY_REGIONS} from '../js/engine/urban.js';
import test from 'node:test';
import assert from 'node:assert/strict';
const svg=atlas();
const shapes=[...svg.matchAll(/data-p="([^"]+)" points="([^"]+)"/g)].map(m=>m[2].split(' ').map(pair=>pair.split(',').map(Number)));
function inside(x,y,points){
 let hit=false;
 for(let i=0;i<points.length;i++){
 const [a,b]=points[i],[c,d]=points[(i+1)%points.length];
 if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit;
 }
 return hit;
}
test('all cities fall within exactly their administrative province',()=>{
 assert.equal(shapes.length,PROVINCES.length);
 CITIES.forEach(([name,x,y],i)=>assert.deepEqual(shapes.map((s,j)=>inside(x,y,s)?j:-1).filter(j=>j>=0),[CITY_REGIONS[i]],name));
});
test('all map targets have keyboard controls and labels',()=>{
 assert.equal([...svg.matchAll(/tabindex="0" role="button" aria-label=/g)].length,CITIES.length+PROVINCES.length);
});
