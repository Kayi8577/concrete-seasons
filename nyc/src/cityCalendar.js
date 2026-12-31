import rules from './city_calendar.json' with {type:'json'}

export const yearDays=rules.yearDays
export const seasonDays=rules.seasonDays
export const morningMinute=rules.morningMinute
export const visitorStayDays=rules.visitorStayDays
export const visitorReturnGapDays=rules.visitorReturnGapDays
export const festivalOfferWindowDays=rules.festivalOfferWindowDays
export const declinedOfferPauseDays=rules.declinedOfferPauseDays
export const festivalPlay=rules.festivalPlay
export const playRule=key=>festivalPlay[key]||null
export const seasonOf=day=>Math.floor(((day-1)%yearDays)/seasonDays)
