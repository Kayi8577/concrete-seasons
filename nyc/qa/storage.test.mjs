import test from 'node:test'
import assert from 'node:assert/strict'
import {loadCity,writeCity,storeKey} from '../src/cityStorage.js'

const valid=value=>value?.v===1&&Number.isInteger(value.day)
const memory=()=>{
 const data=new Map()
 return {data,getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)}
}

test('standalone save rotates only valid old data and restores a bad primary from backup',()=>{
 const local=memory(),old={v:1,day:2},next={v:1,day:3}
 local.setItem(storeKey,JSON.stringify(old))
 assert(writeCity(null,()=>local,next,valid))
 assert.deepEqual(JSON.parse(local.getItem(storeKey+'.bak')),old)
 local.setItem(storeKey,'broken')
 const loaded=loadCity(null,()=>local,valid,{v:1,day:1})
 assert.deepEqual(loaded.state,old)
 assert.equal(loaded.recovered,true)
 assert.equal(loaded.wasInvalid,true)
 assert.equal(loaded.storageError,false)
})

test('a rejected save cannot replace the primary or send a bridge message',()=>{
 const local=memory(),original={v:1,day:4}
 local.setItem(storeKey,JSON.stringify(original))
 assert.equal(writeCity(null,()=>local,{v:0,day:5},valid),false)
 assert.deepEqual(JSON.parse(local.getItem(storeKey)),original)
 const sent=[],host={data:'broken',backup:original,port:{postMessage:message=>sent.push(message)}}
 const loaded=loadCity(host,()=>{throw Error('local storage unavailable')},valid,{v:1,day:1})
 assert.equal(loaded.recovered,true)
 assert.deepEqual(loaded.state,original)
 assert(writeCity(host,()=>{throw Error('unused')},original,valid))
 assert.deepEqual(sent,[{type:'save',city:original}])
})
