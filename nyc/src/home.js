// The apartment belongs to the save, not to a particular city scene.
export const furniture={
 lamp:{name:'窗邊立燈',price:18,description:'黃昏時把客廳照得暖暖的。'},
 shelf:{name:'矮書架',price:28,description:'放得下從八個街區帶回的書和照片。'},
 sofa:{name:'雙人沙發',price:45,description:'終於可以請朋友坐下來慢慢聊。'},
 petbed:{name:'寵物小窩',price:20,description:'讓牠有自己喜歡的一角。'}
}
export const expansion=[{name:'把工作角打通',price:100},{name:'加建窗邊起居室',price:250}]
export const newHome=()=>({level:0,items:[],petOut:false,petTalkDay:0,petPetDay:0,inside:true})
const day=n=>Number.isSafeInteger(n)&&n>=0&&n<=2147483647
export function validHome(h){
 return !!h&&Number.isInteger(h.level)&&h.level>=0&&h.level<=2&&Array.isArray(h.items)&&
  new Set(h.items).size===h.items.length&&h.items.every(id=>Object.hasOwn(furniture,id))&&
  typeof h.petOut==='boolean'&&day(h.petTalkDay)&&day(h.petPetDay)&&typeof h.inside==='boolean'
}
export function buyHome(ny,id){
 const h=ny.home,part=furniture[id]
 if(!part||h.items.includes(id)||ny.cash<part.price)return false
 ny.cash-=part.price;h.items.push(id);return true
}
export function expandHome(ny){
 const h=ny.home,step=expansion[h.level]
 if(!step||ny.cash<step.price)return false
 ny.cash-=step.price;h.level++;return true
}
export function petAction(ny,kind,dayNow){
 const h=ny.home,pet=ny.intro.pet
 if(pet.kind==='none'||!day(dayNow)||dayNow<1)return false
 if(kind==='talk'){
  if(h.petTalkDay===dayNow)return false
  h.petTalkDay=dayNow
 }else if(kind==='pet'){
  if(h.petPetDay===dayNow)return false
  h.petPetDay=dayNow
 }else if(kind==='outside'){
  h.petOut=!h.petOut
  return true
 }else return false
 pet.bond=Math.min(99,pet.bond+1)
 return true
}
