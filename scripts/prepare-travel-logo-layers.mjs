// Recover the exact two Canva source layers from the existing composite SVG.
// Their embedded PNG bytes were matched against the two newly supplied SVG exports.
// The original alpha and RGB values are preserved; no redraw or recoloring.
import {readFileSync,writeFileSync} from 'node:fs';
import {inflateSync,deflateSync} from 'node:zlib';
import assert from 'node:assert/strict';
const dir=new URL('../public/images/brand/',import.meta.url);
const source=readFileSync(new URL('logo-bosphoras-travel.svg',dir),'utf8');
const matches=[...source.matchAll(/data:image\/png;base64,([A-Za-z0-9+/=]+)/g)].map(m=>m[1]);
const fingerprint=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(16);};
assert.deepEqual(matches.map(fingerprint),['5dd72522','1a762024','acb899e','35f5824b'],'Original Canva layer mismatch');
const sig=Buffer.from([137,80,78,71,13,10,26,10]);
function paeth(a,b,c){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;}
function decode(b64){
 const data=Buffer.from(b64,'base64');assert(data.subarray(0,8).equals(sig));
 let w,h,channels;const chunks=[];
 for(let i=8;i+12<=data.length;){const n=data.readUInt32BE(i),tag=data.toString('ascii',i+4,i+8),v=data.subarray(i+8,i+8+n);
  if(tag==='IHDR'){w=v.readUInt32BE(0);h=v.readUInt32BE(4);assert.equal(v[8],8);assert.equal(v[12],0);channels={0:1,2:3}[v[9]];assert(channels);}
  if(tag==='IDAT')chunks.push(v);if(tag==='IEND')break;i+=12+n;}
 const stride=w*channels,raw=inflateSync(Buffer.concat(chunks)),pixels=Buffer.alloc(stride*h);assert.equal(raw.length,(stride+1)*h);
 for(let y=0;y<h;y++){const f=raw[y*(stride+1)];assert(f<=4);for(let x=0;x<stride;x++){const index=y*stride+x,a=x>=channels?pixels[index-channels]:0,b=y?pixels[index-stride]:0,c=y&&x>=channels?pixels[index-stride-channels]:0;
 const prediction=f===0?0:f===1?a:f===2?b:f===3?Math.floor((a+b)/2):paeth(a,b,c);pixels[index]=(raw[y*(stride+1)+1+x]+prediction)&255;}}
 return {w,h,channels,pixels};
}
function crc32(data){let c=0xffffffff;for(const b of data){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return(c^0xffffffff)>>>0;}
function chunk(type,data){const name=Buffer.from(type),head=Buffer.alloc(8),tail=Buffer.alloc(4);head.writeUInt32BE(data.length);name.copy(head,4);tail.writeUInt32BE(crc32(Buffer.concat([name,data])));return Buffer.concat([head,data,tail]);}
function encode(w,h,rgba){
 const header=Buffer.alloc(13);header.writeUInt32BE(w);header.writeUInt32BE(h,4);header[8]=8;header[9]=6;
 const stride=w*4,raw=Buffer.alloc((stride+1)*h);
 for(let y=0;y<h;y++){raw[y*(stride+1)]=1;for(let x=0;x<stride;x++)raw[y*(stride+1)+1+x]=(rgba[y*stride+x]-(x>=4?rgba[y*stride+x-4]:0))&255;}
 return Buffer.concat([sig,chunk('IHDR',header),chunk('IDAT',deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);
}
function layer(alphaIndex,rgbIndex,expected,name){
 const a=decode(matches[alphaIndex]),c=decode(matches[rgbIndex]);assert(a.w===c.w&&a.h===c.h&&a.channels===1&&c.channels===3);
 let x0=a.w,y0=a.h,x1=0,y1=0;
 for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){if(!a.pixels[y*a.w+x])continue;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);}
 assert.deepEqual([x0,y0,x1,y1],expected,'Original layer bounds changed');
 // Area-average 2x2 in premultiplied alpha; plenty of resolution for the 210px desktop logo.
 const w=Math.ceil((x1-x0)/2),h=Math.ceil((y1-y0)/2),rgba=Buffer.alloc(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let aa=0,rr=0,gg=0,bb=0,count=0;
  for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){
   const sx=x0+x*2+dx,sy=y0+y*2+dy;if(sx>=x1||sy>=y1)continue;
   const i=sy*a.w+sx,opacity=a.pixels[i];aa+=opacity;rr+=c.pixels[i*3]*opacity;gg+=c.pixels[i*3+1]*opacity;bb+=c.pixels[i*3+2]*opacity;count++;
  }
  const i=(y*w+x)*4;rgba[i]=aa?Math.round(rr/aa):0;rgba[i+1]=aa?Math.round(gg/aa):0;rgba[i+2]=aa?Math.round(bb/aa):0;rgba[i+3]=Math.round(aa/count);
 }
 const out=encode(w,h,rgba);writeFileSync(new URL(name,dir),out);
 console.log('[travel logo] '+name+' '+w+'x'+h+' '+out.length+' bytes; original source and bounds verified');
}
layer(0,2,[202,220,1973,578],'logo-bosphoras-text-layer.png');
layer(1,3,[442,366,1095,659],'logo-bosphoras-mask-layer.png');
