/* Staffbearer effects, drawn in code (characters and scenery are PixelLab sheets): shapes are cut to hard pixels, then shaded from the upper left with a five-tone ramp. */
self.SBArt=(()=>{
const {sin,cos,hypot,min,max,abs,floor,round,PI}=Math,TAU=PI*2;
let sd=11;const rs=s=>{sd=s},rn=(a=1,b)=>{sd=(sd*1664525+1013904223)>>>0;const r=sd/4294967296;return b===undefined?r*a:a+r*(b-a)};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},cx=c=>c.getContext('2d',{willReadFrequently:true});
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const RC={},ramp=h=>RC[h]||=(()=>{const c=rgb(h),m=(t,k)=>c.map((v,i)=>round(v+(t[i]-v)*k));return[m([14,14,34],.68),m([20,20,44],.4),c,m([255,236,190],.26),m([255,248,220],.55)]})();
const BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);
/* one shaded part */
function part(c,col,fn,o={}){const w=c.width,h=c.height,t=mk(w,h),x=cx(t);x.fillStyle=x.strokeStyle='#fff';x.lineCap=x.lineJoin='round';fn(x);
 const d=x.getImageData(0,0,w,h),a=d.data,A=new Float32Array(w*h),r=o.r||3;let x0=w,x1=0,y0=h,y1=0;
 for(let i=0;i<w*h;i++)if(a[i*4+3]>127){A[i]=1;const u=i%w,v=i/w|0;x0=min(x0,u);x1=max(x1,u);y0=min(y0,v);y1=max(y1,v)}
 if(x1<x0)return;let B=A;for(let k=0;k<2;k++){const T=new Float32Array(w*h),V=new Float32Array(w*h),n=2*r+1;
  for(let y=y0;y<=y1;y++)for(let i=max(0,x0-r);i<=min(w-1,x1+r);i++){let s=0;for(let q=-r;q<=r;q++){const u=i+q;if(u>=0&&u<w)s+=B[y*w+u]}T[y*w+i]=s/n}
  for(let y=max(0,y0-r);y<=min(h-1,y1+r);y++)for(let i=max(0,x0-r);i<=min(w-1,x1+r);i++){let s=0;for(let q=-r;q<=r;q++){const u=y+q;if(u>=0&&u<h)s+=T[u*w+i]}V[y*w+i]=s/n}B=V}
 const R=ramp(col),g=(u,v)=>u<0||v<0||u>=w||v>=h?0:B[v*w+u],at=(u,v)=>u<0||v<0||u>=w||v>=h?0:A[v*w+u];
 for(let y=y0;y<=y1;y++)for(let i=x0;i<=x1;i++){const q=y*w+i;if(!A[q]){a[q*4+3]=0;continue}
  let l=((g(i+1,y)-g(i-1,y))*.55+(g(i,y+1)-g(i,y-1))*.85)*r*(o.k||1.5)+2+(o.b||0);if(o.t)l+=o.t(i,y);l+=BY[(y&3)*4+(i&3)]*(o.d??.55);
  if(!o.nl&&(!at(i+1,y)||!at(i,y+1)))l-=1;const z=R[max(0,min(4,round(l)))];a[q*4]=z[0];a[q*4+1]=z[1];a[q*4+2]=z[2];a[q*4+3]=255}
 for(let i=0;i<w*h;i++)if(!A[i])a[i*4+3]=0;x.putImageData(d,0,0);cx(c).drawImage(t,0,0)}
/* flat hard-edged paint */
function flat(c,col,fn){const t=mk(c.width,c.height),x=cx(t);x.fillStyle=x.strokeStyle=col;x.lineCap=x.lineJoin='round';fn(x);const d=x.getImageData(0,0,t.width,t.height),a=d.data;for(let i=3;i<a.length;i+=4)a[i]=a[i]>110?255:0;x.putImageData(d,0,0);cx(c).drawImage(t,0,0)}
function ink(c,ol='#0b0e14'){const w=c.width,h=c.height,x=cx(c),a=x.getImageData(0,0,w,h).data,o=[],s=(i,y)=>i>=0&&y>=0&&i<w&&y<h&&a[(y*w+i)*4+3]>0;x.fillStyle=ol;
 for(let y=0;y<h;y++)for(let i=0;i<w;i++)if(!s(i,y)&&(s(i-1,y)||s(i+1,y)||s(i,y-1)||s(i,y+1)))o.push([i,y]);for(const[i,y]of o)x.fillRect(i,y,1,1);return c}
