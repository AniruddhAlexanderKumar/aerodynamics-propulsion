
export const CHAPTER_SECONDS = 14;
export const FPS = 30;
export const clamp = (value:number,min:number,max:number) => Math.min(max,Math.max(min,value));
export const duration = (count:number) => count*CHAPTER_SECONDS;
export function sample(time:number,count:number) {
 const seconds=clamp(time,0,duration(count));
 const index=Math.min(count-1,Math.floor(seconds/CHAPTER_SECONDS));
 const local=seconds-index*CHAPTER_SECONDS;
 return {seconds,index,local,phase:local/CHAPTER_SECONDS};
}
export const advance=(time:number,elapsed:number,speed:number,count:number)=>clamp(time+elapsed*speed,0,duration(count));
export const cycle=(x:number)=>((x%1)+1)%1;
export const seed=(index:number)=>cycle(Math.sin(index*127.1+311.7)*43758.5453123);
export const stamp=(s:number)=>Math.floor(s/60).toString().padStart(2,'0')+':'+Math.floor(s%60).toString().padStart(2,'0')+'.'+Math.floor((s%1)*FPS+1e-6).toString().padStart(2,'0');
