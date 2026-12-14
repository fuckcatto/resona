const _$0=22050,_$1=44,_$2=8800,_$3=2*Math.PI; const _$4=()=>{}; const _$5=()=>Promise.resolve();
let _$6, _$7, _$8;
async function _$9(){
 const _$a=await fetch(new URL('core.wasm',self.location.href));
 if(!_$a.ok)throw Error('Audio engine unavailable');
 const {instance}=await WebAssembly.instantiate(await _$a.arrayBuffer());
 _$6=instance.exports;
 _$7=new Float64Array(_$6.memory.buffer,_$6.rptr(),8192);_$8=new Float64Array(_$6.memory.buffer,_$6.iptr(),8192);
 const _$b=new Float64Array(_$6.memory.buffer,_$6.cptr(),4096),_$c=new Float64Array(_$6.memory.buffer,_$6.sptr(),4096);
 for(let _$d=0;_$d<4096;_$d++){_$b[_$d]=Math.cos(-_$3*_$d/8192);_$c[_$d]=Math.sin(-_$3*_$d/8192);}
}
function _$e(_$f,_$g){const _$h=_$f.length;_$7.set(_$f);_$8.set(_$g);_$6.transform(_$h);_$f.set(_$7.subarray(0,_$h));_$g.set(_$8.subarray(0,_$h));}
function _$i(_$j,_$k,_$l){let _$m=Float64Array.from({length:_$j},(_$n,_$o)=>.5-.5*Math.cos(_$3*_$o/_$j));return {n:_$j,lo:_$k,hi:_$l,win:_$m,scale:2/_$m.reduce((_$p,_$q)=>_$p+_$q,0),r:new Float64Array(_$j),im:new Float64Array(_$j),mag:new Float64Array(_$j/2),phase:new Float64Array(_$j/2),prevMag:new Float64Array(_$j/2),prevPhase:new Float64Array(_$j/2),last:null}}
function _$r(_$s,_$t,_$u){let {n,lo,hi,win,scale,r,im,mag,phase,prevMag,prevPhase}=_$s;for(let _$v=0;_$v<n;_$v++){let _$w=_$u+_$v-n/2;r[_$v]=(_$w>=0&&_$w<_$t.length?_$t[_$w]:0)*win[_$v];im[_$v]=0}_$e(r,im);for(let _$x=Math.max(0,Math.floor(lo*n/_$0)-2);_$x<Math.min(mag.length,Math.ceil(hi*n/_$0)+2);_$x++){mag[_$x]=Math.hypot(r[_$x],im[_$x])*scale;phase[_$x]=Math.atan2(im[_$x],r[_$x])}let _$y=[],_$z=_$u-_$s.last;for(let _$10=Math.max(1,Math.floor(lo*n/_$0)-1);_$10<Math.min(mag.length-1,Math.ceil(hi*n/_$0)+1);_$10++){if(mag[_$10]<.00012||mag[_$10]<mag[_$10-1]||mag[_$10]<mag[_$10+1])continue;let _$11=Math.log(mag[_$10-1]+1e-12),_$12=Math.log(mag[_$10]+1e-12),_$13=Math.log(mag[_$10+1]+1e-12),_$14=Math.max(-.5,Math.min(.5,.5*(_$11-_$13)/(_$11-2*_$12+_$13||-1e-12))),_$15=(_$10+_$14)*_$0/n,_$16=Math.exp(_$12-.25*(_$11-_$13)*_$14);if(_$s.last!==null&&_$z>0&&prevMag[_$10]>mag[_$10]*.25&&prevMag[_$10]<mag[_$10]*4){let _$17=phase[_$10]-prevPhase[_$10]-_$3*_$15*_$z/_$0;_$17-=_$3*Math.round(_$17/_$3);let _$18=_$15+_$17*_$0/(_$3*_$z);if(Math.abs(_$18-_$15)<_$0/n*.45)_$15=_$18*.85+_$15*.15}if(_$15>=lo&&_$15<hi)_$y.push([_$15,Math.min(1,_$16),((phase[_$10]+Math.PI*_$10+Math.PI/2)%_$3+_$3)%_$3])}prevMag.set(mag);prevPhase.set(phase);_$s.last=_$u;return _$y}