const P=(...p)=>x=>{x.beginPath();for(let i=0;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fill()};
const O=(a,b,r,s=r,q=0)=>x=>{x.beginPath();x.ellipse(a,b,max(.1,r),max(.1,s),q,0,TAU);x.fill()};
const L=(w,...p)=>x=>{x.lineWidth=w;x.beginPath();for(let i=0;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()};
const Q=(w,a,b,m,n,e,f)=>x=>{x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(m,n,e,f);x.stroke()};
const all=(...f)=>x=>f.forEach(q=>q(x));
/* finished pictures live on ordinary canvases, which the graphics chip can keep: the drawing contexts above stay in slow memory */
const bake=c=>{const o=mk(c.width,c.height);o.getContext('2d').drawImage(c,0,0);return o},baked=v=>v instanceof HTMLCanvasElement?bake(v):Array.isArray(v)?v.map(baked):v&&Object.getPrototypeOf(v)===Object.prototype?Object.fromEntries(Object.entries(v).map(([k,w])=>[k,baked(w)])):v;
const tint=(s,c,al=1)=>{const o=mk(s.width,s.height),x=o.getContext('2d');x.drawImage(s,0,0);x.globalCompositeOperation='source-atop';x.globalAlpha=al;x.fillStyle=c;x.fillRect(0,0,o.width,o.height);return o};
const flip=s=>{const o=mk(s.width,s.height),x=cx(o);x.scale(-1,1);x.drawImage(s,-s.width,0);return o};
/* a set holds frames facing right and left, plus hit-flash and frozen copies; w and h are in world units, half the pixels */
const set=fr=>{const m=f=>fr.map(s=>{const t=f(s);return[t,flip(t)]});return{w:fr[0].width/2,h:fr[0].height/2,n:m(s=>s),hit:m(s=>tint(s,'#ffffff',.92)),ice:m(s=>tint(s,'#86dcff',.6)),k:fr.length}};
const F=(n,f)=>Array.from({length:n},(_,i)=>f(i/n*TAU,i));

/* ---- allies ---- */
const eagle=F(4,a=>{const c=mk(128,76),u=sin(a)*20,W=m=>x=>{x.beginPath();x.moveTo(64+m*6,30);x.quadraticCurveTo(64+m*30,24-u,64+m*61,36-u);for(let i=0;i<6;i++){x.lineTo(64+m*(58-i*9),50-u*(1-i*.17)+(i%2?0:5));x.lineTo(64+m*(53-i*9),44-u*(1-i*.17))}x.lineTo(64+m*6,48);x.fill()};
 part(c,'#8a5a34',all(W(1),W(-1)),{r:4,t:(i,y)=>i%6==0?-1:0});part(c,'#5e3b24',all(P(70,32,100,36-u*.7,96,42-u*.7,70,42),P(58,32,28,36-u*.7,32,42-u*.7,58,42)),{r:3});part(c,'#f0ead8',P(56,52,72,52,78,72,70,68,64,74,58,68,50,72),{r:3,t:i=>i%5==0?-1:0});part(c,'#8a5a34',O(64,40,9,17),{r:4,t:(i,y)=>(i+y*2)%5==0?-.8:0});part(c,'#f6f1e2',O(64,21,7.5,8),{r:3});part(c,'#f0b02e',P(60,15,68,15,64,6),{r:2});flat(c,'#22160e',all(O(60.5,18,1.2),O(67.5,18,1.2)));return ink(c)});
/* tiling noise */
const noise=(n,seed)=>{rs(seed);const a=Float32Array.from({length:n*n},()=>rn());return(u,v)=>{u*=n;v*=n;const i=floor(u),j=floor(v),f=u-i,q=v-j,s=f*f*(3-2*f),t=q*q*(3-2*q),A=(x,y)=>a[(y%n)*n+x%n];return(A(i,j)*(1-s)+A(i+1,j)*s)*(1-t)+(A(i,j+1)*(1-s)+A(i+1,j+1)*s)*t}};
const bridge=(()=>{const c=mk(200,256),x=cx(c);rs(14);x.fillStyle='#22282c';x.fillRect(0,0,200,256);const n=noise(24,5);
 const bk=(X,Y,w,h,col)=>{const R=ramp(col),d=x.getImageData(X,Y,w,h),a=d.data;for(let j=0;j<h;j++)for(let i=0;i<w;i++){let l=2+(n((X+i)/200%1+1,(Y+j)/256%1+1)-.5)*2.6+BY[(j&3)*4+(i&3)]*.7;if(j<2||i<1)l+=1.2;if(j>h-3||i>w-2)l-=1.3;if((i<2&&j<2)||(i>w-3&&j<2)||(i<2&&j>h-3)||(i>w-3&&j>h-3)){a[(j*w+i)*4+3]=255;a[(j*w+i)*4]=34;a[(j*w+i)*4+1]=40;a[(j*w+i)*4+2]=44;continue}const z=R[max(0,min(4,round(l)))],q=(j*w+i)*4;a[q]=z[0];a[q+1]=z[1];a[q+2]=z[2];a[q+3]=255}x.putImageData(d,X,Y)};
 for(let k=0;k<8;k++){let X=16-(k%2?22:0);while(X<184){const w=floor(rn(34,50)),a=max(16,X),b=min(184,X+w);if(b-a>5)bk(a+1,k*32+1,b-a-2,30,['#7d8a8c','#74807f','#86938f','#6d797c'][floor(rn(4))]);X+=w}}
 x.fillStyle='#2b3336';for(let i=0;i<14;i++){let X=rn(24,170),Y=rn(10,240);for(let k=0;k<9;k++){x.fillRect(X|0,Y|0,1,2);X+=rn(-2,2);Y+=1.6}}for(let i=0;i<70;i++){x.fillStyle=['#587a4c','#6b9158','#49683f'][i%3];const X=rn()<.6?rn(16,34):rn(166,182);x.fillRect(X|0,rn(250)|0,rn(2,6)|0,rn(1,4)|0)}
 for(const s of[0,184])for(let k=0;k<4;k++){bk(s+1,k*64+1,14,62,'#8d9895');bk(s,k*64+2,16,16,'#a4aea8')}
 return c})();
const lava=(()=>{const N=256,c=mk(N,N),x=cx(c),d=x.createImageData(N,N),a=d.data,n1=noise(6,4),n2=noise(13,9),n3=noise(34,2),K=['#fff0a0','#ffb43a','#ff6a1e','#b8301a','#5c1c1c','#38161c','#291218','#1e0e14'].map(rgb);for(let y=0;y<N;y++)for(let i=0;i<N;i++){const u=i/N,v=y/N,p=min(abs(n1(u,v)-.5)*1.5,abs(n2(u,v)-.5)*2.2+.06)+n3(u,v)*.07+BY[(y&3)*4+(i&3)]*.03,k=K[max(0,min(7,floor(p*24)))],q=(y*N+i)*4;a[q]=k[0];a[q+1]=k[1];a[q+2]=k[2];a[q+3]=255}x.putImageData(d,0,0);return c})();

/* ---- effects ---- */
const heat=['#fffbe0','#ffe684','#ffb63c','#ff7426','#c93a1c','#5b2a2c','#34262e'].map(rgb),chill=['#ffffff','#dcf8ff','#a6e8ff','#62c4f0','#3a86c8','#2a4f8a','#24324f'].map(rgb);
const blast=(K,seed)=>{const n=noise(9,seed),m=noise(20,seed+4);return Array.from({length:9},(_,f)=>{const S=96,c=mk(S,S),x=cx(c),d=x.createImageData(S,S),t=f/8;for(let y=0;y<S;y++)for(let i=0;i<S;i++){const u=(i-48)/46,v=(y-50+t*7)/44,r=hypot(u,v),w=n(((i/S)*.8+1)%1,((y+f*5)/S*.8+1)%1)*.6+m((i/S+1)%1,((y+f*8)/S+1)%1)*.4,R=.42+.58*(1-(1-t)**2.4),z=R-r-w*.42*(.5+t);if(z<0||z<(t>.45?(t-.45)*1.25*(w+.2):0))continue;const k=K[max(0,min(6,floor((1-z*1.9)*2.2+t*5.2+w*1.4-1)))],q=(y*S+i)*4;d.data[q]=k[0];d.data[q+1]=k[1];d.data[q+2]=k[2];d.data[q+3]=255}x.putImageData(d,0,0);return c})};
const boom=blast(heat,6),frostboom=blast(chill,12),dust=blast(['#d8d4bc','#c0bca6','#a4a392','#878a7e','#6c7369','#56605a','#48524e'].map(rgb),15);
const ball=F(4,(a,i)=>{const c=mk(44,28);flat(c,'#c93a1c',all(O(30,14,10,9),P(30,5,2,10+sin(a)*3,10,14,0,19+cos(a)*3,30,23)));flat(c,'#ff7426',all(O(30,14,8.4,7.4),P(30,7,9,11+sin(a)*2,15,14,8,18+cos(a)*2,30,21)));flat(c,'#ffc548',all(O(31,14,6.4,5.4),P(30,10,17,13,30,18)));flat(c,'#fff8d8',O(32.5,13.4,3.6,3));return c});
const flame=F(6,a=>{const c=mk(18,26),s=sin(a)*2,t=cos(a)*2;flat(c,'#d9431e',P(2,24,3,14+t,6+s,8,7,12,10+s,1+t,12,11,15,9+t,16,24));flat(c,'#ff9a2e',P(4,25,6,16+t,8+s,9+t,11,15,14,24));flat(c,'#ffe684',P(6.5,25,8+s*.5,16+t,11,25));return c});
const shard=[18,28,38].map((h,i)=>{const c=mk(26,h+4);part(c,'#7fd4f6',all(P(3,h+2,6,h*.45,10,h+2),P(8,h+2,13,2,18,h+2),P(16,h+2,21,h*.4,24,h+2)),{r:2,k:2});flat(c,'#ffffff',L(1.2,12,h*.35,11,h-2));return ink(c,'#1f4470')});
const spike=[24,34,44].map((h,i)=>{const c=mk(30,h+6);part(c,'#a87c50',all(P(4,h+3,8,h*.5,13,h+3),P(9,h+3,15,2,22,h+3),P(19,h+3,24,h*.55,28,h+3)),{r:3,k:2,t:(u,v)=>v%6==0?-.8:0});part(c,'#6b4c34',P(1,h+5,6,h,14,h+2,22,h-1,29,h+5),{r:2});return ink(c)});
const meteor=(()=>{const c=mk(48,46);part(c,'#5d4038',P(5,24,10,9,24,3,38,8,44,24,36,40,20,43,9,37),{r:6});flat(c,'#ff7426',all(L(3,14,14,20,22,14,32),L(3,28,8,30,20,38,26),L(3,22,38,28,30,36,36)));flat(c,'#ffd45a',all(L(1.2,14,14,20,22,14,32),L(1.2,28,8,30,20,38,26),L(1.2,22,38,28,30,36,36)));flat(c,'#ffb63c',x=>{x.lineWidth=3;x.beginPath();x.arc(24,23,20,.4,2.6);x.stroke()});return ink(c,'#7a2214')})();
const gem=['#3ee0bd','#a884ff','#ffb838'].map((k,i)=>{const s=[14,16,20][i],c=mk(s,s+4);part(c,k,P(s/2,1,s-2,s*.38,s/2,s+2,2,s*.38),{r:2,k:2.2});flat(c,'#ffffff',L(1,s/2-2,s*.36,s/2,4));return ink(c)});
const coin=[7,5,1.6,5].map(r=>{const c=mk(18,18);part(c,'#f0b02e',O(9,9,r,7),{r:2,k:2});if(r>3)flat(c,'#a86a1a',L(1.2,9,5.6,9,12.4));return ink(c)});
const heart=(()=>{const c=mk(26,24);part(c,'#e2404c',all(O(8,8,6,6),O(18,8,6,6),P(2.4,10,23.6,10,13,22)),{r:4,k:2});flat(c,'#fff',O(7,6,1.8,1.3,-.6));return ink(c)})();
/* soft-edged dithered shadow */
const shade=(()=>{const c=mk(64,28),x=cx(c);for(let y=0;y<28;y++)for(let i=0;i<64;i++){const r=hypot((i-31.5)/32,(y-13.5)/14);if(r+BY[(y&3)*4+(i&3)]*.22<.86){x.fillStyle='rgba(6,9,18,.5)';x.fillRect(i,y,1,1)}}return c})();
return{mk,tint,baked,noise,eagle,bridge,lava,boom,frostboom,dust,ball,flame,shard,spike,meteor,gem,coin,heart,shade}
})();
