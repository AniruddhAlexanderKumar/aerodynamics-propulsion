import {CanvasTexture,SRGBColorSpace} from 'three';

/** Original artist-authored, view-space studio shading for the display sculpture.
 * Baked lighting is intentionally stylised, not a physical material simulation.
 */
export function studioFinish(overlay=false){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d')!, image=ctx.createImageData(256,256);
 const clamp=(x:number)=>Math.max(0,Math.min(255,x));
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const u=(x-127.5)/127.5,v=(127.5-y)/127.5,z=Math.sqrt(Math.max(0,1-u*u-v*v));
  const key=Math.max(0,-.42*u+.65*v+.63*z);
  const softbox=Math.exp(-(((u+.42)/.28)**2)-((v-.31)/.72)**2);
  const strip=Math.exp(-(((u-.79)/.09)**2))*(.4+.6*Math.max(0,v));
  const base=overlay?190+44*key+16*softbox+12*strip:105+112*key+33*softbox+45*strip+20*(1-z);
  const i=(y*256+x)*4;image.data[i]=clamp(base*.97);image.data[i+1]=clamp(base);image.data[i+2]=clamp(base*1.045+5);image.data[i+3]=255;
 }
 ctx.putImageData(image,0,0);const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;return texture;
}
