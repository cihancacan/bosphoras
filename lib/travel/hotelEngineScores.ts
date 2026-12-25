/** Keep only finite scores within the documented display scale. Unknown values stay unknown. */
export function hotelScore(value:unknown,max:number):number|null{
 return typeof value==='number'&&Number.isFinite(value)&&value>0&&value<=max?value:null;
}

