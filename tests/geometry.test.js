import assert from 'node:assert/strict';
import { SHAPES, calculateShape } from '../assets/js/geometry.js';

const close=(actual,expected,tolerance=1e-8)=>assert.ok(Math.abs(actual-expected)<=tolerance,`Expected ${actual} to be close to ${expected}`);
const cases=[
  ['square',{side:5},'Area',25],
  ['rectangle',{length:8,width:5},'Area',40],
  ['triangle',{a:3,b:4,c:5},'Area',6],
  ['triangle',{a:2,b:2,c:2},'Area',Math.sqrt(3)],
  ['circle',{radius:2},'Area',Math.PI*4],
  ['semicircle',{radius:2},'Area',Math.PI*2],
  ['parallelogram',{base:7,side:5,height:4},'Area',28],
  ['rhombus',{side:5,d1:6,d2:8},'Area',24],
  ['trapezium',{a:8,b:5,side1:4,side2:5,height:3},'Area',19.5],
  ['kite',{d1:8,d2:6,sideA:Math.sqrt(18),sideB:Math.sqrt(34)},'Area',24],
  ['pentagon',{side:2},'Perimeter',10],
  ['hexagon',{side:2},'Perimeter',12],
  ['cube',{side:3},'Volume',27],
  ['cuboid',{length:2,width:3,height:4},'Volume',24],
  ['sphere',{radius:3},'Volume',4*Math.PI*27/3],
  ['hemisphere',{radius:3},'Volume',2*Math.PI*27/3],
  ['cylinder',{radius:2,height:5},'Volume',Math.PI*20],
  ['cone',{radius:3,height:4},'Slant height',5],
  ['square-pyramid',{side:2,height:3},'Volume',4],
  ['triangular-prism',{a:3,b:4,c:5,length:7},'Volume',42],
  ['triangular-pyramid',{side:2,height:3},'Volume',Math.sqrt(3)*4/4],
  ['tetrahedron',{side:2},'Total surface area',4*Math.sqrt(3)]
];
for(const [shape,values,label,expected] of cases){
  const result=calculateShape(shape,values);
  const metric=result.results.find(r=>r[0]===label);
  assert.ok(metric,`${shape}: missing ${label}`);
  close(metric[1],expected);
}
assert.equal(SHAPES['2d'].length,11);
assert.equal(SHAPES['3d'].length,10);
assert.throws(()=>calculateShape('triangle',{a:1,b:2,c:5}),/sum of any two sides/i);
assert.throws(()=>calculateShape('square',{side:0}),/positive number/i);
assert.throws(()=>calculateShape('rhombus',{side:2,d1:8,d2:8}),/side² must/i);
assert.throws(()=>calculateShape('trapezium',{a:8,b:5,side1:3,side2:3,height:3}),/do not form a valid trapezium/i);
assert.throws(()=>calculateShape('kite',{d1:8,d2:6,sideA:5,sideB:4}),/do not form a valid kite/i);
assert.throws(()=>calculateShape('parallelogram',{base:4,side:3,height:5}),/height cannot exceed/i);
console.log(`Geometry tests passed: ${cases.length} calculation cases, 21 shapes, and invalid-input checks.`);

for(const shape of Object.values(SHAPES).flat()){
  const dims = Object.fromEntries(shape.fields.map(([key,,sample])=>[key,sample]));
  const {results, explanations} = calculateShape(shape.id,dims);
  assert.equal(results.length,explanations.length);
  for(const {formula,metric} of explanations) assert.ok(formula.startsWith(metric[0]+' = '));
}
assert.equal(calculateShape('triangle',{a:2,b:2,c:2}).results[3][1],Math.sqrt(3));
