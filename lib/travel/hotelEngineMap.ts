/** Map search uses Nuitée's documented coordinate/radius endpoint, in metres. */
export type HotelMapArea={lat:number;lng:number;radius:number};
export const MAP_MIN_RADIUS=1000,MAP_MAX_RADIUS=50000;
export const MAP_MAX_LAT=85.05112878;
export const MAP_MIN_ZOOM=2,MAP_MAX_ZOOM=18,TILE=256;
export type MapCoord={lat:number;lng:number};
export type MapView=MapCoord&{zoom:number};
export type MapSize={width:number;height:number};
type Pixel={x:number;y:number};
const finite=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n);
export const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
export const wrapLng=(lng:number)=>((lng+180)%360+360)%360-180;
export function hasHotelCoordinates(lat:unknown,lng:unknown):boolean{
 return finite(lat)&&finite(lng)&&Math.abs(lat)<=MAP_MAX_LAT&&Math.abs(lng)<=180&&(lat!==0||lng!==0);
}
export function parseHotelMapArea(q:URLSearchParams):HotelMapArea|null|undefined{
 const values=['mapLat','mapLng','mapRadius'].map(k=>q.get(k));
 if(values.every(v=>v===null))return undefined;
 if(values.some(v=>v===null||!/^[-+]?\d{1,8}(?:\.\d{1,8})?$/.test(v)))return null;
 const [lat,lng,radius]=values.map(Number);
 if(!finite(lat)||!finite(lng)||Math.abs(lat)>MAP_MAX_LAT||Math.abs(lng)>180||!Number.isSafeInteger(radius)||radius<MAP_MIN_RADIUS||radius>MAP_MAX_RADIUS)return null;
 return {lat,lng:wrapLng(lng),radius};
}
export function setHotelMapArea(q:URLSearchParams,area:HotelMapArea){
 q.set('mapLat',clamp(area.lat,-85.051128,85.051128).toFixed(6));q.set('mapLng',wrapLng(area.lng).toFixed(6));q.set('mapRadius',String(area.radius));return q;
}
export function hotelMapSearchHref(context:string,area:HotelMapArea,label:string):string{
 const q=new URLSearchParams(context);
 for(const key of ['hotelId','selectedHotelId','placeId','page','returnHotel'])q.delete(key);
 q.set('kind','place');q.set('name',label);setHotelMapArea(q,area);
 return '/travel/search?'+q.toString();
}
export const worldSize=(zoom:number)=>TILE*2**zoom;
export function project(point:MapCoord,zoom:number):Pixel{
 const scale=worldSize(zoom),lat=clamp(point.lat,-MAP_MAX_LAT,MAP_MAX_LAT)*Math.PI/180;
 return {x:(wrapLng(point.lng)+180)/360*scale,y:clamp((1-Math.log(Math.tan(lat)+1/Math.cos(lat))/Math.PI)/2*scale,0,scale)};
}
export function unproject(p:Pixel,zoom:number):MapCoord{
 const scale=worldSize(zoom);
 return {lng:wrapLng(p.x/scale*360-180),lat:clamp(Math.atan(Math.sinh(Math.PI*(1-2*clamp(p.y,0,scale)/scale)))*180/Math.PI,-MAP_MAX_LAT,MAP_MAX_LAT)};
}
export function wrapDelta(x:number,world:number){return ((x+world/2)%world+world)%world-world/2;}
export function mapScreenPoint(point:MapCoord,view:MapView,size:MapSize):Pixel{
 const a=project(point,view.zoom),b=project(view,view.zoom);
 return {x:size.width/2+wrapDelta(a.x-b.x,worldSize(view.zoom)),y:size.height/2+a.y-b.y};
}
export function panMap(view:MapView,dx:number,dy:number):MapView{
 const p=project(view,view.zoom);return {...unproject({x:p.x-dx,y:p.y-dy},view.zoom),zoom:view.zoom};
}
/** Zoom around a screen coordinate, preserving the geographic point under a gesture. */
export function zoomMapAt(view:MapView,zoom:number,anchor:Pixel,size:MapSize):MapView{
 const center=project(view,view.zoom),offset={x:anchor.x-size.width/2,y:anchor.y-size.height/2};
 const point=unproject({x:center.x+offset.x,y:center.y+offset.y},view.zoom),target=project(point,zoom);
 return {...unproject({x:target.x-offset.x,y:target.y-offset.y},zoom),zoom};
}
export function fitHotelMap(points:MapCoord[],size:MapSize,area?:HotelMapArea):MapView{
 if(area){const metresPerPixel=40075016.686*Math.cos(area.lat*Math.PI/180)/TILE;
  const z=Math.ceil(Math.log2(metresPerPixel*Math.hypot(size.width,size.height)/(2*area.radius)));
  return {lat:area.lat,lng:area.lng,zoom:clamp(z,MAP_MIN_ZOOM,MAP_MAX_ZOOM)};
 }
 if(!points.length)return {lat:0,lng:0,zoom:2};
 const anchor=project(points[0],0),pixels=points.map(p=>{const x=project(p,0);return {x:anchor.x+wrapDelta(x.x-anchor.x,TILE),y:x.y};});
 const xs=pixels.map(p=>p.x),ys=pixels.map(p=>p.y),left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
 const zx=Math.log2(Math.max(1,size.width-100)/Math.max(0.00001,right-left)),zy=Math.log2(Math.max(1,size.height-100)/Math.max(0.00001,bottom-top));
 return {...unproject({x:(left+right)/2,y:(top+bottom)/2},0),zoom:clamp(Math.floor(Math.min(zx,zy)),MAP_MIN_ZOOM,16)};
}
function distanceMetres(a:MapCoord,b:MapCoord):number{
 const rad=Math.PI/180,h=Math.sin((b.lat-a.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(wrapLng(b.lng-a.lng)*rad/2)**2;
 return 6371000*2*Math.asin(Math.sqrt(clamp(h,0,1)));
}
export function areaFromView(view:MapView,size:MapSize):HotelMapArea|null{
 const p=project(view,view.zoom),world=worldSize(view.zoom);
 // An entire-world viewport cannot be represented by one local radius.
 if(size.width<=0||size.height<=0||size.width>=world)return null;
 const corners=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([x,y])=>unproject({x:p.x+x*size.width/2,y:p.y+y*size.height/2},view.zoom));
 const radius=Math.max(MAP_MIN_RADIUS,Math.ceil(Math.max(...corners.map(c=>distanceMetres(view,c)))/100)*100);
 return radius>MAP_MAX_RADIUS?null:{lat:view.lat,lng:view.lng,radius};
}
export function visibleMapTiles(view:MapView,size:MapSize){
 const p=project(view,view.zoom),left=p.x-size.width/2,top=p.y-size.height/2,n=2**view.zoom;
 const tiles:{key:string;x:number;y:number;left:number;top:number}[]=[];
 for(let y=Math.floor(top/TILE);y<=Math.floor((top+size.height-1)/TILE);y++){
  if(y<0||y>=n)continue;
  for(let x=Math.floor(left/TILE);x<=Math.floor((left+size.width-1)/TILE);x++){
   tiles.push({key:view.zoom+':'+x+':'+y,x:((x%n)+n)%n,y,left:x*TILE-left,top:y*TILE-top});
  }
 }
 return tiles;
}


/** Render integer-resolution raster tiles at a continuous camera zoom. */
export function scaledMapTiles(view:MapView,size:MapSize){
 const zoom=Math.floor(view.zoom),scale=2**(view.zoom-zoom);
 return visibleMapTiles({...view,zoom},{width:size.width/scale,height:size.height/scale}).map(t=>({...t,zoom,left:t.left*scale,top:t.top*scale,length:TILE*scale}));
}

/** Keep the catalogue separate from the small interactive viewport. The input order is the
 * current search/filter rank; the selected hotel is retained if it is on screen. */
export const MAP_VISIBLE_HOTELS=100;
export type HotelMapWindow={view:MapView;size:MapSize};
export function viewportHotels<T extends {id:string;latitude:number|null;longitude:number|null}>(items:T[],window:HotelMapWindow|null,priority:string[]=[]):T[]{
 const candidates=items.filter(h=>{if(!hasHotelCoordinates(h.latitude,h.longitude))return false;if(!window)return true;
 const pt=mapScreenPoint({lat:h.latitude!,lng:h.longitude!},window.view,window.size);
 return pt.x>=0&&pt.y>=0&&pt.x<=window.size.width&&pt.y<=window.size.height;
 });
 const ids=new Set(priority.filter(Boolean));return [...candidates.filter(h=>ids.has(h.id)),...candidates.filter(h=>!ids.has(h.id))].slice(0,MAP_VISIBLE_HOTELS);
}
