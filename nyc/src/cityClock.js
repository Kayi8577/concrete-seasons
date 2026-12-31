import {cityDay} from './letters.js'
import {cityNight} from './visits.js'
import {morningMinute} from './cityCalendar.js'

// The farm date stays put while the city advances to its next morning.
export function cityMorning(state,nights=1){
 const day=state?.ny&&cityDay(state.ny)
 if(!Number.isSafeInteger(day)||day<1||!Number.isSafeInteger(nights)||nights<1||day>2147483647-nights)return false
 cityNight(state.ny,nights)
 state.time=morningMinute
 return true
}
