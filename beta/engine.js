const _$0 = 22050, _$1 = 44, _$2 = 8800, _$3 = 2 * Math.PI;
const _$4 = () => { };
const _$5 = () => Promise.resolve();
let _$6, _$7, _$8;
async function _$9() {
    const _$a = await fetch(new URL('core.wasm', self.location.href));
    if (!_$a.ok)
        throw Error('Audio engine unavailable');
    const { instance } = await WebAssembly.instantiate(await _$a.arrayBuffer());
    _$6 = instance.exports;
    _$7 = new Float64Array(_$6.memory.buffer, _$6.rptr(), 8192);
    _$8 = new Float64Array(_$6.memory.buffer, _$6.iptr(), 8192);
    const _$b = new Float64Array(_$6.memory.buffer, _$6.cptr(), 4096), _$c = new Float64Array(_$6.memory.buffer, _$6.sptr(), 4096);
    for (let _$d = 0; _$d < 4096; _$d++) {
        _$b[_$d] = Math.cos(-_$3 * _$d / 8192);
        _$c[_$d] = Math.sin(-_$3 * _$d / 8192);
    }
}
function _$e(_$f, _$g) { const _$h = _$f.length; _$7.set(_$f); _$8.set(_$g); _$6.transform(_$h); _$f.set(_$7.subarray(0, _$h)); _$g.set(_$8.subarray(0, _$h)); }
function _$i(_$j, _$k, _$l) { let _$m = Float64Array.from({ length: _$j }, (_$n, _$o) => .5 - .5 * Math.cos(_$3 * _$o / _$j)); return { n: _$j, lo: _$k, hi: _$l, win: _$m, scale: 2 / _$m.reduce((_$p, _$q) => _$p + _$q, 0), r: new Float64Array(_$j), im: new Float64Array(_$j), mag: new Float64Array(_$j / 2), phase: new Float64Array(_$j / 2), prevMag: new Float64Array(_$j / 2), prevPhase: new Float64Array(_$j / 2), last: null }; }
function _$r(_$s, _$t, _$u) { let { n, lo, hi, win, scale, r, im, mag, phase, prevMag, prevPhase } = _$s; for (let _$v = 0; _$v < n; _$v++) {
    let _$w = _$u + _$v - n / 2;
    r[_$v] = (_$w >= 0 && _$w < _$t.length ? _$t[_$w] : 0) * win[_$v];
    im[_$v] = 0;
} _$e(r, im); for (let _$x = Math.max(0, Math.floor(lo * n / _$0) - 2); _$x < Math.min(mag.length, Math.ceil(hi * n / _$0) + 2); _$x++) {
    mag[_$x] = Math.hypot(r[_$x], im[_$x]) * scale;
    phase[_$x] = Math.atan2(im[_$x], r[_$x]);
} let _$y = [], _$z = _$u - _$s.last; for (let _$10 = Math.max(1, Math.floor(lo * n / _$0) - 1); _$10 < Math.min(mag.length - 1, Math.ceil(hi * n / _$0) + 1); _$10++) {
    if (mag[_$10] < .00012 || mag[_$10] < mag[_$10 - 1] || mag[_$10] < mag[_$10 + 1])
        continue;
    let _$11 = Math.log(mag[_$10 - 1] + 1e-12), _$12 = Math.log(mag[_$10] + 1e-12), _$13 = Math.log(mag[_$10 + 1] + 1e-12), _$14 = Math.max(-.5, Math.min(.5, .5 * (_$11 - _$13) / (_$11 - 2 * _$12 + _$13 || -1e-12))), _$15 = (_$10 + _$14) * _$0 / n, _$16 = Math.exp(_$12 - .25 * (_$11 - _$13) * _$14);
    if (_$s.last !== null && _$z > 0 && prevMag[_$10] > mag[_$10] * .25 && prevMag[_$10] < mag[_$10] * 4) {
        let _$17 = phase[_$10] - prevPhase[_$10] - _$3 * _$15 * _$z / _$0;
        _$17 -= _$3 * Math.round(_$17 / _$3);
        let _$18 = _$15 + _$17 * _$0 / (_$3 * _$z);
        if (Math.abs(_$18 - _$15) < _$0 / n * .45)
            _$15 = _$18 * .85 + _$15 * .15;
    }
    if (_$15 >= lo && _$15 < hi)
        _$y.push([_$15, Math.min(1, _$16), ((phase[_$10] + Math.PI * _$10 + Math.PI / 2) % _$3 + _$3) % _$3]);
} prevMag.set(mag); prevPhase.set(phase); _$s.last = _$u; return _$y; }
function _$19(_$1a, _$1b, _$1c) { let _$1d = _$1b.map(_$1e => [_$1e[0], 0, _$1e[2] || 0]), _$1f = new Uint8Array(_$1c), _$1g = new Uint8Array(_$1a.length), _$1h = _$1b.map(_$1i => Math.log(_$1i[0])); for (let _$1j = 0; _$1j < _$1a.length; _$1j++) {
    let _$1k = Math.log(_$1a[_$1j][0]), _$1l = -1, _$1m = .045;
    for (let _$1n = 0; _$1n < _$1c; _$1n++) {
        if (_$1f[_$1n] || !_$1b[_$1n][1])
            continue;
        let _$1o = Math.abs(_$1k - _$1h[_$1n]);
        if (_$1o < _$1m) {
            _$1l = _$1n;
            _$1m = _$1o;
        }
    }
    if (_$1l >= 0) {
        _$1d[_$1l] = _$1a[_$1j];
        _$1f[_$1l] = 1;
        _$1g[_$1j] = 1;
    }
} let _$1p = []; for (let _$1q = 0; _$1q < _$1c; _$1q++)
    if (!_$1f[_$1q] && !_$1b[_$1q][1])
        _$1p.push(_$1q); for (let _$1r = 0, _$1s = 0; _$1r < _$1a.length && _$1s < _$1p.length; _$1r++)
    if (!_$1g[_$1r])
        _$1d[_$1p[_$1s++]] = _$1a[_$1r]; return _$1d; }
