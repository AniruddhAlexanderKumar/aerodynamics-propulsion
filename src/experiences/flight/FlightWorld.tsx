import {useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {BackSide,CanvasTexture,Group,Mesh,MeshBasicMaterial,ShaderMaterial,SRGBColorSpace,RepeatWrapping} from 'three';
import {sampleFlight} from './story';
import {useFlight} from './state';
const frame=()=>sampleFlight(useFlight.getState().time);
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const hash=(x:number,y:number)=>{const f=Math.sin(x*127.1+y*311.7)*43758.5453;return f-Math.floor(f)};
function noise(x:number,y:number){const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,i=u*u*(3-2*u),j=v*v*(3-2*v);return (hash(a,b)*(1-i)+hash(a+1,b)*i)*(1-j)+(hash(a,b+1)*(1-i)+hash(a+1,b+1)*i)*j}
const cloud=(x:number,y:number)=>.58*noise(x,y)+.25*noise(x*2.1,y*2.1)+.12*noise(x*4.2,y*4.2)+.05*noise(x*8.4,y*8.4);
function noiseMap(){const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d')!,im=ctx.createImageData(c.width,c.height);
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const f=cloud(x/28,y/22),i=(y*c.width+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=f*255;im.data[i+3]=255}
 ctx.putImageData(im,0,0);const t=new CanvasTexture(c);t.wrapS=t.wrapT=RepeatWrapping;return t}
function planetMap(){const c=document.createElement('canvas');c.width=1024;c.height=512;const ctx=c.getContext('2d')!,im=ctx.createImageData(c.width,c.height);
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const u=x/c.width,v=y/c.height,land=clamp((cloud(u*7+44,v*5+6)-.56)*17),detail=cloud(u*26,v*19),weather=clamp((cloud(u*19+81,v*10+detail*4)-.50)*3.4),i=(y*c.width+x)*4;
 const r=14+land*(49+detail*42),g=43+land*(43+detail*38),b=86-land*23;im.data[i]=r+(213-r)*weather*.83;im.data[i+1]=g+(227-g)*weather*.83;im.data[i+2]=b+(238-b)*weather*.83;im.data[i+3]=255}
 ctx.putImageData(im,0,0);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t}
