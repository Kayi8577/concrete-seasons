import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,valid} from '../src/story.js'
import {newCity} from '../src/atlas.js'
import {incoming,respond,invitationLine,invitations,validOffers} from '../src/invitations.js'
import {byKey,invite,social,finishGame,districtsByResident} from '../src/festivalSocial.js'
import {events} from '../src/festivals.js'
import {cityNight} from '../src/visits.js'
import {residentLife} from '../src/townlife.js'
import {people} from '../src/routines.js'

function player(day=1,seed=61,mina=0){
 const s=fresh()
 s.ny={...newCity(),cityDay:day,townSeed:seed}
 s.bonds.mina=mina
 if(day>=21){
  s.ny.intro={...s.ny.intro,done:true,name:'Aster',motive:'sound',met:Object.keys(people)}
  s.ny.visited=['island','manhattan','park','times','brooklyn','queens','bronx','staten']
  s.ny.personal=Object.fromEntries(Object.keys(people).map(id=>[id,1]))
 }
 return s
}

test('56 residents speak in their own voices, both languages and both kinds of invitations',()=>{
 const ids=Object.keys(people).sort()
 assert.deepEqual(Object.keys(invitations).sort(),ids)
 const text=new Set(),levels=new Set(),moods=new Set()
 for(const who of ids){
  const v=invitations[who]
  assert(Object.hasOwn(byKey,v.favorite))
  assert(Number.isInteger(v.nerve)&&v.nerve>=2&&v.nerve<=6)
  levels.add(v.nerve);moods.add(v.mood)
  const faces=[v.askMood,v.dateMood,v.yesMood,v.noMood,v.mood]
  assert(faces.every(m=>['calm','happy','shy','sad','surprised','worried'].includes(m)))
  assert.equal(new Set([v.askMood,v.yesMood,v.noMood]).size,3)
  assert.equal(new Set([v.dateMood,v.yesMood,v.mood]).size,3)
  for(const field of ['ask','no','softNo','yes','fourth','drop']){
   assert.equal(v[field].length,2)
   for(const line of v[field]){
    assert.equal(line.split('%s').length,field==='ask'?2:1)
    assert(line.trim()&&!text.has(line),who+' '+field+' '+line)
    text.add(line)
   }
  }
  for(const event of events)for(const lang of [0,1]){
   const out=invitationLine({event,who,romantic:false,status:'new'},lang)
   assert(out.includes(event.title[lang])&&!out.includes('%s'))
  }
 }
 assert(levels.size>=3&&moods.size>=3)
})

test('A first day has no invitation; later offers require acquaintance and a personal story',()=>{
 for(const seed of [1,61,77,9384,1000000]){
  const s=player(1,seed),snapshot=structuredClone(s)
  assert.equal(incoming(s),null)
  assert.deepEqual(s,snapshot)
  assert(valid(s))
 }
 const mature=player(39,61,4),a=incoming(mature)
 assert.equal(a.day,43)
 assert.equal(districtsByResident[a.who],'island')
 assert.deepEqual(incoming(structuredClone(mature)),a)
 const stranger=player(39,61,4)
 stranger.ny.intro.met=[]
 assert.equal(incoming(stranger),null)
 stranger.ny.intro.met=['mina'];stranger.ny.personal={}
 assert.equal(incoming(stranger),null)
 assert.equal(incoming(player(34)),null)
 assert.equal(incoming(player(39)),null)
 assert.equal(incoming(player(38,61,10)),null)
 assert.equal(incoming(player(39,61,10)).day,43)
 assert.equal(incoming(player(43,61,10)).day,43)
 assert.equal(incoming(player(44,61,10)),null)
 assert.doesNotThrow(()=>incoming(player(2147483647,61,12)))
})

test('An absent resident does not send an in-person invitation on a day off',()=>{
 const s=player(557,15)
 s.ny.friends=Object.fromEntries(Object.keys(people).map(id=>[id,9]))
 assert.equal(residentLife(s.ny,'sivendor').off?.kind,'leave')
 const offer=incoming(s)
 assert(offer)
 assert.equal(offer.day,559)
 assert.equal(residentLife(s.ny,offer.who).off,undefined)
})

test('Friends remember time together, singles can ask for a date, busy or partnered characters respect their plans',()=>{
 const s=player(39,61,invitations.mina.nerve)
 const a=incoming(s)
 assert(a.romantic&&a.who==='mina')
 assert.equal(invitationLine(a),invitations.mina.fourth[0])
 s.bonds.mina--
 assert(!incoming(s)?.romantic)
 s.ny.festivalDates=[{day:4,who:'mina'}]
 s.ny.festivalBest={opener:92}
 assert(valid(s))
 assert(incoming(s).romantic)
 assert(incoming(player(97,2,12)).romantic)
 assert(!incoming(player(97,61,12))?.romantic)
 for(const id of ['cpchef','qnkeeper','tshost']){
  const p=player(39)
  p.ny.friends={[id]:12}
  assert(!incoming(p)?.romantic)
 }
 let attempted=0
 for(const who of Object.keys(people)){
  for(const e of events){
   const p=player(e.day)
   p.ny.friends={[who]:12}
   const other=residentLife(p.ny,who)
   const offer=incoming(p)
   if(!offer)continue
   assert(offer.who!==who||!other.off)
   if(offer.romantic){
    attempted++
    assert(['fourth','drop'].includes(e.key))
    assert(!other.outing)
    assert(!Object.values(other.links).some(v=>['date','marry'].includes(v.kind)))
   }
  }
 }
 assert(attempted>10)
})

