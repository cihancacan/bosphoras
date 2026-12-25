/** Straight-line distance using coordinates supplied for both properties. */
type Coordinates={latitude:number|null;longitude:number|null};
export function hotelDistanceKm(a:Coordinates|null|undefined,b:Coordinates):number|null{
 if(!a)return null;
 const {latitude:x,longitude:y}=a,{latitude:u,longitude:v}=b;
 if(x===null||y===null||u===null||v===null)return null;
 if(![x,y,u,v].every(Number.isFinite)||Math.abs(x)>90||Math.abs(u)>90||Math.abs(y)>180||Math.abs(v)>180)return null;
 // A zero/zero coordinate is commonly a missing supplier coordinate.
 if((x===0&&y===0)||(u===0&&v===0))return null;
 const rad=Math.PI/180;
 const h=Math.sin((u-x)*rad/2)**2+Math.cos(x*rad)*Math.cos(u*rad)*Math.sin((v-y)*rad/2)**2;
 return 6371*2*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))));
}

