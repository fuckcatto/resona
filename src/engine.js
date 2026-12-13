const SR=22050,MIN=44,MAX=8800,TAU=2*Math.PI; const check=()=>{}; const yieldUI=()=>Promise.resolve();
let kernel, wr, wi;
async function initKernel(){
 const response=await fetch(new URL('core.wasm',self.location.href));
 if(!response.ok)throw Error('Audio engine unavailable');
 const {instance}=await WebAssembly.instantiate(await response.arrayBuffer());
 kernel=instance.exports;
 wr=new Float64Array(kernel.memory.buffer,kernel.rptr(),8192);wi=new Float64Array(kernel.memory.buffer,kernel.iptr(),8192);
 const cos=new Float64Array(kernel.memory.buffer,kernel.cptr(),4096),sin=new Float64Array(kernel.memory.buffer,kernel.sptr(),4096);
 for(let i=0;i<4096;i++){cos[i]=Math.cos(-TAU*i/8192);sin[i]=Math.sin(-TAU*i/8192);}
}
function fft(re,im){const n=re.length;wr.set(re);wi.set(im);kernel.transform(n);re.set(wr.subarray(0,n));im.set(wi.subarray(0,n));}
function band(n,lo,hi){let win=Float64Array.from({length:n},(_,i)=>.5-.5*Math.cos(TAU*i/n));return {n,lo,hi,win,scale:2/win.reduce((a,b)=>a+b,0),r:new Float64Array(n),im:new Float64Array(n),mag:new Float64Array(n/2),phase:new Float64Array(n/2),prevMag:new Float64Array(n/2),prevPhase:new Float64Array(n/2),last:null}}
function analyzeBand(b,x,center){let {n,lo,hi,win,scale,r,im,mag,phase,prevMag,prevPhase}=b;for(let i=0;i<n;i++){let j=center+i-n/2;r[i]=(j>=0&&j<x.length?x[j]:0)*win[i];im[i]=0}fft(r,im);for(let k=Math.max(0,Math.floor(lo*n/SR)-2);k<Math.min(mag.length,Math.ceil(hi*n/SR)+2);k++){mag[k]=Math.hypot(r[k],im[k])*scale;phase[k]=Math.atan2(im[k],r[k])}let p=[],delta=center-b.last;for(let k=Math.max(1,Math.floor(lo*n/SR)-1);k<Math.min(mag.length-1,Math.ceil(hi*n/SR)+1);k++){if(mag[k]<.00012||mag[k]<mag[k-1]||mag[k]<mag[k+1])continue;let a=Math.log(mag[k-1]+1e-12),v=Math.log(mag[k]+1e-12),c=Math.log(mag[k+1]+1e-12),d=Math.max(-.5,Math.min(.5,.5*(a-c)/(a-2*v+c||-1e-12))),f=(k+d)*SR/n,amp=Math.exp(v-.25*(a-c)*d);if(b.last!==null&&delta>0&&prevMag[k]>mag[k]*.25&&prevMag[k]<mag[k]*4){let q=phase[k]-prevPhase[k]-TAU*f*delta/SR;q-=TAU*Math.round(q/TAU);let refined=f+q*SR/(TAU*delta);if(Math.abs(refined-f)<SR/n*.45)f=refined*.85+f*.15}if(f>=lo&&f<hi)p.push([f,Math.min(1,amp),((phase[k]+Math.PI*k+Math.PI/2)%TAU+TAU)%TAU])}prevMag.set(mag);prevPhase.set(phase);b.last=center;return p}
// Track partials without reassigning a still-audible oscillator to an unrelated note.
function track(peaks,prev,count){let next=prev.map(v=>[v[0],0,v[2]||0]),used=new Uint8Array(count),taken=new Uint8Array(peaks.length),logs=prev.map(v=>Math.log(v[0]));for(let k=0;k<peaks.length;k++){let target=Math.log(peaks[k][0]),best=-1,dist=.045;for(let j=0;j<count;j++){if(used[j]||!prev[j][1])continue;let d=Math.abs(target-logs[j]);if(d<dist){best=j;dist=d}}if(best>=0){next[best]=peaks[k];used[best]=1;taken[k]=1}}let free=[];for(let j=0;j<count;j++)if(!used[j]&&!prev[j][1])free.push(j);for(let k=0,i=0;k<peaks.length&&i<free.length;k++)if(!taken[k])next[free[i++]]=peaks[k];return next}
function encodeFrame(row,bytes,offset){for(let [f,a,p] of row){let q=Math.round(Math.max(MIN,Math.min(MAX,f))*4);bytes[offset++]=q&255;bytes[offset++]=q>>8;bytes[offset++]=Math.round(Math.sqrt(Math.max(0,Math.min(1,a)))*255);bytes[offset++]=Math.round(((p||0)/TAU)*256)&255}return offset}
function voice(bytes,offset){let a=bytes[offset+2]/255;return [(bytes[offset]+256*bytes[offset+1])/4,a*a,bytes[offset+3]*TAU/256]}
async function synth(bytes,count,rate,len,progress=()=>{}){let out=new Float32Array(len),phase=new Float64Array(count),total=bytes.length/(count*4);for(let frame=0;frame<total-1;frame++){let i0=Math.round(frame*SR/rate),i1=Math.min(len,Math.round((frame+1)*SR/rate)),n=i1-i0;if(n<=0)continue;for(let j=0;j<count;j++){let o=(frame*count+j)*4,[fa,aa,pa]=voice(bytes,o),[fb,ab,pb]=voice(bytes,o+count*4);if(!aa)fa=fb;if(!ab)fb=fa;let w=TAU*fa/SR,dw=TAU*(fb-fa)/SR/n,p=phase[j];if(frame===0&&aa)p=pa;if(!aa&&ab)p=pb-n*w;if(aa===0&&ab===0)continue;let sn=Math.sin(p),cs=Math.cos(p),sw=Math.sin(w),cw=Math.cos(w),sd=Math.sin(dw),cd=Math.cos(dw),a=aa,da=(ab-aa)/n;for(let i=i0;i<i1;i++){out[i]+=sn*a;let t=sn*cw+cs*sw;cs=cs*cw-sn*sw;sn=t;t=sw*cd+cw*sd;cw=cw*cd-sw*sd;sw=t;a+=da}phase[j]=(p+n*w+n*(n-1)*dw/2)%TAU}if(frame%120===0){check();progress(frame/total,{frame:frame+1,total:total-1,samples:i1,totalSamples:len});await yieldUI()}}return out}
async function analyze(x,count,rate,progress=()=>{}){let frames=Math.ceil(x.length/SR*rate)+1,bytes=new Uint8Array(frames*count*4),prev=Array.from({length:count},()=>[440,0,0]),bands=[band(8192,MIN,180),band(4096,180,550),band(2048,550,1800),band(1024,1800,4200),band(512,4200,MAX+.01)];let score=p=>p[1]*(1+0.22*Math.min(2,Math.max(0,Math.log2(p[0]/700))));for(let i=0;i<frames;i++){let p=bands.flatMap(b=>analyzeBand(b,x,Math.round(i*SR/rate))).sort((a,b)=>score(b)-score(a)).slice(0,count);prev=track(p,prev,count);encodeFrame(prev,bytes,i*count*4);if(i%12===0){check();progress(i/frames,{frame:i+1,total:frames,seconds:i/rate,active:prev.reduce((n,v)=>n+(v[1]>0),0),peaks:p.slice(0,5).map(v=>[v[0],v[1]])});await yieldUI()}}return {frames,bytes}}
function levels(x){let peak=0,sq=0;for(let v of x){peak=Math.max(peak,Math.abs(v));sq+=v*v}return {peak,rms:Math.sqrt(sq/Math.max(1,x.length))}}
// Local peak constraints avoid one transient lowering the entire track.
function matchEnvelope(x,y,rate,frames){let a=new Float64Array(frames+1),b=new Float64Array(frames+1),peak=new Float64Array(frames),g=new Float64Array(frames),caps=new Float64Array(frames).fill(15.99);for(let k=0;k<frames;k++){let l=Math.min(x.length,Math.ceil(k*SR/rate)),r=Math.min(x.length,Math.ceil((k+1)*SR/rate)),ax=0,by=0;for(let j=l;j<r;j++){ax+=x[j]*x[j];by+=y[j]*y[j];peak[k]=Math.max(peak[k],Math.abs(y[j]))}a[k+1]=a[k]+ax;b[k+1]=b[k]+by;if(peak[k]>0){let c=.98/peak[k];caps[k]=Math.min(caps[k],c);if(k+1<frames)caps[k+1]=Math.min(caps[k+1],c)}}let smooth=0;for(let k=0;k<frames;k++){let l=Math.max(0,k-2),r=Math.min(frames,k+3),ax=a[r]-a[l],by=b[r]-b[l],desired=ax<1e-12?0:Math.min(8,Math.sqrt(ax/Math.max(by,1e-12)));smooth+=(desired-smooth)*(desired<smooth?.75:.55);g[k]=smooth}let target=levels(x).rms;const e0=new Float64Array(frames),e1=new Float64Array(frames),e2=new Float64Array(frames);for(let i=0;i<y.length;i++){let t=i*rate/SR,k=Math.min(frames-1,Math.floor(t)),u=t-k,q=y[i]*y[i];e0[k]+=q*(1-u)**2;e1[k]+=q*2*u*(1-u);e2[k]+=q*u*u}function energy(mult){let sq=0;for(let k=0;k<frames;k++){let n=Math.min(k+1,frames-1),v=Math.min(caps[k],g[k]*mult),w=Math.min(caps[n],g[n]*mult);sq+=e0[k]*v*v+e1[k]*v*w+e2[k]*w*w}return Math.sqrt(sq/Math.max(1,y.length))}let lo=0,hi=8;for(let j=0;j<14;j++){let mid=(lo+hi)/2;if(energy(mid)<target)lo=mid;else hi=mid}let mult=(lo+hi)/2,quant=new Uint8Array(frames*2),view=new DataView(quant.buffer);for(let k=0;k<frames;k++){let q=Math.floor(Math.min(caps[k],g[k]*mult)*4096);view.setUint16(k*2,q,true);g[k]=q/4096}for(let i=0;i<y.length;i++){let t=i*rate/SR,k=Math.min(frames-1,Math.floor(t)),u=t-k;y[i]*=g[k]*(1-u)+g[Math.min(k+1,frames-1)]*u}return {quant,master:1,limited:target>1e-8&&levels(y).rms<target*Math.pow(10,-.05/20)}}