test('Opening freezes the invitation and later survives reload, advances and higher-scoring rivals',()=>{
 const s=player(39,61,8)
 const a=incoming(s)
 assert(respond(s,a,'later'))
 assert(valid(s))
 cityNight(s.ny,3)
 s.bonds.jun=100
 const saved=JSON.parse(JSON.stringify(s)),later=incoming(saved)
 assert.deepEqual(later,{...a,status:'later'})
 assert(valid(saved))
 assert(!respond(saved,{...later,who:'theo'},'yes'))
 assert(!respond(saved,{...later,romantic:false},'yes'))
 assert(!respond(saved,{...later,day:44},'yes'))
 assert(!respond(saved,later,'fake'))
 assert(respond(saved,later,'yes'))
 assert.equal(incoming(saved),null)
 assert(!respond(saved,later,'no'))
 assert(valid(saved))
 assert.equal(social(saved.ny,a.event).who,a.who)
 cityNight(saved.ny,1)
 saved.ny.here='brooklyn'
 assert(finishGame(saved.ny,43,80,a.who))
 assert(finishGame(saved.ny,43,100,a.who))
 assert.deepEqual(saved.ny.festivalDates,[{day:43,who:a.who}])
 assert(!invite(saved.ny,a.event,43,''))
 assert(valid(saved))
})

test('Declines are private, do not reduce affection, and block repeat approaches for 30 days',()=>{
 const s=player(40,61,12),a=incoming(s),before=structuredClone(s.bonds)
 assert(respond(s,a,'later')&&respond(s,a,'no'))
 assert.deepEqual(s.bonds,before)
 assert(!s.ny.festivalPlans)
 assert.equal(invitationLine({...a,status:'no'}),invitations.mina.softNo[0])
 for(const day of [40,43,50,54,60,64]){
  const next=structuredClone(s);next.ny.cityDay=day
  assert.equal(incoming(next),null)
  assert(valid(next))
 }
 s.ny.cityDay=159
 assert.equal(incoming(s)?.day,163)
 const friend=player(39,61,3)
 const b=incoming(friend)
 assert(respond(friend,b,'later')&&respond(friend,b,'no'))
 assert.equal(invitationLine({...b,status:'no'}),invitations[b.who].no[0])
 assert(valid(friend))
})

test('No overwrites, no stale clicks, no lingering invitation after cancelling, changing plans or skipping',()=>{
 for(const status of ['later','yes']){
  const s=player(41,61,9),a=incoming(s)
  assert(respond(s,a,'later'))
  if(status==='yes')assert(respond(s,a,status))
  assert(invite(s.ny,a.event,43,'jun'))
  assert(!respond(s,a,'yes'))
  assert.equal(s.ny.festivalPlans.fourth.who,'jun')
  assert(invite(s.ny,a.event,43,''))
  assert.equal(s.ny.festivalOffers.fourth.status,'closed')
  assert(!incoming(s))
  assert(valid(s))
 }
 const s=player(41,61,8),a=incoming(s)
 assert(respond(s,a,'later'))
 cityNight(s.ny,3)
 assert(!respond(s,a,'yes'))
 assert(valid(s))
 const booked=player(40,61,10)
 assert(invite(booked.ny,a.event,43,'theo'))
 assert(!incoming(booked))
 assert(valid(booked))
 const history=player(42,61,10)
 assert(respond(history,a,'later')&&respond(history,a,'yes'))
 cityNight(history.ny,120)
 assert(invite(history.ny,a.event,163,'jun'))
 assert(invite(history.ny,a.event,163,''))
 assert(valid(history))
})

test('Legacy saves load. Malformed, conflicting, impossible or forged invitation data fails validation',()=>{
 const s=player(39,61,9)
 assert(valid(s)&&validOffers(s.ny))
 assert(respond(s,incoming(s),'later'))
 const original=s.ny.festivalOffers.fourth
 for(const value of [null,[],2,{bad:original},{fourth:null},{fourth:[]},
  ...[{day:0},{day:163},{day:43.5},{day:42},{who:'guest-jun'},{who:'qnkeeper'},{who:'toString'},{status:'yes'},
   {status:'new'},{status:'x'},{romantic:1},{x:2}].map(m=>({fourth:{...original,...m}}))]){
  assert(!valid({...s,ny:{...s.ny,festivalOffers:value}}),JSON.stringify(value))
 }
 s.ny.festivalPlans={fourth:{day:43,who:'jun'}}
 assert(!valid(s))
})