function Atmosphere(){
 const tex=useMemo(noiseMap,[]);useEffect(()=>()=>tex.dispose(),[tex]);
 const mat=useRef<ShaderMaterial>(null),u=useMemo(()=>({sky:{value:0},upper:{value:0},rise:{value:0},noiseMap:{value:tex}}),[tex]);
 useFrame(()=>{const s=frame();if(mat.current){u.sky.value=s.sky;u.upper.value=s.upper;u.rise.value=s.rise}});
 return <mesh frustumCulled={false}><sphereGeometry args={[95,28,18]}/><shaderMaterial ref={mat} side={BackSide} depthWrite={false} uniforms={u}
 vertexShader="varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
 fragmentShader={`varying vec3 vDir;uniform float sky;uniform float upper;uniform float rise;uniform sampler2D noiseMap;
 void main(){vec3 d=normalize(vDir);float h=clamp(d.y*1.55+.26,0.,1.);
 vec3 horizon=mix(vec3(.58,.68,.73),vec3(.17,.28,.40),sky);
 vec3 zenith=mix(vec3(.15,.29,.43),vec3(.026,.064,.12),sky);
 vec3 col=mix(horizon,zenith,h);float sun=pow(max(0.,dot(d,normalize(vec3(-.6,.22,.75)))),18.);
 col+=sun*vec3(.24,.18,.09)*(1.-upper);
 // Two painted cloud levels sampled in direction space: a single background draw.
 vec2 p=vec2(atan(d.z,d.x)*.36,d.y*.78+rise*.012);
 float n=texture2D(noiseMap,p*vec2(.87,2.7)+vec2(.17,.12)).r;
 float n2=texture2D(noiseMap,p*vec2(1.8,4.8)+vec2(.34,.63)).r;
 float billow=smoothstep(.38,.78,n*.8+n2*.2);
 float layer=smoothstep(-.15,.035,d.y+rise*.018)*(1.-smoothstep(.18,.50,d.y+rise*.008));
 vec3 cloudColor=mix(vec3(.58,.65,.70),vec3(.84,.86,.86),smoothstep(.42,.68,n));
 col=mix(col,cloudColor,billow*layer*(1.-upper)*(.39+sky*.04));
 col=mix(col,vec3(.009,.018,.034),upper*.94);
 gl_FragColor=vec4(col,1.);}`}/></mesh>
}
function Ground(){
 const tex=useMemo(noiseMap,[]);useEffect(()=>()=>tex.dispose(),[tex]);
 const scene=useRef<Group>(null),ground=useRef<ShaderMaterial>(null),u=useMemo(()=>({fade:{value:1},rise:{value:0},noiseMap:{value:tex}}),[tex]);
 useFrame(()=>{const s=frame(),fade=1-clamp((s.rise-14)/8);u.fade.value=fade;u.rise.value=s.rise;if(scene.current){scene.current.visible=fade>.001;scene.current.children.forEach(c=>{if(c.type==='Mesh'&&(c as Mesh).material instanceof MeshBasicMaterial)((c as Mesh).material as MeshBasicMaterial).opacity=fade})}});
 return <group ref={scene}>
 <mesh position={[0,-3.6,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[150,150]}/><shaderMaterial ref={ground} transparent uniforms={u} depthWrite={false}
 vertexShader="varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
 fragmentShader={`varying vec2 p;uniform float fade;uniform float rise;uniform sampler2D noiseMap;void main(){float d=length(p);float n=texture2D(noiseMap,p*.055).r;
 vec3 col=mix(vec3(.25,.29,.28),vec3(.31,.35,.34),n);
 float deck=(1.-smoothstep(4.6,4.72,abs(p.x)))*(1.-smoothstep(7.8,7.92,abs(p.y)));
 vec3 concrete=vec3(.39,.44,.46)+(n-.5)*.075;
 float seam=step(.975,fract((p.x+.3)*.48))+step(.985,fract(p.y*.41));
 concrete-=vec3(.035)*min(seam,1.);
 float edge=(1.-smoothstep(.035,.075,abs(abs(p.x)-4.36)))*(1.-smoothstep(7.3,7.5,abs(p.y)));
 concrete=mix(concrete,vec3(.82,.79,.62),edge*.88);
 col=mix(col,concrete,deck);col*=1.-.44*exp(-dot(p*vec2(.8,1.3),p*vec2(.8,1.3)));
 col=mix(col,vec3(.51,.60,.65),smoothstep(12.,67.,d));col=mix(col,vec3(.55,.64,.69),smoothstep(3.,22.,rise)*.72);gl_FragColor=vec4(col,fade*(1.-smoothstep(62.,74.,d)));}`}/></mesh>
 {/* A low rectangular scenic exhibit base, not real launch infrastructure. */}
 <mesh position={[0,-3.39,0]}><boxGeometry args={[2.35,.40,2.35]}/><meshBasicMaterial color="#46565e" transparent/></mesh>
 <mesh position={[0,-3.175,0]}><boxGeometry args={[2.27,.035,2.27]}/><meshBasicMaterial color="#74838a" transparent/></mesh>
 {/* Distant geometric landscape silhouettes add scale, without operational details. */}
 {[-1,1].map((sign,i)=><mesh key={sign} position={[sign*(15+i*3),-3.12,-17-i*4]}><boxGeometry args={[5.5,.95,2.8]}/><meshBasicMaterial color="#465a62" transparent/></mesh>)}
 </group>
}
function Earth(){
 const map=useMemo(planetMap,[]);useEffect(()=>()=>map.dispose(),[map]);const mesh=useRef<Mesh>(null),u=useMemo(()=>({alpha:{value:0},surface:{value:map}}),[map]);
 useFrame(()=>{const s=frame();u.alpha.value=s.upper;if(mesh.current){mesh.current.visible=s.upper>.005;mesh.current.position.y=s.rise-29}});
 return <mesh ref={mesh} position={[0,-29,-22]} rotation={[-.86,-1.15,.14]} visible={false}><sphereGeometry args={[27,48,32]}/><shaderMaterial uniforms={u} transparent depthWrite={false}
 vertexShader="varying vec3 n;varying vec2 v;void main(){n=normalize(normalMatrix*normal);v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
 fragmentShader="varying vec3 n;varying vec2 v;uniform float alpha;uniform sampler2D surface;void main(){vec3 N=normalize(n);float day=max(0.,dot(N,normalize(vec3(-.55,.8,.4))));float rim=pow(1.-max(0.,N.z),4.);vec3 c=texture2D(surface,v).rgb*(.38+.86*day);c=mix(c,vec3(.14,.39,.66),rim*.8);gl_FragColor=vec4(sqrt(max(c,vec3(0.))),alpha);}"/></mesh>
}
export function FlightWorld(){return <><Atmosphere/><Earth/><Ground/></>}