function _$19(_$1a,_$1b,_$1c){let _$1d=_$1b.map(_$1e=>[_$1e[0],0,_$1e[2]||0]),_$1f=new Uint8Array(_$1c),_$1g=new Uint8Array(_$1a.length),_$1h=_$1b.map(_$1i=>Math.log(_$1i[0]));for(let _$1j=0;_$1j<_$1a.length;_$1j++){let _$1k=Math.log(_$1a[_$1j][0]),_$1l=-1,_$1m=.045;for(let _$1n=0;_$1n<_$1c;_$1n++){if(_$1f[_$1n]||!_$1b[_$1n][1])continue;let _$1o=Math.abs(_$1k-_$1h[_$1n]);if(_$1o<_$1m){_$1l=_$1n;_$1m=_$1o}}if(_$1l>=0){_$1d[_$1l]=_$1a[_$1j];_$1f[_$1l]=1;_$1g[_$1j]=1}}let _$1p=[];for(let _$1q=0;_$1q<_$1c;_$1q++)if(!_$1f[_$1q]&&!_$1b[_$1q][1])_$1p.push(_$1q);for(let _$1r=0,_$1s=0;_$1r<_$1a.length&&_$1s<_$1p.length;_$1r++)if(!_$1g[_$1r])_$1d[_$1p[_$1s++]]=_$1a[_$1r];return _$1d}
function _$1t(_$1u,_$1v,_$1w){for(let [f,a,p] of _$1u){let _$1x=Math.round(Math.max(_$1,Math.min(_$2,f))*4);_$1v[_$1w++]=_$1x&255;_$1v[_$1w++]=_$1x>>8;_$1v[_$1w++]=Math.round(Math.sqrt(Math.max(0,Math.min(1,a)))*255);_$1v[_$1w++]=Math.round(((p||0)/_$3)*256)&255}return _$1w}
function _$1y(_$1z,_$20){let _$21=_$1z[_$20+2]/255;return [(_$1z[_$20]+256*_$1z[_$20+1])/4,_$21*_$21,_$1z[_$20+3]*_$3/256]}
async function _$22(_$23,_$24,_$25,_$26,_$27=()=>{}){let _$28=new Float32Array(_$26),_$29=new Float64Array(_$24),_$2a=_$23.length/(_$24*4);for(let _$2b=0;_$2b<_$2a-1;_$2b++){let _$2c=Math.round(_$2b*_$0/_$25),_$2d=Math.min(_$26,Math.round((_$2b+1)*_$0/_$25)),_$2e=_$2d-_$2c;if(_$2e<=0)continue;for(let _$2f=0;_$2f<_$24;_$2f++){let _$2g=(_$2b*_$24+_$2f)*4,[fa,aa,pa]=_$1y(_$23,_$2g),[fb,ab,pb]=_$1y(_$23,_$2g+_$24*4);if(!aa)fa=fb;if(!ab)fb=fa;let _$2h=_$3*fa/_$0,_$2i=_$3*(fb-fa)/_$0/_$2e,_$2j=_$29[_$2f];if(_$2b===0&&aa)_$2j=pa;if(!aa&&ab)_$2j=pb-_$2e*_$2h;if(aa===0&&ab===0)continue;let _$2k=Math.sin(_$2j),_$2l=Math.cos(_$2j),_$2m=Math.sin(_$2h),_$2n=Math.cos(_$2h),_$2o=Math.sin(_$2i),_$2p=Math.cos(_$2i),_$2q=aa,_$2r=(ab-aa)/_$2e;for(let _$2s=_$2c;_$2s<_$2d;_$2s++){_$28[_$2s]+=_$2k*_$2q;let _$2t=_$2k*_$2n+_$2l*_$2m;_$2l=_$2l*_$2n-_$2k*_$2m;_$2k=_$2t;_$2t=_$2m*_$2p+_$2n*_$2o;_$2n=_$2n*_$2p-_$2m*_$2o;_$2m=_$2t;_$2q+=_$2r}_$29[_$2f]=(_$2j+_$2e*_$2h+_$2e*(_$2e-1)*_$2i/2)%_$3}if(_$2b%120===0){_$4();_$27(_$2b/_$2a);await _$5()}}return _$28}
async function _$2u(_$2v,_$2w,_$2x,_$2y=()=>{}){let _$2z=Math.ceil(_$2v.length/_$0*_$2x)+1,_$30=new Uint8Array(_$2z*_$2w*4),_$31=Array.from({length:_$2w},()=>[440,0,0]),_$32=[_$i(8192,_$1,180),_$i(4096,180,550),_$i(2048,550,1800),_$i(1024,1800,4200),_$i(512,4200,_$2+.01)];let _$33=_$34=>_$34[1]*(1+0.22*Math.min(2,Math.max(0,Math.log2(_$34[0]/700))));for(let _$35=0;_$35<_$2z;_$35++){let _$36=_$32.flatMap(_$37=>_$r(_$37,_$2v,Math.round(_$35*_$0/_$2x))).sort((_$38,_$39)=>_$33(_$39)-_$33(_$38)).slice(0,_$2w);_$31=_$19(_$36,_$31,_$2w);_$1t(_$31,_$30,_$35*_$2w*4);if(_$35%12===0){_$4();_$2y(_$35/_$2z);await _$5()}}return {frames:_$2z,bytes:_$30}}
function _$3d(_$3e){let _$3f=0,_$3g=0;for(let _$3h of _$3e){_$3f=Math.max(_$3f,Math.abs(_$3h));_$3g+=_$3h*_$3h}return {peak:_$3f,rms:Math.sqrt(_$3g/Math.max(1,_$3e.length))}}

