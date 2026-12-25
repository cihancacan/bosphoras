/** Keep an exact selected property first without a separate list or duplicate cards.
 * Preserve the input ordering of all other properties (including the user's sort). */
export function selectedHotelFirst<T>(items:readonly T[],selectedId:string,getId:(item:T)=>string):T[]{
 const seen=new Set<string>(),rest:T[]=[];
 let selected:T|undefined;
 for(const item of items){
  const id=getId(item);if(seen.has(id))continue;seen.add(id);
  if(selectedId&&id===selectedId)selected=item;else rest.push(item);
 }
 return selected===undefined?rest:[selected,...rest];
}

