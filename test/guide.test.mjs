import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readGuide,filterGuide,BYTE_LIMIT} from '../assistant/model.mjs';
const sample=readFileSync(new URL('../assistant/sample.json',import.meta.url),'utf8');
test('real SDK fixture joins every citation to the selected snapshot',()=>{const g=readGuide(sample);assert.equal(g.sources.length,3);assert.equal(g.repos[0].indexed,3);for(const s of g.sources)assert.equal(s.commit,g.repos[0].commit)});
test('filters by source, feature, or exact repository without inventing features',()=>{const g=readGuide(sample);assert.equal(filterGuide(g.sources,'reschedule calendar').length,1);assert.equal(filterGuide(g.sources,'harbour-demo').length,3);assert.equal(filterGuide(g.sources,'send payment').length,0)});
test('empty source results are accepted without interpreting as no feature',()=>{const o=JSON.parse(sample);o.sources=[];assert.deepEqual(readGuide(JSON.stringify(o)).sources,[])});
test('refuses another repo, mismatched source revisions, traversal, controls and invalid lines',()=>{
for(const patch of [{repo:'elsewhere'},{commit:'0'.repeat(40)},{line:0},{endLine:-1},{path:'../private'},{excerpt:'bad\u202ename'}]){const o=JSON.parse(sample);Object.assign(o.sources[0],patch);assert.throws(()=>readGuide(JSON.stringify(o)))}
});
test('refuses huge or non-JSON input and duplicate contexts',()=>{assert.throws(()=>readGuide(' '.repeat(BYTE_LIMIT+1)));assert.throws(()=>readGuide('{'));const o=JSON.parse(sample);o.repos.push(o.repos[0]);assert.throws(()=>readGuide(JSON.stringify(o)))});
test('does not pass through arbitrary fields',()=>{const o=JSON.parse(sample);o.sources[0].url='https://invalid.invalid';assert.equal(readGuide(JSON.stringify(o)).sources[0].url,undefined)});
