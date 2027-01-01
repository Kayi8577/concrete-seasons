// Slot-local player identity. Old passports acquire the new fields without
// inventing a birthday or replacing a relationship the player already earned.
export const motives=['newStart','sound','family']
export const petKinds=['none','cat','dog']
export const seasons=['春','夏','秋','冬']
export const defaultAppearance=look=>({skin:look,hair:look,coat:look})
export const appearanceIndex=a=>a.skin*9+a.hair*3+a.coat
export const newIdentity=()=>({
 done:false,name:'',look:0,motive:'',met:[],details:false,
 birthday:{season:0,day:1},appearance:defaultAppearance(0),
 pet:{kind:'none',name:'',bond:0,lastCareDay:0},birthdayYears:[]
})
const whole=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max
export const validAppearance=a=>!!a&&['skin','hair','coat'].every(k=>whole(a[k],0,2))
export const validBirthday=b=>!!b&&whole(b.season,0,3)&&whole(b.day,1,30)
export const validPet=p=>!!p&&petKinds.includes(p.kind)&&typeof p.name==='string'&&p.name.length<=16&&
 whole(p.bond,0,99)&&whole(p.lastCareDay,0,2147483647)&&
 (p.kind!=='none'||p.name===''&&p.bond===0)&&
 (p.kind==='none'||p.name.trim().length>0)
export function upgradeIdentity(i){
 i.details??=false
 i.birthday??={season:0,day:1}
 i.appearance??=defaultAppearance(i.look)
 i.pet??={kind:'none',name:'',bond:0,lastCareDay:0}
 i.birthdayYears??=[]
 return i
}
export function validIdentity(i,people,guests){
 if(!i||typeof i.done!=='boolean'||typeof i.name!=='string'||i.name.length>24||
  !whole(i.look,0,2)||typeof i.motive!=='string'||(i.motive!==''&&!motives.includes(i.motive))||
  !Array.isArray(i.met)||new Set(i.met).size!==i.met.length||i.met.some(id=>!Object.hasOwn(people,id)&&!Object.hasOwn(guests,id))||
  i.done&&(i.name.trim().length===0||i.motive===''))return false
 if(i.details!==undefined&&typeof i.details!=='boolean')return false
 if(i.birthday!==undefined&&!validBirthday(i.birthday))return false
 if(i.appearance!==undefined&&!validAppearance(i.appearance))return false
 if(i.pet!==undefined&&!validPet(i.pet))return false
 if(i.birthdayYears!==undefined&&(!Array.isArray(i.birthdayYears)||new Set(i.birthdayYears).size!==i.birthdayYears.length||i.birthdayYears.some(y=>!whole(y,1,17895697))))return false
 return !i.details||validBirthday(i.birthday)&&validAppearance(i.appearance)&&validPet(i.pet)&&Array.isArray(i.birthdayYears)
}
export function birthdayDue(ny,day){
 const i=ny?.intro
 if(!i?.done||!i.details||!validBirthday(i.birthday)||!whole(day,1,2147483647))return false
 const date=(day-1)%120+1,year=Math.floor((day-1)/120)+1
 return date===i.birthday.season*30+i.birthday.day&&!i.birthdayYears.includes(year)
}
export function celebrateBirthday(ny,day,choice){
 if(!birthdayDue(ny,day)||!['neighbors','pet'].includes(choice)||choice==='pet'&&ny.intro.pet.kind==='none')return false
 ny.intro.birthdayYears.push(Math.floor((day-1)/120)+1)
 if(choice==='neighbors')ny.cash+=8
 else ny.intro.pet.bond=Math.min(99,ny.intro.pet.bond+2)
 return true
}
export function careForPet(ny,day){
 const pet=ny?.intro?.pet
 if(!pet||pet.kind==='none'||!whole(day,1,2147483647)||pet.lastCareDay===day)return false
 pet.lastCareDay=day;pet.bond=Math.min(99,pet.bond+1)
 return true
}