function maskPayload(bytes){const seed=crypto.getRandomValues(new Uint32Array(1))[0],view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let key=seed,hash=0;let i=0;for(;i+4<=bytes.length;i+=4){let v=view.getUint32(i,true);hash=(Math.imul(hash,31)+v)>>>0;key=(Math.imul(key,1664525)+1013904223)>>>0;view.setUint32(i,(v^key)>>>0,true)}for(;i<bytes.length;i++){let v=bytes[i];hash=(Math.imul(hash,31)+v)>>>0;key=(Math.imul(key,1664525)+1013904223)>>>0;bytes[i]=v^(key&255)}return {seed,hash}}
function b64Chunks(bytes){let out=[];for(let i=0;i<bytes.length;i+=12000){let chunk=bytes.subarray(i,i+12000);out.push(btoa(String.fromCharCode(...chunk)))}return out}
function runtime(r,inline){let data=inline?'local chunks = {\n'+r.chunks.map(c=>'"'+c+'"').join(',\n')+'\n}':`local chunks = {}\nfor i=1,${r.chunks.length} do\n local module = script:WaitForChild(string.format("Data%06d",i),10)\n if not module then warn("Resona: missing data module",i) return end\n chunks[i] = require(module)\nend`;
return `-- Resona | resona.lol
local SoundService = game:GetService("SoundService")
local RunService = game:GetService("RunService")
local ASSET = "rbxassetid://73045170705482"
local RATE, DURATION, VOICES = ${r.rate}, ${r.duration}, ${r.count}
local FRAMES, BYTES = ${r.frames}, ${r.bytes.length}
local MASTER = ${r.master.toFixed(8)}
local SEED, CHECKSUM = ${r.seed}, ${r.hash}
local AUTO = ${r.mode==='auto'?'true':'false'}
local LOOP_START, LOOP_END = ${r.start}, ${r.end}
${data}
local map = {}
local alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
for i=1,64 do map[string.byte(alphabet,i)] = i-1 end
local raw = buffer.create(BYTES)
local offset = 0
for ci,chunk in ipairs(chunks) do
 for i=1,#chunk,4 do
  local a,b,c,d = string.byte(chunk,i,i+3)
  local v = (map[a] or 0)*262144+(map[b] or 0)*4096+(map[c] or 0)*64+(map[d] or 0)
  if offset < BYTES then buffer.writeu8(raw,offset,math.floor(v/65536)%256) offset += 1 end
  if offset < BYTES then buffer.writeu8(raw,offset,math.floor(v/256)%256) offset += 1 end
  if offset < BYTES then buffer.writeu8(raw,offset,v%256) offset += 1 end
 end
 if ci%16==0 then task.wait() end
end
if offset ~= BYTES then warn("Resona: incomplete data") return end
chunks = nil
local key, checksum = SEED, 0
local MOD = 4294967296
local pos = 0
while pos+4<=BYTES do
 key = (key*1664525+1013904223)%MOD
 local v = bit32.bxor(buffer.readu32(raw,pos),key)
 buffer.writeu32(raw,pos,v)
 checksum = (checksum*31+v)%MOD
 pos += 4
 if pos%262144==0 then task.wait() end
end
while pos<BYTES do
 key = (key*1664525+1013904223)%MOD
 local v = bit32.bxor(buffer.readu8(raw,pos),key%256)
 buffer.writeu8(raw,pos,v)
 checksum = (checksum*31+v)%MOD
 pos += 1
end
if checksum ~= CHECKSUM then warn("Resona: damaged audio data") return end
local old = SoundService:FindFirstChild("ResonaSynth")
if old then old:Destroy() end
local folder = Instance.new("Folder")
folder.Name = "ResonaSynth"
folder.Parent = SoundService
local function newSound()
 local s = Instance.new("Sound")
 s.SoundId = ASSET
 s.Volume = 0
 s.Parent = folder
 return s
end
local function fail(message)
 warn("Resona: "..message)
 folder:Destroy()
end
local probe = newSound()
local deadline = os.clock()+20
while not probe.IsLoaded and os.clock()<deadline do task.wait(0.05) end
if not probe.IsLoaded then fail("RoTube audio unavailable or missing permission") return end
if AUTO then
 probe.Volume = 0.025
 probe:Play()
 RunService.Heartbeat:Wait()
 local samples, peak = {}, 0
 local untilTime = os.clock()+8
 while probe.TimePosition<math.min(6,probe.TimeLength) and os.clock()<untilTime and probe.IsPlaying do
  RunService.Heartbeat:Wait()
  local loud = probe.PlaybackLoudness
  samples[#samples+1] = {probe.TimePosition,loud}
  peak = math.max(peak,loud)
 end
 probe:Stop()
 local bestA,bestB,a,b = nil,nil,nil,nil
 for _,p in ipairs(samples) do
  if peak>0 and p[2]>=peak*0.65 then
   if not a then a=p[1] end
   b=p[1]
   if not bestA or b-a>bestB-bestA then bestA,bestB=a,b end
  else a,b=nil,nil end
 end
 if not bestA or bestB-bestA<0.035 then fail("No stable tone detected; set a known audible loop region manually in the converter") return end
 LOOP_START=bestA+0.008
 LOOP_END=bestB-0.008
end
local cycles=math.floor((LOOP_END-LOOP_START)*440)
LOOP_END=LOOP_START+cycles/440
if LOOP_START<0 or cycles<4 or LOOP_END>probe.TimeLength then fail("Invalid loop interval") return end
probe:Destroy()
local sounds = {}
for i=1,VOICES do
 local s=newSound()
 s.PlaybackRegionsEnabled=true
 s.PlaybackRegion=NumberRange.new(LOOP_START,LOOP_END)
 s.LoopRegion=NumberRange.new(LOOP_START,LOOP_END)
 s.Looped=true
 sounds[i]=s
end
local readyBy=os.clock()+20
for _,s in ipairs(sounds) do
 while not s.IsLoaded and os.clock()<readyBy do task.wait() end
 if not s.IsLoaded then fail("Voice failed to load") return end
end
local function envelope(frame)
 return buffer.readu16(raw,FRAMES*VOICES*4+(frame-1)*2)/4096
end
local function get(frame,j)
 local o=((frame-1)*VOICES+j-1)*4
 local f=buffer.readu16(raw,o)/4
 local a=buffer.readu8(raw,o+2)/255
 return f,a*a,buffer.readu8(raw,o+3)/256
end
if not folder.Parent then return end
local active, lastPitch, lastVolume = {}, {}, {}
for j,s in ipairs(sounds) do
 s.Volume=0
 active[j]=false
 lastVolume[j]=0
end
local started=os.clock()
local lastTick=-1
while folder.Parent do
 local elapsed=os.clock()-started
 if elapsed>=DURATION then break end
 local t=elapsed*RATE
 local tick=math.floor(t)
 if tick==lastTick then RunService.Heartbeat:Wait() continue end
 lastTick=tick
 local k=math.min(FRAMES,math.floor(t)+1)
 local nextFrame=math.min(k+1,FRAMES)
 local u=math.clamp(t-(k-1),0,1)
 local ga,gb=envelope(k),envelope(nextFrame)
 local gain=MASTER*(ga+(gb-ga)*u)
 for j,s in ipairs(sounds) do
  local fa,aa,pa=get(k,j)
  local fb,ab,pb=get(nextFrame,j)
  local f=aa==0 and fb or ab==0 and fa or fa+(fb-fa)*u
  local pitch=math.clamp(f/440,0.1,20)
  local volume=math.clamp((aa+(ab-aa)*u)*gain,0,3)
  local needed=aa>0 or ab>0
  if needed and not active[j] then
   local cyclesAtStart = aa>0 and pa or (pb-fb/RATE)
   local phase = (cyclesAtStart+f*u/RATE)%1
   s.Volume=0
   s.PlaybackSpeed=pitch
   s:Play()
   s.TimePosition=LOOP_START+phase/440
   active[j]=true
   lastPitch[j]=pitch
   lastVolume[j]=0
  elseif not needed and active[j] then
   s.Volume=0
   s:Stop()
   active[j]=false
   lastVolume[j]=0
  end
  if active[j] then
   if not lastPitch[j] or math.abs(lastPitch[j]-pitch)>0.00005 then s.PlaybackSpeed=pitch lastPitch[j]=pitch end
   if math.abs(lastVolume[j]-volume)>0.00002 or volume==0 and lastVolume[j]~=0 then s.Volume=volume lastVolume[j]=volume end
  end
 end
 RunService.Heartbeat:Wait()
end
if folder.Parent then folder:Destroy() end
`}
function xml(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function model(r){let children=r.chunks.map((c,i)=>`<Item class="ModuleScript" referent="RBX${i+2}"><Properties><string name="Name">Data${String(i+1).padStart(6,'0')}</string><ProtectedString name="Source">return "${c}"</ProtectedString></Properties></Item>`).join('');return `<?xml version="1.0" encoding="utf-8"?><roblox version="4"><External>null</External><External>nil</External><Item class="LocalScript" referent="RBX1"><Properties><string name="Name">ResonaSynth</string><bool name="Disabled">false</bool><ProtectedString name="Source">${xml(runtime(r,false))}</ProtectedString></Properties>${children}</Item></roblox>`}


const count=128,rate=60;
function mix(x){
 const tag=signature;
 const fade=Math.round(.85*SR),offset=x.length<tag.length+fade+.8*SR?tag.length+fade:0,len=Math.max(offset+x.length,tag.length+fade),out=new Float32Array(len);out.set(x,offset);
 const tl=levels(tag),bl=levels(x.subarray(0,Math.min(x.length,tag.length+fade))),gain=Math.min(Math.max(.045,Math.min(.16,bl.rms*1.15))/Math.max(tl.rms,1e-8),.55/Math.max(tl.peak,1e-8));
 let l1=0,l2=0;for(let i=0;i<Math.min(len,tag.length+fade);i++){let t=Math.max(0,Math.min(1,(i-tag.length)/fade));t=t*t*(3-2*t);const k=1-Math.exp(-2*Math.PI*420*Math.pow(8800/420,t)/SR),m=out[i];l1+=k*(m-l1);l2+=k*(l1-l2);const bed=(l2*(1-t)+m*t)*(.25+.75*t),v=i<tag.length?tag[i]*gain*Math.min(1,i/(SR*.018),(tag.length-1-i)/(SR*.025)):0;out[i]=Math.max(-.98,Math.min(.98,bed+v));}
 return {out,offset};
}
function wave(x){const b=new ArrayBuffer(44+x.length*2),v=new DataView(b),u=new Uint8Array(b);u.set([82,73,70,70],0);v.setUint32(4,b.byteLength-8,true);u.set([87,65,86,69,102,109,116,32],8);v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,SR,true);v.setUint32(28,SR*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);u.set([100,97,116,97],36);v.setUint32(40,x.length*2,true);for(let i=0;i<x.length;i++)v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,x[i]))*32767),true);return b;}
let last=0;function report(phase,p,detail,force=false){const now=Date.now();if(!force&&now-last<200)return;last=now;/*DEV_TRACE*/ self.postMessage({type:'progress',phase,p});}
let signature;self.onmessage=async({data:workerData})=>{try{await initKernel();const response=await fetch(new URL('signature.bin',self.location.href));if(!response.ok)throw Error('Signature unavailable');signature=new Float32Array(await response.arrayBuffer());const x=new Float32Array(workerData.pcm);for(let i=0;i<x.length;i++){if(!Number.isFinite(x[i])||Math.abs(x[i])>4)throw Error('Invalid PCM samples');}report('Mixing signature',.04,'Preparing the opening',true);const {out,offset}=mix(x);report('Analyzing audio',.06,'0 frames',true);const {frames,bytes}=await analyze(out,count,rate,(t,d)=>report('Analyzing audio',.06+.66*t,`${d.frame.toLocaleString()} / ${d.total.toLocaleString()} frames · ${d.active} voices`));report('Reconstructing',.72,'Rendering preview',true);const y=await synth(bytes,count,rate,out.length,(t,d)=>report('Reconstructing',.72+.20*t,`${d.samples.toLocaleString()} / ${d.totalSamples.toLocaleString()} samples`));report('Matching levels',.93,'Measuring RMS',true);const {quant,master,limited}=matchEnvelope(out,y,rate,frames);const a=levels(out),b=levels(y);report('Preparing export',.97,'Encoding track',true);const packed=new Uint8Array(bytes.length+quant.length);packed.set(bytes);packed.set(quant,bytes.length);const {seed,hash}=maskPayload(packed);const r={count,rate,duration:out.length/SR,frames,bytes:packed,chunks:b64Chunks(packed),master,mode:workerData.mode,start:workerData.start,end:workerData.end,seed,hash};const template=runtime({...r,chunks:["__RESONA_DATA__"]},true),modelTemplate=runtime(r,false);const preview=wave(y);self.postMessage({type:'result',duration:r.duration,sourceDuration:x.length/SR,offset:offset/SR,preview,chunks:r.chunks,template,modelTemplate},[preview]);}catch(e){self.postMessage({type:'error',message:e.message||'Conversion failed'});}};