function _$3i(_$3j,_$3k,_$3l,_$3m){let _$3n=new Float64Array(_$3m+1),_$3o=new Float64Array(_$3m+1),_$3p=new Float64Array(_$3m),_$3q=new Float64Array(_$3m),_$3r=new Float64Array(_$3m).fill(15.99);for(let _$3s=0;_$3s<_$3m;_$3s++){let _$3t=Math.min(_$3j.length,Math.ceil(_$3s*_$0/_$3l)),_$3u=Math.min(_$3j.length,Math.ceil((_$3s+1)*_$0/_$3l)),_$3v=0,_$3w=0;for(let _$3x=_$3t;_$3x<_$3u;_$3x++){_$3v+=_$3j[_$3x]*_$3j[_$3x];_$3w+=_$3k[_$3x]*_$3k[_$3x];_$3p[_$3s]=Math.max(_$3p[_$3s],Math.abs(_$3k[_$3x]))}_$3n[_$3s+1]=_$3n[_$3s]+_$3v;_$3o[_$3s+1]=_$3o[_$3s]+_$3w;if(_$3p[_$3s]>0){let _$3y=.98/_$3p[_$3s];_$3r[_$3s]=Math.min(_$3r[_$3s],_$3y);if(_$3s+1<_$3m)_$3r[_$3s+1]=Math.min(_$3r[_$3s+1],_$3y)}}let _$3z=0;for(let _$40=0;_$40<_$3m;_$40++){let _$41=Math.max(0,_$40-2),_$42=Math.min(_$3m,_$40+3),_$43=_$3n[_$42]-_$3n[_$41],_$44=_$3o[_$42]-_$3o[_$41],_$45=_$43<1e-12?0:Math.min(8,Math.sqrt(_$43/Math.max(_$44,1e-12)));_$3z+=(_$45-_$3z)*(_$45<_$3z?.75:.55);_$3q[_$40]=_$3z}let _$46=_$3d(_$3j).rms;const _$47=new Float64Array(_$3m),_$48=new Float64Array(_$3m),_$49=new Float64Array(_$3m);for(let _$4a=0;_$4a<_$3k.length;_$4a++){let _$4b=_$4a*_$3l/_$0,_$4c=Math.min(_$3m-1,Math.floor(_$4b)),_$4d=_$4b-_$4c,_$4e=_$3k[_$4a]*_$3k[_$4a];_$47[_$4c]+=_$4e*(1-_$4d)**2;_$48[_$4c]+=_$4e*2*_$4d*(1-_$4d);_$49[_$4c]+=_$4e*_$4d*_$4d}function _$4f(_$4g){let _$4h=0;for(let _$4i=0;_$4i<_$3m;_$4i++){let _$4j=Math.min(_$4i+1,_$3m-1),_$4k=Math.min(_$3r[_$4i],_$3q[_$4i]*_$4g),_$4l=Math.min(_$3r[_$4j],_$3q[_$4j]*_$4g);_$4h+=_$47[_$4i]*_$4k*_$4k+_$48[_$4i]*_$4k*_$4l+_$49[_$4i]*_$4l*_$4l}return Math.sqrt(_$4h/Math.max(1,_$3k.length))}let _$4m=0,_$4n=8;for(let _$4o=0;_$4o<14;_$4o++){let _$4p=(_$4m+_$4n)/2;if(_$4f(_$4p)<_$46)_$4m=_$4p;else _$4n=_$4p}let _$4q=(_$4m+_$4n)/2,_$4r=new Uint8Array(_$3m*2),_$4s=new DataView(_$4r.buffer);for(let _$4t=0;_$4t<_$3m;_$4t++){let _$4u=Math.floor(Math.min(_$3r[_$4t],_$3q[_$4t]*_$4q)*4096);_$4s.setUint16(_$4t*2,_$4u,true);_$3q[_$4t]=_$4u/4096}for(let _$4v=0;_$4v<_$3k.length;_$4v++){let _$4w=_$4v*_$3l/_$0,_$4x=Math.min(_$3m-1,Math.floor(_$4w)),_$4y=_$4w-_$4x;_$3k[_$4v]*=_$3q[_$4x]*(1-_$4y)+_$3q[Math.min(_$4x+1,_$3m-1)]*_$4y}return {quant:_$4r,master:1,limited:_$46>1e-8&&_$3d(_$3k).rms<_$46*Math.pow(10,-.05/20)}}



