import test from 'node:test'
import assert from 'node:assert/strict'
import {newCity,arrive,checkCity} from '../src/atlas.js'
import {buyHome,expandHome,petAction,validHome} from '../src/home.js'

test('new arrivals begin in their Roosevelt Island apartment and travel closes it',()=>{
 const city=newCity()
 assert(city.home.inside&&checkCity(city))
 city.intro.done=true
 city.intro.name='Aster'
 city.intro.motive='sound'
 arrive(city,'manhattan','tram')
 assert.equal(city.home.inside,false)
 assert(checkCity(JSON.parse(JSON.stringify(city))))
 assert.equal(newCity('brooklyn').home.inside,false)
})

test('furniture, expansion and companion care survive a JSON round trip',()=>{
 const city=newCity()
 city.intro.pet={kind:'cat',name:'Mochi',bond:0,lastCareDay:0}
 assert(buyHome(city,'lamp'))
 assert.equal(city.cash,18)
 assert(!buyHome(city,'lamp'))
 assert(!expandHome(city))
 city.cash=120
 assert(expandHome(city))
 assert.equal(city.home.level,1)
 assert(petAction(city,'talk',1))
 assert(!petAction(city,'talk',1))
 assert(petAction(city,'pet',1))
 assert.equal(city.intro.pet.bond,2)
 assert(petAction(city,'outside',1))
 assert(city.home.petOut)
 const loaded=JSON.parse(JSON.stringify(city))
 assert(validHome(loaded.home)&&checkCity(loaded))
 assert.deepEqual(loaded.home.items,['lamp'])
 assert.equal(loaded.home.level,1)
 assert.equal(loaded.home.petOut,true)
})
