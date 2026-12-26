/** Display supplier rich text as plain, safe paragraphs, never as active HTML. */
export function hotelDescriptionText(value:string):string{
 const entities:Record<string,string>={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',ndash:'–',mdash:'—',rsquo:'’',lsquo:'‘',rdquo:'”',ldquo:'“',hellip:'…',bull:'•'};
 const decode=(s:string)=>s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,(all,key:string)=>{
  if(key[0]==='#'){const n=key[1].toLowerCase()==='x'?parseInt(key.slice(2),16):parseInt(key.slice(1),10);return n>0&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):all;}
  return entities[key.toLowerCase()]??all;
 });
 return decode(decode(value)).replace(/<(script|style|iframe|object|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'').replace(/<!--[^]*?-->/g,'').replace(/<\s*br\s*\/?\s*>/gi,'\n').replace(/<\/\s*(p|div|h[1-6]|li|ul|ol|section|article)\s*>/gi,'\n\n').replace(/<li\b[^>]*>/gi,'• ').replace(/<[^>]+>/g,'').replace(/[ \t]+/g,' ').replace(/ *\n */g,'\n').replace(/\n{3,}/g,'\n\n').trim();
}
/** Remove repeated source images, including resized query-string variants. */
export function uniqueHotelPhotos(photos:readonly string[]):string[]{
 const seen=new Set<string>();return photos.filter(src=>{if(!src)return false;let key=src;try{const u=new URL(src);for(const k of [...u.searchParams.keys()])if(/^(w|h|width|height|size|quality|q|fit|crop|format|auto|dpr|resize)$/i.test(k))u.searchParams.delete(k);u.hash='';u.searchParams.sort();key=u.href;}catch{}if(seen.has(key))return false;seen.add(key);return true;});
}
