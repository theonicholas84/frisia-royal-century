import test from 'node:test';
import assert from 'node:assert/strict';
import {newState,endMonth} from '../js/engine/game.js';
import {MODES,mapValues,mapColor} from '../js/engine/mapModes.js';
test('all map modes return five finite regional values on new and advanced saves',()=>{let s=newState();for(let i=0;i<2;i++){for(const mode of MODES){const v=mapValues(s,mode);assert.equal(v.length,5);assert.ok(v.every(x=>Number.isFinite(x.value)&&x.label));}s=endMonth(s,s.turn);}});
test('map colors distinguish zero and maximum',()=>{assert.notEqual(mapColor(0,100),mapColor(100,100));});