function _$1t(_$1u, _$1v, _$1w) { for (let [f, a, p] of _$1u) {
    let _$1x = Math.round(Math.max(_$1, Math.min(_$2, f)) * 4);
    _$1v[_$1w++] = _$1x & 255;
    _$1v[_$1w++] = _$1x >> 8;
    _$1v[_$1w++] = Math.round(Math.sqrt(Math.max(0, Math.min(1, a))) * 255);
    _$1v[_$1w++] = Math.round(((p || 0) / _$3) * 256) & 255;
} return _$1w; }
function _$1y(_$1z, _$20) { let _$21 = _$1z[_$20 + 2] / 255; return [(_$1z[_$20] + 256 * _$1z[_$20 + 1]) / 4, _$21 * _$21, _$1z[_$20 + 3] * _$3 / 256]; }
async function _$22(_$23, _$24, _$25, _$26, _$27 = () => { }) { let _$28 = new Float32Array(_$26), _$29 = new Float64Array(_$24), _$2a = _$23.length / (_$24 * 4); for (let _$2b = 0; _$2b < _$2a - 1; _$2b++) {
    let _$2c = Math.round(_$2b * _$0 / _$25), _$2d = Math.min(_$26, Math.round((_$2b + 1) * _$0 / _$25)), _$2e = _$2d - _$2c;
    if (_$2e <= 0)
        continue;
    for (let _$2f = 0; _$2f < _$24; _$2f++) {
        let _$2g = (_$2b * _$24 + _$2f) * 4, [fa, aa, pa] = _$1y(_$23, _$2g), [fb, ab, pb] = _$1y(_$23, _$2g + _$24 * 4);
        if (!aa)
            fa = fb;
        if (!ab)
            fb = fa;
        let _$2h = _$3 * fa / _$0, _$2i = _$3 * (fb - fa) / _$0 / _$2e, _$2j = _$29[_$2f];
        if (_$2b === 0 && aa)
            _$2j = pa;
        if (!aa && ab)
            _$2j = pb - _$2e * _$2h;
        if (aa === 0 && ab === 0)
            continue;
        let _$2k = Math.sin(_$2j), _$2l = Math.cos(_$2j), _$2m = Math.sin(_$2h), _$2n = Math.cos(_$2h), _$2o = Math.sin(_$2i), _$2p = Math.cos(_$2i), _$2q = aa, _$2r = (ab - aa) / _$2e;
        for (let _$2s = _$2c; _$2s < _$2d; _$2s++) {
            _$28[_$2s] += _$2k * _$2q;
            let _$2t = _$2k * _$2n + _$2l * _$2m;
            _$2l = _$2l * _$2n - _$2k * _$2m;
            _$2k = _$2t;
            _$2t = _$2m * _$2p + _$2n * _$2o;
            _$2n = _$2n * _$2p - _$2m * _$2o;
            _$2m = _$2t;
            _$2q += _$2r;
        }
        _$29[_$2f] = (_$2j + _$2e * _$2h + _$2e * (_$2e - 1) * _$2i / 2) % _$3;
    }
    if (_$2b % 120 === 0) {
        _$4();
        _$27(_$2b / _$2a);
        await _$5();
    }
} return _$28; }
async function _$2u(_$2v, _$2w, _$2x, _$2y = () => { }) { let _$2z = Math.ceil(_$2v.length / _$0 * _$2x) + 1, _$30 = new Uint8Array(_$2z * _$2w * 4), _$31 = Array.from({ length: _$2w }, () => [440, 0, 0]), _$32 = [_$i(2048, _$1, 180), _$i(2048, 180, 550), _$i(1024, 550, 1800), _$i(512, 1800, 4200), _$i(256, 4200, _$2 + .01)]; let _$33 = _$34 => _$34[1] * (1 + 0.22 * Math.min(2, Math.max(0, Math.log2(_$34[0] / 700)))); for (let _$35 = 0; _$35 < _$2z; _$35++) {
    let _$36 = _$32.flatMap(_$37 => _$r(_$37, _$2v, Math.round(_$35 * _$0 / _$2x))).sort((_$38, _$39) => _$33(_$39) - _$33(_$38)).slice(0, _$2w);
    _$31 = _$19(_$36, _$31, _$2w);
    if (_$35 === 0)
        _$2u.ph = _$31.map(_$3a => _$3a[2]);
    else
        for (let _$3b = 0; _$3b < _$2w; _$3b++) {
            let _$3c = _$1y(_$30, ((_$35 - 1) * _$2w + _$3b) * 4), _$3d = _$31[_$3b];
            if (!_$3d[1])
                continue;
            if (!_$3c[1]) {
                _$2u.ph[_$3b] = _$3d[2];
                continue;
            }
            let _$3e = _$2u.ph[_$3b] + _$3 * (_$3c[0] + _$3d[0]) / (2 * _$2x), _$3f = _$3d[2] - _$3e;
            _$3f -= _$3 * Math.round(_$3f / _$3);
            _$3d[0] += Math.max(-Math.min(16, _$3d[0] * .03), Math.min(Math.min(16, _$3d[0] * .03), _$3f * _$2x / _$3 * 1));
            _$3d[0] = Math.round(_$3d[0] * 4) / 4;
            _$2u.ph[_$3b] = (_$2u.ph[_$3b] + _$3 * (_$3c[0] + _$3d[0]) / (2 * _$2x)) % _$3;
        }
    _$1t(_$31, _$30, _$35 * _$2w * 4);
    if (_$35 % 12 === 0) {
        _$4();
        _$2y(_$35 / _$2z);
        await _$5();
    }
} return { frames: _$2z, bytes: _$30 }; }
function _$3j(_$3k) { let _$3l = 0, _$3m = 0; for (let _$3n of _$3k) {
    _$3l = Math.max(_$3l, Math.abs(_$3n));
    _$3m += _$3n * _$3n;
} return { peak: _$3l, rms: Math.sqrt(_$3m / Math.max(1, _$3k.length)) }; }
function _$3o(_$3p, _$3q, _$3r, _$3s) { let _$3t = new Float64Array(_$3s + 1), _$3u = new Float64Array(_$3s + 1), _$3v = new Float64Array(_$3s), _$3w = new Float64Array(_$3s), _$3x = new Float64Array(_$3s).fill(15.99); for (let _$3y = 0; _$3y < _$3s; _$3y++) {
    let _$3z = Math.min(_$3p.length, Math.ceil(_$3y * _$0 / _$3r)), _$40 = Math.min(_$3p.length, Math.ceil((_$3y + 1) * _$0 / _$3r)), _$41 = 0, _$42 = 0;
    for (let _$43 = _$3z; _$43 < _$40; _$43++) {
        _$41 += _$3p[_$43] * _$3p[_$43];
        _$42 += _$3q[_$43] * _$3q[_$43];
        _$3v[_$3y] = Math.max(_$3v[_$3y], Math.abs(_$3q[_$43]));
    }
    _$3t[_$3y + 1] = _$3t[_$3y] + _$41;
    _$3u[_$3y + 1] = _$3u[_$3y] + _$42;
    if (_$3v[_$3y] > 0) {
        let _$44 = .98 / _$3v[_$3y];
        _$3x[_$3y] = Math.min(_$3x[_$3y], _$44);
        if (_$3y + 1 < _$3s)
            _$3x[_$3y + 1] = Math.min(_$3x[_$3y + 1], _$44);
    }
} let _$45 = 0; for (let _$46 = 0; _$46 < _$3s; _$46++) {
    let _$47 = Math.max(0, _$46 - 2), _$48 = Math.min(_$3s, _$46 + 3), _$49 = _$3t[_$48] - _$3t[_$47], _$4a = _$3u[_$48] - _$3u[_$47], _$4b = _$49 < 1e-12 ? 0 : Math.min(8, Math.sqrt(_$49 / Math.max(_$4a, 1e-12)));
    _$45 += (_$4b - _$45) * (_$4b < _$45 ? .75 : .55);
    _$3w[_$46] = _$45;
} let _$4c = _$3j(_$3p).rms; const _$4d = new Float64Array(_$3s), _$4e = new Float64Array(_$3s), _$4f = new Float64Array(_$3s); for (let _$4g = 0; _$4g < _$3q.length; _$4g++) {
    let _$4h = _$4g * _$3r / _$0, _$4i = Math.min(_$3s - 1, Math.floor(_$4h)), _$4j = _$4h - _$4i, _$4k = _$3q[_$4g] * _$3q[_$4g];
    _$4d[_$4i] += _$4k * (1 - _$4j) ** 2;
    _$4e[_$4i] += _$4k * 2 * _$4j * (1 - _$4j);
    _$4f[_$4i] += _$4k * _$4j * _$4j;
} function _$4l(_$4m) { let _$4n = 0; for (let _$4o = 0; _$4o < _$3s; _$4o++) {
    let _$4p = Math.min(_$4o + 1, _$3s - 1), _$4q = Math.min(_$3x[_$4o], _$3w[_$4o] * _$4m), _$4r = Math.min(_$3x[_$4p], _$3w[_$4p] * _$4m);
    _$4n += _$4d[_$4o] * _$4q * _$4q + _$4e[_$4o] * _$4q * _$4r + _$4f[_$4o] * _$4r * _$4r;
} return Math.sqrt(_$4n / Math.max(1, _$3q.length)); } let _$4s = 0, _$4t = 8; for (let _$4u = 0; _$4u < 14; _$4u++) {
    let _$4v = (_$4s + _$4t) / 2;
    if (_$4l(_$4v) < _$4c)
        _$4s = _$4v;
    else
        _$4t = _$4v;
} let _$4w = (_$4s + _$4t) / 2, _$4x = new Uint8Array(_$3s * 2), _$4y = new DataView(_$4x.buffer); for (let _$4z = 0; _$4z < _$3s; _$4z++) {
    let _$50 = Math.floor(Math.min(_$3x[_$4z], _$3w[_$4z] * _$4w) * 4096);
    _$4y.setUint16(_$4z * 2, _$50, true);
    _$3w[_$4z] = _$50 / 4096;
} for (let _$51 = 0; _$51 < _$3q.length; _$51++) {
    let _$52 = _$51 * _$3r / _$0, _$53 = Math.min(_$3s - 1, Math.floor(_$52)), _$54 = _$52 - _$53;
    _$3q[_$51] *= _$3w[_$53] * (1 - _$54) + _$3w[Math.min(_$53 + 1, _$3s - 1)] * _$54;
} return { quant: _$4x, master: 1, limited: _$4c > 1e-8 && _$3j(_$3q).rms < _$4c * Math.pow(10, -.05 / 20) }; }
function _$55(_$56) { const _$57 = crypto.getRandomValues(new Uint32Array(1))[0], _$58 = new DataView(_$56.buffer, _$56.byteOffset, _$56.byteLength); let _$59 = _$57, _$5a = 0; let _$5b = 0; for (; _$5b + 4 <= _$56.length; _$5b += 4) {
    let _$5c = _$58.getUint32(_$5b, true);
    _$5a = (Math.imul(_$5a, 31) + _$5c) >>> 0;
    _$59 = (Math.imul(_$59, 1664525) + 1013904223) >>> 0;
    _$58.setUint32(_$5b, (_$5c ^ _$59) >>> 0, true);
} for (; _$5b < _$56.length; _$5b++) {
    let _$5d = _$56[_$5b];
    _$5a = (Math.imul(_$5a, 31) + _$5d) >>> 0;
    _$59 = (Math.imul(_$59, 1664525) + 1013904223) >>> 0;
    _$56[_$5b] = _$5d ^ (_$59 & 255);
} return { seed: _$57, hash: _$5a }; }
function _$5e(_$5f) { let _$5g = []; for (let _$5h = 0; _$5h < _$5f.length; _$5h += 12000) {
    let _$5i = _$5f.subarray(_$5h, _$5h + 12000);
    _$5g.push(btoa(String.fromCharCode(..._$5i)));
} return _$5g; }
function _$5j(_$5k, _$5l) {
    let _$5m = _$5l ? 'local chunks = {\n' + _$5k.chunks.map(_$5n => '"' + _$5n + '"').join(',\n') + '\n}' : `local chunks = {}\nfor i=1,${_$5k.chunks.length} do\n local module = script:WaitForChild(string.format("Data%06d",i),10)\n if not module then warn("Resona: missing data module",i) return end\n chunks[i] = require(module)\nend`;
    return `-- Resona | resona.lol
local SoundService = game:GetService("SoundService")
local RunService = game:GetService("RunService")
local ASSET = "rbxassetid://73045170705482"
local RATE, DURATION, VOICES = ${_$5k.rate}, ${_$5k.duration}, ${_$5k.count}
local FRAMES, BYTES = ${_$5k.frames}, ${_$5k.bytes.length}
local MASTER = ${_$5k.master.toFixed(8)}
local SEED, CHECKSUM = ${_$5k.seed}, ${_$5k.hash}
local AUTO = ${_$5k.mode === 'auto' ? 'true' : 'false'}
local LOOP_START, LOOP_END = ${_$5k.start}, ${_$5k.end}
${_$5m}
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
local function sample(t,j)
 local k=math.min(FRAMES-1,math.floor(t)+1)
 local u=math.clamp(t-(k-1),0,1)
 local fa,aa,pa=get(k,j)
 local fb,ab,pb=get(k+1,j)
 if aa==0 then fa=fb end
 if ab==0 then fb=fa end
 local f=fa+(fb-fa)*u
 local a=aa+(ab-aa)*u
 local phase=(aa>0 and pa or pb-fb/RATE)+(fa*u+(fb-fa)*u*u/2)/RATE
 return f,a,aa>0 or ab>0,phase
end
local started=os.clock()
local predicted=1/60
local previous=started
while folder.Parent do
 local elapsed=os.clock()-started
 if elapsed>=DURATION then break end
 local now=started+elapsed
 if now>previous then predicted=0.75*predicted+0.25*(now-previous) end
 previous=now
 local t=elapsed*RATE
 local m=math.min(FRAMES-1,t+predicted*RATE/2)
 local k=math.min(FRAMES-1,math.floor(m)+1)
 local u=math.clamp(m-(k-1),0,1)
 local ga,gb=envelope(k),envelope(k+1)
 local gain=MASTER*(ga+(gb-ga)*u)
 for j,s in ipairs(sounds) do
  local _,_,needed,initialPhase=sample(t,j)
  local f,a=sample(m,j)
  local pitch=math.clamp(f/440,0.1,20)
  local volume=math.clamp(a*gain,0,3)
  if needed and not active[j] then
   local phase=initialPhase%1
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
`;
}
function _$5o(_$5p) { return _$5p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function _$5q(_$5r) { let _$5s = _$5r.chunks.map((_$5t, _$5u) => `<Item class="ModuleScript" referent="RBX${_$5u + 2}"><Properties><string name="Name">Data${String(_$5u + 1).padStart(6, '0')}</string><ProtectedString name="Source">return "${_$5t}"</ProtectedString></Properties></Item>`).join(''); return `<?xml version="1.0" encoding="utf-8"?><roblox version="4"><External>null</External><External>nil</External><Item class="LocalScript" referent="RBX1"><Properties><string name="Name">ResonaSynth</string><bool name="Disabled">false</bool><ProtectedString name="Source">${_$5o(_$5j(_$5r, false))}</ProtectedString></Properties>${_$5s}</Item></roblox>`; }
const _$5v = 128, _$5w = 60;
function _$5x(_$5y) {
    const _$5z = _$6s;
    const _$60 = Math.round(.85 * _$0), _$61 = _$5y.length < _$5z.length + _$60 + .8 * _$0 ? _$5z.length + _$60 : 0, _$62 = Math.max(_$61 + _$5y.length, _$5z.length + _$60), _$63 = new Float32Array(_$62);
    _$63.set(_$5y, _$61);
    const _$64 = _$3j(_$5z), _$65 = _$3j(_$5y.subarray(0, Math.min(_$5y.length, _$5z.length + _$60))), _$66 = Math.min(Math.max(.045, Math.min(.16, _$65.rms * 1.15)) / Math.max(_$64.rms, 1e-8), .55 / Math.max(_$64.peak, 1e-8));
    let _$67 = 0, _$68 = 0;
    for (let _$69 = 0; _$69 < Math.min(_$62, _$5z.length + _$60); _$69++) {
        let _$6a = Math.max(0, Math.min(1, (_$69 - _$5z.length) / _$60));
        _$6a = _$6a * _$6a * (3 - 2 * _$6a);
        const _$6b = 1 - Math.exp(-2 * Math.PI * 420 * Math.pow(8800 / 420, _$6a) / _$0), _$6c = _$63[_$69];
        _$67 += _$6b * (_$6c - _$67);
        _$68 += _$6b * (_$67 - _$68);
        const _$6d = (_$68 * (1 - _$6a) + _$6c * _$6a) * (.25 + .75 * _$6a), _$6e = _$69 < _$5z.length ? _$5z[_$69] * _$66 * Math.min(1, _$69 / (_$0 * .018), (_$5z.length - 1 - _$69) / (_$0 * .025)) : 0;
        _$63[_$69] = Math.max(-.98, Math.min(.98, _$6d + _$6e));
    }
    return { out: _$63, offset: _$61 };
}
function _$6f(_$6g) { const _$6h = new ArrayBuffer(44 + _$6g.length * 2), _$6i = new DataView(_$6h), _$6j = new Uint8Array(_$6h); _$6j.set([82, 73, 70, 70], 0); _$6i.setUint32(4, _$6h.byteLength - 8, true); _$6j.set([87, 65, 86, 69, 102, 109, 116, 32], 8); _$6i.setUint32(16, 16, true); _$6i.setUint16(20, 1, true); _$6i.setUint16(22, 1, true); _$6i.setUint32(24, _$0, true); _$6i.setUint32(28, _$0 * 2, true); _$6i.setUint16(32, 2, true); _$6i.setUint16(34, 16, true); _$6j.set([100, 97, 116, 97], 36); _$6i.setUint32(40, _$6g.length * 2, true); for (let _$6k = 0; _$6k < _$6g.length; _$6k++)
    _$6i.setInt16(44 + _$6k * 2, Math.round(Math.max(-1, Math.min(1, _$6g[_$6k])) * 32767), true); return _$6h; }
let _$6l = 0;
function _$6m(_$6n, _$6o, _$6p, _$6q = false) { const _$6r = Date.now(); if (!_$6q && _$6r - _$6l < 200)
    return; _$6l = _$6r; self.postMessage({ type: 'progress', phase: _$6n, p: _$6o }); }
let _$6s;
self.onmessage = async ({ data: workerData }) => { try {
    await _$9();
    const _$6t = await fetch(new URL('signature.bin', self.location.href));
    if (!_$6t.ok)
        throw Error('Signature unavailable');
    _$6s = new Float32Array(await _$6t.arrayBuffer());
    const _$6u = new Float32Array(workerData.pcm);
    for (let _$6v = 0; _$6v < _$6u.length; _$6v++) {
        if (!Number.isFinite(_$6u[_$6v]) || Math.abs(_$6u[_$6v]) > 4)
            throw Error('Invalid PCM samples');
    }
    _$6m('Mixing signature', .04, void 0, true);
    const { out, offset } = _$5x(_$6u);
    _$6m('Analyzing audio', .06, void 0, true);
    const { frames, bytes } = await _$2u(out, _$5v, _$5w, (_$6w, _$6x) => _$6m('Analyzing audio', .06 + .66 * _$6w, void 0));
    _$6m('Reconstructing', .72, void 0, true);
    const _$6y = await _$22(bytes, _$5v, _$5w, out.length, (_$6z, _$70) => _$6m('Reconstructing', .72 + .20 * _$6z, void 0));
    _$6m('Matching levels', .93, void 0, true);
    const { quant, master, limited } = _$3o(out, _$6y, _$5w, frames);
    const _$71 = _$3j(out), _$72 = _$3j(_$6y);
    _$6m('Preparing export', .97, void 0, true);
    const _$73 = new Uint8Array(bytes.length + quant.length);
    _$73.set(bytes);
    _$73.set(quant, bytes.length);
    const { seed, hash } = _$55(_$73);
    const _$74 = { count: _$5v, rate: _$5w, duration: out.length / _$0, frames, bytes: _$73, chunks: _$5e(_$73), master, mode: workerData.mode, start: workerData.start, end: workerData.end, seed, hash };
    const _$75 = _$5j({ ..._$74, chunks: ["__RESONA_DATA__"] }, true), _$76 = _$5j(_$74, false);
    const _$77 = _$6f(_$6y);
    self.postMessage({ type: 'result', duration: _$74.duration, sourceDuration: _$6u.length / _$0, offset: offset / _$0, preview: _$77, chunks: _$74.chunks, template: _$75, modelTemplate: _$76 }, [_$77]);
}
catch (_$78) {
    self.postMessage({ type: 'error', message: _$78.message || 'Conversion failed' });
} };
