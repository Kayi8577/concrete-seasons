import {people,avenues,activity,homes,statusAt,timeLabel} from './routines.js'
import {localNames,labels,stamp} from './atlas.js'
import {venues} from './neighborhoods.js'

export const timeOptions=[[480,'起床'],[520,'通勤'],[630,'上班'],[748,'午休'],[870,'下午'],[1050,'逛街'],[1130,'散步'],[1230,'回家']]
export function households(api,btn,full){
 const {state,engine,modal,refresh,icon,close,toast}=api
 const city=()=>state().ny
 const status=id=>statusAt(id,state().time)
 const bond=id=>city().friends?.[id]||state().bonds[id]||0
 const describe=leg=>leg.activity==='walk'?'前往'+labels[leg.to]:activity[leg.activity]+' · '+labels[leg.to]
 const around=()=>engine.targets.filter(a=>a.activity)
 const roomsAt=id=>Object.keys(avenues[city().here].people).filter(p=>{const leg=status(p);return !leg.outside&&leg.to===id})
 function occupants(){
  return around().map(({id})=>full('spot:'+id,icon(id)+localNames[id]+'　·　'+activity[status(id).activity]+'　♥ '+bond(id),'meetHere')).join('')
 }
 function find(id){
  if(people[id]?.district!==city().here)return
  const s=status(id)
  close()
  if(!engine.targets.some(t=>t.id===id)){
   if(engine.room)engine.leave()
   if(!s.outside){
    engine.jump(s.to)
    stamp(city(),s.to)
    engine.enter(s.to)
   }else engine.jump(id)
   refresh()
  }
  if(engine.targets.some(t=>t.id===id))engine.go(id)
  else toast('街坊已經移動，請重新查看作息。','compass')
 }
 function profile(id){
  const p=people[id],leg=status(id)
  const hours=p.route.map(r=>'<li class="'+(leg.start===r.start?'now':'')+'"><time>'+timeLabel(r.start)+'</time><span>'+describe(r)+'</span></li>').join('')
  const name=p.name[0]
  modal('plan',name+'　♥ '+bond(id),timeLabel(state().time)+'　·　'+describe(leg),id,
   '<div class="address">住在'+labels[p.home]+'　·　在'+labels[p.job]+'工作</div>'+
   full('find:'+id,'去找'+name+'　›　'+labels[leg.to])+'<ol class="dayPlan">'+hours+'</ol>'+
   full('people','街坊名冊',''))
 }
 function list(){
  const cards=Object.keys(avenues[city().here].people).map(id=>
   btn('profile:'+id,icon(id)+'<span>'+localNames[id]+'　♥ '+bond(id)+'<small>'+describe(status(id))+'</small></span>'+icon('next'),'contact')
  ).join('')
  modal('neighbors','街坊的一天',timeLabel(state().time)+'　·　7 位居民','mail',
   '<p class="sub">點頭像查看作息和目前位置。離開選單後時間會繼續走。</p>'+
   '<div class="people">'+cards+'</div>'+full('hours','選擇時段','gold'))
 }
 function link(id){
  const v=venues[id],here=roomsAt(id),owner=v.person||homes[id]?.[0]
  const title=v.type==='home'?(homes[id]||[]).map(p=>localNames[p]).join('、'):v.info.item[0]
  return '<div class="venue">'+btn('spot:'+id,icon(v.type==='home'?'mail':v.type==='shop'?'basket':'tomato')+
   '<span>'+labels[id]+(city().done.includes(id)?' ✓':'')+'<small>'+title+'</small></span>','walkIn')+
   btn('profile:'+owner,icon(owner)+'<span>'+localNames[owner]+'<small>'+(here.includes(owner)?'在這裡':activity[status(owner).activity])+'</small></span>','meet')+
   btn('direct:'+id,'直達','quick')+'</div>'
 }
 function streets(bus=false){
  const code=avenues[city().here].code
  const row=(label,keys)=>'<h3>'+label+'</h3>'+keys.map(key=>bus?full('direct:'+code+key,labels[code+key],''):link(code+key)).join('')
  const wing=(one,two,three)=>city().here==='island'?[two,three]:[one,two,three]
  return '<div class="addresses">'+row('住宅',wing('home','flat','loft'))+row('商店',wing('shop','store','mart'))+row('餐廳',wing('food','cafe','grill'))+'</div>'
 }
 return {find,list,profile,describe,occupants,streets,roomsAt,bond}
}
