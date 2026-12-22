import test from 'node:test'
import assert from 'node:assert/strict'
import {free,route} from '../src/path.js'

const p=(x,z)=>({x,z})
const box=(x,z,w,d)=>({x,z,w,d})
const square=box(0,0,2,2)
const length=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)

// Sample the returned walk, independently of the router's segment test.
function walk(start,target,blocks) {
  const path=route(start,target,blocks)
  let prev=start
  for (const next of path) {
    assert.ok(length(prev,next)>1e-9,'zero-length leg')
    for (let i=0;i<=256;i++) {
      const t=i/256
      const q=p(prev.x*(1-t)+next.x*t,prev.z*(1-t)+next.z*t)
      assert.ok(free(q,blocks),'walk crosses a blocked point at '+JSON.stringify(q))
    }
    prev=next
  }
  return path
}

test('uses full box widths and includes exact roof and object edges',()=>{
  assert.equal(free(p(8.12,-5.84),[]),true)
  assert.equal(free(p(-8.121,0),[]),false)
  assert.equal(free(p(0,5.841),[]),false)
  assert.equal(free(p(1,0),[square]),true)
  assert.equal(free(p(0,-.9999),[square]),false)
  assert.deepEqual(route(p(0,0),p(0,0),[]),[])
  assert.deepEqual(route(p(0,0),p(8.3,-6),[]),[p(8.12,-5.84)])
})

test('a grazing segment needs no extra waypoints',()=>{
  assert.deepEqual(walk(p(-2,0),p(0,-2),[square]),[p(0,-2)])
  assert.deepEqual(walk(p(-4,-1),p(4,-1),[square]),[p(4,-1)])
  assert.ok(walk(p(-2,0),p(.001,-2),[square]).length>1)
})

test('finds the shortest corner route and omits the start',()=>{
  const start=p(-3,0), goal=p(3,0)
  const path=walk(start,goal,[square])
  assert.equal(path.length,3)
  assert.deepEqual(path.at(-1),goal)
  const total=path.reduce((n,q,i)=>n+length(i?path[i-1]:start,q),0)
  assert.ok(Math.abs(total-(2*Math.sqrt(5)+2))<1e-8)
})

test('approaches a blocked center from the nearest convenient edge',()=>{
  for (const [x,z] of [[0,1],[0,-1],[1,0],[-1,0]]) {
    assert.deepEqual(walk(p(5*x,5*z),p(0,0),[square]),[p(x,z)])
  }
  assert.deepEqual(route(p(-1,0),p(0,0),[square]),[])
})

test('handles overlapping footprints and follows a shared boundary',()=>{
  const cross=[box(0,0,8,2),box(0,0,2,8)]
  assert.deepEqual(walk(p(-4,-4),p(0,0),cross),[p(-1,-1)])
  const touching=[box(-1,0,2,3),box(1,0,2,3)]
  assert.deepEqual(walk(p(0,-4),p(0,4),touching),[p(0,4)])
})

test('chooses a reachable point even if the exact goal is free across a wall',()=>{
  const wall=[box(0,0,2,14)]
  assert.deepEqual(walk(p(-3,1),p(4,2),wall),[p(-1,2)])
  assert.deepEqual(walk(p(-3,1),p(.99,3),wall),[p(-1,3)])
})

test('can recover from shifted furniture and stop when there is no walkable area',()=>{
  assert.deepEqual(route(p(.8,0),p(3,0),[square]),[p(1,0),p(3,0)])
  assert.deepEqual(route(p(-9,0),p(-7,0),[]),[p(-8.12,0),p(-7,0)])
  assert.deepEqual(route(p(0,0),p(1,1),[box(0,0,20,20)]),[])
})

test('all six beds and the studio are reachable from either side of the roof',()=>{
  const beds=[-.65,2.05].flatMap(z=>[1.45,4.05,6.65].map(x=>box(x,z,2.48,2.37)))
  const studio=box(-5.6,-4,5.9,4.3)
  const blocks=[...beds,studio]
  for (const from of [p(-1,.9),p(8,-4),p(1,4.3),p(-7,4)]) {
    for (const target of blocks) {
      const last=walk(from,target,blocks).at(-1)
      assert.ok(Math.abs(length(last,target)-target.d/2)<1e-8)
    }
  }
  // A 0.12-wide aisle between two columns should not be rounded away.
  assert.deepEqual(walk(p(2.75,-3),p(2.75,4),blocks),[p(2.75,4)])
})
