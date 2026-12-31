export const storeKey='concreteSeasons.rooftopRadio.v1'

// The bridge and standalone browser use the same validation and fallback order.
export function loadCity(host,storage,valid,fallback){
 let state=fallback,recovered=false,wasInvalid=false,storageError=false
 try{
  const copies=host?[host.data,host.backup]:[storage().getItem(storeKey),storage().getItem(storeKey+'.bak')]
  for(const [index,raw] of copies.entries()){
   if(raw==null)continue
   try{
    const data=typeof raw==='string'?JSON.parse(raw):raw
    if(valid(data)){state=data;recovered=index===1;break}
   }catch{}
   wasInvalid=true
  }
 }catch{storageError=true}
 return {state,recovered,wasInvalid,storageError}
}

export function writeCity(host,storage,state,valid){
 try{
  if(!valid(state))return false
  if(host){host.port.postMessage({type:'save',city:state});return true}
  const local=storage(),old=local.getItem(storeKey)
  if(old)try{if(valid(JSON.parse(old)))local.setItem(storeKey+'.bak',old)}catch{}
  local.setItem(storeKey,JSON.stringify(state))
  return true
 }catch{return false}
}