function _$4z(_$50){const _$51=crypto.getRandomValues(new Uint32Array(1))[0],_$52=new DataView(_$50.buffer,_$50.byteOffset,_$50.byteLength);let _$53=_$51,_$54=0;let _$55=0;for(;_$55+4<=_$50.length;_$55+=4){let _$56=_$52.getUint32(_$55,true);_$54=(Math.imul(_$54,31)+_$56)>>>0;_$53=(Math.imul(_$53,1664525)+1013904223)>>>0;_$52.setUint32(_$55,(_$56^_$53)>>>0,true)}for(;_$55<_$50.length;_$55++){let _$57=_$50[_$55];_$54=(Math.imul(_$54,31)+_$57)>>>0;_$53=(Math.imul(_$53,1664525)+1013904223)>>>0;_$50[_$55]=_$57^(_$53&255)}return {seed:_$51,hash:_$54}}
function _$58(_$59){let _$5a=[];for(let _$5b=0;_$5b<_$59.length;_$5b+=12000){let _$5c=_$59.subarray(_$5b,_$5b+12000);_$5a.push(btoa(String.fromCharCode(..._$5c)))}return _$5a}
function _$5d(_$5e,_$5f){let _$5g=_$5f?'local chunks = {\n'+_$5e.chunks.map(_$5h=>'"'+_$5h+'"').join(',\n')+'\n}':`local chunks = {}\nfor i=1,${_$5e.chunks.length} do\n local module = script:WaitForChild(string.format("Data%06d",i),10)\n if not module then warn("Resona: missing data module",i) return end\n chunks[i] = require(module)\nend`;
return `-- Resona | resona.lol
local SoundService = game:GetService("SoundService")
local RunService = game:GetService("RunService")
local ASSET = "rbxassetid://73045170705482"
local RATE, DURATION, VOICES = ${_$5e.rate}, ${_$5e.duration}, ${_$5e.count}
local FRAMES, BYTES = ${_$5e.frames}, ${_$5e.bytes.length}
local MASTER = ${_$5e.master.toFixed(8)}
local SEED, CHECKSUM = ${_$5e.seed}, ${_$5e.hash}
local AUTO = ${_$5e.mode==='auto'?'true':'false'}
local LOOP_START, LOOP_END = ${_$5e.start}, ${_$5e.end}
${_$5g}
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
function _$5i(_$5j){return _$5j.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function _$5k(_$5l){let _$5m=_$5l.chunks.map((_$5n,_$5o)=>`<Item class="ModuleScript" referent="RBX${_$5o+2}"><Properties><string name="Name">Data${String(_$5o+1).padStart(6,'0')}</string><ProtectedString name="Source">return "${_$5n}"</ProtectedString></Properties></Item>`).join('');return `<?xml version="1.0" encoding="utf-8"?><roblox version="4"><External>null</External><External>nil</External><Item class="LocalScript" referent="RBX1"><Properties><string name="Name">ResonaSynth</string><bool name="Disabled">false</bool><ProtectedString name="Source">${_$5i(_$5d(_$5l,false))}</ProtectedString></Properties>${_$5m}</Item></roblox>`}


const _$5p=128,_$5q=60;
function _$5r(_$5s){
 const _$5t=_$6m;
 const _$5u=Math.round(.85*_$0),_$5v=_$5s.length<_$5t.length+_$5u+.8*_$0?_$5t.length+_$5u:0,_$5w=Math.max(_$5v+_$5s.length,_$5t.length+_$5u),_$5x=new Float32Array(_$5w);_$5x.set(_$5s,_$5v);
 const _$5y=_$3d(_$5t),_$5z=_$3d(_$5s.subarray(0,Math.min(_$5s.length,_$5t.length+_$5u))),_$60=Math.min(Math.max(.045,Math.min(.16,_$5z.rms*1.15))/Math.max(_$5y.rms,1e-8),.55/Math.max(_$5y.peak,1e-8));
 let _$61=0,_$62=0;for(let _$63=0;_$63<Math.min(_$5w,_$5t.length+_$5u);_$63++){let _$64=Math.max(0,Math.min(1,(_$63-_$5t.length)/_$5u));_$64=_$64*_$64*(3-2*_$64);const _$65=1-Math.exp(-2*Math.PI*420*Math.pow(8800/420,_$64)/_$0),_$66=_$5x[_$63];_$61+=_$65*(_$66-_$61);_$62+=_$65*(_$61-_$62);const _$67=(_$62*(1-_$64)+_$66*_$64)*(.25+.75*_$64),_$68=_$63<_$5t.length?_$5t[_$63]*_$60*Math.min(1,_$63/(_$0*.018),(_$5t.length-1-_$63)/(_$0*.025)):0;_$5x[_$63]=Math.max(-.98,Math.min(.98,_$67+_$68));}
 return {out:_$5x,offset:_$5v};
}
function _$69(_$6a){const _$6b=new ArrayBuffer(44+_$6a.length*2),_$6c=new DataView(_$6b),_$6d=new Uint8Array(_$6b);_$6d.set([82,73,70,70],0);_$6c.setUint32(4,_$6b.byteLength-8,true);_$6d.set([87,65,86,69,102,109,116,32],8);_$6c.setUint32(16,16,true);_$6c.setUint16(20,1,true);_$6c.setUint16(22,1,true);_$6c.setUint32(24,_$0,true);_$6c.setUint32(28,_$0*2,true);_$6c.setUint16(32,2,true);_$6c.setUint16(34,16,true);_$6d.set([100,97,116,97],36);_$6c.setUint32(40,_$6a.length*2,true);for(let _$6e=0;_$6e<_$6a.length;_$6e++)_$6c.setInt16(44+_$6e*2,Math.round(Math.max(-1,Math.min(1,_$6a[_$6e]))*32767),true);return _$6b;}
let _$6f=0;function _$6g(_$6h,_$6i,_$6j,_$6k=false){const _$6l=Date.now();if(!_$6k&&_$6l-_$6f<200)return;_$6f=_$6l; self.postMessage({type:'progress',phase:_$6h,p:_$6i});}
let _$6m;self.onmessage=async({data:workerData})=>{try{await _$9();const _$6n=await fetch(new URL('signature.bin',self.location.href));if(!_$6n.ok)throw Error('Signature unavailable');_$6m=new Float32Array(await _$6n.arrayBuffer());const _$6o=new Float32Array(workerData.pcm);for(let _$6p=0;_$6p<_$6o.length;_$6p++){if(!Number.isFinite(_$6o[_$6p])||Math.abs(_$6o[_$6p])>4)throw Error('Invalid PCM samples');}_$6g('Mixing signature',.04,void 0,true);const {out,offset}=_$5r(_$6o);_$6g('Analyzing audio',.06,void 0,true);const {frames,bytes}=await _$2u(out,_$5p,_$5q,(_$6q,_$6r)=>_$6g('Analyzing audio',.06+.66*_$6q,void 0));_$6g('Reconstructing',.72,void 0,true);const _$6s=await _$22(bytes,_$5p,_$5q,out.length,(_$6t,_$6u)=>_$6g('Reconstructing',.72+.20*_$6t,void 0));_$6g('Matching levels',.93,void 0,true);const {quant,master,limited}=_$3i(out,_$6s,_$5q,frames);const _$6v=_$3d(out),_$6w=_$3d(_$6s);_$6g('Preparing export',.97,void 0,true);const _$6x=new Uint8Array(bytes.length+quant.length);_$6x.set(bytes);_$6x.set(quant,bytes.length);const {seed,hash}=_$4z(_$6x);const _$6y={count:_$5p,rate:_$5q,duration:out.length/_$0,frames,bytes:_$6x,chunks:_$58(_$6x),master,mode:workerData.mode,start:workerData.start,end:workerData.end,seed,hash};const _$6z=_$5d({..._$6y,chunks:["__RESONA_DATA__"]},true),_$70=_$5d(_$6y,false);const _$71=_$69(_$6s);self.postMessage({type:'result',duration:_$6y.duration,sourceDuration:_$6o.length/_$0,offset:offset/_$0,preview:_$71,chunks:_$6y.chunks,template:_$6z,modelTemplate:_$70},[_$71]);}catch(_$72){self.postMessage({type:'error',message:_$72.message||'Conversion failed'});}};
