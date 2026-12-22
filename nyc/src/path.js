// Walk in the x/z plane. The supplied rectangles already include body clearance.
// Their edges are legal routes, even through an aisle narrower than a grid cell.
const standard = {X:8.12,Z:5.84}
const EPS = 1e-9
const clamp = (v, low, high) => Math.max(low, Math.min(v, high))
const inBounds = ({x,z},{X,Z}) => ({x:clamp(x,-X,X), z:clamp(z,-Z,Z)})
const distance = (a,b) => Math.hypot(a.x-b.x, a.z-b.z)

export function free({x,z}, blocks, bounds = blocks.bounds || standard) {
  const {X,Z}=bounds
  if (!(Math.abs(x) <= X && Math.abs(z) <= Z)) return false
  for (const b of blocks) {
    if (Math.abs(x-b.x) < b.w/2-EPS && Math.abs(z-b.z) < b.d/2-EPS) return false
  }
  return true
}

// Clip the segment parameter against both open axes. Touching a single
// corner has a zero-length overlap and can safely be traversed.
function visible(a,b,rects) {
  const x0=Math.min(a.x,b.x), x1=Math.max(a.x,b.x)
  const z0=Math.min(a.z,b.z), z1=Math.max(a.z,b.z)
  const dx=b.x-a.x, dz=b.z-a.z
  for (const r of rects) {
    if (x1 <= r.left+EPS || x0 >= r.right-EPS || z1 <= r.top+EPS || z0 >= r.bottom-EPS) continue
    if (dx===0 || dz===0) return false
    const enterX=((dx>0?r.left:r.right)-a.x)/dx
    const exitX=((dx>0?r.right:r.left)-a.x)/dx
    const enterZ=((dz>0?r.top:r.bottom)-a.z)/dz
    const exitZ=((dz>0?r.bottom:r.top)-a.z)/dz
    if (Math.max(enterX,enterZ,0)+EPS < Math.min(exitX,exitZ,1)) return false
  }
  return true
}

// Shortest walks turn only at corners. The closest usable spot to a blocked
// click can also lie midway down an edge or where two overlapping edges meet.
function candidates(goal,blocks,rects,limits) {
  const {X,Z}=limits
  const bounds=[...rects,{left:-X,right:X,top:-Z,bottom:Z}]
  const points=[]
  function add(x,z) {
    const p={x,z}
    if (free(p,blocks,limits) && !points.some(q=>Math.abs(q.x-x)<EPS && Math.abs(q.z-z)<EPS)) points.push(p)
  }
  add(goal.x,goal.z)
  for (const r of bounds) {
    for (const x of [r.left,r.right]) {
      add(x,clamp(goal.z,r.top,r.bottom))
      for (const s of bounds) {
        if (x<s.left || x>s.right) continue
        if (s.top>=r.top && s.top<=r.bottom) add(x,s.top)
        if (s.bottom>=r.top && s.bottom<=r.bottom) add(x,s.bottom)
      }
    }
    const x=clamp(goal.x,r.left,r.right)
    add(x,r.top)
    add(x,r.bottom)
  }
  return points
}

export function route(from,to,blocks,limits=blocks.bounds || standard) {
  const goal=inBounds(to,limits)
  let start=inBounds(from,limits)
  const rects=blocks.map(b=>({
    left:b.x-b.w/2, right:b.x+b.w/2, top:b.z-b.d/2, bottom:b.z+b.d/2
  }))
  // A layout change can leave a saved position inside furniture.
  if (!free(start,blocks,limits)) {
    const exits=candidates(start,blocks,rects,limits)
    if (!exits.length) return []
    start=exits.reduce((p,q)=>distance(start,p)<=distance(start,q)?p:q)
  }
  const recovery=distance(start,from)>EPS?[start]:[]
  if (distance(start,goal)<=EPS) return recovery
  if (free(goal,blocks,limits) && visible(start,goal,rects)) return recovery.concat(goal)

  const nodes=[start,...candidates(goal,blocks,rects,limits).filter(p=>distance(p,start)>EPS)]
  const costs=nodes.map(()=>Infinity), parents=nodes.map(()=>-1)
  const gap=nodes.map(p=>distance(p,goal)), closest=Math.min(...gap)
  const visited=new Uint8Array(nodes.length)
  costs[0]=0
  let best=0
  // Dijkstra settles destinations in walk-length order, providing the shortest
  // approach when several sides of an object are equally close. If the nearest
  // side is sealed off, keep the closest point in the reachable component.
  for (;;) {
    let i=-1, cost=Infinity
    for (let j=0;j<nodes.length;j++) {
      if (!visited[j] && costs[j]<cost) { i=j; cost=costs[j] }
    }
    if (i<0) break
    if (gap[i]+EPS<gap[best]) best=i
    if (gap[i]<=closest+EPS) break
    visited[i]=1
    for (let j=0;j<nodes.length;j++) {
      if (visited[j] || costs[j]<=cost) continue
      const total=cost+distance(nodes[i],nodes[j])
      if (total+EPS<costs[j] && visible(nodes[i],nodes[j],rects)) {
        costs[j]=total
        parents[j]=i
      }
    }
  }
  const path=[]
  for (let j=best;j>0;j=parents[j]) path.push(nodes[j])
  return recovery.concat(path.reverse())
}
