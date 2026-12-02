// Snowy Street: from /home/fleet/code/worlds-overnight-prints/lab/drop/pieces/027.js (import-lab-drop.mjs), wrapped to get the runtime as Proto, minified
(function(S1){S1&&function(){"use strict";const T1=new WeakMap,Eo=new Map,xs=m=>{const t=Eo.get(m);return t&&(Eo.delete(m),Eo.set(m,t)),t},Ms=(m,t)=>{for(Eo.delete(m),Eo.set(m,t);Eo.size>4;)Eo.delete(Eo.keys().next().value)},Q0=Math.PI*2,t0=(m,t,l0)=>m<t?t:m>l0?l0:m,Gt=(m,t,l0)=>m+(t-m)*l0,to=(m,t,l0)=>{const H=t0((l0-m)/(t-m),0,1);return H*H*(3-2*H)},J0=(m,t)=>[m[0]+t[0],m[1]+t[1],m[2]+t[2]],Ro=(m,t)=>[m[0]-t[0],m[1]-t[1],m[2]-t[2]],z0=(m,t)=>[m[0]*t,m[1]*t,m[2]*t],oo=(m,t)=>m[0]*t[0]+m[1]*t[1]+m[2]*t[2],Fo=(m,t)=>[m[1]*t[2]-m[2]*t[1],m[2]*t[0]-m[0]*t[2],m[0]*t[1]-m[1]*t[0]],vt=m=>{const t=Math.hypot(m[0],m[1],m[2])||1;return[m[0]/t,m[1]/t,m[2]/t]},So=(m,t,l0)=>[m[0]+(t[0]-m[0])*l0,m[1]+(t[1]-m[1])*l0,m[2]+(t[2]-m[2])*l0],ws=(m,t,l0)=>Math.round(t0(m,0,1)*255)*65536+Math.round(t0(t,0,1)*255)*256+Math.round(t0(l0,0,1)*255),L0=128,ie=128,Ct=128,Dt=56,mo=-13,ue=13,Ho=.5,N1=95,In=Math.log((N1+3)/(Ho+3)),bs=m=>Math.log((Math.max(m,Ho)+3)/(Ho+3))/In,gs=m=>(Ho+3)*Math.exp(m*In)-3,Bt=m=>Number.isInteger(m)?m+".0":String(m),Be=`#version 300 es
out vec2 vUv;
void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); vUv = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`,Je=`
float unpackD(vec4 e) { return dot(e, vec4(1.0, 1.0 / 255.0, 1.0 / 65025.0, 1.0 / 16581375.0)); }
vec3 unpackC(float f) { float r = floor(f / 65536.0 + 0.00001); float g = floor((f - r * 65536.0) / 256.0 + 0.00001); return vec3(r, g, f - r * 65536.0 - g * 256.0) / 255.0; }
float h21(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float at2(float y, float x) { return x > 0.0 ? atan(y / x) : x < 0.0 ? atan(y / x) + (y >= 0.0 ? 3.14159265 : -3.14159265) : (y > 0.0 ? 1.57079633 : -1.57079633); }
`,L1=`
uniform sampler2D uShL;
uniform vec4 uLP[4];
uniform vec4 uLC[4];
uniform int uNL;
float lampCone(int i, vec3 l) { float cd = l.y; return mix(uLC[i].w, 1.0, smoothstep(0.0, 0.55, cd)) * (0.22 + 0.78 * smoothstep(-0.45, 0.05, cd)); }
float lampSh(int i, vec3 P, int taps) {
  vec3 d = P - uLP[i].xyz; vec3 a = abs(d);
  float f; vec3 A, U, V;
  if (a.x >= a.y && a.x >= a.z) { V = vec3(0.0, 1.0, 0.0); if (d.x > 0.0) { f = 0.0; A = vec3(1.0, 0.0, 0.0); U = vec3(0.0, 0.0, -1.0); } else { f = 1.0; A = vec3(-1.0, 0.0, 0.0); U = vec3(0.0, 0.0, 1.0); } }
  else if (a.y >= a.z) { U = vec3(1.0, 0.0, 0.0); if (d.y > 0.0) { f = 2.0; A = vec3(0.0, 1.0, 0.0); V = vec3(0.0, 0.0, -1.0); } else { f = 3.0; A = vec3(0.0, -1.0, 0.0); V = vec3(0.0, 0.0, 1.0); } }
  else { V = vec3(0.0, 1.0, 0.0); if (d.z > 0.0) { f = 4.0; A = vec3(0.0, 0.0, 1.0); U = vec3(1.0, 0.0, 0.0); } else { f = 5.0; A = vec3(0.0, 0.0, -1.0); U = vec3(-1.0, 0.0, 0.0); } }
  float za = dot(d, A);
  vec2 st = clamp(vec2(dot(d, U), dot(d, V)) / za, -0.985, 0.985);
  vec2 uv = (vec2(f, float(i)) + st * 0.5 + 0.5) / vec2(6.0, 4.0);
  float L = length(d);
  float dist = (L - 0.03 - 0.012 * L) / uLP[i].w;
  if (taps < 2) return step(dist, unpackD(textureLod(uShL, uv, 0.0)));
  vec2 px = vec2(1.0 / 1536.0, 1.0 / 1024.0) * (taps > 4 ? 1.0 + 2.2 * smoothstep(1.0, 12.0, L) : 1.0);
  float s = 0.0;
  for (int k = 0; k < 4; k++) { vec2 o = vec2(float(k & 1), float(k >> 1)) - 0.5; s += step(dist, unpackD(textureLod(uShL, uv + o * px, 0.0))); }
  return s * 0.25;
}
`,ys=`#version 300 es
layout(location = 0) in vec3 aP;
layout(location = 3) in vec4 aM;
uniform int uK; uniform mat4 uM; uniform vec3 uL, uA, uU, uV; uniform float uR;
out vec3 vD; flat out float vMat;
void main() {
  vMat = aM.x;
  if (uK == 0) { vec4 q = uM * vec4(aP, 1.0); gl_Position = q; vD = vec3(q.z * 0.5 + 0.5, 0.0, 0.0); }
  else { vec3 d = aP - uL; float za = dot(d, uA); float n = 0.05, f = uR;
    gl_Position = vec4(dot(d, uU), dot(d, uV), za * (f + n) / (f - n) - 2.0 * f * n / (f - n), za); vD = d; }
}`,As=`#version 300 es
precision highp float;
precision highp int;
in vec3 vD; flat in float vMat; out vec4 o;
uniform int uK; uniform float uR; uniform int uNB;
void main() {
  if (uNB == 1 && abs(vMat - 9.0) < 0.5) discard;
  if (uK == 1 && length(vD) < 0.55) discard;
  float d = uK == 0 ? vD.x : length(vD) / uR;
  d = clamp(d, 0.0, 0.99999);
  vec4 e = fract(d * vec4(1.0, 255.0, 65025.0, 16581375.0)); e -= e.yzww * vec4(1.0 / 255.0, 1.0 / 255.0, 1.0 / 255.0, 0.0); o = e;
}`,P1=`#version 300 es
precision highp float;
precision highp int;
in vec2 vUv; out vec4 o;
uniform int uMode; uniform float uMir;
uniform sampler2D uNz;
uniform vec3 uEye, uFwd, uRt, uUp; uniform float uTan;
uniform vec3 uSkyZ, uSkyH, uCld, uMtn, uMoonD, uFogC;
uniform vec4 uSk;
uniform vec4 uMo;
${Je}
void main() {
  vec3 rd = normalize(uFwd + (vUv.x * 2.0 - 1.0) * uTan * uRt + (vUv.y * 2.0 - 1.0) * uTan * uUp);
  if (uMir > 0.5) rd.y = -rd.y;
  float el = rd.y, az = at2(rd.x, rd.z);
  vec3 sky = mix(uSkyH, uSkyZ, smoothstep(-0.05, 0.45, el));
  vec2 sp = vec2(az * 160.0, el * 160.0);
  vec2 ci = floor(sp), cf = fract(sp) - 0.5;
  float hs = h21(ci + uSk.w * 13.0), hb = h21(ci + 7.3);
  float star = step(0.986, hs) * (0.15 + pow(hb, 6.0) * 2.5) * smoothstep(0.3, 0.0, length(cf)) * smoothstep(0.02, 0.15, el);
  sky += vec3(0.8, 0.86, 1.0) * star * uSk.y * 0.6;
  float mc = clamp(dot(rd, uMoonD), -1.0, 1.0);
  float mr = acos(mc) / uMo.y;
  float disc = 1.0 - smoothstep(0.88, 1.0, mr);
  float mtx = 0.8 + 0.2 * texture(uNz, (rd.xy - uMoonD.xy) * 18.0 + 0.3).g;
  vec3 moonC = vec3(1.0, 0.97, 0.9) * uMo.x;
  sky += moonC * (disc * mtx * 7.0 + 0.3 * exp(-mr * 0.3) * uMo.z + 0.06 * exp(-mr * 0.05));
  vec2 cp = rd.xz / max(el + 0.07, 0.04) * 0.32 + uSk.w;
  float cn = texture(uNz, cp * 0.09).r * 0.55 + texture(uNz, cp * 0.31 + 0.2).g * 0.3 + texture(uNz, cp * 1.1 + 0.5).b * 0.15;
  float cov = smoothstep(1.0 - uSk.x - 0.14, 1.0 - uSk.x + 0.2, cn);
  vec3 cc = uCld * (0.55 + 0.9 * cn) * (1.0 + 1.6 * exp(-max(el, 0.0) * 8.0));
  cc += moonC * 0.35 * exp(-mr * 0.1) * (1.1 - cn);
  vec3 col = mix(sky, cc, cov);
  float clear = 1.0 - cov;
  col = mix(col, uFogC, exp(-max(el, 0.0) * 16.0) * 0.55);
  float far = 0.0;
  if (uSk.z > 0.5) {
    float ridge = 0.03 + 0.12 * texture(uNz, vec2(az * 0.33 + uSk.w, 0.31)).r + 0.035 * texture(uNz, vec2(az * 1.5 + uSk.w, 0.62)).g + 0.008 * texture(uNz, vec2(az * 6.0, 0.1)).b;
    if (el < ridge) {
      float hg = (ridge - el) / ridge;
      float sl = texture(uNz, vec2(az * 2.6, el * 7.0) + uSk.w).g;
      float gul = smoothstep(0.5, 0.7, texture(uNz, vec2(az * 5.0 + el * 2.0, el * 3.0)).b);
      vec3 mcol = uMtn * (0.55 + 0.6 * sl) * (1.0 - 0.45 * gul);
      float trees = smoothstep(0.42, 0.62, texture(uNz, vec2(az * 8.0, el * 26.0)).b + hg * 0.55);
      mcol = mix(mcol, uMtn * 0.12, trees * smoothstep(0.3, 0.7, hg));
      mcol = mix(mcol, uFogC * 1.1, 0.35 + 0.4 * hg);
      col = mcol; clear = 0.0; far = 1.0;
    }
  }
  if (uMo.w > 0.5) {
    float sh = 0.006 + 0.012 * texture(uNz, vec2(az * 1.1 + 0.3, 0.4)).r;
    if (el < sh) {
      col = mix(uFogC * 0.55, uFogC * 0.9, smoothstep(sh, sh * 0.2, el)); far = 1.0; clear = 0.0;
      vec2 lp = vec2(az * 700.0, el * 700.0); vec2 li = floor(lp);
      float lit = step(0.965, h21(li + 3.0)) * smoothstep(0.5, 0.1, length(fract(lp) - 0.5)) * step(el, sh * 0.8);
      col += vec3(1.0, 0.72, 0.38) * lit * 2.0;
    }
  }
  if (uMode == 0) o = vec4(col, clear);
  else if (uMode == 1) o = vec4(0.0);
  else o = vec4(0.0, 0.0, far > 0.5 ? 900.0 : 2000.0, far > 0.5 ? 6.0 : 0.0);
}`,To=`#version 300 es
layout(location = 0) in vec3 aP;
layout(location = 1) in vec3 aN;
layout(location = 2) in vec2 aT;
layout(location = 3) in vec4 aM;
layout(location = 4) in vec4 aS;
uniform mat4 uVP; uniform float uMir;
out vec3 vW; out vec3 vN; out vec2 vT; flat out vec4 vM; out vec4 vS;
void main() {
  vW = aP; vN = aN; vT = aT; vM = aM; vS = aS;
  vec3 q = aP; if (uMir > 0.5) q.y = -q.y;
  gl_Position = uVP * vec4(q, 1.0);
}`,ks=`#version 300 es
precision highp float;
precision highp int;
in vec3 vW; in vec3 vN; in vec2 vT; flat in vec4 vM; in vec4 vS;
out vec4 o;
uniform int uMode; uniform float uMir;
uniform sampler2D uNz, uShM, uShS;
uniform mat4 uMoonM, uSkyM;
uniform vec4 uWP[16]; uniform vec4 uWN[16]; uniform int uNW;
uniform vec3 uWC, uMoonD, uMoonC, uSkyA, uGndA, uEye, uFwd, uEnv, uLampE;
uniform vec4 uSt, uSd, uBi;
${Je}
${L1}
float mapSh(sampler2D m, mat4 M, vec3 P, float bias, float rad) {
  vec4 q = M * vec4(P, 1.0);
  vec2 uv = q.xy * 0.5 + 0.5; float d = q.z * 0.5 + 0.5 - bias;
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return 1.0;
  vec2 ts = rad / vec2(textureSize(m, 0));
  float s = 0.0;
  s += step(d, unpackD(textureLod(m, uv, 0.0))) * 2.0;
  s += step(d, unpackD(textureLod(m, uv + vec2(ts.x, ts.y * 0.5), 0.0)));
  s += step(d, unpackD(textureLod(m, uv + vec2(-ts.x * 0.5, ts.y), 0.0)));
  s += step(d, unpackD(textureLod(m, uv + vec2(-ts.x, -ts.y * 0.5), 0.0)));
  s += step(d, unpackD(textureLod(m, uv + vec2(ts.x * 0.5, -ts.y), 0.0)));
  return s / 6.0;
}
vec2 groundAt(vec3 P) {
  float ze = log((max(P.z, ${Bt(Ho)}) + 3.0) / ${Bt(Ho+3)}) / ${Bt(In)};
  return vec2(clamp((P.x - (${Bt(mo)})) / ${Bt(ue-mo)} * ${Bt(Ct)}, 0.5, ${Bt(Ct-.5)}), clamp(ze * ${Bt(Dt)}, 0.5, ${Bt(Dt-.5)})) / vec2(${Bt(L0)}, ${Bt(ie)});
}
vec4 nA, nB, nC, nD, nE, g1, g2, g3, g4; vec2 fwT, fwG;
void noiseAll() {
  nA = texture(uNz, vT * 0.07); nB = texture(uNz, vT * 0.9); nC = texture(uNz, vT * vec2(0.25, 2.0)); nD = texture(uNz, vT * vec2(2.5, 0.3)); nE = texture(uNz, vT * vec2(1.6, 0.05));
  g1 = texture(uNz, vW.xz * 0.31); g2 = texture(uNz, vW.xz * 1.7); g3 = texture(uNz, vW.xz * 0.021 + 0.4); g4 = texture(uNz, vW.xz * 0.035 + 0.7);
  fwT = fwidth(vT); fwG = fwidth(vW.xz);
}
float fadeW(float w) { return smoothstep(0.3, 0.85, w); }
vec3 stoneP(vec2 t, vec3 c) {
  float rh = 0.3, r = floor(t.y / rh);
  float bx = t.x / 0.52 + h21(vec2(r, 7.0));
  vec2 f = vec2(fract(bx), fract(t.y / rh)), id = vec2(floor(bx), r);
  float fw = fadeW(fwT.y / rh * 2.0);
  float mort = smoothstep(0.0, 0.06, f.y) * smoothstep(1.0, 0.94, f.y) * smoothstep(0.0, 0.035, f.x) * smoothstep(1.0, 0.965, f.x);
  vec3 s = c * (0.7 + 0.5 * h21(id)) * (0.8 + 0.4 * nB.b);
  return mix(mix(c * 0.6, s, mort), c * 0.9, fw);
}
vec3 brickP(vec2 t, vec3 c) {
  float r = floor(t.y / 0.077);
  float bx = t.x / 0.235 + mod(r, 2.0) * 0.5;
  vec2 f = vec2(fract(bx), fract(t.y / 0.077)), id = vec2(floor(bx), r);
  float fw = fadeW(fwT.y / 0.077);
  float mort = smoothstep(0.0, 0.13, f.y) * smoothstep(1.0, 0.87, f.y) * smoothstep(0.0, 0.035, f.x) * smoothstep(1.0, 0.965, f.x);
  vec3 b = c * (0.7 + 0.55 * h21(id)) * (0.85 + 0.3 * nB.b);
  b = mix(b, b * vec3(0.6, 0.62, 0.66), step(0.92, h21(id + 3.1)));
  vec3 mc = vec3(0.30, 0.28, 0.25);
  return mix(mix(mc, b, mort), mix(mc, c, 0.8), fw);
}
vec3 plasterP(vec2 t, vec3 c) {
  float n = nA.r, n2 = nB.b;
  float streak = nE.g;
  vec3 a = c * (0.8 + 0.34 * n) * (0.92 + 0.12 * n2) * (1.0 - 0.2 * smoothstep(0.55, 0.8, streak));
  return a * (1.0 - 0.25 * smoothstep(0.9, 0.0, t.y));
}
void surf(inout vec3 N, out vec3 alb, out vec3 em, out float gls, out float spk, out float rfl, out float cls) {
  int m = int(vM.x + 0.5);
  vec3 c = unpackC(vM.y);
  vec2 t = vT;
  alb = c; em = vec3(0.0); gls = 0.0; spk = 0.0; rfl = 0.0; cls = 3.0;
#ifdef M0
  if (m == 0) {
    vec2 g = vW.xz; float ax = abs(g.x);
    float w1 = fwG.y + fwG.x;
    float n2 = g1.g, n3 = g2.b;
    if (g.y > uSt.w && ax < 60.0) {
      alb = vec3(0.006, 0.008, 0.01); gls = 300.0; spk = 1.0; rfl = 0.6; cls = 5.0;
    } else if (ax < uSt.x) {
      cls = 1.0;
      if (uSt.z < 0.5) {
        alb = vec3(0.07, 0.068, 0.066) * (0.72 + 0.56 * n2) * (0.85 + 0.3 * n3);
        alb *= 1.0 - 0.28 * smoothstep(0.6, 0.64, g3.a);
        alb *= 1.0 - 0.45 * smoothstep(0.012, 0.0, abs(g4.r - 0.5)) * (1.0 - fadeW(w1 * 6.0));
        gls = 12.0; spk = 0.25;
      } else if (uSt.z < 1.5) {
        vec2 gw = g + (g1.rg - 0.5) * 0.16 + (g2.gb - 0.5) * 0.03;
        vec2 cc = vec2(gw.x / 0.13, gw.y / 0.1); float row = floor(cc.y); cc.x += mod(row, 2.0) * 0.5 + h21(vec2(row, 3.0)) * 0.3;
        vec2 f = fract(cc) - 0.5, id = floor(cc);
        float fw = fadeW(w1 * 7.0);
        float d = length(max(abs(f) - vec2(0.3, 0.27), 0.0)) - 0.13;
        float stn = 1.0 - smoothstep(-0.05, 0.04, d);
        vec3 sc = vec3(0.1, 0.096, 0.092) * (0.72 + 0.5 * h21(id)) * (0.75 + 0.5 * n2) * (0.85 + 0.3 * n3);
        alb = mix(mix(vec3(0.045, 0.042, 0.038), sc * (1.03 - dot(f, f) * 0.5), stn), vec3(0.08, 0.076, 0.072) * (0.75 + 0.5 * n2), fw);
        N = normalize(N + vec3(f.x, 0.0, f.y) * 0.6 * stn * (1.0 - fw));
        gls = 24.0; spk = 0.2;
      } else {
        float rut = smoothstep(0.35, 0.0, abs(abs(g.x) - 1.1));
        alb = vec3(0.12, 0.11, 0.1) * (0.65 + 0.7 * n2) * (0.8 + 0.4 * n3) * (1.0 - 0.3 * rut);
        gls = 6.0; spk = 0.15;
      }
      alb *= 1.0 - 0.25 * smoothstep(uSt.x - 0.5, uSt.x, ax);
    } else if (ax < uSt.y) {
      cls = 2.0;
      float jz = fract(g.y / 1.3), jx = fract((ax - uSt.x) / max(uSt.y - uSt.x, 0.1));
      float fw = fadeW(w1 * 5.0);
      float joint = (1.0 - smoothstep(0.0, 0.015, min(jz, 1.0 - jz))) * (1.0 - fw);
      alb = vec3(0.16, 0.155, 0.15) * (0.8 + 0.4 * n2) * (0.9 + 0.2 * n3) * (1.0 - 0.5 * joint);
      gls = 8.0; spk = 0.15;
    } else {
      float n1 = g3.r;
      alb = mix(vec3(0.045, 0.05, 0.025), vec3(0.08, 0.065, 0.04), n1) * (0.55 + 0.9 * n3);
      cls = 9.0;
    }
  }
#endif
#ifdef M1
  if (m == 1) {
    float s = vM.z;
    if (s < 0.5) {
      float f = fract(t.y / 0.17); float fw = fadeW(fwT.y / 0.17);
      float sh = mix(1.0 - 0.5 * smoothstep(0.8, 1.0, f) + 0.1 * smoothstep(0.12, 0.0, f), 0.9, fw);
      alb = c * sh * (0.88 + 0.24 * nC.g);
    } else if (s < 1.5) {
      float f = fract(t.x / 0.21); float fw = fadeW(fwT.x / 0.21);
      float sh = mix(1.0 - 0.5 * smoothstep(0.9, 1.0, f) - 0.15 * smoothstep(0.1, 0.0, f), 0.88, fw);
      alb = c * sh * (0.65 + 0.7 * nD.b);
    } else {
      float f = fract(t.y / 0.24); float fw = fadeW(fwT.y / 0.24);
      float sh = mix(0.4 + 0.8 * sin(f * 3.14159), 0.85, fw);
      N = normalize(N + vec3(0.0, (0.5 - f) * 1.4 * (1.0 - fw), 0.0));
      alb = c * sh * (0.75 + 0.5 * nC.g);
    }
    if (t.y < vM.w) alb = stoneP(t, vec3(0.3, 0.29, 0.27));
  }
#endif
#ifdef M2
  if (m == 2) {
    alb = brickP(t, c);
    if (t.y < vM.w) alb = stoneP(t, vec3(0.3, 0.29, 0.27));
  }
#endif
#ifdef M3
  if (m == 3) {
    alb = plasterP(t, c);
    if (t.y < vM.w) alb = stoneP(t, vec3(0.32, 0.31, 0.29));
  }
#endif
#ifdef M4
  if (m == 4) {
    alb = stoneP(t, c);
  }
#endif
#ifdef M5
  if (m == 5) {
    float s = vM.z;
    if (s < 0.5 || s > 2.5) {
      float rh = s < 0.5 ? 0.14 : s < 3.5 ? 0.11 : 0.19, tw = s < 0.5 ? 0.33 : s < 3.5 ? 0.24 : 0.17;
      float r = floor(t.y / rh), f = fract(t.y / rh);
      float cx = t.x / tw + mod(r, 2.0) * 0.5 + (s > 3.5 ? h21(vec2(r, 5.0)) * 0.6 : 0.0);
      float fx = fract(cx), fw = fadeW(fwT.y / rh);
      float sh = (0.6 + 0.4 * smoothstep(0.0, 0.9, f)) * (1.0 - 0.35 * smoothstep(0.07, 0.0, min(fx, 1.0 - fx)));
      sh = mix(sh, 0.8, fw);
      alb = c * sh * (0.78 + 0.44 * mix(h21(vec2(floor(cx), r)), 0.5, fw));
      gls = s > 2.5 && s < 3.5 ? 20.0 : 0.0; spk = 0.1;
    } else if (s < 1.5) {
      float f = fract(t.x / 0.45); float fw = fadeW(fwT.x / 0.45);
      float seam = smoothstep(0.035, 0.0, abs(f - 0.5)) * (1.0 - fw);
      alb = c * (0.85 + 0.2 * nA.g) * (1.0 + 0.5 * seam);
      gls = 40.0; spk = 0.4; rfl = 0.25;
    } else {
      float f = fract(t.x / 0.22), r = fract(t.y / 0.3); float fw = fadeW(fwT.y / 0.3);
      float sh = mix((0.55 + 0.45 * sin(f * 3.14159)) * (0.6 + 0.4 * smoothstep(0.0, 0.85, r)), 0.75, fw);
      alb = c * sh * (0.85 + 0.3 * nB.b);
      gls = 18.0; spk = 0.15;
    }
  }
#endif
#ifdef M6
  if (m == 6) {
    alb = c * (0.9 + 0.18 * nC.b);
    gls = 10.0; spk = 0.08;
  }
#endif
#ifdef M7
  if (m == 7) {
    float lit = vM.z, sd = vM.w;
    int st = int(fract(sd * 7.31) * 4.0);
    vec2 np = st == 0 ? vec2(2.0, 2.0) : st == 1 ? vec2(2.0, 3.0) : st == 2 ? vec2(1.0, 2.0) : vec2(2.0, 4.0);
    vec2 pf = fract(t * np);
    float dx = min(pf.x, 1.0 - pf.x) / np.x, dy = min(pf.y, 1.0 - pf.y) / np.y;
    float frame = 1.0 - smoothstep(0.016, 0.022, min(dx, dy));
    float h1 = h21(vec2(sd * 91.0, 1.7)), h2 = h21(vec2(sd * 37.0, 4.1)), h3 = h21(vec2(sd * 13.0, 9.2));
    vec3 inner = vec3(0.0);
    if (lit > 0.0) {
      vec3 wc = uWC * (0.75 + 0.5 * h1);
      if (h2 > 0.93) wc = vec3(0.32, 0.45, 0.85) * 0.7;
      float grad = 0.5 + 0.5 * t.y + 0.6 * exp(-((t.x - 0.5) * (t.x - 0.5) * 5.0 + (t.y - 1.05) * (t.y - 1.05) * 9.0));
      inner = wc * grad;
      float cw = 0.1 + 0.25 * h3;
      float curt = smoothstep(cw, cw - 0.04, t.x) + smoothstep(1.0 - cw, 1.0 - cw + 0.04, t.x);
      float fold = 0.7 + 0.3 * sin(t.x * 80.0 + h1 * 6.0);
      inner = mix(inner, wc * vec3(1.0, 0.75, 0.55) * 0.55 * fold, clamp(curt, 0.0, 1.0) * step(0.3, h1));
      float sil = step(t.y, 0.08 + 0.14 * h21(vec2(floor(t.x * 7.0), sd * 50.0))) * step(0.55, h2);
      inner *= 1.0 - 0.8 * sil;
      if (h1 < 0.2) inner *= 0.6 + 0.4 * step(0.4, fract(t.y * 16.0));
      if (h3 > 0.8) inner *= 1.0 - 0.7 * smoothstep(0.1, 0.0, abs(length((t - vec2(0.35, 0.4)) * vec2(1.0, 0.7)) - 0.18));
      inner *= lit;
    }
    alb = mix(vec3(0.015, 0.017, 0.02), c, frame);
    em = inner * (1.0 - frame);
    gls = (1.0 - frame) * 120.0; spk = (1.0 - frame) * 0.8; rfl = (1.0 - frame) * 0.9;
    cls = 4.0;
  }
#endif
#ifdef M8
  if (m == 8) {
    alb = c * (0.85 + 0.2 * nB.b);
    gls = 50.0; spk = 0.6; rfl = 0.15;
  }
#endif
#ifdef M9
  if (m == 9) {
    float n = nD.b, n2 = nE.g;
    alb = vec3(0.075, 0.068, 0.06) * (0.45 + 1.0 * n) * mix(vec3(1.0), vec3(0.9, 1.05, 0.85), smoothstep(0.55, 0.75, n2));
  }
#endif
#ifdef M10
  if (m == 10) {
    int part = int(vM.z + 0.5);
    bool glass = part == 1;
    if (part == 0) {
      float y = t.y, x = t.x;
      if (y > 1.0 && y < 1.37 && x > 1.08 + (y - 0.95) * 1.06 && x < 3.22 - (y - 1.0) * 1.22 && abs(x - 2.12) > 0.05) glass = true;
      alb = c * (1.0 - 0.5 * smoothstep(0.012, 0.0, abs(y - 0.98)));
      if (y > 0.42 && y < 1.02) alb *= 1.0 - 0.7 * smoothstep(0.014, 0.004, min(abs(x - 1.5), abs(x - 2.75)));
      alb = mix(alb, vec3(0.42), smoothstep(0.016, 0.006, abs(y - 0.74)) * 0.6);
      if (y < 0.42) alb = vec3(0.02);
    }
    if (part == 4) alb = vec3(0.02);
    gls = 90.0; spk = 1.0; rfl = 0.5;
    if (glass) { alb = vec3(0.01, 0.012, 0.014); gls = 200.0; spk = 1.0; rfl = 0.9; cls = 4.0; }
  }
#endif
#ifdef M11
  if (m == 11) {
    em = uLampE * vM.z; alb = vec3(0.3); cls = 7.0;
  }
#endif
#ifdef M12
  if (m == 12) {
    alb = vec3(0.78, 0.8, 0.84) * (0.9 + 0.2 * nB.b);
  }
#endif
#ifdef M13
  if (m == 13) {
    vec2 q = t;
    float pan = step(0.12, q.x) * step(q.x, 0.45) + step(0.55, q.x) * step(q.x, 0.88);
    pan *= step(0.08, q.y) * step(q.y, 0.45) + step(0.52, q.y) * step(q.y, 0.92);
    float edge = 1.0 - smoothstep(0.0, 0.025, min(min(abs(q.x - 0.12), abs(q.x - 0.45)), min(abs(q.x - 0.55), abs(q.x - 0.88))));
    alb = c * (0.8 + 0.25 * nD.b) * (1.0 - 0.3 * pan * edge);
    alb = mix(alb, vec3(0.5, 0.4, 0.15), step(length((q - vec2(0.85, 0.48)) * vec2(1.0, 2.2)), 0.025));
    gls = 20.0; spk = 0.2;
  }
#endif
#ifdef M14
  if (m == 14) {
    vec2 q = t;
    float sd = vM.y * 0.0007;
    // a low-lit room behind the glass: lamps toward the back, shelves of goods in silhouette, a table in the near dark
    vec3 inn = uWC * (0.025 + 0.05 * q.y);
    inn += uWC * 0.24 * exp(-((q.x - 0.32) * (q.x - 0.32) * 16.0 + (q.y - 0.86) * (q.y - 0.86) * 24.0));
    inn += uWC * 0.16 * exp(-((q.x - 0.78) * (q.x - 0.78) * 20.0 + (q.y - 0.8) * (q.y - 0.8) * 30.0));
    for (int k = 0; k < 3; k++) {
      float fk = float(k), sy = 0.3 + fk * 0.21;
      float id = floor(q.x * (13.0 + fk * 5.0) + fk * 3.1), gh = h21(vec2(id + sd, fk + 2.0));
      float box = step(sy, q.y) * step(q.y, sy + 0.035 + gh * 0.13) * step(0.32, gh);
      inn = mix(inn, inn * (0.45 + 0.9 * h21(vec2(id, fk))) * vec3(1.0, 0.85, 0.7), box * 0.8);
      inn = mix(inn, inn * 0.5, step(sy - 0.012, q.y) * step(q.y, sy));
    }
    inn = mix(inn, uWC * 0.03, smoothstep(0.17, 0.14, q.y + 0.06 * sin(q.x * 5.0)));
    inn *= 0.9 + 0.2 * nC.g;
    float fog = smoothstep(0.42, 0.0, q.y) * (0.5 + 0.5 * nB.b);
    inn = mix(inn, uWC * 0.12, fog * 0.22);
    float fr = 1.0 - smoothstep(0.008, 0.014, min(min(q.x, 1.0 - q.x), min(q.y, 1.0 - q.y)) * 0.5);
    alb = mix(vec3(0.0), c, fr); em = inn * (1.0 - fr);
    gls = 150.0 * (1.0 - fr); spk = 0.6; rfl = 0.5; cls = 4.0;
  }
#endif
#ifdef M15
  if (m == 15) {
    alb = vec3(0.018); gls = 8.0; spk = 0.15;
  }
#endif
#ifdef M16
  if (m == 16) {
    alb = c;
  }
#endif
#ifdef M17
  if (m == 17) alb = c * (0.9 + 0.2 * nA.g);
#endif
}
vec3 lightAt(vec3 P, vec3 N, vec3 V, float gls, inout vec3 spec) {
  float av = mapSh(uShS, uSkyM, P + N * 0.3, uBi.x, uBi.y);
  vec3 L = mix(uGndA, uSkyA, N.y * 0.5 + 0.5) * (0.18 + 0.82 * av);
  if (abs(N.y) < 0.6) L *= mix(0.5, 1.0, smoothstep(0.0, 1.4, P.y));
  float ms = uSd.w > 0.5 ? mapSh(uShM, uMoonM, P + N * 0.05, uBi.z, 1.0) : 1.0;
  L += uMoonC * max(dot(N, uMoonD), 0.0) * ms;
  if (gls > 0.0) { vec3 h = normalize(uMoonD + V); spec += uMoonC * ms * pow(max(dot(N, h), 0.0), gls) * (gls + 2.0) * 0.04; }
  for (int i = 0; i < uNL; i++) {
    vec3 d = uLP[i].xyz - P; float r2 = dot(d, d); vec3 l = d * inversesqrt(r2);
    float ndl = dot(N, l);
    if (ndl <= 0.0) continue;
    vec3 lc = uLC[i].rgb * lampCone(i, l) * lampSh(i, P + N * 0.04, uMode == 1 ? 8 : 4) / (r2 + 0.3);
    L += lc * ndl;
    if (gls > 0.0) { vec3 h = normalize(l + V); spec += lc * pow(max(dot(N, h), 0.0), gls) * (gls + 2.0) * 0.04; }
  }
  for (int i = 0; i < uNW; i++) {
    vec3 d = uWP[i].xyz - P; float r2 = dot(d, d); vec3 l = d * inversesqrt(r2);
    L += uWC * (uWN[i].w * max(dot(-l, uWN[i].xyz), 0.0) * max(dot(N, l), 0.0) / (r2 + uWP[i].w));
  }
  return L;
}
void main() {
  vec3 eye = uMir > 0.5 ? vec3(uEye.x, -uEye.y, uEye.z) : uEye;
  vec3 V = normalize(eye - vW);
  vec3 Ng = normalize(vN);
  if (dot(Ng, V) < 0.0) Ng = -Ng;
  int m = int(vM.x + 0.5);
  if (uMir > 0.5 && m == 0) discard;
  float fl = vS.z;
  noiseAll();
  vec3 N = Ng; vec3 alb, em; float gls, spk, rfl, cls;
  surf(N, alb, em, gls, spk, rfl, cls);
  if (uMode == 2) {
    vec2 at = vec2(0.0);
    if (fl > 1.5) at = groundAt(vW); else if (fl > 0.5) at = vS.xy / vec2(${Bt(L0)}, ${Bt(ie)});
    float fr = 0.0;
    if (fl > 0.5 && Ng.y <= 0.35) { cls = 8.0; fr = clamp(vS.w - vW.y, 0.0, 0.9); }
    else if (cls == 3.0 && abs(Ng.y) < 0.4) { fr = clamp(-dot(Ng.xz, uSd.yz), 0.0, 1.0) * (m == 9 || m == 8 || m == 6 ? 0.9 : 0.3); }
    o = vec4(at, dot(vW - uEye, uFwd), cls + fr);
    return;
  }
  vec3 P = vW; float e = 0.0;
  if (uMode == 1) {
    gls = 0.0; N = vec3(0.0, 1.0, 0.0);
    if (fl > 0.5) {
      if (Ng.y > 0.35) { N = normalize(Ng + vec3(0.0, 0.6, 0.0)); e = smoothstep(0.35, 0.8, Ng.y); }
      else P = vec3(vW.x, vS.w + 0.02, vW.z);
      e = (Ng.y > 0.35 ? e : 1.0) * mapSh(uShS, uSkyM, P + Ng * 0.03 * step(0.35, Ng.y), uBi.x, 1.6);
    }
  }
  vec3 spec = vec3(0.0);
  vec3 L = lightAt(P, N, V, gls, spec);
  if (uMode == 1) { o = vec4(L, e); return; }
  vec3 col = alb * L + spec * spk + em;
  if (rfl > 0.0) { float fr = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0); col += uEnv * fr * rfl; }
  o = vec4(col, 0.0);
}`,_1=`#version 300 es
precision highp float;
precision highp int;
in vec2 vUv; out vec4 o;
uniform sampler2D uI, uNz;
uniform vec3 uEye, uFwd, uRt, uUp; uniform float uTan;
uniform int uNS;
${Je}
${L1}
void main() {
  float z = textureLod(uI, vUv, 0.0).b;
  vec3 r = uFwd + (vUv.x * 2.0 - 1.0) * uTan * uRt + (vUv.y * 2.0 - 1.0) * uTan * uUp;
  float rl = length(r); vec3 rn = r / rl;
  float tEnd = min(z, 60.0);
  float j = textureLod(uNz, gl_FragCoord.xy / 128.0, 0.0).b;
  vec3 acc = vec3(0.0);
  float dt = tEnd / float(uNS);
  for (int s = 0; s < uNS; s++) {
    vec3 X = uEye + r * ((float(s) + j) * dt);
    for (int i = 0; i < uNL; i++) {
      vec3 d = uLP[i].xyz - X; float r2 = dot(d, d); vec3 l = d * inversesqrt(r2);
      float g = 0.3, c = dot(l, rn);
      float ph = (1.0 - g * g) / pow(1.0 + g * g + 2.0 * g * c, 1.5);
      acc += uLC[i].rgb * lampCone(i, l) * (0.08 + 0.92 * smoothstep(0.3, 0.8, l.y)) * lampSh(i, X, 4) * ph / (r2 + 0.6);
    }
  }
  o = vec4(acc * dt * rl, 1.0);
}`,Es=`#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uR; uniform float uSp;
void main() {
  vec2 uv = vUv;
  vec3 c = textureLod(uR, uv, 1.5).rgb * 0.3 + (textureLod(uR, uv + vec2(0.0, uSp), 2.0).rgb + textureLod(uR, uv - vec2(0.0, uSp), 2.0).rgb) * 0.2
    + (textureLod(uR, uv + vec2(0.0, uSp * 2.6), 3.0).rgb + textureLod(uR, uv - vec2(0.0, uSp * 2.6), 3.0).rgb) * 0.12 + (textureLod(uR, uv + vec2(0.0, uSp * 5.0), 3.5).rgb + textureLod(uR, uv - vec2(0.0, uSp * 5.0), 3.5).rgb) * 0.03;
  o = vec4(c, 1.0);
}`,U1=`#version 300 es
precision highp float;
precision highp int;
in vec2 vUv; out vec4 o;
uniform sampler2D tC, tS, tI, tR, tV, tA, tN;
uniform vec4 uA;    // time, snowfall density, blizzard blur, exposure
uniform vec4 uB;    // fog k, bake/size ratio, size, thaw wet
uniform vec3 uFogC, uEye, uFwd, uRt, uUp;
uniform float uTan;
uniform vec4 uH[6]; uniform vec3 uHC[6]; uniform int uNH;
uniform vec4 uFx;   // fox trail: origin x z, direction x z (all 0 = none)
uniform vec4 uAu;
uniform vec4 uSn;   // snow tint, windward plaster
uniform vec4 uTr;   // tracks: lane offset, street half, street style, -
uniform int uCapN; uniform float uCapS;
${Je}
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  vec2 uv = vUv;
  ivec2 bs = textureSize(tI, 0);
  ivec2 ip = clamp(ivec2(gl_FragCoord.xy * uB.y), ivec2(0), bs - 1);
  vec4 I = texelFetch(tI, ip, 0);
  float z = I.b, cls = floor(I.a + 0.002), fr = fract(I.a + 0.002);
  vec3 r = uFwd + (uv.x * 2.0 - 1.0) * uTan * uRt + (uv.y * 2.0 - 1.0) * uTan * uUp;
  vec3 rn = normalize(r);
  vec3 P = uEye + r * min(z, 400.0);
  vec4 C4 = texture(tC, uv);
  vec3 C = C4.rgb;
  float bl = uA.z * smoothstep(6.0, 40.0, z);
  if (bl > 0.01) C = mix(C, textureLod(tC, uv, 1.0 + 3.0 * bl).rgb, min(1.0, bl * 1.4));
  vec4 S = texture(tS, uv);
  vec2 Q = vec2(P.x + P.y * 0.7, P.z - P.y * 0.6);
  float nA = texture(tN, Q * 0.31).a, nB = texture(tN, Q * 2.3).b, nC = texture(tN, Q * 0.07).r;
  vec2 aUv = I.rg;
  if (cls < 2.5 || cls == 9.0) aUv += (vec2(nA, nB) - 0.5) * 0.013; // the sim's grid never shows as blocks
  vec2 A = texture(tA, aUv).rg;
  float D = A.r * A.r * 0.6, Wt = A.g * 1.2;
  // ---- the wet street: darker, mirror of the lamps and windows, streaked
  vec3 R = vec3(0.0); float fres = 0.0;
  if ((cls > 0.5 && cls < 2.5) || cls == 5.0) {
    float pud = smoothstep(0.42, 0.68, nC);
    vec2 rip = vec2((texture(tN, P.xz * vec2(0.6, 0.25) + uA.x * vec2(0.0, 0.03)).b - 0.5) * 0.006, 0.0);
    if (cls == 5.0) rip += vec2((texture(tN, P.xz * 0.15 + uA.x * 0.02).g - 0.5) * 0.008, 0.0);
    vec2 ru = uv + rip;
    R = texture(tR, ru).rgb;
    fres = 0.03 + 0.97 * pow(1.0 - clamp(-rn.y, 0.0, 1.0), 5.0);
    float wet = cls == 5.0 ? 1.0 : clamp(max(Wt, uB.w), 0.0, 1.0) * (cls < 1.5 ? 1.0 : 0.6) * mix(0.75, 1.0, pud);
    C = C * mix(1.0, 0.3, wet) + R * fres * wet * mix(0.9, 1.6, pud) * 1.3;
  }
  // ---- snow on this surface
  float cov = 0.0;
  // snow is grain and mottle at every scale (fine crystals, wind scoops, whole bare patches), never a flat tint
  if (cls != 8.0 && S.a > 0.01) {
    float nM = texture(tN, Q * 0.83 + 0.41).g;
    vec3 snowC = S.rgb * uSn.rgb * (0.66 + 0.5 * nM + 0.26 * (nB - 0.5));
    float th = 0.0009 + 0.011 * smoothstep(0.25, 0.85, nC * 0.45 + nA * 0.35 + nB * 0.2);
    if (cls == 2.0 && uTr.w != 0.0 && P.x * uTr.w > 0.0) {
      // someone walked down this pavement: prints broken by the new snow
      float stride = 0.78, kz = floor(P.z / stride), lr = mod(kz, 2.0) * 2.0 - 1.0;
      vec2 fq = vec2(abs(P.x) - abs(uTr.w) - sin(kz * 0.19 + uTr.y) * 0.18 - lr * 0.12, (fract(P.z / stride) - 0.5) * stride);
      float fp = smoothstep(1.05, 0.7, length(fq / vec2(0.075, 0.14)) + (nB - 0.5) * 0.55);
      D *= 1.0 - fp * (0.5 + 0.45 * h21(vec2(kz, 7.0)));
    }
    if (D > 0.002) {
      // relief from the sim's own depth: drifts and scoops catch the light on one side
      snowC *= 1.0 + clamp(A.r - texture(tA, aUv + vec2(1.0 / 128.0)).r, -0.2, 0.2) * 2.4;
    }
    float trk = 0.0;
    if (cls == 1.0) {
      // tyre lines: narrow, wandering a little, broken where the wheels ran over wetter ground; one lane more used than the other
      float ln = step(0.0, P.x), wob = (texture(tN, vec2(P.z * 0.017, 0.31 + ln * 0.37)).r - 0.5) * 0.55;
      float lx = abs(abs(P.x - wob) - uTr.x);
      trk = smoothstep(0.14, 0.04, abs(lx - 0.74) + (nB - 0.5) * 0.09) * smoothstep(0.22, 0.5, nA + 0.3 * nC) * mix(1.0, 0.5, ln);
      th += trk * 0.009;
    }
    if (uFx.z != 0.0 && (cls == 1.0 || cls == 2.0 || cls == 9.0)) {
      // a fox crossed a while ago: one neat line of small prints, filling in as the snow deepens
      vec2 rel = P.xz - uFx.xy;
      float al = dot(rel, uFx.zw), ac = dot(rel, vec2(uFx.w, -uFx.z)), kf = floor(al / 0.36);
      vec2 fq = vec2(ac - sin(kf * 0.23) * 0.22 - (mod(kf, 2.0) - 0.5) * 0.05, (fract(al / 0.36) - 0.5) * 0.36);
      D *= 1.0 - 0.85 * smoothstep(1.05, 0.65, length(fq / vec2(0.042, 0.06)) + (nB - 0.5) * 0.4) * step(0.0, al) * step(al, 17.0);
    }
    cov = S.a * smoothstep(th, th + 0.003 + 0.006 * nB, D);
    float slush = cls == 1.0 || cls == 2.0 ? clamp(Wt * 1.3, 0.0, 1.0) * (1.0 - smoothstep(0.02, 0.07, D)) : 0.0;
    snowC = mix(snowC, snowC * vec3(0.42, 0.42, 0.45) + R * fres * 0.5, slush);
    float gl = h21(floor(Q * 90.0)), spark = step(0.9968, gl) * (1.0 - slush) * step(0.003, D);
    snowC += S.rgb * spark * (0.5 + 2.2 * fract(gl * 613.7));
    C = mix(C, snowC, cov);
  }
  // windward plaster on thin things in a blizzard
  if (cls == 3.0 && fr > 0.0) C = mix(C, S.rgb * uSn.rgb * 0.8, fr * uSn.w * smoothstep(0.35, 0.65, nB + 0.3 * nA));
  // ---- snow thickness: a cap of snow rising above any snowy surface below this pixel (sills, rails, eaves, fence foot)
  float ppm = uB.z * 0.5 / (uTan * max(z, 0.3));
  float stepPx = uCapS * ppm;
  if (cls != 0.0 && cls != 8.0 && cls != 1.0 && cls != 2.0 && cls != 9.0 && cls != 5.0 && stepPx > 0.7 && cov < 0.95) {
    for (int k = 1; k <= uCapN; k++) {
      float off = float(k) * stepPx;
      ivec2 q = ip - ivec2(0, int(off * uB.y + 0.5));
      if (q.y < 0) break;
      vec4 Iq = texelFetch(tI, q, 0);
      float cq = floor(Iq.a + 0.002);
      if (Iq.b > z + 0.3 || cq == 0.0 || cq == 4.0 || cq == 7.0) continue;
      vec4 Sq = texelFetch(tS, q, 0);
      if (Sq.a < 0.2) continue;
      float Dq = textureLod(tA, Iq.rg, 0.0).r; Dq = Dq * Dq * 0.6;
      float base = cq == 8.0 ? fract(Iq.a + 0.002) : 0.0;
      float hq = (Dq * min(1.0, Sq.a * 1.4) + base) * uB.z * 0.5 / (uTan * Iq.b);
      if (Dq > 0.006 && hq > off - stepPx * 0.5) {
        float a = smoothstep(off - stepPx * 0.5, off + stepPx * 0.5, hq);
        vec3 capC = Sq.rgb * uSn.rgb * (0.82 + 0.25 * nB);
        C = mix(C, capC, a);
        break;
      }
    }
  }
  // ---- haze and the lamp light in it
  float zf = cls == 0.0 ? 140.0 : cls == 6.0 ? 110.0 : min(z, 160.0);
  float T = exp(-zf * uB.x);
  C = C * T + uFogC * (1.0 - T);
  C += texture(tV, uv).rgb * uA.y * 0.5;
  // ---- aurora in the clear parts of the sky
  if (uAu.x > 0.0 && (cls == 0.0)) {
    float el = rn.y, az = at2(rn.x, rn.z);
    float eb = 0.07 + 0.07 * texture(tN, vec2(az * 0.3 + uAu.y * 0.004, 0.2)).r;
    float ray = texture(tN, vec2(az * 5.0 + uAu.y * 0.015, 0.5)).b * 0.7 + texture(tN, vec2(az * 13.0 - uAu.y * 0.01, 0.8)).g * 0.5;
    float k = smoothstep(eb - 0.01, eb + 0.02, el) * exp(-(el - eb) * 3.5) * (0.25 + ray * ray * 1.4);
    vec3 ac = mix(vec3(0.05, 0.9, 0.35), vec3(0.5, 0.12, 0.55), smoothstep(0.08, 0.35, el - eb));
    C += ac * k * uAu.x * (0.35 + 0.65 * C4.a) * 0.22;
  }
  // ---- glows: lamp heads (stronger in thick snow), bloom from the bake's mips
  for (int i = 0; i < 6; i++) {
    if (i >= uNH) break;
    vec2 d = uv - uH[i].xy; float d2 = dot(d, d), w2 = uH[i].w * uH[i].w;
    C += uHC[i] * uH[i].z * (exp(-d2 / (w2 * 0.06)) * 0.6 + w2 / (d2 + w2) * 0.12 + exp(-d2 / (w2 * 9.0)) * 0.05) * (1.0 + uA.y * 10.0);
  }
  vec3 b1 = textureLod(tC, uv, 4.0).rgb, b2 = textureLod(tC, uv, 6.0).rgb;
  C += max(b1 - 0.5, 0.0) * 0.1 + max(b2 - 0.25, 0.0) * 0.18;
  // ---- film
  C *= uA.w;
  C = aces(C);
  C = pow(C, vec3(1.0 / 2.2));
  vec2 vc = uv - 0.5;
  C *= 1.0 - 0.22 * pow(dot(vc, vc) * 2.0, 1.4);
  C += (texture(tN, gl_FragCoord.xy / 128.0 + fract(uA.x * vec2(0.37, 0.71))).b - 0.5) * 0.03;
  o = vec4(C, 1.0);
}`,Rs=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
layout(location = 0) in vec4 aA;
layout(location = 1) in vec4 aB;
uniform mat4 uVP;
uniform vec4 uC;     // size, tan, time, exposure
uniform vec4 uFoc;   // focus distance, coc scale, base alpha, -
uniform vec3 uAmb, uEye, uRt, uFogF;
uniform vec4 uLP[4]; uniform vec4 uLC[4]; uniform int uNL;
uniform sampler2D tN;
out vec2 vQ; out vec3 vCol; out float vA; out float vZ; out float vH; out float vPx; flat out float vT; flat out float vS;
float cone(int i, vec3 l) { float cd = l.y; return mix(uLC[i].w, 1.0, smoothstep(0.0, 0.55, cd)) * (0.22 + 0.78 * smoothstep(-0.45, 0.05, cd)); }
void main() {
  int k = gl_VertexID;
  vec2 c = vec2(float(k & 1), float(k >> 1)) * 2.0 - 1.0;
  float ty = floor(aB.w), al = fract(aB.w) * 1.0001;
  vT = ty; vS = aA.w;
  vec3 p = aA.xyz;
  float fp = al, den = 1.0; vec3 sway = vec3(0.0);
  if (ty == 0.0) {
    // each flake wanders on two unrelated sways (bigger flakes swing wider); curtains of denser snow drift through
    float f = 1.2 + fp * 2.6, ph = fp * 40.0, amp = mix(0.6, 1.35, smoothstep(0.006, 0.05, aA.w));
    float A = uFoc.w / f * amp, ph2 = ph * 2.7, ph3 = ph * 3.1, tf = uC.z * f;
    p += vec3(sin(tf + ph) + 0.55 * sin(tf * 0.37 + ph2), 0.0, cos(tf * 0.8 + ph) * 0.6 + 0.4 * cos(tf * 0.31 + ph3)) * A;
    sway = vec3(cos(tf + ph) + 0.2 * cos(tf * 0.37 + ph2), 0.0, -0.48 * sin(tf * 0.8 + ph) - 0.12 * sin(tf * 0.31 + ph3)) * A * f;
    al = 1.0;
    float dn = textureLod(tN, vec2(p.x * 0.05 + p.z * 0.021 + uC.z * 0.012, p.y * 0.075 + uC.z * 0.06), 0.0).r;
    den = mix(0.45, 1.0, smoothstep(0.32, 0.68, dn));
  }
  vec4 cp = uVP * vec4(p, 1.0);
  float z = cp.w;
  vZ = z;
  if (z < 0.25 || al <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vA = 0.0; return; }
  float ppm = uC.x * 0.5 / (uC.y * z);
  vec3 L = uAmb;
  for (int i = 0; i < 4; i++) {
    if (i >= uNL) break;
    vec3 d = uLP[i].xyz - p; float r2 = dot(d, d); vec3 l = d * inversesqrt(r2);
    float fw = 0.9 + 2.4 * pow(max(dot(-l, normalize(uEye - p)), 0.0), 3.0);
    L += uLC[i].rgb * cone(i, l) * fw / (r2 + 0.35);
  }
  if (ty < 2.5) L += uFogF;
  if (ty < 1.5) L /= 1.0 + 0.22 * max(L.r, max(L.g, L.b)); // a flake right beside a lamp stays a flake, not a white bead
  float r = aA.w * ppm * (ty == 1.0 ? 0.36 : 0.5);
  vec4 cq = uVP * vec4(p - (aB.xyz + sway) * (ty == 0.0 ? 0.018 : ty == 1.0 ? 0.03 : 0.011), 1.0);
  vec2 sv = (cp.xy / cp.w - cq.xy / cq.w) * 0.5 * uC.x;
  float coc = abs(1.0 / z - 1.0 / uFoc.x) * uFoc.y * uC.x / 1000.0;
  float re = min(max(max(r, coc), 0.65), 16.0 * uC.x / 1000.0);
  float a = clamp(r * r / (re * re), 0.0, 1.0) * (re > r + 0.5 ? 0.45 : 1.0);
  float sl = min(length(sv), 40.0);
  vec2 ax = sl > 0.01 ? sv / sl : vec2(0.0, 1.0);
  vec2 ay = vec2(-ax.y, ax.x);
  float hl = sl * 0.5;
  vec2 off = ax * c.x * (re + hl) + ay * c.y * re;
  gl_Position = vec4(cp.xy + off * 2.0 / uC.x * cp.w, cp.z, cp.w);
  vQ = vec2(c.x * (re + hl), c.y * re) / re; vH = hl / re; vPx = re;
  a *= re / (re + hl * 0.7);
  vA = a * al * (ty == 2.0 ? 0.13 : ty == 1.0 ? 0.72 : uFoc.z);
  if (ty == 0.0) vA *= den * (0.7 + 0.45 * fract(fp * 91.7)) * (0.2 + 0.8 * smoothstep(0.8, 2.4, z));
  vCol = L * 0.9 * uC.w * (ty == 2.0 ? 0.8 : 1.0);
}`,z1=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
in vec2 vQ; in vec3 vCol; in float vA; in float vZ; in float vH; in float vPx; flat in float vT; flat in float vS;
out vec4 o;
uniform sampler2D tI, tN;
uniform float uBR;
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  ivec2 bs = textureSize(tI, 0);
  float sz = texelFetch(tI, clamp(ivec2(gl_FragCoord.xy * uBR), ivec2(0), bs - 1), 0).b;
  if (sz < vZ - 0.15) discard;
  float d = length(vec2(max(abs(vQ.x) - vH, 0.0), vQ.y));
  float a;
  if (vT == 0.0) {
    // no clean discs: a broken edge on every flake, and a defocused near flake is a faint smudge
    if (vPx > 1.4) d += (texture(tN, vec2(vQ.y * 0.17 + vS * 61.0, vQ.x * 0.02 + vS * 97.0)).b - 0.5) * (vPx > 2.5 ? 0.7 : 0.45) / (1.0 + vH * 0.6); // across the flake only, so a streak never breaks into separate dots
    float e = 1.0 - smoothstep(0.0, 1.0, d);
    a = vPx > 2.5 ? pow(max(e, 0.0), 1.6) * 0.75 : 1.0 - smoothstep(0.2, 1.0, d);
    if (vH > 0.1) a *= 1.0 - 0.7 * smoothstep(0.0, 1.0, abs(vQ.x) / (vH + 1.0)); // a soft trail, not a dash
  }
  else if (vT == 2.0) a = exp(-d * d * 3.0) * (1.0 - smoothstep(0.7, 1.0, d));
  else a = 1.0 - smoothstep(0.25, 1.0, d);
  if (vT == 1.0) a = smoothstep(0.9, 0.3, d + (texture(tN, vQ * 0.4 + vS * 50.0).b - 0.5) * 0.8); // a falling clump is loose powder, already coming apart
  a *= vA;
  if (a < 0.003) discard;
  vec3 col = pow(aces(vCol), vec3(1.0 / 2.2));
  o = vec4(col * a, a);
}`;function At(m,t,l0){const H=(tt,P0)=>{const M0=m.createShader(tt);return m.shaderSource(M0,P0),m.compileShader(M0),M0},x0=m.createProgram(),u0=H(m.VERTEX_SHADER,t),kt=H(m.FRAGMENT_SHADER,l0);return m.attachShader(x0,u0),m.attachShader(x0,kt),m.linkProgram(x0),m.flush(),{p:x0,u:{},sh:[u0,kt]}}const tn=["shd","sky","scn0","scn1","scn2","scn3","vol","cmp","flk","blr"],C1=[[0],[1,2,3,4],[5,6,8,9,12,15,16,17],[7,10,11,13,14]],D1=[];C1.forEach((m,t)=>m.forEach(l0=>{D1[l0]=t}));const No=m=>ks.replace(`#version 300 es
`,`#version 300 es
`+C1[m].map(t=>"#define M"+t+`
`).join("")),Lo=(m,t)=>{const l0=(x0,u0,kt)=>{if(x0.indexOf(u0)<0)throw new Error("027 NF "+m+" "+u0);return x0.split(u0).join(kt)},H=`vec4 dHf(uvec4 u) { return vec4(unpackHalf2x16(u.x | (u.y << 16)), unpackHalf2x16(u.z | (u.w << 16))); }
`;return m==="out"?l0(l0(t,"out vec4 o;",`out uvec4 oU; vec4 o;
uvec4 eHf(vec4 v) { uint a = packHalf2x16(v.xy), b = packHalf2x16(v.zw); return uvec4(a & 65535u, a >> 16, b & 65535u, b >> 16); }`),`
void main() {`,`
void main0();
void main() { main0(); oU = eHf(o); }
void main0() {`):m==="vol"?l0(l0(l0(t,"o = vec4(acc * dt * rl, 1.0);","o = vec4(acc * dt * rl, 1.0); o.rgb = o.rgb / (o.rgb + 4.0);"),"uniform sampler2D uI, uNz;",`uniform highp usampler2D uI; uniform sampler2D uNz;
`+H),"textureLod(uI, vUv, 0.0).b","dHf(texelFetch(uI, clamp(ivec2(vUv * vec2(textureSize(uI, 0))), ivec2(0), textureSize(uI, 0) - 1), 0)).b"):m==="flk"?l0(l0(t,"uniform sampler2D tI, tN;",`uniform highp usampler2D tI; uniform sampler2D tN;
`+H),"texelFetch(tI, clamp(ivec2(gl_FragCoord.xy * uBR), ivec2(0), bs - 1), 0).b","dHf(texelFetch(tI, clamp(ivec2(gl_FragCoord.xy * uBR), ivec2(0), bs - 1), 0)).b"):m==="cmp"?l0(l0(l0(l0(t,"uniform sampler2D tC, tS, tI, tR, tV, tA, tN;",`uniform sampler2D tC, tS, tR, tV, tA, tN; uniform highp usampler2D tI;
`+H),"texelFetch(tI, ip, 0)","dHf(texelFetch(tI, ip, 0))"),"texelFetch(tI, q, 0)","dHf(texelFetch(tI, q, 0))"),"texture(tV, uv).rgb","dV(texture(tV, uv).rgb)").replace(`uniform highp usampler2D tI;
`,`uniform highp usampler2D tI;
vec3 dV(vec3 x) { return x * 4.0 / max(1.0 - x, vec3(0.002)); }
`):t};function Fs(m){let t=T1.get(m);if(t)return t;const l0=!!(m.getExtension("EXT_color_buffer_float")||m.getExtension("EXT_color_buffer_half_float"));m.getExtension("OES_texture_float_linear"),t={shd:At(m,ys,As),sky:At(m,Be,P1),scn0:At(m,To,No(0)),scn1:At(m,To,No(1)),scn2:At(m,To,No(2)),scn3:At(m,To,No(3)),vol:At(m,Be,l0?_1:Lo("vol",_1)),blr:At(m,Be,Es),cmp:At(m,Be,l0?U1:Lo("cmp",U1)),flk:At(m,Rs,l0?z1:Lo("flk",z1)),vao0:m.createVertexArray(),ok:!1,owner:null},l0||(Object.assign(t,{skyU:At(m,Be,Lo("out",P1)),scn0U:At(m,To,Lo("out",No(0))),scn1U:At(m,To,Lo("out",No(1))),scn2U:At(m,To,Lo("out",No(2))),scn3U:At(m,To,Lo("out",No(3)))}),t.progs=tn.concat(["skyU","scn0U","scn1U","scn2U","scn3U"]));const H=128,x0=(P0,M0,T0,O)=>{P0=(P0%T0+T0)%T0,M0=(M0%T0+T0)%T0;let G0=P0*374761393+M0*668265263+O*2246822519|0;return G0=Math.imul(G0^G0>>>13,1274126177),G0^=G0>>>16,(G0>>>0)/4294967296},u0=(P0,M0,T0,O)=>{const G0=Math.floor(P0),Et=Math.floor(M0),q=P0-G0,X=M0-Et,ht=q*q*(3-2*q),v0=X*X*(3-2*X),j=x0(G0,Et,T0,O),Ht=x0(G0+1,Et,T0,O),_0=x0(G0,Et+1,T0,O),Lt=x0(G0+1,Et+1,T0,O);return j+(Ht-j)*ht+(_0-j)*v0+(j-Ht-_0+Lt)*ht*v0},kt=(P0,M0,T0,O,G0)=>{let Et=0,q=.5,X=T0,ht=0;for(let v0=0;v0<O;v0++)Et+=q*u0(P0*X/H,M0*X/H,X,G0+v0),ht+=q,q*=.5,X*=2;return Et/ht},tt=new Uint8Array(H*H*4);for(let P0=0;P0<H;P0++)for(let M0=0;M0<H;M0++){const T0=(P0*H+M0)*4;tt[T0]=kt(M0,P0,4,4,11)*255,tt[T0+1]=kt(M0,P0,8,3,23)*255,tt[T0+2]=(u0(M0*32/H,P0*32/H,32,41)*.55+u0(M0*64/H,P0*64/H,64,43)*.25+x0(M0,P0,128,47)*.2)*255,tt[T0+3]=kt(M0,P0,16,2,77)*255}for(let P0=0;P0<4;P0++){let M0=255,T0=0;for(let O=P0;O<tt.length;O+=4)M0=Math.min(M0,tt[O]),T0=Math.max(T0,tt[O]);for(let O=P0;O<tt.length;O+=4)tt[O]=(tt[O]-M0)*255/Math.max(1,T0-M0)}return t.nd=tt,t.noise=m.createTexture(),m.bindTexture(m.TEXTURE_2D,t.noise),m.pixelStorei(m.UNPACK_FLIP_Y_WEBGL,!1),m.pixelStorei(m.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),m.pixelStorei(m.UNPACK_ALIGNMENT,1),m.texImage2D(m.TEXTURE_2D,0,m.RGBA8,H,H,0,m.RGBA,m.UNSIGNED_BYTE,tt),m.generateMipmap(m.TEXTURE_2D),m.texParameteri(m.TEXTURE_2D,m.TEXTURE_MIN_FILTER,m.LINEAR_MIPMAP_LINEAR),m.texParameteri(m.TEXTURE_2D,m.TEXTURE_MAG_FILTER,m.LINEAR),m.texParameteri(m.TEXTURE_2D,m.TEXTURE_WRAP_S,m.REPEAT),m.texParameteri(m.TEXTURE_2D,m.TEXTURE_WRAP_T,m.REPEAT),t.half=l0,T1.set(m,t),t}function Ss(m,t){if(t.ok)return;const l0=[];for(const H of t.progs||tn){const x0=t[H];m.getProgramParameter(x0.p,m.LINK_STATUS)||l0.push("027 link "+H+": "+m.getProgramInfoLog(x0.p)+" "+m.getShaderInfoLog(x0.sh[0])+" "+m.getShaderInfoLog(x0.sh[1]))}if(l0.length)throw new Error(l0.join(" || "));for(const H of t.progs||tn){const x0=t[H],u0=m.getProgramParameter(x0.p,m.ACTIVE_UNIFORMS);for(let kt=0;kt<u0;kt++){const tt=m.getActiveUniform(x0.p,kt);x0.u[tt.name.replace(/\[0\]$/,"")]=m.getUniformLocation(x0.p,tt.name)}}t.ok=!0}S1.add({num:27,name:"Snowy Street",fam:"Worlds",recipe:"A small town street at night during the first snow of the year, and the snow builds up on roofs, rails, branches, bikes and parked cars. The road goes from wet to slushy to white. The town and how deep it's got change every mint. Drag to blow the snow around, hold to make it snow harder, or tap a branch, gutter, rail or the lamp to knock its snow off.",interactive:"Drag to blow the snow along your stroke: flakes swirl, drifts pile against the fence, roofs and rails are stripped. Hold to make it snow harder. Tap a branch, a gutter, a rail or the lamp to knock its snow down.",music:!0,gl:!0,fps:30,seed:0,make(m){const t=m.gl,l0=m.size,H=Fs(t),x0=H.half,u0=Math.min(l0,1024),kt=u0/l0,tt={},P0=m.hash+(m.home?"|h":""),M0=xs(P0),T0=!!(M0&&M0.ex),O=[];for(let e=0;e<8;e++)O.push(parseInt(m.hash.slice(2+e*8,10+e*8),16)>>>0);const G0=(e,o,n,r)=>{const a=new Int32Array([e,o,n,r]),f=()=>{let c=a[0],u=a[1],p=a[2],M=a[3],k=c+u|0;return c=u^u>>>9,u=p+(p<<3)|0,p=p<<21|p>>>11,M=M+1|0,k=k+M|0,p=p+k|0,a[0]=c,a[1]=u,a[2]=p,a[3]=M,(k>>>0)/4294967296};for(let c=0;c<12;c++)f();return f},Et=G0(O[0],O[1],O[2],O[3]),q=G0(O[4],O[5],O[6],O[7]),X=G0(O[1]^O[6],O[3]^O[4],O[5]^1540483477,O[0]^2654435769),ht=(e,o)=>{let n=0;for(const a of o)n+=a[1];let r=e()*n;for(const a of o)if(r-=a[1],r<0)return a[0];return o[o.length-1][0]},v0=(e,o)=>e+(o-e)*q();let j=ht(Et,[["village",27],["mill",25],["harbour",23],["town",25]]),Ht=ht(Et,[["sodium",38],["white",30],["moon",18],["dusk",14]]),_0=ht(Et,[["powder",40],["wet",35],["blizzard",25]]),Lt=Et()<.2,Ie=ht(Et,[["shop",40],["snowman",35],["fox",25]]),vo=ht(Et,[["none",86],["aurora",7],["plough",7]]);vo==="aurora"&&_0==="blizzard"&&(_0="powder"),m.home&&(j="town",Ht="sodium",_0="wet",Lt=!1,Ie="shop",vo="none");const Ts=G0(O[2]^668265261,O[7]^374761393,O[5]^O[0],O[3]^2246822507);let Pt=m.home?"street":ht(Ts,[["street",58],["across",42]]);const Po=G0(O[6]^3207904532,O[0]^2644812840,O[4]^O[2],O[1]^23811768),Ns=Po(),Ls=Po(),Ps=Po(),_s=Po(),B1=!m.home&&Ns<.5;!m.home&&Ls<(Pt==="across"?1/3:1/6)&&(Pt="walk");const _o=!m.home&&!Lt&&vo!=="plough"&&Ps<.3,he=!m.home&&Pt!=="across"&&_s<.22;_o&&_0==="blizzard"&&(_0="powder"),m.trait("Town",{village:"Wooden mountain village",mill:"Brick mill town",harbour:"Harbour lane",town:"Narrow old townhouses"}[j]),m.trait("Light",{sodium:"Sodium orange lamps",white:"Cool white lamps",moon:"Full moon breaking through",dusk:"Blue-hour dusk"}[Ht]),m.trait("Snowfall",{powder:"Fine powder",wet:"Big wet flakes",blizzard:"Wind-driven blizzard"}[_0]),m.trait("Moment",Lt?"Rare deep snow":_o?"An hour in":"First dusting"),m.trait("Detail",{shop:"Lit shop window",snowman:"A snowman someone left",fox:"Fox tracks across the street"}[Ie]),m.trait("Rare",{none:"None",aurora:"Aurora",plough:"Road just ploughed"}[vo]);const b0=G0(O[3]^625341585,O[6]^1664525,O[1]^O[7],O[4]^1013904242);m.trait("Viewpoint",{street:"Looking down the street",across:"Turned to the houses across",walk:"On the pavement by the lamp"}[Pt]),m.trait("Next door",he?"An empty lot":"A house behind the fence");const C0={};{const e=x0?t.RGBA16F:t.SRGB8_ALPHA8,o=Math.max(128,u0>>1);C0.sky=ro(512,512,t.RGBA8,t.RGBA,t.UNSIGNED_BYTE,t.NEAREST,1),C0.moon=Ht==="moon"?ro(2048,2048,t.RGBA8,t.RGBA,t.UNSIGNED_BYTE,t.NEAREST,1):null,C0.lamp=ro(1536,1024,t.RGBA8,t.RGBA,t.UNSIGNED_BYTE,t.NEAREST,1),C0.C=ro(u0,u0,e,t.RGBA,x0?t.HALF_FLOAT:t.UNSIGNED_BYTE,t.LINEAR,Math.floor(Math.log2(u0))+1),C0.S=ro(u0,u0,e,t.RGBA,x0?t.HALF_FLOAT:t.UNSIGNED_BYTE,t.LINEAR,1),C0.I=ro(u0,u0,x0?e:t.RGBA16UI,t.RGBA,x0?t.HALF_FLOAT:t.UNSIGNED_BYTE,t.NEAREST,1),C0.R=ro(o,o,e,t.RGBA,x0?t.HALF_FLOAT:t.UNSIGNED_BYTE,t.LINEAR,Math.floor(Math.log2(o))+1),C0.R2=ro(o,o,e,t.RGBA,x0?t.HALF_FLOAT:t.UNSIGNED_BYTE,t.LINEAR,1),C0.V=ro(o,o,e,t.RGBA,x0?t.HALF_FLOAT:t.UNSIGNED_BYTE,t.LINEAR,1);const n=t.createFramebuffer(),r=new Uint32Array(4);t.bindFramebuffer(t.FRAMEBUFFER,n),t.disable(t.SCISSOR_TEST),t.colorMask(!0,!0,!0,!0),t.clearColor(0,0,0,0);for(const[a,f,c,u,p]of[[C0.C,u0,u0,Math.floor(Math.log2(u0))+1],[C0.S,u0,u0,1],[C0.I,u0,u0,1,!x0],[C0.R,o,o,Math.floor(Math.log2(o))+1],[C0.R2,o,o,1],[C0.V,o,o,1],[C0.lamp,1536,1024,1],[C0.sky,512,512,1],[C0.moon,2048,2048,1]])if(a)for(let M=0;M<u;M++)t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,a,M),t.viewport(0,0,Math.max(1,f>>M),Math.max(1,c>>M)),p?t.clearBufferuiv(t.COLOR,0,r):t.clear(t.COLOR_BUFFER_BIT);t.bindFramebuffer(t.FRAMEBUFFER,null),t.deleteFramebuffer(n),t.flush()}const J={village:3,mill:3.7,harbour:2.7,town:3.3}[j],ot={village:0,mill:2,harbour:1.3,town:1.9}[j],Wn={village:0,mill:.14,harbour:.1,town:.13}[j],I1={village:2,mill:0,harbour:1,town:q()<.6?1:0}[j],Xt=j==="harbour"?50:1e4,ft=J+ot+.25,at=Pt==="walk"?[j==="village"?J-1.5:j==="harbour"?J-.3:ft-1,1.62,j==="mill"?0:4]:[(j==="harbour"?.9:1.2)+(Pt==="across"?.5:0),3.25,0],on=Pt==="walk"?.5*Math.atan((J+.4-at[0])/(12.2-at[2])):Pt==="across"?-.38:-.03,Vn=Pt==="walk"?j==="mill"?.08:j==="village"?.05:.03:Pt==="across"?-.06:-.11,ct=Math.tan(27*Math.PI/180),_t=[Math.sin(on)*Math.cos(Vn),Math.sin(Vn),Math.cos(on)*Math.cos(Vn)],et=[Math.cos(on),0,-Math.sin(on)],It=Fo(_t,et),W1=B1?-1:1,V1=he?Math.min(ft+9,12.6):0;B1&&(et[0]=-et[0],et[2]=-et[2]);const Xo=e=>{const o=Ro(e,at),n=oo(o,_t);return[.5+oo(o,et)/(n*ct)*.5,.5+oo(o,It)/(n*ct)*.5,n]},en=.1,nn=800,q1=(nn+en)/(nn-en),Us=-2*nn*en/(nn-en),pe=new Float32Array(16);{const e=[[...z0(et,1/ct),-oo(et,at)/ct],[...z0(It,1/ct),-oo(It,at)/ct],[...z0(_t,q1),-oo(_t,at)*q1+Us],[..._t,-oo(_t,at)]];for(let o=0;o<4;o++)for(let n=0;n<4;n++)pe[n*4+o]=e[o][n]}const sn=q()<.5?1:-1,qn={powder:.5,wet:.25,blizzard:4.5}[_0],O1={powder:.75,wet:1.3,blizzard:.9}[_0],jo=sn*qn*.95,We=qn*(q()*.6-.3),G1=Math.hypot(jo,We)||1,me=jo/G1,ve=We/G1,Y0=L0*ie,K=new Float32Array(Y0),Rt=new Float32Array(Y0),xo=new Float32Array(Y0),eo=new Float32Array(Y0),Uo=new Float32Array(Y0),wt=new Uint8Array(Y0),Ko=new Uint8Array(Y0),jt=new Uint8Array(Y0),B0=new Float32Array(Y0),Mo=new Float32Array(Y0),H0=new Float32Array(Y0),rn=new Float32Array(Y0),ln=new Float32Array(Y0),On=new Float32Array(Y0),fn=new Int16Array(Y0).fill(-1),Yo=1,Ve=2,Kt=3,de=4,an=5,zo=6,Zo=[];let xe=0,Me=Dt,we=0;function D0(e,o,n,r,a){if(xe+e>L0&&(xe=0,Me+=we,we=0),Me+o>ie)return null;const f=Object.assign({x:xe,y:Me,w:e,h:o,kind:n,cells:[],id:Zo.length},a||{});xe+=e,we=Math.max(we,o);for(let c=0;c<o;c++)for(let u=0;u<e;u++){const p=(f.y+c)*L0+f.x+u,M=r(e>1?u/(e-1):.5,o>1?c/(o-1):.5);B0[p]=M[0],Mo[p]=M[1],H0[p]=M[2],wt[p]=n,fn[p]=f.id,Uo[p]=f.cap||1,f.cells.push(p)}return Zo.push(f),f}const ao=(e,o,n,r)=>(a,f)=>So(So(e,o,a),So(r,n,a),f),h0=(e,o,n)=>[e.x+.5+o*(e.w-1),e.y+.5+n*(e.h-1)],cn=e=>[h0(e,0,0),h0(e,1,0),h0(e,1,1),h0(e,0,1)];for(let e=0;e<Dt;e++){const o=gs((e+.5)/Dt);for(let n=0;n<Ct;n++){const r=mo+(n+.5)/Ct*(ue-mo),a=e*L0+n,f=Math.abs(r);B0[a]=r,Mo[a]=0,H0[a]=o,wt[a]=Yo,Uo[a]=2,Ko[a]=o>Xt?4:f<J?1:f<J+ot?2:3}}const un=(e,o)=>e<mo||e>ue||o<Ho||o>N1?-1:t0(Math.floor(bs(o)*Dt),0,Dt-1)*L0+t0(Math.floor((e-mo)/(ue-mo)*Ct),0,Ct-1),be=[],Gn=T0?new Float32Array(M0.peak.reduce((e,o)=>e+o,0)*16):null,hn=T0?M0.peak.map((e,o)=>e?Gn.subarray(M0.peak.slice(0,o).reduce((n,r)=>n+r,0)*16,M0.peak.slice(0,o+1).reduce((n,r)=>n+r,0)*16):new Float32Array(16)):[new Float32Array(1<<18),new Float32Array(1<<20),new Float32Array(1<<20),new Float32Array(1<<18)],no=[0,0,0,0],qe=[0,0,0,0];let ge=0;const Z0=[0,0,0,0];function I0(e,o,n,r,a){const f=D1[r[0]]||0;let c=hn[f];if((no[f]+1)*16>c.length){const p=new Float32Array(c.length*2);p.set(c),c=hn[f]=p}const u=no[f]*16;no[f]++,c[u]=e[0],c[u+1]=e[1],c[u+2]=e[2],c[u+3]=o[0],c[u+4]=o[1],c[u+5]=o[2],c[u+6]=n[0],c[u+7]=n[1],c[u+8]=r[0],c[u+9]=r[1],c[u+10]=r[2],c[u+11]=r[3],c[u+12]=a[0],c[u+13]=a[1],c[u+14]=a[2],c[u+15]=a[3],ge++}function E0(e,o,n,r,a){const f=o||vt(Fo(Ro(e[1],e[0]),Ro(e[3],e[0]))),c=r||[[0,0],[1,0],[1,1],[0,1]],u=a||[Z0,Z0,Z0,Z0];I0(e[0],f,c[0],n,u[0]),I0(e[1],f,c[1],n,u[1]),I0(e[2],f,c[2],n,u[2]),I0(e[0],f,c[0],n,u[0]),I0(e[2],f,c[2],n,u[2]),I0(e[3],f,c[3],n,u[3])}function ye(e,o,n,r,a){I0(e[0],o[0],r[0],n,a[0]),I0(e[1],o[1],r[1],n,a[1]),I0(e[2],o[2],r[2],n,a[2]),I0(e[0],o[0],r[0],n,a[0]),I0(e[2],o[2],r[2],n,a[2]),I0(e[3],o[3],r[3],n,a[3])}function $o(e,o,n,r,a){const f=o||vt(Fo(Ro(e[1],e[0]),Ro(e[2],e[0]))),c=a||[Z0,Z0,Z0];I0(e[0],f,r[0],n,c[0]),I0(e[1],f,r[1],n,c[1]),I0(e[2],f,r[2],n,c[2])}const it={f:(e,o,n)=>[e,o,n],n:(e,o,n)=>[e,o,n]},Hn=(e,o)=>({f:(n,r,a)=>[e*(o+a),r,n],n:(n,r,a)=>[e*a,r,n]}),zs=e=>({f:(o,n,r)=>[o,n,e+r],n:(o,n,r)=>[o,n,r]}),Cs=(e,o)=>{const n=Math.cos(o),r=Math.sin(o);return{f:(a,f,c)=>[e[0]+a*n+c*r,e[1]+f,e[2]-a*r+c*n],n:(a,f,c)=>[a*n+c*r,f,-a*r+c*n]}};function s0(e,o,n,r,a,f,c,u,p,M){const k=(h,E,F)=>e.f(h,E,F),g=p?p==="g"?2:1:0,z=(h,E)=>p&&p!=="g"?h0(p.r,Gt(p.u0,p.u1,(h-o)/(n-o||1)),Gt(p.v0,p.v1,(E-f)/(c-f||1))):[0,0],L=(h,E)=>{const F=z(h,E);return[F[0],F[1],g,a]},v=M&&M.ty!==void 0?M.ty:0;E0([k(o,a,f),k(n,a,f),k(n,a,c),k(o,a,c)],e.n(0,1,0),u,[[o,f],[n,f],[n,c],[o,c]],[L(o,f),L(n,f),L(n,c),L(o,c)]),E0([k(o,r,f),k(n,r,f),k(n,a,f),k(o,a,f)],e.n(0,0,-1),u,[[o,r+v],[n,r+v],[n,a+v],[o,a+v]],[L(o,f),L(n,f),L(n,f),L(o,f)]),E0([k(o,r,f),k(o,r,c),k(o,a,c),k(o,a,f)],e.n(-1,0,0),u,[[f,r+v],[c,r+v],[c,a+v],[f,a+v]],[L(o,f),L(o,c),L(o,c),L(o,f)]),M&&M.noBack||(E0([k(o,r,c),k(n,r,c),k(n,a,c),k(o,a,c)],e.n(0,0,1),u,[[o,r+v],[n,r+v],[n,a+v],[o,a+v]],[L(o,c),L(n,c),L(n,c),L(o,c)]),E0([k(n,r,f),k(n,r,c),k(n,a,c),k(n,a,f)],e.n(1,0,0),u,[[f,r+v],[c,r+v],[c,a+v],[f,a+v]],[L(n,f),L(n,c),L(n,c),L(n,f)])),M&&M.bottom&&E0([k(o,r,f),k(n,r,f),k(n,r,c),k(o,r,c)],e.n(0,-1,0),u,null,null)}function $(e,o,n,r,a,f,c,u,p){const M=vt(Ro(o,e)),k=Math.hypot(o[0]-e[0],o[1]-e[1],o[2]-e[2]),g=Math.abs(M[1])>.95?[1,0,0]:[0,1,0],z=vt(Fo(M,g)),L=Fo(z,M),v=(n-r)/Math.max(k,1e-4),h=c&&(p||v>.3||Math.abs(M[1])<.55)?1:0,E=(F,C,P)=>{const I=F/a*Q0,D=Math.cos(I),W=Math.sin(I),r0=J0(z0(z,D),z0(L,W));return{p:J0(P,z0(r0,C)),n:vt(J0(r0,z0(M,v))),top:P[1]+C}};for(let F=0;F<a;F++){const C=E(F,n,e),P=E(F+1,n,e),I=E(F+1,r,o),D=E(F,r,o),W=F/a*Q0*Math.max(n,.01),r0=(F+1)/a*Q0*Math.max(n,.01),o0=c?[c[0],c[1],h,C.top]:Z0,e0=c?[c[0],c[1],h,P.top]:Z0,g0=u?[u[0],u[1],h,I.top]:Z0,d0=u?[u[0],u[1],h,D.top]:Z0;if(I0(C.p,C.n,[W,0],f,o0),I0(P.p,P.n,[r0,0],f,e0),I0(I.p,I.n,[r0,k],f,g0),I0(C.p,C.n,[W,0],f,o0),I0(I.p,I.n,[r0,k],f,g0),I0(D.p,D.n,[W,k],f,d0),p&&r>0){const U0=u?[u[0],u[1],h,o[1]]:Z0;I0(o,M,[0,0],f,U0),I0(D.p,M,[0,0],f,U0),I0(I.p,M,[0,0],f,U0)}}}function Co(e,o,n,r,a,f,c){const u=c?1:0;for(let p=0;p<a;p++)for(let M=0;M<a*2;M++){const k=[],g=[];for(const[L,v]of[[0,0],[1,0],[1,1],[0,1]]){const h=(p+v)/a*Math.PI,E=(M+L)/(a*2)*Q0,F=[Math.sin(h)*Math.cos(E),Math.cos(h),Math.sin(h)*Math.sin(E)];g.push(vt([F[0]/o,F[1]/n,F[2]/r])),k.push([e[0]+F[0]*o,e[1]+F[1]*n,e[2]+F[2]*r])}const z=c?[c[0],c[1],u,e[1]+n]:Z0;for(const L of[0,1,2,0,2,3])I0(k[L],g[L],[M/a,p/a],f,z)}}const Yt=[],so=[],X0=[],bt=[],Wt=[],N=(e,o,n)=>ws(e,o,n),pn={village:[[.2,.12,.07],[.33,.21,.12],[.24,.22,.2],[.27,.16,.09]],mill:[[.36,.13,.08],[.28,.14,.09],[.21,.1,.07],[.5,.45,.36],[.33,.16,.1]],harbour:[[.42,.08,.06],[.6,.42,.14],[.16,.26,.38],[.74,.73,.69],[.21,.33,.26],[.36,.4,.45]],town:[[.66,.6,.48],[.62,.48,.3],[.5,.5,.48],[.5,.56,.6],[.62,.48,.44],[.7,.69,.64]]}[j],mn={village:[[.3,.07,.05],[.1,.18,.11],[.16,.16,.17],[.22,.17,.13]],mill:[[.1,.1,.11],[.14,.12,.1]],harbour:[[.12,.12,.13],[.32,.08,.05],[.15,.16,.18]],town:[[.13,.14,.16],[.17,.18,.2],[.36,.17,.1]]}[j],nt=e=>e[Math.floor(q()*e.length)],Ds={village:.55,mill:.42,harbour:.6,town:.5}[j];function vn(e,o){const{a0:n,a1:r,d:a,h:f}=o,c=r-n,u=[o.wall[0],o.wall[1],o.wall[2],o.wall[3]||0],p=[6,o.trim,0,0],M=o.recess?.16:0,k=e.n(0,0,-1),g=(v,h,E,F,C,P,I,D)=>E0([e.f(...v),e.f(...h),e.f(...E),e.f(...F)],C?e.n(...C):null,P,I,D),z=D0(Math.max(1,o.cols),Math.max(1,o.floors),Kt,(v,h)=>e.f(n+c*(Math.round(v*(o.cols-1))+.5)/o.cols,o.sill+Math.round(h*(o.floors-1))*o.fh,-.03),{cap:.07});for(let v=0;v<o.floors;v++){const h=v*o.fh,E=v===o.floors-1?f:(v+1)*o.fh,F=[];if(v===0&&o.shop){const P=o.door>=0?o.door:-1,I=P>=0?n+c*(P+.5)/o.cols:-99;P>=0&&F.push({cL:I-.55,cR:I+.55,y0:0,y1:2.2,kind:"door"});const D=P===0?I+.85:n+.5,W=P===o.cols-1?I-.85:r-.5;P>0&&P<o.cols-1?(F.push({cL:n+.5,cR:I-.85,y0:.5,y1:2.6,kind:"shop"}),F.push({cL:I+.85,cR:r-.5,y0:.5,y1:2.6,kind:"shop"})):F.push({cL:D,cR:W,y0:.5,y1:2.6,kind:"shop"})}else for(let P=0;P<o.cols;P++){const I=n+c*(P+.5)/o.cols;v===0&&P===o.door?F.push({cL:I-.55,cR:I+.55,y0:0,y1:2.2,kind:"door"}):o.blind&&o.blind(v,P)||F.push({cL:I-o.ww/2,cR:I+o.ww/2,y0:h+o.sill,y1:h+o.sill+o.wh,kind:"win",k:P,f:v})}F.sort((P,I)=>P.cL-I.cL);let C=n;for(const P of F){P.cL>C+.001&&g([C,h,0],[P.cL,h,0],[P.cL,E,0],[C,E,0],[0,0,-1],u,[[C,h],[P.cL,h],[P.cL,E],[C,E]]),P.y0>h+.001&&g([P.cL,h,0],[P.cR,h,0],[P.cR,P.y0,0],[P.cL,P.y0,0],[0,0,-1],u,[[P.cL,h],[P.cR,h],[P.cR,P.y0],[P.cL,P.y0]]),P.y1<E-.001&&g([P.cL,P.y1,0],[P.cR,P.y1,0],[P.cR,E,0],[P.cL,E,0],[0,0,-1],u,[[P.cL,P.y1],[P.cR,P.y1],[P.cR,E],[P.cL,E]]),C=P.cR;const I=P.kind==="door"?.2:P.kind==="shop"?.28:Math.max(M,.02),{cL:D,cR:W,y0:r0,y1:o0}=P,e0=P.kind==="win"&&z?h0(z,o.cols>1?P.k/(o.cols-1):0,o.floors>1?P.f/(o.floors-1):0):null,g0=e0?[e0[0],e0[1],1,r0]:Z0;g([D,r0,0],[D,r0,I],[D,o0,I],[D,o0,0],[1,0,0],u,[[D,r0],[D+I,r0],[D+I,o0],[D,o0]]),g([W,r0,0],[W,r0,I],[W,o0,I],[W,o0,0],[-1,0,0],u,[[W,r0],[W+I,r0],[W+I,o0],[W,o0]]),g([D,o0,0],[W,o0,0],[W,o0,I],[D,o0,I],[0,-1,0],u,[[D,o0],[W,o0],[W,o0+I],[D,o0+I]]),P.kind!=="door"&&g([D,r0,0],[W,r0,0],[W,r0,I],[D,r0,I],[0,1,0],p,[[D,0],[W,0],[W,I],[D,I]],[g0,g0,g0,g0]);const d0=[[D,r0,I],[W,r0,I],[W,o0,I],[D,o0,I]],U0=e.f((D+W)/2,(r0+o0)/2,0);if(P.kind==="door"){if(g(...d0,[0,0,-1],[13,o.doorC,0,0]),s0(e,D-.25,W+.25,0,o.stoop?.18:.12,-.45,0,[4,N(.3,.29,.27),0,0],"g"),o.stoop&&(s0(e,D-.2,W+.2,0,.36,-.75,-.45,[4,N(.3,.29,.27),0,0],"g"),s0(e,D-.15,W+.15,0,.54,-.45,0,[4,N(.3,.29,.27),0,0],"g")),o.canopy){const V0=D0(3,2,Kt,ao(e.f(D-.3,2.62,-.75),e.f(W+.3,2.62,-.75),e.f(W+.3,2.62,0),e.f(D-.3,2.62,0)),{cap:.12});s0(e,D-.3,W+.3,2.5,2.62,-.75,0,p,V0?{r:V0,u0:0,u1:1,v0:0,v1:1}:null),V0&&X0.push({kind:"ledge",r:V0,p:[e.f(D-.3,2.56,-.75),e.f(W+.3,2.56,-.75)]})}if(q()<.7){const V0=.5+q()*.4,c0=[(D+W)/2,2.35];g([D+.1,2.22,I-.01],[W-.1,2.22,I-.01],[W-.1,2.45,I-.01],[D+.1,2.45,I-.01],[0,0,-1],[7,o.trim,V0,q()],[[0,0],[1,0],[1,1],[0,1]])}}else{const V0=P.kind==="shop",c0=V0?1:q()<(v===0?o.lit+.1:o.lit)?.55+q()*.75:0;if(g(...d0,[0,0,-1],V0?[14,o.trim,1,0]:[7,o.trim,c0,q()],[[0,0],[1,0],[1,1],[0,1]]),c0>0){const n0=(W-D)*(o0-r0);so.push({p:J0(U0,z0(k,.45)),n:k,I:c0*n0*(V0?2.2:.55),soft:.35+n0*.25,shop:V0})}if(!V0)s0(e,D-.07,W+.07,r0-.07,r0,-.07,.01,p,z?{r:z,u0:z.w>1?P.k/(z.w-1):0,u1:z.w>1?P.k/(z.w-1):0,v0:z.h>1?P.f/(z.h-1):0,v1:z.h>1?P.f/(z.h-1):0}:null,{noBack:!0}),o.lintel&&s0(e,D-.08,W+.08,o0,o0+.16,-.025,0,[4,N(.42,.4,.36),0,0],null,{noBack:!0}),o.shutters&&(s0(e,D-(W-D)*.5-.03,D-.03,r0,o0,-.05,-.01,[6,o.shutters,0,0],null),s0(e,W+.03,W+(W-D)*.5+.03,r0,o0,-.05,-.01,[6,o.shutters,0,0],null));else if(s0(e,D-.05,W+.05,.38,.5,-.06,.02,p,null,{noBack:!0}),o.awning){const n0=D0(8,2,Kt,ao(e.f(D-.2,2.55,-1.2),e.f(W+.2,2.55,-1.2),e.f(W+.2,3.05,0),e.f(D-.2,3.05,0)),{cap:.15}),Y=n0?cn(n0).map(w0=>[w0[0],w0[1],1,0]):null;Y&&(Y[0][3]=Y[1][3]=2.55,Y[2][3]=Y[3][3]=3.05),g([D-.2,2.55,-1.2],[W+.2,2.55,-1.2],[W+.2,3.05,0],[D-.2,3.05,0],[0,.92,-.39],[16,o.awning,0,0],[[0,0],[1,0],[1,1],[0,1]],Y);const N0=n0?[[...h0(n0,0,0),1,2.55],[...h0(n0,1,0),1,2.55],[...h0(n0,1,0),1,2.55],[...h0(n0,0,0),1,2.55]]:null;g([D-.2,2.3,-1.2],[W+.2,2.3,-1.2],[W+.2,2.55,-1.2],[D-.2,2.55,-1.2],[0,0,-1],[16,o.awning,0,0],null,N0),n0&&X0.push({kind:"ledge",r:n0,p:[e.f(D-.2,2.5,-1.2),e.f(W+.2,2.5,-1.2)]})}}}C<r-.001&&g([C,h,0],[r,h,0],[r,E,0],[C,E,0],[0,0,-1],u,[[C,h],[r,h],[r,E],[C,E]])}if(g([n,0,0],[n,0,a],[n,f,a],[n,f,0],[-1,0,0],u,[[0,0],[a,0],[a,f],[0,f]]),o.sideWin)for(let v=0;v<o.floors;v++)for(let h=0;h<2;h++){const E=a*(h+1)/3,F=v*o.fh+o.sill,C=q()<o.lit*.7?.5+q()*.6:0;g([n-.02,F,E-.4],[n-.02,F,E+.4],[n-.02,F+o.wh*.85,E+.4],[n-.02,F+o.wh*.85,E-.4],[-1,0,0],[7,o.trim,C,q()],[[0,0],[1,0],[1,1],[0,1]])}be.push([e.f(n,0,0),e.f(r,0,a)]);const L=Math.tan(o.pitch);if(o.roof==="sg"){const v=o.ov,h=Math.min(v,.35),E=f-v*L,F=f+a/2*L,C=(a/2+v)/Math.cos(o.pitch),P=[n-h,E,-v],I=[r+h,E,-v],D=[r+h,F,a/2],W=[n-h,F,a/2],r0=[0,Math.cos(o.pitch),-Math.sin(o.pitch)],o0=t0(Math.round(c/.7),4,14),e0=t0(Math.round(C/.7),3,8),g0=D0(o0,e0,Ve,ao(e.f(...P),e.f(...I),e.f(...D),e.f(...W)),{cap:.8}),d0=g0?cn(g0).map((c0,n0)=>[c0[0],c0[1],1,n0<2?E:F]):null;g(P,I,D,W,r0,[5,o.roofM[1],o.roofM[2],0],[[n-h,0],[r+h,0],[r+h,C],[n-h,C]],d0),g([n-h,E,a+v],[r+h,E,a+v],D,W,[0,Math.cos(o.pitch),Math.sin(o.pitch)],[5,o.roofM[1],o.roofM[2],0],[[n-h,0],[r+h,0],[r+h,C],[n-h,C]]);const U0=g0?[[...h0(g0,0,0),1,E],[...h0(g0,1,0),1,E],[...h0(g0,1,0),1,E],[...h0(g0,0,0),1,E]]:null;g([n-h,E-.2,-v],[r+h,E-.2,-v],[r+h,E,-v],[n-h,E,-v],[0,0,-1],p,[[n,E-.2],[r,E-.2],[r,E],[n,E]],U0),g([n-h,E-.2,-v],[r+h,E-.2,-v],[r+h,f-.1,0],[n-h,f-.1,0],[0,-1,0],[6,N(.08,.07,.06),0,0]);const V0=g0?[[...h0(g0,0,0),1,E],[...h0(g0,0,1),1,F],[...h0(g0,0,1),1,F],[...h0(g0,0,0),1,E]]:null;if(g([n-h,E-.2,-v],[n-h,F-.2,a/2],[n-h,F,a/2],[n-h,E,-v],[-1,0,0],p,[[0,0],[1,0],[1,1],[0,1]],V0),$o([e.f(n,f,0),e.f(n,f,a),e.f(n,F,a/2)],e.n(-1,0,0),u,[[0,f],[a,f],[a/2,F]]),g0&&(bt.push({r:g0,out:e.n(0,0,-1),pitch:o.pitch,metal:o.roofM[2]===1,eave:[e.f(n-h,E,-v),e.f(r+h,E,-v)]}),X0.push({kind:"roof",roof:bt[bt.length-1],p:[e.f(n-h,E-.1,-v),e.f(r+h,E-.1,-v)]})),o.chimney){const c0=n+c*(.2+.6*q()),n0=a*.35,Y=D0(1,1,Kt,()=>e.f(c0,F+.8,n0),{cap:.15});s0(e,c0-.3,c0+.3,f,F+.8,n0-.3,n0+.3,[2,N(.3,.14,.1),0,0],Y?{r:Y,u0:0,u1:0,v0:0,v1:0}:null)}if(o.dormers){const c0=Math.max(1,Math.floor(c/3));for(let n0=0;n0<c0;n0++){const Y=n+c*(n0+.5)/c0,N0=.75,w0=.9,St=E+(w0+v)*L,ut=St+1.2,$0=ut+.45;s0(e,Y-N0,Y+N0,St-.4,ut,w0,w0+1.6,u,null,{noBack:!0});const dt=q()<o.lit?.6+q()*.5:0;g([Y-.4,St+.05,w0-.02],[Y+.4,St+.05,w0-.02],[Y+.4,ut-.15,w0-.02],[Y-.4,ut-.15,w0-.02],[0,0,-1],[7,o.trim,dt,q()]);const gt=D0(2,3,Ve,ao(e.f(Y-N0-.1,ut,w0-.15),e.f(Y,$0,w0-.15),e.f(Y,$0,w0+1.6),e.f(Y-N0-.1,ut,w0+1.6)),{cap:.3}),wo=gt?cn(gt).map((Se,Wo)=>[Se[0],Se[1],1,Wo===0||Wo===3?ut:$0]):null;g([Y-N0-.1,ut,w0-.15],[Y,$0,w0-.15],[Y,$0,w0+1.6],[Y-N0-.1,ut,w0+1.6],null,[5,o.roofM[1],o.roofM[2],0],[[0,0],[1,0],[1,1],[0,1]],wo),g([Y+N0+.1,ut,w0-.15],[Y,$0,w0-.15],[Y,$0,w0+1.6],[Y+N0+.1,ut,w0+1.6],null,[5,o.roofM[1],o.roofM[2],0],[[0,0],[1,0],[1,1],[0,1]],wo),$o([e.f(Y-N0,ut,w0),e.f(Y+N0,ut,w0),e.f(Y,$0-.05,w0)],e.n(0,0,-1),u,[[0,0],[1,0],[.5,1]])}}}else if(o.roof==="gf"){const v=o.ov,h=v,E=(n+r)/2,F=f-h*L,C=f+c/2*L,P=(c/2+h)/Math.cos(o.pitch),I=[-Math.sin(o.pitch),Math.cos(o.pitch),0],D=t0(Math.round((a+.6)/.8),4,12),W=t0(Math.round(P/.7),3,8),r0=[n-h,F,-.6],o0=[n-h,F,a],e0=[E,C,a],g0=[E,C,-.6],d0=D0(D,W,Ve,ao(e.f(...r0),e.f(...o0),e.f(...e0),e.f(...g0)),{cap:.8}),U0=d0?cn(d0).map((c0,n0)=>[c0[0],c0[1],1,n0<2?F:C]):null;g(r0,o0,e0,g0,I,[5,o.roofM[1],o.roofM[2],0],[[-.6,0],[a,0],[a,P],[-.6,P]],U0),g([r+h,F,-.6],[r+h,F,a],e0,g0,[Math.sin(o.pitch),Math.cos(o.pitch),0],[5,o.roofM[1],o.roofM[2],0],[[-.6,0],[a,0],[a,P],[-.6,P]],U0);const V0=d0?[[...h0(d0,0,0),1,F],[...h0(d0,1,0),1,F],[...h0(d0,1,0),1,F],[...h0(d0,0,0),1,F]]:null;g([n-h,F-.2,-.6],[n-h,F-.2,a],[n-h,F,a],[n-h,F,-.6],[-1,0,0],p,null,V0);for(const c0 of[-1,1]){const n0=c0<0?n-h:r+h,Y=d0?[[...h0(d0,0,0),1,F],[...h0(d0,0,1),1,C],[...h0(d0,0,1),1,C],[...h0(d0,0,0),1,F]]:null;g([n0,F-.22,-.62],[E,C-.22,-.62],[E,C,-.62],[n0,F,-.62],[0,0,-1],p,null,Y),g([n0,F-.22,-.62],[E,C-.22,-.62],[E,C-.22,0],[n0,F-.22,0],[0,-1,0],[6,N(.08,.07,.06),0,0])}if($o([e.f(n,f,0),e.f(r,f,0),e.f(E,C,0)],k,u,[[n,f],[r,f],[E,C]]),C-f>1.5){const c0=f+.35,n0=q()<o.lit?.6+q()*.5:0;g([E-.35,c0,-.02],[E+.35,c0,-.02],[E+.35,c0+.85,-.02],[E-.35,c0+.85,-.02],[0,0,-1],[7,o.trim,n0,q()])}if(d0&&(bt.push({r:d0,out:e.n(-1,0,0),pitch:o.pitch,metal:o.roofM[2]===1,eave:[e.f(n-h,F,-.6),e.f(n-h,F,a)]}),X0.push({kind:"roof",roof:bt[bt.length-1],p:[e.f(n-h,F-.1,-.6),e.f(n-h,F-.1,a)]})),o.balcony){const c0=n+c*.18,n0=r-c*.18,Y=o.fh,N0=D0(6,2,Kt,ao(e.f(c0,Y,-1),e.f(n0,Y,-1),e.f(n0,Y,0),e.f(c0,Y,0)),{cap:.2});s0(e,c0,n0,Y-.16,Y,-1,0,[1,o.wall[1],1,0],N0?{r:N0,u0:0,u1:1,v0:0,v1:1}:null);const w0=D0(6,1,Kt,ao(e.f(c0,Y+.95,-.98),e.f(n0,Y+.95,-.98),e.f(n0,Y+.95,-.98),e.f(c0,Y+.95,-.98)),{cap:.06});s0(e,c0,n0,Y+.88,Y+.95,-1,-.93,[1,o.wall[1],1,0],w0?{r:w0,u0:0,u1:1,v0:0,v1:0}:null);for(let St=c0+.06;St<n0;St+=.16)s0(e,St-.035,St+.035,Y,Y+.88,-.99,-.95,[1,o.wall[1],1,0],null);w0&&X0.push({kind:"ledge",r:w0,p:[e.f(c0,Y+.9,-1),e.f(n0,Y+.9,-1)]})}}else{const v=D0(t0(Math.round(c/.8),3,12),1,Kt,ao(e.f(n,f+.55,.15),e.f(r,f+.55,.15),e.f(r,f+.55,.15),e.f(n,f+.55,.15)),{cap:.18});s0(e,n,r,f,f+.55,0,.3,o.parapetM||u,v?{r:v,u0:0,u1:1,v0:0,v1:0}:null,{noBack:!0});const h=D0(t0(Math.round(c/.8),3,12),1,Kt,ao(e.f(n,f-.18,-.13),e.f(r,f-.18,-.13),e.f(r,f-.18,-.13),e.f(n,f-.18,-.13)),{cap:.1});if(s0(e,n-.05,r+.05,f-.4,f-.18,-.28,0,[4,N(.4,.38,.34),0,0],h?{r:h,u0:0,u1:1,v0:0,v1:0}:null,{noBack:!0}),g([n,f,.3],[r,f,.3],[r,f,a],[n,f,a],[0,1,0],[6,N(.1,.1,.1),0,0]),v&&X0.push({kind:"ledge",r:v,p:[e.f(n,f+.5,0),e.f(r,f+.5,0)]}),h&&X0.push({kind:"ledge",r:h,p:[e.f(n,f-.25,-.25),e.f(r,f-.25,-.25)]}),o.chimney){const E=n+c*(.25+.5*q()),F=a*.6;s0(e,E-.35,E+.35,f,f+1.6,F-.35,F+.35,[2,N(.3,.14,.1),0,0],null)}}}const H1=[];function Xn(e,o,n){const r={a0:o,sill:.95,recess:!0,lit:Ds,trim:N(.8,.78,.72),doorC:N(.2,.08,.05),door:-1,shop:!1,chimney:q()<.5};if(j==="village"){const a=v0(7.5,10);Object.assign(r,{a1:o+a,d:v0(8,11),xs:(e>0?ft:J)+v0(2.5,5),floors:2,fh:2.6,h:5.2+v0(-.2,.6),roof:q()<.65?"gf":"sg",pitch:v0(.42,.56),ov:v0(.9,1.3),wall:[1,N(...nt(pn)),q()<.5?1:2,1],roofM:[5,N(...nt(mn)),q()<.7?1:4],cols:3,ww:.85,wh:1.05,door:Math.floor(q()*3)===1?1:q()<.5?0:2,shutters:q()<.55?N(...nt([[.32,.1,.06],[.12,.22,.14],[.6,.55,.45]])):0,balcony:q()<.6,gap:v0(2.5,6),fence:!0,trim:N(.75,.7,.6),doorC:N(.22,.13,.07),canopy:!1})}else if(j==="mill"){const a=v0(6,9.5),f=q()<.5?2:3;Object.assign(r,{a1:o+a,d:12,xs:J+ot,floors:f,fh:3.2,h:f*3.2+.4,roof:q()<.65?"flat":"sg",pitch:v0(.55,.65),ov:.3,wall:[2,N(...nt(pn)),0,0],roofM:[5,N(...nt(mn)),0],cols:a>8?4:3,ww:.95,wh:1.65,door:Math.floor(q()*3),shop:!1,lintel:!0,gap:q()<.2?v0(2,3.5):0,trim:N(...nt([[.42,.4,.35],[.12,.2,.15],[.7,.68,.6]])),canopy:q()<.4,awning:0})}else if(j==="harbour"){const a=v0(5,7.2);Object.assign(r,{a1:o+a,d:8,xs:J+ot,floors:2,fh:2.7,h:5.4,roof:"gf",pitch:v0(.75,.92),ov:.3,wall:[q()<.75?1:3,N(...nt(pn)),0,0],roofM:[5,N(...nt(mn)),q()<.5?1:3],cols:a>6?3:2,ww:.85,wh:1.25,door:Math.floor(q()*2),shutters:0,gap:q()<.5?0:v0(.3,1.2),trim:N(.82,.8,.75),doorC:N(...nt([[.1,.2,.3],[.35,.05,.04],[.15,.25,.15]])),canopy:q()<.3})}else{const a=v0(4.6,6.4),f=q()<.6?3:4;Object.assign(r,{a1:o+a,d:11,xs:J+ot,floors:f,fh:3,h:f*3+.3,roof:"sg",pitch:v0(.86,.98),ov:.28,wall:[q()<.8?3:2,N(...nt(pn)),0,q()<.6?.9:0],roofM:[5,N(...nt(mn)),3],cols:a>5.6?3:2,ww:.95,wh:1.7,door:Math.floor(q()*2),stoop:q()<.6,sill:1,lintel:q()<.5,dormers:q()<.6,chimney:q()<.7,gap:0,trim:N(.82,.8,.74),doorC:N(...nt([[.08,.1,.14],[.3,.05,.05],[.12,.2,.15],[.22,.13,.07]])),canopy:q()<.25})}return r}let X1=Ie!=="shop",Qo=null,dn=null;function Bs(e){const o={nv:ge,NVS:no.slice(),shX:xe,shY:Me,shH:we,reg:Zo.length,w:so.length,k:X0.length,r:bt.length,b:be.length};e();for(let n=0;n<4;n++)qe[n]=Math.max(qe[n],no[n]);for(let n=o.reg;n<Zo.length;n++)for(const r of Zo[n].cells)wt[r]=0,fn[r]=-1,Uo[r]=0;Zo.length=o.reg,ge=o.nv;for(let n=0;n<4;n++)no[n]=o.NVS[n];xe=o.shX,Me=o.shY,we=o.shH,so.length=o.w,X0.length=o.k,bt.length=o.r,be.length=o.b}const Jo=43,Ae=51.5,Do=j==="harbour"?0:j==="village"?64:70,ke=j==="harbour"?Xt-1.5:Do-3;for(const e of[-1,1]){let o=e<0?5:21.5;if(e>0){const n=Xn(1,6.5,!0);Object.assign(n,{a0:6.5,a1:19.5,xs:ft+5.6,door:1,cols:3,shop:!1,roof:j==="mill"?"sg":n.roof,sideWin:!0,h:Math.min(n.h,7.5),floors:Math.min(n.floors,2)}),n.roof==="flat"&&(n.roof="sg"),he?Bs(()=>vn(Hn(1,n.xs),n)):vn(Hn(1,n.xs),n)}for(;o<ke;){if(o>Jo-3&&o<Ae){o=Ae;continue}const n=Xn(e,o,o<30);n.a1>ke+2&&(n.a1=Math.max(o+3.5,ke+2)),n.a1>Jo&&n.a0<Jo&&(n.a1=Math.max(n.a0+3.5,Jo)),!X1&&e<0&&o>12&&(n.shop=!0,n.awning=N(...nt([[.45,.05,.05],[.1,.25,.15],[.12,.15,.3]])),n.door=0,X1=!0,dn=[o,n.a1],n.lit=Math.max(n.lit,.6)),n.sideWin=n.gap>1.5||e>0&&o===21.5,vn(Hn(e,n.xs),n),e>0&&o===21.5&&(Qo=n),n.fence&&H1.push([e,n.a0-.5,n.a1+.5]),o=n.a1+n.gap}}if(Do>0){let e=-18;for(;e<18;){const o=Xn(1,e,!1);Object.assign(o,{a1:e+(o.a1-o.a0),shop:!1,gap:Math.min(o.gap,1.5)}),o.roof==="gf"&&j!=="village"&&(o.roof="sg"),vn(zs(Do+(j==="village"?6:0)),o),e=o.a1+o.gap}}if(E0([[-80,0,-5],[80,0,-5],[80,0,500],[-80,0,500]],[0,1,0],[0,0,0,0],[[0,0],[1,0],[1,1],[0,1]],[[0,0,2,0],[0,0,2,0],[0,0,2,0],[0,0,2,0]]),Wn>0)for(const e of[-1,1]){const o=j==="harbour"?Xt:Do;for(const[n,r]of[[-2,Jo-3],[Ae,o]])s0(it,e*J-.08,e*J+.08,0,Wn,n,r,[4,N(.24,.235,.22),0,0],"g"),s0(it,Math.min(e*(J+.08),e*(J+ot)),Math.max(e*(J+.08),e*(J+ot)),0,Wn*.8,n,r,[0,0,0,0],"g")}if(j==="harbour"){s0(it,-30,30,-.6,.05,Xt-.4,Xt,[4,N(.3,.29,.27),0,0],"g");for(let n=-J-ot+.4;n<J+ot;n+=2.4){const r=D0(1,1,zo,()=>[n,.62,Xt-.8],{cap:.08});$([n,0,Xt-.8],[n,.55,Xt-.8],.14,.12,10,[8,N(.05,.05,.05),0,0],null,null),$([n,.55,Xt-.8],[n,.62,Xt-.8],.17,.17,10,[8,N(.05,.05,.05),0,0],r?h0(r,0,0):null,r?h0(r,0,0):null,!0)}for(let n=0;n<4;n++){const r=v0(-9,9),a=Xt+6+n*5+v0(0,3),f=v0(6,9),c=v0(-.4,.4),u=Cs([r,0,a],Math.PI/2+c),p=N(...nt([[.6,.6,.58],[.15,.22,.35],[.45,.1,.07],[.12,.25,.18]]));s0(u,-f/2,f/2,-.3,.8,-1.1,1.1,[6,p,0,0],null);const M=D0(4,1,zo,ao(u.f(-f*.3,1.9,0),u.f(f*.1,1.9,0),u.f(f*.1,1.9,0),u.f(-f*.3,1.9,0)),{cap:.1});s0(u,-f*.32,f*.12,.8,1.9,-.8,.8,[6,N(.75,.74,.7),0,0],M?{r:M,u0:0,u1:1,v0:0,v1:0}:null);const k=u.f(f*.1+.6,.8,0),g=v0(6,9);$(k,J0(k,[0,g,0]),.06,.04,6,[6,N(.6,.58,.55),0,0],null,null),$(J0(k,[0,g,0]),u.f(-f/2,1,0),.008,.008,3,[8,N(.2,.2,.2),0,0],null,null)}const e=-32,o=150;$([e,0,o],[e,18,o],2,1.5,12,[3,N(.75,.74,.7),0,0],null,null),$([e,18,o],[e,20.5,o],1.2,1.2,12,[11,0,1.5,0],null,null),$([e,20.5,o],[e,22,o],1.5,.2,12,[8,N(.12,.05,.04),0,0],null,null)}if(j==="town"||j==="village"){const e=v0(-5,6),o=Do+26,n=j==="village"?2.2:3,r=j==="village"?16:24;s0(it,e-n,e+n,0,r,o-n,o+n,[4,N(...j==="village"?[.6,.58,.52]:[.42,.4,.36]),0,0],null),s0(it,e-.5,e+.5,r-4,r-1.8,o-n-.02,o-n,[16,N(.01,.01,.012),0,0],null),E0([[e-.7,r-6.6,o-n-.03],[e+.7,r-6.6,o-n-.03],[e+.7,r-5.2,o-n-.03],[e-.7,r-5.2,o-n-.03]],[0,0,-1],[11,0,.12,0]),j==="village"?($([e,r,o],[e,r+1.2,o],n*.8,n*.9,12,[8,N(.1,.12,.1),0,0],null,null),Co([e,r+2.4,o],n*.95,1.6,n*.95,8,[8,N(.1,.13,.11),0,0],null),$([e,r+3.6,o],[e,r+7,o],.4,.02,8,[8,N(.1,.13,.11),0,0],null,null)):$([e,r,o],[e,r+13,o],n*1.35,.05,4,[5,N(.13,.15,.17),3,0],null,null),s0(it,e-n-3,e+n+9,0,9,o+2,o+22,[4,N(.4,.38,.34),0,0],null)}if(j==="mill"){const e=v0(4,10),o=Do+30;$([e,0,o],[e,34,o],1.5,1,12,[2,N(.32,.13,.08),0,0],null,null),$([e,33,o],[e,34.5,o],1.15,1.15,12,[4,N(.3,.29,.26),0,0],null,null),s0(it,e-22,e+6,0,14,o+3,o+25,[2,N(.3,.13,.09),0,0],null);const n=v0(-12,-5),r=Do+22,a=17;for(const[c,u]of[[-2,-2],[2,-2],[-2,2],[2,2]])$([n+c*1.3,0,r+u*1.3],[n+c*.9,a,r+u*.9],.15,.12,5,[8,N(.12,.11,.1),0,0],null,null);$([n,a,r],[n,a+4.5,r],3.2,3.2,16,[1,N(.33,.22,.14),1,0],null,null);const f=D0(1,1,zo,()=>[n,a+6,r],{cap:.3});$([n,a+4.5,r],[n,a+6.6,r],3.5,.1,16,[5,N(.12,.12,.12),1,0],f?h0(f,0,0):null,f?h0(f,0,0):null)}const j1=18.6,K1=19.8,Is=7,Ws=21.2;function jn(e,o,n,r,a){const f=r-n,c=t0(Math.round(f/.5),4,40),u=D0(c,1,Kt,v=>[o,.98,n+f*v],{cap:.07}),p=D0(c,1,Kt,v=>[o,.33,n+f*v],{cap:.05}),M=it,k=u?{r:u,u0:0,u1:0,v0:0,v1:0}:null,g=v=>(v-n)/f,z=a==="iron"?[8,N(.03,.03,.035),0,0]:[6,a==="paint"?N(.72,.7,.64):N(.36,.3,.24),0,0],L=(v,h)=>v?{r:v,u0:0,u1:1,v0:0,v1:0}:null;if(a==="iron"){s0(M,o-.02,o+.02,.92,.96,n,r,z,L(u,0),{}),s0(M,o-.02,o+.02,.12,.15,n,r,z,L(p,0),{});for(let v=n+.06;v<r;v+=.12)$([o,0,v],[o,1.02,v],.011,.011,4,z,null,null),$([o,1.02,v],[o,1.1,v],.02,0,4,z,null,null);for(let v=n;v<=r+.01;v+=2.4)s0(M,o-.05,o+.05,0,1.15,v-.05,v+.05,z,u?{r:u,u0:g(v),u1:g(v),v0:0,v1:0}:null)}else{for(const[v,h,E]of[[.85,.93,u],[.28,.36,p]]){const F=P=>{const I=E?h0(E,g(P),0):[0,0];return[I[0],I[1],E?1:0,h+.02]},C=(P,I,D)=>[D,I,P];E0([C(n,h+.02,o-.06),C(r,h+.02,o-.06),C(r,h+.02,o-.02),C(n,h+.02,o-.02)],[0,1,0],z,null,[F(n),F(r),F(r),F(n)]),E0([C(n,v,o-.06),C(r,v,o-.06),C(r,h+.02,o-.06),C(n,h+.02,o-.06)],[-1,0,0],z,[[n,v],[r,v],[r,h],[n,h]],[F(n),F(r),F(r),F(n)])}for(let v=n+.06;v<r;v+=.13){const h=.98+.02*Math.sin(v*7),E=u?h0(u,g(v),0):null;s0(M,o-.02,o+0,0,h,v-.038,v+.038,z,E?{r:u,u0:g(v),u1:g(v),v0:0,v1:0}:null,{ty:0}),$o([[o-.02,h,v-.038],[o-.02,h,v+.038],[o-.02,h+.06,v]],[-1,0,0],z,[[0,0],[1,0],[.5,1]],E?[[E[0],E[1],1,h+.06],[E[0],E[1],1,h+.06],[E[0],E[1],1,h+.06]]:null)}for(let v=n;v<=r+.01;v+=2)s0(M,o-.02,o+.07,0,1.08,v-.045,v+.045,z,u?{r:u,u0:g(v),u1:g(v),v0:0,v1:0}:null)}for(let v=0;v<Dt;v++)for(let h=0;h<Ct;h++){const E=v*L0+h;Math.abs(B0[E]-o)<(ue-mo)/Ct*.75&&H0[E]>n&&H0[E]<r&&(jt[E]|=1)}u&&X0.push({kind:"ledge",r:u,p:[[o,.95,n],[o,.95,r]]})}const xn=j==="town"?"iron":j==="village"?"wood":"paint";if(jn(1,ft,Is,j1,xn),jn(1,ft,K1,Ws,xn),j==="village")for(const e of H1)e[0]<0&&e[1]>10&&e[1]<40&&jn(-1,-J-.6,e[1],Math.min(e[2],e[1]+9),"wood");if(he){const e=V1,o=1.5,n=21.42,r=n-o,a=[6,xn==="wood"?N(.3,.23,.16):xn==="iron"?N(.22,.18,.14):N(.46,.44,.4),0,0],f=D0(t0(Math.round(r/.5),4,40),1,Kt,p=>[e,1.84,o+r*p],{cap:.06}),c=p=>t0((p-o)/r,0,1),u=o+r*(.3+.4*Po());for(let p=o+.08;p<n;p+=.155){const M=1.78+(Po()-.5)*.07+.03*Math.sin(p*1.7),k=(Po()-.5)*.03;if(Math.abs(p-u)<.08){s0(it,e-1.75,e-.05,0,.03,p-.07,p+.07,a,"g");continue}s0(it,e+k,e+k+.025,0,M,p-.07,p+.07,a,f?{r:f,u0:c(p),u1:c(p),v0:0,v1:0}:null)}for(let p=o;p<=n;p+=2.4)s0(it,e+.03,e+.12,0,1.88,p-.05,p+.05,a,null);for(let p=0;p<Dt;p++)for(let M=0;M<Ct;M++){const k=p*L0+M;Math.abs(B0[k]-e)<(ue-mo)/Ct*.75&&H0[k]>o&&H0[k]<n&&(jt[k]|=1)}if(f&&X0.push({kind:"ledge",r:f,p:[[e,1.8,o],[e,1.8,n]]}),Qo){const p=Math.max(ft+1,Qo.xs+.4),M=Math.min(e-.3,Qo.xs+Qo.d-.4),k=21.49;if(M-p>3){const g=Math.min(3.3,Qo.h-1.4),z=Math.min(g+(M-p)*.4,Qo.h-.4),L=[4,N(.36,.34,.31),0,0];E0([[p,0,k],[M,0,k],[M,g,k],[p,g,k]],[0,0,-1],L,[[0,0],[1,0],[1,1],[0,1]]),$o([[p,g,k],[M,g,k],[(p+M)/2,z,k]],[0,0,-1],L,[[0,0],[1,0],[.5,1]])}}}he||s0(it,ft+.1,ft+5.6,0,.03,j1+.05,K1-.05,[4,N(.22,.21,.2),0,0],"g");function Y1(e,o,n,r,a,f){const c=G0(O[2]^a,O[5]^a*7919,a*31337,O[7]^4660),u=[9,0,0,0];function p(M,k,g,z,L,v,h){let E=null;if(L>=1&&L<=2){const D=L===1?5:3,W=M,r0=k;if(E=D0(D,1,de,o0=>J0(J0(W,z0(r0,g*o0)),[0,z+.02,0]),{cap:L===1?.06:.04}),E){const o0={r:E,depth:L,parent:v,kids:[],p0:M,p1:J0(M,z0(k,g)),cap:(L===1?.035:.025)*(.7+.7*c()),below:[]};E.br=o0,Wt.push(o0),v&&v.kids.push(o0),E.bb=o0}}const F=E?E.bb:v,C=L<4?3:2;let P=M,I=k;for(let D=0;D<C;D++){const W=g/C,r0=L>2?.5:.32;I=vt(J0(I,[(c()-.5)*r0,L>1?.2:-.05*L,(c()-.5)*r0]));const o0=J0(P,z0(I,W)),e0=z*(1-D/C*.5),g0=z*(1-(D+1)/C*.5),d0=F?h0(F.r,F===(E&&E.bb)?D/C:h,0):null,U0=F?h0(F.r,F===(E&&E.bb)?(D+1)/C:h,0):null;if($(P,o0,Math.max(e0,.004),Math.max(g0,.003),e0>.05?8:e0>.015?5:3,u,L>=1?d0:null,L>=1?U0:null),L<f){const V0=L===0?D===C-1?4:1:(L<3,2);for(let c0=0;c0<V0;c0++){if((L===0||L>=2&&C>2)&&D<1)continue;const n0=c()*Q0,Y=L===0?.35+c()*.4:.1+c()*.45;let N0=vt(J0(z0(I,L===0?.55:1.05),[Math.cos(n0)*(1-Y),Y,Math.sin(n0)*(1-Y)]));L===0&&(N0=vt(J0(N0,[r[0]*.8,0,r[1]*.8])));const w0=F===(E&&E.bb)?(D+1)/C:h;p(o0,N0,g*(L===0?n:(L>=2?.54:.68)+c()*.12),g0*(L===0?.72:.8),L+1,F,w0)}}P=o0}}p(e,vt([r[0]*.15,1,r[1]*.15]),o,o*.035,0,null,0)}const Z1=Wt.length;Y1([ft+2.1,0,10.5],4.2,.95,[-.75,-.15],1,4),j!=="village"&&Y1([Vs(),0,v0(31,38)],3,.8,[0,0],2,3);function Vs(){return(q()<.5?-1:1)*(J+.7)}for(let e=Z1;e<Wt.length;e++)for(let o=Z1;o<Wt.length;o++){if(e===o)continue;const n=Wt[e],r=Wt[o],a=So(n.p0,n.p1,.5),f=So(r.p0,r.p1,.5);f[1]<a[1]-.2&&Math.hypot(a[0]-f[0],a[2]-f[2])<.9&&n.below.push(r)}for(const e of Wt)X0.push({kind:"branch",br:e,p:[e.p0,e.p1]});function Mn(e,o,n){const a=D0(6,1,de,f=>[e,n*(.25+.7*f),o],{cap:.08});$([e,0,o],[e,n*.3,o],.15,.12,6,[9,0,0,0],null,null);for(let f=0;f<6;f++){const c=f/5,u=n*(.18+.68*c),p=n*.32*(1-c*.8),M=n*.24,k=a?h0(a,c,0):null;$([e,u,o],[e,u+M,o],p,.05,9,[16,N(.05,.085,.055),0,0],k,k)}if(a){const f={r:a,depth:1,kids:[],p0:[e-.5,n*.5,o],p1:[e+.5,n*.9,o],cap:.06,below:[]};Wt.push(f),X0.push({kind:"branch",br:f,p:[[e,n*.3,o],[e,n,o]]})}}j==="village"&&(Mn(ft+3.6,25,7.5),Mn(-J-3.5,v0(24,30),8),Mn(ft+3,v0(34,40),9),Mn(-J-4,v0(52,58),10));const W0=G0(O[5]^1240909634,O[2]^3035945132,O[7]^O[1],O[0]^1042826200),wn=e=>e[Math.floor(W0()*e.length)],qs=G0(O[3]^2050082281,O[6]^462302535,O[4]^O[0],O[2]^1544552161),Ee=[{col:N(...nt([[.08,.16,.12],[.35,.05,.04],[.12,.14,.2],[.55,.52,.45]])),basket:q()<.6}];Ee.push({col:N(...nt([[.04,.04,.05],[.4,.33,.12],[.15,.3,.38]])),basket:q()<.3});const bn=[[.5,.05,.04],[.06,.12,.2],[.5,.5,.48],[.08,.08,.09],[.12,.22,.16],[.55,.42,.18]],Zt=[];{const e=q()<.5?1:-1;Zt.push({side:-1,z:13.2,flip:e,col:N(...nt(bn))})}if(j!=="harbour"){const e=v0(31,37),o=q()<.5?1:-1;Zt.push({side:1,z:e,flip:o,col:N(...nt(bn))})}if(q()<.6){const e=v0(55,60)>ke?ke-5:v0(55,60);Zt.push({side:-1,z:e,flip:1,col:N(...nt(bn))})}const $1=()=>N(...nt([[.08,.2,.1],[.07,.07,.08],[.1,.15,.3]])),gn=[{x:-(J+ot)+.5,z:v0(20,26),col:$1()}];if(q()<.7){const e=v0(24,30);gn.push({x:J+ot-.5,z:e,col:$1()})}function yn(e,o,n,r,a,f){f=f||.2;const c=f>1,u=c?.06:0,p={f:(h,E,F)=>{const C=F*Math.cos(f)+E*Math.sin(f),P=E*Math.cos(f)-F*Math.sin(f);return[e+C,P+u,o+h*n]},n:(h,E,F)=>[F*Math.cos(f)+E*Math.sin(f),E*Math.cos(f)-F*Math.sin(f),h*n]},M=D0(6,1,zo,h=>p.f(-.62+1.24*h,.9,0),{cap:.05}),k=h=>M?h0(M,t0((h+.62)/1.24,0,1),0):null,g=[8,r,0,0],z=[8,N(.03,.03,.03),0,0],L=(h,E)=>p.f(h,E,0);for(const h of[-.52,.52]){for(let F=0;F<16;F++){const C=F/16*Q0,P=(F+1)/16*Q0,I=L(h+Math.cos(C)*.33,.34+Math.sin(C)*.33),D=L(h+Math.cos(P)*.33,.34+Math.sin(P)*.33),W=c||Math.sin((C+P)/2)>.5;$(I,D,.02,.02,4,[15,0,0,0],W?k(h):null,W?k(h):null)}for(let F=0;F<6;F++){const C=F/6*Math.PI;$(L(h-Math.cos(C)*.31,.34-Math.sin(C)*.31),L(h+Math.cos(C)*.31,.34+Math.sin(C)*.31),.002,.002,3,[8,N(.5,.5,.5),0,0],null,null)}}const v=(h,E,F,C,P)=>$(L(...h),L(...E),F,F,5,C||g,P||c?k(h[0]):null,P||c?k(E[0]):null);v([-.52,.34],[0,.28],.013),v([-.52,.34],[-.17,.78],.012),v([0,.28],[-.18,.8],.017),v([-.18,.78],[.38,.84],.017,null,!0),v([0,.28],[.41,.7],.02),v([.41,.68],[.52,.34],.014),v([.39,.86],[.37,1],.014),v([-.19,.8],[-.2,.92],.012,z),$(p.f(.33,1,-.26),p.f(.33,1,.26),.012,.012,5,g,k(.33),k(.33)),s0({f:(h,E,F)=>p.f(h,E,F),n:p.n},-.33,-.08,.92,.97,-.06,.06,[16,N(.04,.03,.03),0,0],M?{r:M,u0:.24,u1:.44,v0:0,v1:0}:null),s0({f:(h,E,F)=>p.f(h,E,F),n:p.n},-.62,-.3,.7,.72,-.08,.08,z,M?{r:M,u0:0,u1:.25,v0:0,v1:0}:null),a&&s0({f:(h,E,F)=>p.f(h,E,F),n:p.n},.42,.72,.78,1,-.16,.16,[8,N(.15,.13,.1),0,0],M?{r:M,u0:.85,u1:1,v0:0,v1:0}:null),M&&X0.push({kind:"ledge",r:M,p:[L(-.6,.8),L(.6,.8)]})}const Bo={saloon:{L:4.3,hw:.85,bot:.3,wr:.32,belt:.93,tk:1,wh:[.8,3.5],bon:3.3,gl:[[.95,1.45],[2.75,3.3]],TP:[[0,.7],[.2,.9],[.95,.96],[1.45,1.42],[2.1,1.47],[2.75,1.44],[3.3,1],[4.1,.88],[4.3,.6]],US:[0,.05,.2,.55,.95,1.2,1.45,1.8,2.4,2.75,3.02,3.3,3.7,4.1,4.25,4.3]},hatch:{L:3.75,hw:.83,bot:.3,wr:.31,belt:.93,tk:1,wh:[.62,3.05],bon:2.6,gl:[[.06,.5],[2.05,2.6]],TP:[[0,.72],[.06,.98],[.3,1.34],[.5,1.43],[1.2,1.46],[2.05,1.42],[2.6,.98],[3.5,.86],[3.75,.62]],tx:[[0,.85],[.55,1.45],[2.05,2.75]]},estate:{L:4.5,hw:.86,bot:.3,wr:.32,belt:.93,tk:1,wh:[.85,3.7],bon:3.5,gl:[[.08,.45],[2.95,3.5]],TP:[[0,.72],[.08,.96],[.22,1.36],[.45,1.44],[1.8,1.46],[2.95,1.44],[3.5,1],[4.3,.88],[4.5,.62]],tx:[[0,.9],[.4,1.3],[2.95,2.75]]},van:{L:4.9,hw:.93,bot:.36,wr:.34,belt:1.1,gT:1.72,tk:.35,wh:[.9,4.1],bon:4.45,gl:[[3.92,4.45]],hi:3.41,TP:[[0,1.86],[.06,1.93],[.2,1.95],[3.8,1.95],[3.92,1.9],[4.45,1.15],[4.8,1],[4.9,.72]],tx:[[0,4.4],[3.38,4],[3.44,2.1],[4.42,2.75],[4.9,3.1]],rl:[.55,.92,.8,.06]},pickup:{L:5,hw:.9,bot:.38,wr:.36,belt:1.08,gT:1.72,tk:.6,wh:[.95,4.1],bon:3.75,gl:[[2.33,2.45],[3.2,3.75]],hi:2.38,bed:2.3,TP:[[0,.95],[.05,1.05],[2.3,1.05],[2.33,1.42],[2.36,1.78],[2.45,1.85],[3.2,1.85],[3.75,1.15],[4.75,1.04],[5,.75]],tx:[[0,.5],[2.3,.5],[2.4,2.1],[3.75,2.98],[5,3.6]],rl:[.62,.98,.78,.06]}};for(const e in Bo){const o=Bo[e];o.ar=o.wr+.09;const n=o.wh.flatMap(r=>[-1,-.87,-.5,0,.5,.87,1].map(a=>r+a*o.ar));if(o.US)o.US=[...new Set(o.US.concat(n).map(r=>Math.round(r*1e3)/1e3))].sort((r,a)=>r-a).filter((r,a,f)=>a===0||r-f[a-1]>.004);else{let r=[0,.05,o.L-.15,o.L].concat(o.TP.map(f=>f[0]),(o.tx||[]).map(f=>f[0]),n);r=[...new Set(r.map(f=>Math.round(t0(f,0,o.L)*1e3)/1e3))].sort((f,c)=>f-c);const a=[r[0]];for(let f=1;f<r.length;f++){const c=r[f]-r[f-1],u=Math.ceil(c/.5);for(let p=1;p<=u;p++)a.push(r[f-1]+c*p/u)}o.US=a.filter((f,c)=>c===0||f-a[c-1]>.004)}}const Io=[];function Os(e,o,n,r,a,f){const c=Bo[a||"saloon"],u=c.L,p=c.hw,M=c.bot,k=c.TP,g={f:(w,b,S)=>[e+S,b,o+(w-u/2)*n],n:(w,b,S)=>[S,b,w*n]},z=w=>{if(w<=0)return k[0][1];for(let b=0;b<k.length-1;b++)if(w<=k[b+1][0]){const S=k[b],T=k[b+1];return Gt(S[1],T[1],(w-S[0])/(T[0]-S[0]))}return k[k.length-1][1]},L=Math.max(...k.map(w=>w[1])),v=Math.max(9,Math.round(u/.43)),h=D0(v,4,an,(w,b)=>b>.8?g.f(w*u,z(w*u)+.02,0):g.f(w*u,a==="saloon"||!a?1.45:z(w*u)+.02,(b*1.5-.5)*2*p),{cap:.3}),E=(w,b)=>h?h0(h,t0(w/u,0,1),t0(b/(2*p)+.5,0,1)*2/3):[0,0],F=w=>h?h0(h,t0(w/u,0,1),1):[0,0],C=new Float32Array(v);if(h)for(let w=0;w<v;w++){const b=w/(v-1)*u;let S=0;c.gl.forEach((T,B)=>{const V=B===c.gl.length-1?T[1]:T[0];S=Math.max(S,t0(1-Math.abs(b-V)/Math.max(T[1]-T[0],.3),0,1))}),C[w]=.3*(.55+.6*S),Uo[(h.y+3)*L0+h.x+w]=.002+.008*S}const P=[10,r,0,0],I=w=>{const b=c.tx;if(!b)return w;if(w<=b[0][0])return b[0][1];for(let B=0;B<b.length-1;B++)if(w<=b[B+1][0])return Gt(b[B][1],b[B+1][1],(w-b[B][0])/(b[B+1][0]-b[B][0]));const S=b[b.length-2],T=b[b.length-1];return T[1]+(w-T[0])*(T[1]-S[1])/(T[0]-S[0])},D=(1.37-.93)/((c.gT||1.37)-c.belt),W=(w,b)=>b<=c.belt?b*.93/c.belt:.93+(b-c.belt)*(c.hi&&w<c.hi?Math.min(D,.03/Math.max(L-c.belt,.01)):D),r0=w=>{const b=z(w),S=p-.13*(1-to(0,.5,Math.min(w,u-w))),T=t0((b-c.belt-.07)/.4,0,1)*c.tk,B=Math.min(b-.04,c.belt);let V=0;for(const a0 of c.wh){const i0=w-a0;Math.abs(i0)<c.ar&&(V=Math.max(V,Math.sqrt(c.ar*c.ar-i0*i0)))}const p0=M+V,Z=to(0,.12,V);return[[S-.045*(1-t0(V/(.6-M),0,1))+.012*Z,p0],[S+.006*Z,Math.max(.6,p0+.05)],[S-.012,B-.07],[S-.06,B],[S-.07-T*.09,Math.max(B,b-.07)],[S-.15-T*.1,b]]},o0=[];for(const[w,b,S,T]of[[-.055,.07,.09,.035],[-.028,.025,.03,.01]])o0.push({u:w,base:0,dy:b,dw:S,dwb:T});for(const w of c.US)o0.push({u:w,base:w});for(const[w,b,S,T]of[[.028,.025,.03,.01],[.055,.07,.09,.035]])o0.push({u:u+w,base:u,dy:b,dw:S,dwb:T});const e0=o0.map(w=>{let b=r0(w.base);w.dy&&(b=b.map(T=>{const B=to(.6,.78,T[1]);return[T[0]*(1-Gt(w.dwb,w.dw,B)),T[1]-w.dy*B]}));const S=w.u;return b.concat(b.map(T=>[-T[0],T[1]]).reverse()).map((T,B)=>({u:S,w:T[0],y:T[1],p:g.f(S,T[1],T[0]),t:[I(S),W(S,T[1])],s:h?[...E(S,T[0]),1,T[1]]:Z0,g:h?[...F(S),1,T[1]]:Z0}))});for(let w=0;w<e0.length;w++)for(let b=0;b<12;b++){const S=e0[w][b],T=Ro(e0[Math.min(w+1,e0.length-1)][b].p,e0[Math.max(w-1,0)][b].p),B=Ro(e0[w][Math.min(b+1,11)].p,e0[w][Math.max(b-1,0)].p);let V=vt(Fo(T,B));const p0=g.n(S.u<0?-1:S.u>u?1:0,S.y-.75,S.w);oo(V,p0)<0&&(V=z0(V,-1)),S.n=V}const g0=.03+.03*(Math.abs(e*3.7+o*1.3)%1);for(let w=0;w<e0.length-1;w++)for(let b=0;b<11;b++){const S=e0[w][b],T=e0[w+1][b],B=e0[w+1][b+1],V=e0[w][b+1],p0=(S.u+T.u)/2,Z=b===5?c.gl.findIndex(se=>p0>se[0]&&p0<se[1]):-1,f0=b===5?Z>=0?1:c.bed&&p0<c.bed?4:2:b===4||b===6?2:0,a0=Math.abs(e0[w+1][5].y-e0[w][5].y)/Math.max(e0[w+1][5].u-e0[w][5].u,.001),i0=h&&b>=3&&b<=7&&(b===5?a0<1.2:a0<.5&&w>=2&&w<e0.length-3),R0=[10,r,f0,0],j0=[S.p,T.p,B.p,V.p],xt=[S.n,T.n,B.n,V.n],Qt=[S.t,T.t,B.t,V.t];if(Z<0){ye(j0,xt,R0,Qt,i0?[S.s,T.s,B.s,V.s]:[Z0,Z0,Z0,Z0]);continue}const ee=c.gl[Z],ne=Z===c.gl.length-1,_e=ne?ee[0]:ee[1],K0=_e+(ne?g0:-g0);if(K0<=S.u+.005||K0>=T.u-.005||Math.abs(_e-(ne?S.u:T.u))>.01){ye(j0,xt,R0,Qt,[S.g,T.g,B.g,V.g]);continue}const fo=(K0-S.u)/(T.u-S.u),rt=(se,Oe)=>se.map((Ge,Fn)=>Ge+(Oe[Fn]-Ge)*fo),q0={p:rt(S.p,T.p),n:vt(rt(S.n,T.n)),t:rt(S.t,T.t),s:rt(S.s,T.s),g:rt(S.g,T.g)},y0={p:rt(V.p,B.p),n:vt(rt(V.n,B.n)),t:rt(V.t,B.t),s:rt(V.s,B.s),g:rt(V.g,B.g)};ne?(ye([S.p,q0.p,y0.p,V.p],[S.n,q0.n,y0.n,V.n],R0,[S.t,q0.t,y0.t,V.t],[S.s,q0.s,y0.s,V.s]),ye([q0.p,T.p,B.p,y0.p],[q0.n,T.n,B.n,y0.n],R0,[q0.t,T.t,B.t,y0.t],[q0.g,T.g,B.g,y0.g])):(ye([S.p,q0.p,y0.p,V.p],[S.n,q0.n,y0.n,V.n],R0,[S.t,q0.t,y0.t,V.t],[S.g,q0.g,y0.g,V.g]),ye([q0.p,T.p,B.p,y0.p],[q0.n,T.n,B.n,y0.n],R0,[q0.t,T.t,B.t,y0.t],[q0.s,T.s,B.s,y0.s]))}for(const w of[0,e0.length-1])for(let b=0;b<5;b++){const S=e0[w];E0([S[b].p,S[b+1].p,S[10-b].p,S[11-b].p],g.n(w?1:-1,0,0),P,[S[b].t,S[b+1].t,S[10-b].t,S[11-b].t],b>=3&&h?[S[b].s,S[b+1].s,S[10-b].s,S[11-b].s]:null)}if(h){const w=c.gl[c.gl.length-1][1],b=r0(w)[5][0]-.02,S=Math.min(w+.18,u-.3),T=[16,N(.02,.02,.021),0,0],B=[[w-.035,z(w-.035)+.002],[w-.008,z(w)+.03],[w+.022,z(w)+.035],[w+.055,z(w+.055)+.002]],V=B[2][1],p0=Z=>[...E(S,Z),1,V];for(let Z=0;Z<3;Z++){const f0=B[Z],a0=B[Z+1];E0([g.f(f0[0],f0[1],-b),g.f(a0[0],a0[1],-b),g.f(a0[0],a0[1],b),g.f(f0[0],f0[1],b)],null,T,null,[p0(-b),p0(-b),p0(b),p0(b)])}for(const Z of[-b,b])E0(B.map(f0=>g.f(f0[0],f0[1],Z)),g.n(0,0,Math.sign(Z)),T)}const d0=e0[0][0].u,U0=e0[e0.length-1][0].u;E0([g.f(d0,M,.25-p),g.f(U0,M,.25-p),g.f(U0,M,p-.25),g.f(d0,M,p-.25)],[0,-1,0],[10,r,4,0]);const V0=(r>>16&255)/255,c0=(r>>8&255)/255,n0=(r&255)/255,Y=.299*V0+.587*c0+.114*n0,N0=t0(Y*.55,.075,.22),w0=Math.floor(Math.abs(e*7.3+o*2.9))%3===0&&Y*.5>.075,St=[16,N(.008,.008,.009),0,0],ut=[16,N(.04,.04,.042),0,0],$0=c.wr,dt=$0*.56,gt=[16,w0?N(V0*.5,c0*.5,n0*.5):N(N0,N0,N0*1.02),0,0],wo=[16,N(Math.min(.3,N0*1.4),Math.min(.3,N0*1.4),Math.min(.31,N0*1.45)),0,0],Se=[16,N(.03,.03,.032),0,0],Wo=[8,N(.5,.5,.51),0,0],co=(w,b,S,T,B,V,p0)=>{for(let Z=0;Z<B;Z++){const f0=Z/B*Q0,a0=(Z+1)/B*Q0,i0=(R0,j0)=>g.f(w+Math.cos(R0)*j0,$0+Math.sin(R0)*j0,b);S>0?E0([i0(f0,S),i0(a0,S),i0(a0,T),i0(f0,T)],g.n(0,0,p0),V):$o([i0(f0,0),i0(a0,T),i0(f0,T)],g.n(0,0,p0),V,[[0,0],[0,0],[0,0]])}};for(const w of c.wh)for(const b of[-1,1]){const S=b>0?0:11,T=b*(p-.25),B=e0.filter(Z=>Math.abs(Z[S].u-w)<=c.ar+1e-4);for(let Z=0;Z<B.length-1;Z++){const f0=B[Z][S],a0=B[Z+1][S];E0([f0.p,a0.p,g.f(a0.u,a0.y,T),g.f(f0.u,f0.y,T)],vt(g.n(w-(f0.u+a0.u)/2,M-(f0.y+a0.y)/2,0)),St)}E0([g.f(w-c.ar,M,T),g.f(w+c.ar,M,T),g.f(w+c.ar,M+c.ar+.03,T),g.f(w-c.ar,M+c.ar+.03,T)],g.n(0,0,b),St);const V=b*(p-.035),p0=b*(p-.05);$(g.f(w,$0,b*(p-.2)),g.f(w,$0,V),$0,$0,14,ut,null,null),co(w,V,dt,$0,14,ut,b),$(g.f(w,$0,V),g.f(w,$0,p0),dt,dt,12,gt,null,null),co(w,p0,0,dt*.9,12,gt,b),co(w,p0,dt*.9,dt,12,wo,b),co(w,p0+b*.004,dt*.5,dt*.72,12,Se,b);{const Z=p0+b*.008,f0=g.f(w,$0,Z+b*.012),a0=i0=>g.f(w+Math.cos(i0)*dt*.42,$0+Math.sin(i0)*dt*.42,Z);for(let i0=0;i0<12;i0++)$o([f0,a0(i0/12*Q0),a0((i0+1)/12*Q0)],null,Wo,[[0,0],[0,0],[0,0]])}}const io=(w,b)=>{for(let S=0;S<5;S++){const T=w[S],B=w[S+1];if((b-T[1])*(b-B[1])<=0)return Gt(T[0],B[0],(b-T[1])/(B[1]-T[1]||1))}return b<w[0][1]?w[0][0]:w[5][0]},$t=w=>w.slice(0,6).map(b=>[b.w,b.y]),pt=$t(e0[0]),oe=$t(e0[e0.length-1]),Ut=e0[0][5].y,Te=e0[e0.length-1][5].y,Vt=p*.59,Ne=d0-.004,Le=U0+.004,Pe=[-1,1],uo=(w,b,S,T,B,V,p0)=>{const Z=Math.min(S+T,io(b,B)-.03),f0=Math.min(S+T,io(b,V)-.03);for(const a0 of[-1,1])E0([g.f(w,B,a0*(Z-2*T)),g.f(w,B,a0*Z),g.f(w,V,a0*f0),g.f(w,V,a0*(f0-2*T))],g.n(w<u/2?-1:1,0,0),p0)};{const w=c.rl,b=w?w[0]:Math.max(.5,Ut-.12);uo(Ne,pt,w?w[2]:Vt,w?w[3]:.14,b,w?w[1]:b+.09,[16,N(.3,.02,.02),0,0])}const bo=Math.max(M+.12,Te-.13);uo(Le,oe,Vt,.13,bo,bo+.1,[16,N(.6,.6,.55),0,0]);const qt=[16,N(.025,.025,.027),0,0],ho=.007,lo=(w,b,S,T,B,V)=>E0([g.f(w,T,b),g.f(w,T,S),g.f(w,B,S),g.f(w,B,b)],g.n(w<u/2?-1:1,0,0),V);for(const[w,b,S]of[[d0,pt,-1],[U0,oe,1]]){const T=io(b,M+.1)+.01,B=M+.03,V=M+.15,p0=w+S*.06,Z=w+S*.012,f0=g.n(0,1,0),a0=[[Z,-T],[p0,.05-T],[p0,T-.05],[Z,T]];for(let i0=0;i0<3;i0++){const R0=a0[i0],j0=a0[i0+1];E0([g.f(R0[0],B,R0[1]),g.f(j0[0],B,j0[1]),g.f(j0[0],V,j0[1]),g.f(R0[0],V,R0[1])],vt(g.n(S*(j0[1]-R0[1]),0,-S*(j0[0]-R0[0])*6)),qt);const xt=Qt=>h?[...E(S>0?u-.05:.05,Qt),1,V]:Z0;E0([g.f(R0[0],V,R0[1]),g.f(j0[0],V,j0[1]),g.f(w,V,j0[1]),g.f(w,V,R0[1])],f0,qt,null,[xt(R0[1]),xt(j0[1]),xt(j0[1]),xt(R0[1])])}if(S>0){lo(p0+ho,-.26,.26,B+.005,B+.115,[16,N(.5,.5,.47),0,0]),lo(Le,.14-Vt,Vt-.14,bo,bo+.1,qt);for(const i0 of[bo+.033,bo+.066])lo(Le+.002,.15-Vt,Vt-.15,i0-.006,i0+.006,[16,N(.3,.3,.3),0,0])}else lo(d0-ho,-.26,.26,V+.03,V+.14,[16,N(.55,.46,.17),0,0])}{const w=a==="van"||a==="pickup",b=c.gl[c.gl.length-1][1]-.1,S=Math.min(z(b)-.04,c.belt),T=io(r0(b),S+.02),B=w?qt:[16,r,0,0],V=a==="van"?.28:.11,p0=S+(a==="van"?.1:.03);for(const Z of[-1,1]){const f0={f:(a0,i0,R0)=>g.f(b+a0,i0,Z*(T+R0)),n:(a0,i0,R0)=>g.n(a0,i0,Z*R0)};s0(f0,-.015,.015,p0+V*.3,p0+V*.3+.025,-.01,.07,qt,null,{noBack:!0}),s0(f0,-.03,.03,p0,p0+V,.06,.22,B,h?{r:h,u0:b/u,u1:b/u,v0:Z>0?2/3:0,v1:Z>0?2/3:0}:null)}}const po=(w,b,S,T,B,V,p0)=>{const Z=[w,...c.US.filter(f0=>f0>w&&f0<b),b];for(let f0=0;f0<Z.length-1;f0++){const a0=Z[f0],i0=Z[f0+1],R0=r0(a0),j0=r0(i0),xt=(Qt,ee)=>B*(io(Qt,ee)+(p0||ho));E0([g.f(a0,S,xt(R0,S)),g.f(i0,S,xt(j0,S)),g.f(i0,T,xt(j0,T)),g.f(a0,T,xt(R0,T))],g.n(0,0,B),V)}},mt=w=>[16,N((r>>16&255)/255*w,(r>>8&255)/255*w,(r&255)/255*w),0,0];if(a==="van"){const w=c.hi-.08,b=mt(.6),S=qs()<.67;for(const T of[-1,1]){for(const B of[1.28,1.58])po(.25,w-.05,B-.012,B+.012,T,b);po(.08,3.86,1.835,1.86,T,mt(.55),.012);for(const B of[2.25,w])po(B-.008,B+.008,.44,1.74,T,qt);po(2.25,w,1.732,1.748,T,qt),po(.3,2.25,1.11,1.124,T,qt)}lo(d0-ho,-.008,.008,M+.31,Ut-.04,qt),lo(d0-ho,.035,.15,1.02,1.045,[16,N(.22,.22,.23),0,0]);for(const T of[-1,1])lo(d0-ho,T*.06,T*.5,Ut-.47,Ut-.12,S?[10,r,1,0]:mt(.86))}else if(a==="pickup"){for(const b of[-1,1])po(.06,c.bed-.03,.99,1.02,b,qt,.01);const w=io(pt,M+.165)-.05;lo(d0-ho,-w,w,M+.158,M+.172,qt)}const st=a&&a!=="saloon"?L*.83:1.2;h&&X0.push({kind:"ledge",r:h,p:[g.f(.5,st,0),g.f(u-.5,st,0)]}),be.push([[e-p,0,o-u/2],[e+p,0,o+u/2]]),Io.push({r:h,pm:C,K:c,kind:a||"saloon",state:f||"day",z:o,flip:n,side:Math.sign(e),samp:w=>{for(let b=0;b<=u;b+=.05){const S=z(b);for(let T=-p;T<=p;T+=.05)w(g.f(b,S,T))}}})}const Q1=bn.concat([[.3,.31,.33],[.22,.08,.06],[.58,.58,.55],[.18,.2,.22]]),Kn=[["saloon",26],["hatch",24],["estate",18],["van",16],["pickup",16]],Ft=[];let Re="quiet";if(m.home)for(const e of Zt)Ft.push(Object.assign({kind:"saloon",state:"day"},e));else{const e=W0();Re=e<.35?"quiet":e<.75?"parked":"both",Re==="both"&&j==="harbour"&&(Re="parked");const o=()=>{const u=W0();return u<.24?"home":u<.4&&(_o||Lt)?"left":"day"},n=ht(W0,[["saloon",45],["hatch",20],["estate",15],["van",10],["pickup",10]]);Ft.push(Object.assign({},Zt[0],{kind:n,state:W0()<.2?"home":"day"}));const r=(u,p,M,k,g)=>{const z=1+Math.floor(W0()*Math.max(1,M-1));for(let L=1;L<M;L++){const v=ht(W0,Kn),h=Bo[v].L,E=L===z?3.9+W0()*1.1:.6+W0()*1.9,F=p+E+h/2;if(F+h/2>g)break;Ft.push({side:u,z:F,flip:W0()<.85?k:-k,col:N(...wn(Q1)),kind:v,state:o()}),p=F+h/2}};if(Re==="quiet"){const u=Zt.slice(1),p=W0();if(u.length&&p<.6){const M=u[Math.floor(W0()*u.length)];Ft.push(Object.assign({},M,{kind:ht(W0,Kn),state:o()}))}}else if(Re==="parked"){r(-1,13.2+Bo[n].L/2,3+Math.floor(W0()*3),Zt[0].flip,40);const u=Zt[Zt.length-1];Zt.length>1&&u.side<0&&Ft.push(Object.assign({},u,{kind:ht(W0,Kn),state:o()}))}else r(-1,13.2+Bo[n].L/2,2+Math.floor(W0()*2),Zt[0].flip,40),r(1,15+W0()*6,3+Math.floor(W0()*2),-Zt[0].flip,42);const a=u=>Math.hypot(u.side*(J-1)-at[0],u.z-at[2]),f=u=>u.kind==="van"||u.kind==="pickup";let c=null;for(const u of Ft)u.state!=="left"&&(!c||a(u)<a(c))&&(c=u);for(const u of Ft)f(u)&&Pt!=="street"&&u===c&&(u.kind="estate"),f(u)&&dn&&u.side<0&&u.z+2.6>dn[0]-1&&u.z-2.6<dn[1]+1&&(u.kind="estate");for(let u=Ft.length-1;u>0;u--){const p=Ft[u],M=Bo[p.kind].L;(Pt==="walk"&&p.side>0&&p.z<26||j!=="harbour"&&p.z+M/2>Jo-1.5&&p.z-M/2<Ae+1||p.z+M/2>ke+2.2||j==="village"&&gn.some(k=>Math.sign(k.x)===p.side&&Math.abs(k.z-p.z)<M/2+1.4))&&Ft.splice(u,1)}for(let u=1;u<Ft.length;u++){const p=Ft[u-1],M=Ft[u];for(let k=0;k<4&&p.side===M.side&&p.kind===M.kind&&p.col===M.col;k++)M.col=N(...wn(Q1))}}for(const e of Ft){const o=e.side*(J-1);if(e.state==="left"){const n=Bo[e.kind];be.push([[o-n.hw,0,e.z-n.L/2],[o+n.hw,0,e.z+n.L/2]]),Io.push({r:null,K:n,kind:e.kind,state:"left",z:e.z,flip:e.flip,side:e.side})}}if(m.home)yn(ft-.3,14,1,Ee[0].col,Ee[0].basket),yn(ft-.3,15.6,-1,Ee[1].col,Ee[1].basket);else{const e=ht(W0,[[0,18],[1,30],[2,34],[3,18]]),o=W0()<0;let n=12+W0()*(j==="harbour"?8:6.4);for(let r=0;r<e;r++){const a=r<2?Ee[r]:{col:N(...wn([[.3,.3,.32],[.05,.12,.25],[.45,.4,.3]])),basket:W0()<.3};o&&r===e-1?yn(ft-1.35,n+.3,r%2?-1:1,a.col,a.basket,1.45):yn(ft-.3,n,r%2?-1:1,a.col,a.basket),n+=1.45+W0()*.4}}for(const e of Ft)e.state!=="left"&&Os(e.side*(J-1),e.z,e.flip,e.col,e.kind,e.state);function J1(e,o,n){const r=D0(1,1,zo,()=>[e,1.06,o],{cap:.1});s0(it,e-.3,e+.3,0,.98,o-.35,o+.35,[8,n,0,0],null),s0(it,e-.33,e+.33,.98,1.06,o-.38,o+.38,[8,n,0,0],r?{r,u0:0,u1:0,v0:0,v1:0}:null),r&&X0.push({kind:"ledge",r,p:[[e-.3,1,o],[e+.3,1,o]]})}function Gs(e,o,n,r){const a={f:(z,L,v)=>[e+z*r,L,o+v],n:(z,L,v)=>[z*r,L,v]},f=D0(1,1,zo,()=>a.f(0,1.07,0),{cap:.1}),c=f?[...h0(f,0,0),1,1.08]:Z0,u=[8,n,0,0],p=(z,L,v)=>a.f(L,z,v),M=[[-.25,-.24],[.21,-.24],[.21,.24],[-.25,.24]],k=[[-.3,-.29],[.28,-.29],[.28,.29],[-.3,.29]];for(let z=0;z<4;z++){const L=z,v=(z+1)%4;E0([p(.04,...M[L]),p(.04,...M[v]),p(.98,...k[v]),p(.98,...k[L])],null,u)}s0(a,-.3,.28,.93,.98,-.3,.3,u,null);const g=[p(1.08,-.34,-.31),p(1.03,.33,-.31),p(1.03,.33,.31),p(1.08,-.34,.31)];E0(g,a.n(.07,1,0),u,[[0,0],[1,0],[1,1],[0,1]],[c,c,c,c]),E0([p(1.03,.33,-.31),p(.97,.34,-.31),p(.97,.34,.31),p(1.03,.33,.31)],a.n(1,0,0),u);for(const z of[-1,1])E0([p(1.08,-.34,z*.31),p(1.03,.33,z*.31),p(.99,.33,z*.31),p(1.02,-.34,z*.31)],a.n(0,0,z),u);$(a.f(-.36,.96,-.2),a.f(-.36,.96,.2),.018,.018,5,u,null,null);for(const z of[-1,1])$(a.f(-.28,.1,z*.2),a.f(-.28,.1,z*.3),.1,.1,10,[16,N(.02,.02,.02),0,0],null,null,!0);f&&X0.push({kind:"ledge",r:f,p:[a.f(-.3,1,0),a.f(.3,1,0)]})}if(m.home)for(const e of gn)J1(e.x,e.z,e.col);else{const e=W0()<.78,o=ht(W0,[[1,58],[2,28],[3,14]]);for(const[n,r]of gn.entries()){const a=r.x,f=n?1:o;for(let c=0;c<f;c++){const u=c?N(...wn([[.08,.2,.1],[.07,.07,.08],[.1,.15,.3],[.2,.12,.07],[.25,.26,.27]])):r.col,p=r.z+(c-(f-1)/2)*.68;e?Gs(a,p,u,-Math.sign(r.x)):J1(a,p,u)}}}if(j!=="harbour"){const o=ft-.45,n=D0(5,1,Kt,f=>[o,.47,23.5-.8+1.6*f],{cap:.1}),r=[6,N(.3,.2,.12),0,0],a=[8,N(.03,.03,.03),0,0];for(let f=0;f<3;f++)s0(it,o-.22+f*.15,o-.1+f*.15,.42,.47,23.5-.8,23.5+.8,r,n?{r:n,u0:0,u1:1,v0:0,v1:0}:null);s0(it,o+.2,o+.25,.55,.85,23.5-.8,23.5+.8,r,null);for(const f of[-.7,.7])s0(it,o-.22,o+.25,0,.42,23.5+f-.03,23.5+f+.03,a,null);n&&X0.push({kind:"ledge",r:n,p:[[o,.45,23.5-.8],[o,.45,23.5+.8]]})}function te(e,o,n,r){const a=[8,N(.035,.035,.04),0,0];let f;const c=D0(3,1,zo,p=>[e-r*p*.3,4.5,o],{cap:.09}),u=c?h0(c,.5,0):null;if(n==="lantern"){$([e,0,o],[e,.5,o],.12,.09,8,a,null,null),$([e,.5,o],[e,3.7,o],.06,.05,8,a,null,null),$([e,3.7,o],[e,3.7+.08,o],.12,.17,8,a,null,null);const M=3.7+.08,k=3.7+.62;for(let g=0;g<4;g++){const z=g/4*Q0+.785,L=(g+1)/4*Q0+.785,v=.17,h=.24;E0([[e+Math.cos(z)*v,M,o+Math.sin(z)*v],[e+Math.cos(L)*v,M,o+Math.sin(L)*v],[e+Math.cos(L)*h,k,o+Math.sin(L)*h],[e+Math.cos(z)*h,k,o+Math.sin(z)*h]],null,[11,0,1,0]),$([e+Math.cos(z)*v,M,o+Math.sin(z)*v],[e+Math.cos(z)*h,k,o+Math.sin(z)*h],.012,.012,3,a,null,null)}$([e,k,o],[e,k+.06,o],.3,.3,4,a,u,u),$([e,k+.06,o],[e,k+.3,o],.3,.03,4,a,u,u),Co([e,k+.34,o],.04,.04,.04,4,a,null),f=[e,(M+k)/2,o],c&&X0.push({kind:"ledge",r:c,p:[[e,.5,o],[e,k+.3,o]]}),Yt.push({p:f,side:.22,hp:[e,(M+k)/2,o],size:.3})}else if(n==="cobra"){const M=e-r*1.7;$([e,0,o],[e,6.6,o],.1,.07,8,[8,N(.25,.25,.26),0,0],null,null),$([e,6.6-.05,o],[M,6.6+.25,o],.05,.04,6,[8,N(.25,.25,.26),0,0],null,null),s0(it,Math.min(M,M-r*.7),Math.max(M,M-r*.7),6.6+.12,6.6+.34,o-.18,o+.18,[8,N(.3,.3,.31),0,0],c?{r:c,u0:0,u1:1,v0:0,v1:0}:null),E0([[M-r*.05,6.6+.11,o-.13],[M-r*.6,6.6+.11,o-.13],[M-r*.6,6.6+.11,o+.13],[M-r*.05,6.6+.11,o+.13]],[0,-1,0],[11,0,1.4,0]),f=[M-r*.33,6.6+.02,o],c&&X0.push({kind:"ledge",r:c,p:[[e,1,o],[M-r*.6,6.6+.3,o]]}),Yt.push({p:f,side:.12,hp:f,size:.35})}else if(n==="wall"){const M=e;$([M,3.6,o],[M-r*.7,3.6+.15,o],.03,.025,5,a,null,null),$([M-r*.7,3.6+.15,o],[M-r*.7,3.6-.05,o],.02,.02,4,a,null,null);const k=M-r*.7,g=3.6-.62,z=3.6-.1;for(let L=0;L<6;L++){const v=L/6*Q0,h=(L+1)/6*Q0;E0([[k+Math.cos(v)*.14,g,o+Math.sin(v)*.14],[k+Math.cos(h)*.14,g,o+Math.sin(h)*.14],[k+Math.cos(h)*.2,z,o+Math.sin(h)*.2],[k+Math.cos(v)*.2,z,o+Math.sin(v)*.2]],null,[11,0,1,0])}$([k,z,o],[k,z+.2,o],.26,.02,6,a,u,u),$([k,g-.06,o],[k,g,o],.08,.15,6,a,null,null),f=[k,(g+z)/2,o],c&&X0.push({kind:"ledge",r:c,p:[[k,g,o],[k,z+.2,o]]}),Yt.push({p:f,side:.28,hp:f,size:.25})}else{const M=e-r*1.1;$([e,0,o],[e,5.6,o],.11,.09,7,[9,0,0,0],null,null),$([e,5.6-.2,o],[M,5.6,o],.04,.035,5,a,null,null),$([M,5.6,o],[M,5.6-.35,o],.05,.36,12,[8,N(.05,.1,.07),0,0],u,u),Co([M,5.6-.38,o],.07,.07,.07,5,[11,0,1.6,0],null),f=[M,5.6-.4,o],c&&X0.push({kind:"ledge",r:c,p:[[e,1,o],[M,5.6,o]]}),Yt.push({p:f,side:.15,hp:f,size:.3})}}const Yn={village:"pole",mill:"cobra",harbour:"lantern",town:"lantern"}[j];te(J+.4,12.2,j==="mill"?"cobra":j==="village"?"pole":"lantern",1),j==="town"?(te(-(J+ot),29,"wall",-1),te(J+ot,40.5,"wall",1),te(-(J+ot),57,"wall",-1)):(te(-J-.4,30,Yn,-1),te(J+.4,41,Yn,1),te(-J-.4,j==="harbour"?47:58,Yn,-1));let Hs=null;if(Ie==="snowman"){const e=ft+1.5,o=15.4,n=D0(2,1,zo,u=>[e,1.62+u*.1,o],{cap:.06}),r=n?h0(n,0,0):null,a=n?h0(n,1,0):null,f=[12,0,0,0];Co([e,.34,o],.4,.36,.4,10,f,r),Co([e+.02,.92,o-.02],.29,.27,.29,10,f,r),Co([e+.03,1.36,o-.03],.2,.19,.2,9,f,r);const c=o-.22;$([e+.03,1.53,o-.03],[e+.03,1.55,o-.03],.21,.21,12,[16,N(.02,.02,.02),0,0],a,a,!0),$([e+.03,1.55,o-.03],[e+.03,1.74,o-.03],.13,.12,12,[16,N(.02,.02,.02),0,0],a,a,!0),$([e-.02,1.35,c],[e-.12,1.33,c-.17],.028,.002,6,[16,N(.75,.25,.03),0,0],null,null);for(const u of[-.07,.06])Co([e+u,1.42,c+.02],.022,.022,.022,4,[16,N(.01,.01,.01),0,0],null);for(const u of[.82,.95,1.07])Co([e-.02,u,o-.3],.025,.025,.025,4,[16,N(.01,.01,.01),0,0],null);$([e+.03,1.18,o-.03],[e+.03,1.24,o-.03],.22,.22,12,[16,N(.5,.05,.05),0,0],null,null),$([e-.1,1.2,c+.02],[e-.16,.95,c-.05],.03,.03,5,[16,N(.5,.05,.05),0,0],null,null);for(const u of[-1,1]){const p=[e,1,o+u*.25],M=J0(p,[-.1,.35,u*.45]);$(p,M,.016,.008,4,[9,0,0,0],null,null),$(So(p,M,.75),J0(So(p,M,.75),[.05,.15,u*.05]),.008,.004,3,[9,0,0,0],null,null)}Hs={r:n},n&&X0.push({kind:"ledge",r:n,p:[[e,.9,o],[e,1.7,o]]})}if(j==="mill"||j==="village"){const e=-(J+ot)+.35,o=[];for(let n=21;n<(Do||60)-4;n+=22)n>Jo-3&&n<Ae&&(n=Ae+1),o.push(n),$([e,0,n],[e,8.5,n],.14,.11,7,[9,0,0,0],null,null),s0(it,e-1,e+1,7.9,8.05,n-.06,n+.06,[9,0,0,0],null);for(let n=0;n+1<o.length;n++)for(const r of[-.85,-.3,.3,.85]){const a=o[n],f=o[n+1],c=8.05,u=.55,p=10;for(let M=0;M<p;M++){const k=M/p,g=(M+1)/p;$([e+r,c-u*4*k*(1-k),Gt(a,f,k)],[e+r,c-u*4*g*(1-g),Gt(a,f,g)],.009,.009,3,[8,N(.02,.02,.02),0,0],null,null)}}if(o.length){const n=o[0]+12,r=J+ot+.3;for(let a=0;a<10;a++){const f=a/10,c=(a+1)/10;$([Gt(e,r,f),7.9-1.2*Math.sin(f*Math.PI)-f*1.2,n],[Gt(e,r,c),7.9-1.2*Math.sin(c*Math.PI)-c*1.2,n],.008,.008,3,[8,N(.02,.02,.02),0,0],null,null)}}}const A0={sodium:{lc:[1,.46,.12],li:13,wc:[1,.58,.28],sky:[.022,.016,.014],gnd:[.014,.01,.008],moon:[.004,.005,.007],mv:0,cover:.97,cld:[.07,.038,.022],sz:[.022,.015,.012],shz:[.08,.045,.026],fog:[.036,.021,.013],stars:0,env:[.05,.03,.02],expo:1.35},white:{lc:[.78,.88,1],li:12,wc:[1,.6,.3],sky:[.018,.02,.026],gnd:[.011,.012,.014],moon:[.005,.006,.008],mv:0,cover:.95,cld:[.04,.042,.05],sz:[.013,.015,.021],shz:[.045,.048,.058],fog:[.024,.027,.034],stars:0,env:[.03,.034,.042],expo:1.35},moon:{lc:[1,.64,.34],li:10,wc:[1,.6,.3],sky:[.03,.04,.066],gnd:[.012,.014,.02],moon:[.11,.13,.17],mv:1,cover:.42,cld:[.05,.056,.075],sz:[.008,.015,.035],shz:[.032,.042,.068],fog:[.03,.037,.055],stars:1,env:[.03,.04,.06],expo:1.25},dusk:{lc:[1,.62,.32],li:10,wc:[1,.62,.32],sky:[.07,.1,.18],gnd:[.02,.025,.04],moon:[0,0,0],mv:0,cover:.55,cld:[.07,.08,.12],sz:[.025,.06,.17],shz:[.17,.19,.3],fog:[.075,.095,.15],stars:.25,env:[.08,.1,.16],expo:1}}[Ht];vo==="aurora"&&(A0.cover=Math.min(A0.cover,.5),A0.stars=Math.max(A0.stars,.7)),_0==="blizzard"&&(A0.cover=Math.max(A0.cover,.9));const Zn=.2,ts=-.3+q()*.25,$n=[Math.sin(ts)*Math.cos(Zn),Math.sin(Zn),Math.cos(ts)*Math.cos(Zn)];Yt.forEach((e,o)=>{e.c=z0(A0.lc,A0.li*(o===0?1.1:.85+.25*q()))});const Fe=Math.min(4,Yt.length),An=new Float32Array(16),kn=new Float32Array(16);for(let e=0;e<Fe;e++)An.set([...Yt[e].p,45],e*4),kn.set([...Yt[e].c,Yt[e].side],e*4);so.forEach(e=>{const o=Math.max(0,e.p[2]-8);e.score=e.I/(1+o*.12)/(1+o*.12)*(e.shop?3:1)}),so.sort((e,o)=>o.score-e.score);const os=Math.min(16,so.length),es=new Float32Array(64),ns=new Float32Array(64);for(let e=0;e<os;e++)es.set([...so[e].p,so[e].soft],e*4),ns.set([...so[e].n,so[e].I*.9],e*4);function ro(e,o,n,r,a,f,c){const u=t.createTexture();return t.bindTexture(t.TEXTURE_2D,u),t.texStorage2D(t.TEXTURE_2D,c||1,n,e,o),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,c>1?t.LINEAR_MIPMAP_LINEAR:f),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,f),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),u}const Qn=t.createBuffer(),En=t.createVertexArray(),ss=T0&&no.every((e,o)=>e===M0.peak[o]&&(!e||hn[o].buffer===Gn.buffer)),rs=ss?Gn:new Float32Array(ge*16),Rn=[];{let e=0;for(let o=0;o<4;o++)ss||rs.set(hn[o].subarray(0,no[o]*16),e*16),Rn.push([e,no[o]]),e+=no[o]}t.bindVertexArray(En),t.bindBuffer(t.ARRAY_BUFFER,Qn),t.bufferData(t.ARRAY_BUFFER,rs,t.STATIC_DRAW),[[0,3],[12,3],[24,2],[32,4],[48,4]].forEach(([e,o],n)=>{t.enableVertexAttribArray(n),t.vertexAttribPointer(n,o,t.FLOAT,!1,64,e),t.vertexAttribDivisor(n,0)}),t.bindVertexArray(null);const Jn=()=>{Ss(t,H),t.bindBuffer(t.ARRAY_BUFFER,Qn);const e=()=>{t.disable(t.BLEND),t.disable(t.CULL_FACE),t.disable(t.SCISSOR_TEST),t.disable(t.STENCIL_TEST),t.colorMask(!0,!0,!0,!0),t.depthMask(!0)};e();const o=x0?t.RGBA16F:t.SRGB8_ALPHA8;function n(l,s,d,x){const R=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,R),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,d,0);let y=null;return x&&(y=t.createRenderbuffer(),t.bindRenderbuffer(t.RENDERBUFFER,y),t.renderbufferStorage(t.RENDERBUFFER,t.DEPTH_COMPONENT24,l,s),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,y)),{fb:R,rb:y,del(){t.deleteFramebuffer(R),y&&t.deleteRenderbuffer(y)}}}const r=H.shd,a=H.sky;function f(l){const s=vt(l),d=vt(Fo(s,Math.abs(s[1])>.9?[0,0,1]:[0,1,0])),x=Fo(d,s);let R=[1e9,1e9,1e9],y=[-1e9,-1e9,-1e9];for(const Q of[-24,24])for(const m0 of[-1,48])for(const F0 of[-4,100]){const O0=[Q,m0,F0],_=[oo(O0,d),oo(O0,x),oo(O0,s)];for(let k0=0;k0<3;k0++)R[k0]=Math.min(R[k0],_[k0]),y[k0]=Math.max(y[k0],_[k0])}const i=[0,1,2].map(Q=>(R[Q]+y[Q])/2),A=[0,1,2].map(Q=>(y[Q]-R[Q])/2+.5),U=[[...z0(d,1/A[0]),-i[0]/A[0]],[...z0(x,1/A[1]),-i[1]/A[1]],[...z0(s,1/A[2]),-i[2]/A[2]],[0,0,0,1]],G=new Float32Array(16);for(let Q=0;Q<4;Q++)for(let m0=0;m0<4;m0++)G[m0*4+Q]=U[Q][m0];return{M:G,ha:A[2]}}const c=()=>{t.bindVertexArray(En),t.drawArrays(t.TRIANGLES,0,ge)};function u(l,s,d){t.bindFramebuffer(t.FRAMEBUFFER,l.fb),t.viewport(0,0,s[0],s[1]),t.clearColor(1,1,1,1),t.clearDepth(1),t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT),t.enable(t.DEPTH_TEST),t.depthFunc(t.LESS),t.useProgram(r.p),d()}const p=Math.min(.9,qn/O1*.45),M=f([me*p,-1,ve*p]),k=512,g=C0.sky,z=n(k,k,g,!0);u(z,[k,k],()=>{t.uniform1i(r.u.uNB,1),t.uniform1i(r.u.uK,0),t.uniformMatrix4fv(r.u.uM,!1,M.M),c()});const L=_0==="blizzard"&&Io.some(l=>l.samp);let v=null,h=null;if(T0)L&&(v=M0.sky.slice());else{v=new Uint8Array(k*k*4),t.readPixels(0,0,k,k,t.RGBA,t.UNSIGNED_BYTE,v);for(let l=0;l<4;l++)qe[l]=Math.max(qe[l],no[l]);h={sky:L?v.slice():null,peak:qe,ex:null}}if(L){const l=M.M,s=[me*p,-1,ve*p],d=x=>(l[2]*x[0]+l[6]*x[1]+l[10]*x[2]+l[14])*.5+.5;for(const x of Io)x.samp&&x.samp(R=>{const y=(l[0]*R[0]+l[4]*R[1]+l[8]*R[2]+l[12])*.5+.5,i=(l[1]*R[0]+l[5]*R[1]+l[9]*R[2]+l[13])*.5+.5;if(y<0||i<0||y>=1||i>=1)return;const A=(Math.floor(i*k)*k+Math.floor(y*k))*4,U=R[1]-.3;let G=d([R[0]+s[0]*U,.3,R[2]+s[2]*U]);if(!(G<=v[A]/255+v[A+1]/65025+v[A+2]/16581375+v[A+3]/4228250625||G>=1))for(let Q=0;Q<4;Q++){G*=255;const m0=Math.min(255,Math.floor(G));v[A+Q]=m0,G-=m0}});t.bindTexture(t.TEXTURE_2D,g),t.texSubImage2D(t.TEXTURE_2D,0,0,0,k,k,t.RGBA,t.UNSIGNED_BYTE,v),t.bindTexture(t.TEXTURE_2D,null)}const E=Ht==="moon",F=f(z0($n,-1)),C=E?2048:4,P=C0.moon||ro(C,C,t.RGBA8,t.RGBA,t.UNSIGNED_BYTE,t.NEAREST,1),I=n(C,C,P,!0);u(I,[C,C],()=>{t.uniform1i(r.u.uNB,0),t.uniform1i(r.u.uK,0),t.uniformMatrix4fv(r.u.uM,!1,F.M),E&&c()});const D=C0.lamp,W=n(1536,1024,D,!0),r0=[[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]]];u(W,[1536,1024],()=>{t.uniform1i(r.u.uK,1),t.uniform1f(r.u.uR,45);for(let l=0;l<Fe;l++)for(let s=0;s<6;s++)t.viewport(s*256,l*256,256,256),t.uniform3fv(r.u.uL,Yt[l].p),t.uniform3fv(r.u.uA,r0[s][0]),t.uniform3fv(r.u.uU,r0[s][1]),t.uniform3fv(r.u.uV,r0[s][2]),c()});const o0=Math.floor(Math.log2(u0))+1,e0=C0.C,g0=C0.S,d0=C0.I,U0=Math.max(128,u0>>1),V0=C0.R,c0=C0.R2,n0=C0.V,Y=()=>{t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,H.noise),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,P),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D,g),t.activeTexture(t.TEXTURE3),t.bindTexture(t.TEXTURE_2D,D)},N0=q()*7;function w0(l,s){const d=l===2&&!x0?H.skyU:a,x=d.u;t.useProgram(d.p),t.uniform1i(x.uMode,l),t.uniform1f(x.uMir,s),t.uniform1i(x.uNz,0),t.uniform3fv(x.uEye,at),t.uniform3fv(x.uFwd,_t),t.uniform3fv(x.uRt,et),t.uniform3fv(x.uUp,It),t.uniform1f(x.uTan,ct),t.uniform3fv(x.uSkyZ,A0.sz),t.uniform3fv(x.uSkyH,A0.shz),t.uniform3fv(x.uCld,A0.cld),t.uniform3fv(x.uMtn,z0(J0(A0.sky,A0.moon),2.2)),t.uniform3fv(x.uMoonD,$n),t.uniform3fv(x.uFogC,A0.fog),t.uniform4f(x.uSk,A0.cover,A0.stars,j==="village"?1:0,N0),t.uniform4f(x.uMo,A0.mv,.022,1,j==="harbour"?1:0)}const St=.3/(2*M.ha),ut=Ht==="sodium"||Ht==="white"?z0(A0.cld,2.2):null;function $0(l,s,d,x,R){const y=l.u;t.useProgram(l.p),t.uniform1i(y.uMode,s),t.uniform1f(y.uMir,d),t.uniformMatrix4fv(y.uVP,!1,x),t.uniform1i(y.uNz,0),t.uniform1i(y.uShM,1),t.uniform1i(y.uShS,2),t.uniform1i(y.uShL,3),t.uniformMatrix4fv(y.uMoonM,!1,F.M),t.uniformMatrix4fv(y.uSkyM,!1,M.M),t.uniform4fv(y.uLP,An),t.uniform4fv(y.uLC,kn),t.uniform1i(y.uNL,Fe),t.uniform4fv(y.uWP,es),t.uniform4fv(y.uWN,ns),t.uniform1i(y.uNW,os),t.uniform3fv(y.uWC,A0.wc),t.uniform3fv(y.uMoonD,$n),t.uniform3fv(y.uMoonC,A0.moon),t.uniform3fv(y.uSkyA,s===1&&R===2&&ut?ut:A0.sky),t.uniform3fv(y.uGndA,A0.gnd),t.uniform3fv(y.uEye,at),t.uniform3fv(y.uFwd,_t),t.uniform3fv(y.uEnv,A0.env),t.uniform3fv(y.uLampE,z0(A0.lc,9)),t.uniform4f(y.uSt,J,J+ot,I1,Xt),t.uniform4f(y.uSd,N0,me,ve,E?1:0),t.uniform4f(y.uBi,St,3,.15/(2*F.ha),0)}Y();const dt=Math.min(4,t.getParameter(t.MAX_SAMPLES)||0);let gt=null;if(dt>1){const l=t.createRenderbuffer();t.bindRenderbuffer(t.RENDERBUFFER,l),t.renderbufferStorageMultisample(t.RENDERBUFFER,dt,o,u0,u0);const s=t.createRenderbuffer();t.bindRenderbuffer(t.RENDERBUFFER,s),t.renderbufferStorageMultisample(t.RENDERBUFFER,dt,t.DEPTH_COMPONENT24,u0,u0);const d=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,d),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.RENDERBUFFER,l),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,s);const x=dt+"|"+o+"|"+u0;(H.msOk||(H.msOk={}))[x]||t.checkFramebufferStatus(t.FRAMEBUFFER)===t.FRAMEBUFFER_COMPLETE?(gt={fb:d,rbc:l,rbd:s},H.msOk[x]=!0):(t.deleteFramebuffer(d),t.deleteRenderbuffer(l),t.deleteRenderbuffer(s))}function wo(l,s,d,x,R,y,i){const A=n(s,d,l,!i||!gt);t.bindFramebuffer(t.FRAMEBUFFER,i&&gt?gt.fb:A.fb),t.viewport(0,0,s,d),t.clearColor(0,0,0,0),t.clearDepth(1),x===2&&!x0?(t.clearBufferuiv(t.COLOR,0,new Uint32Array(4)),t.clear(t.DEPTH_BUFFER_BIT)):t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT),t.disable(t.DEPTH_TEST),t.depthMask(!1),w0(x,R),t.bindVertexArray(H.vao0),t.drawArrays(t.TRIANGLES,0,3),t.enable(t.DEPTH_TEST),t.depthMask(!0),t.depthFunc(t.LESS),t.bindVertexArray(En);for(let U=0;U<4;U++)Rn[U][1]&&($0(H["scn"+U+(x===2&&!x0?"U":"")],x,R,y,U),t.drawArrays(t.TRIANGLES,Rn[U][0],Rn[U][1]));i&&gt&&(t.bindFramebuffer(t.READ_FRAMEBUFFER,gt.fb),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,A.fb),t.blitFramebuffer(0,0,s,d,0,0,s,d,t.COLOR_BUFFER_BIT,t.NEAREST),t.bindFramebuffer(t.READ_FRAMEBUFFER,null),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,null)),A.del()}wo(e0,u0,u0,0,0,pe,!0),wo(g0,u0,u0,1,0,pe,!0),wo(d0,u0,u0,2,0,pe,!1),wo(V0,U0,U0,0,1,pe,!1),t.disable(t.DEPTH_TEST),gt&&(t.deleteFramebuffer(gt.fb),t.deleteRenderbuffer(gt.rbc),t.deleteRenderbuffer(gt.rbd)),t.bindTexture(t.TEXTURE_2D,e0),t.generateMipmap(t.TEXTURE_2D),t.bindTexture(t.TEXTURE_2D,V0),t.generateMipmap(t.TEXTURE_2D);{const l=n(U0,U0,c0,!1);t.viewport(0,0,U0,U0),t.useProgram(H.blr.p),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,V0),t.uniform1i(H.blr.u.uR,0),t.uniform1f(H.blr.u.uSp,.009),t.bindVertexArray(H.vao0),t.drawArrays(t.TRIANGLES,0,3),l.del()}{const l=n(U0,U0,n0,!1);t.viewport(0,0,U0,U0);const s=H.vol.u;t.useProgram(H.vol.p),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,H.noise),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,d0),t.activeTexture(t.TEXTURE3),t.bindTexture(t.TEXTURE_2D,D),t.uniform1i(s.uNz,0),t.uniform1i(s.uI,1),t.uniform1i(s.uShL,3),t.uniform3fv(s.uEye,at),t.uniform3fv(s.uFwd,_t),t.uniform3fv(s.uRt,et),t.uniform3fv(s.uUp,It),t.uniform1f(s.uTan,ct),t.uniform4fv(s.uLP,An),t.uniform4fv(s.uLC,kn),t.uniform1i(s.uNL,Fe),t.uniform1i(s.uNS,40),t.bindVertexArray(H.vao0),t.drawArrays(t.TRIANGLES,0,3),l.del()}t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindVertexArray(null),t.deleteBuffer(Qn),t.deleteVertexArray(En),z.del(),I.del(),W.del(),t.deleteTexture(g),t.deleteTexture(P),t.deleteTexture(D);const Se=(l,s,d)=>{const x=M.M,R=[x[0]*l+x[4]*s+x[8]*d+x[12],x[1]*l+x[5]*s+x[9]*d+x[13],x[2]*l+x[6]*s+x[10]*d+x[14]],y=R[0]*.5+.5,i=R[1]*.5+.5,A=R[2]*.5+.5-St;if(y<0||i<0||y>1||i>1)return 1;let U=0;for(let G=-1;G<=1;G++)for(let Q=-1;Q<=1;Q++){const m0=t0(Math.floor(y*k)+Q,0,k-1),F0=t0(Math.floor(i*k)+G,0,k-1),O0=(F0*k+m0)*4,_=v[O0]/255+v[O0+1]/65025+v[O0+2]/16581375+v[O0+3]/4228250625;A<=_&&U++}return U/9};for(const l of be){const s=Math.min(l[0][0],l[1][0]),d=Math.max(l[0][0],l[1][0]),x=Math.min(l[0][2],l[1][2]),R=Math.max(l[0][2],l[1][2]),y=[];for(let i=0;i<Ct;i++)B0[i]>s+.1&&B0[i]<d-.1&&y.push(i);if(y.length)for(let i=0;i<Dt;i++){const A=i*L0;if(H0[A]>x+.1&&H0[A]<R-.1)for(const U of y)jt[A+U]|=2}}const Wo=T0?M0.ex:new Float32Array(Y0),co=[];for(let l=0;l<Y0;l++){if(!wt[l])continue;if(wt[l]===Yo&&jt[l]&2){eo[l]=0;continue}T0?eo[l]=Wo[l]:Wo[l]=eo[l]=Se(B0[l],Mo[l]+.03,H0[l]),wt[l]===an&&(eo[l]=Math.max(eo[l],_0==="blizzard"?.6:.45));const s=Xo([B0[l],Mo[l],H0[l]]);rn[l]=s[0],ln[l]=s[1],On[l]=s[2],co.push(l)}h&&(h.ex=Wo,Ms(P0,h));const io=new Int16Array(Y0).fill(-1);for(const l of co)rn[l]>-.02&&rn[l]<1.02&&ln[l]>-.02&&ln[l]<1.02&&(io[l]=t0(Math.floor(ln[l]*20),0,19)*20+t0(Math.floor(rn[l]*20),0,19));const $t=Int32Array.from(co),pt=Int32Array.from(co.filter(l=>wt[l]===Yo)),oe=Int32Array.from(co.filter(l=>wt[l]!==Yo));for(const l of bt){const s=l.pitch;l.Lc=Gt(.3,.05,to(.35,.98,s))*(l.metal?.6:1)*(_0==="wet"?.75:1)*(.8+.5*X()),l.slide=null,l.mul=1-.55*to(.7,1.05,s)}for(const l of Wt)l.cd=0;const Ut=new Float32Array(Y0),Te=new Float32Array(Y0).fill(1),Vt=(l,s,d)=>{let x=Math.imul(l,374761393)+Math.imul(s,668265263)+d|0;return x=Math.imul(x^x>>>13,1274126177),((x^x>>>16)>>>0)/4294967296},Ne=(l,s,d)=>{const x=Math.floor(l),R=Math.floor(s),y=l-x,i=s-R,A=y*y*(3-2*y),U=i*i*(3-2*i),G=Vt(x,R,d),Q=Vt(x+1,R,d),m0=Vt(x,R+1,d),F0=Vt(x+1,R+1,d);return G+(Q-G)*A+(m0-G)*U+(G-Q-m0+F0)*A*U};function Le(){const l=b0()*1e9|0;for(let s=0;s<$t.length;s++){const d=$t[s],x=B0[d],R=H0[d],y=Ne(x*.33,R*.33,l),i=Ne(x*1.3,R*1.3,l+7),A=Ne((me*x+ve*R)*.2,(-ve*x+me*R)*1.1,l+19);Ut[d]=t0(Math.pow((y*.55+i*.25+A*.2)*2,2.3),wt[d]===an?.65:.12,wt[d]===an?1.4:2.4),wt[d]===Yo&&(Te[d]=t0(.7+(y-.5)*.9+(i-.5)*.3-.3*to(.55,1,Math.abs(x)/J),.15,1))}}Le();const Pe=(Lt?11e-5:16e-5)*{powder:1,wet:1.25,blizzard:1.5}[_0],uo=new Float32Array(Y0).fill(1),bo=H.nd,qt=(l,s)=>{if(!bo)return 0;const d=l*.017*128-.5,x=(.31+s*.37)*128-.5,R=Math.floor(d),y=Math.floor(x),i=d-R,A=x-y,U=(G,Q)=>bo[((Q&127)*128+(G&127))*4]/255;return((U(R,y)*(1-i)+U(R+1,y)*i)*(1-A)+(U(R,y+1)*(1-i)+U(R+1,y+1)*i)*A-.5)*.55};for(const l of bt)for(const s of l.r.cells)uo[s]=l.mul;for(const l of Io)if(l.r)for(let s=0;s<l.r.w;s++)uo[(l.r.y+3)*L0+l.r.x+s]=l.pm[s];for(const l of Io)if(l.state==="home"&&l.r)for(let s=0;s<l.r.h;s++)for(let d=0;d<l.r.w;d++)d/(l.r.w-1)*l.K.L>l.K.bon-.2&&(uo[(l.r.y+s)*L0+l.r.x+d]=.03);for(let l=0;l<$t.length;l++){const s=$t[l],d=eo[s]*uo[s],x=Ut[s];if(wt[s]===Yo){const R=Ko[s];if(R===4)continue;if(Lt){if(K[s]=(.11+.03*Math.sin(B0[s]*.7+H0[s]*.31)*Math.sin(H0[s]*.5))*Math.max(d,.15)*t0(x,.7,1.3),R===1){const y=Math.abs(Math.abs(B0[s])-J*.5);(Math.abs(y-.8)<.25||Math.abs(y+.8-J)<.25)&&(K[s]*=.3),Rt[s]=.25}}else if(_o){const y=t0((x-.3)/1.4,0,1),i=t0(d*1.15,.1,1);if(R===1){const A=B0[s]>=0?1:0,U=Math.abs(Math.abs(B0[s]-qt(H0[s],A))-J*.5),G=to(.36,.14,Math.abs(U-.74)+(x-1)*.05)*to(.18,.42,Ne(B0[s]*.5,H0[s]*.22,911));K[s]=(.025+.025*y)*(1-G*.67)*i,Rt[s]=.6,xo[s]=.2}else R===2?(K[s]=(.04+.02*y)*i,Rt[s]=.35,xo[s]=.08):K[s]=(.06+.02*y)*i}else R===1?(xo[s]=.8*Te[s],Rt[s]=1,K[s]=Pe*34*d*x*to(.68,1,Math.abs(B0[s])/J)):R===2?(xo[s]=.4,Rt[s]=.75,K[s]=Pe*70*d*x):K[s]=Pe*150*d*x}else if(K[s]=Math.min(Uo[s]*.85,Lt?.13*d*t0(x,.7,1.3):_o?.06*d*x:Pe*150*d*x),wt[s]===de){const R=Wt.find(y=>y.r.id===fn[s]);K[s]=Math.min(K[s],R?R.cap*(_o?.4:.65):.02)}}if(vo==="plough"){for(let l=0;l<pt.length;l++){const s=pt[l],d=Ko[s],x=Math.abs(B0[s]);if(d!==4)if(d===1){const R=to(J-1.3,J-.75,x);K[s]=R*(.1+.07*Ut[s])*Math.max(eo[s],.4)+(1-R)*.0012*Ut[s],xo[s]=(1-R)*.55*Te[s],Rt[s]=1}else Lt||(K[s]=Math.max(K[s],.055*eo[s]*t0(Ut[s],.6,1.4)))}if(!Lt)for(let l=0;l<oe.length;l++){const s=oe[l];wt[s]!==de&&(K[s]=Math.min(Uo[s]*.85,Math.max(K[s],.055*eo[s]*uo[s]*t0(Ut[s],.7,1.3))))}}if(he)for(let l=0;l<pt.length;l++){const s=pt[l];B0[s]>ft+.15&&B0[s]<V1&&H0[s]>1.5&&H0[s]<21.3&&(K[s]*=1.4)}function ho(l){for(const s of bt){const d=s.r,x=Po()<1/3,R=Math.min(2,d.h-2);for(let y=0;y<d.h;y++)for(let i=0;i<d.w;i++){const A=(d.y+y)*L0+d.x+i;let U=Math.min(K[A],s.Lc*l)*(.12+.88*to(.25,.8,Ut[A]));y===d.h-1&&(U*=.12+.3*Vt(i,d.id,5)),x&&y<R&&(U*=.05+.08*Vt(i,y+d.id*7,9)),K[A]=U}}}if(Lt)ho(.7);else if(_o)ho(.5);else if(vo==="plough")for(const l of bt)for(const s of l.r.cells)K[s]=Math.min(K[s],l.Lc*.7);for(const l of Io)if(l.state==="home"&&l.r)for(const s of l.r.cells)K[s]*=uo[s]<.5?0:.34;const lo=ro(L0,ie,t.RG8,t.RG,t.UNSIGNED_BYTE,t.LINEAR,1),po=new Uint8Array(Y0*2),mt=Math.round({powder:3200,wet:2800,blizzard:3800}[_0]*(l0<500?.6:1)),st=700,b=4+st+mt,S=new Float32Array(b*8),T=t.createBuffer(),B=t.createVertexArray();t.bindVertexArray(B),t.bindBuffer(t.ARRAY_BUFFER,T),t.bufferData(t.ARRAY_BUFFER,S.byteLength,t.DYNAMIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,4,t.FLOAT,!1,32,0),t.vertexAttribDivisor(0,1),t.enableVertexAttribArray(1),t.vertexAttribPointer(1,4,t.FLOAT,!1,32,16),t.vertexAttribDivisor(1,1),t.bindVertexArray(null);const V=new Float32Array(mt),p0=new Float32Array(mt),Z=new Float32Array(mt),f0=new Float32Array(mt),a0=new Float32Array(mt),i0=new Float32Array(mt),R0=new Float32Array(mt),j0=new Float32Array(mt),xt=new Float32Array(mt),Qt={powder:[.0085,.42],wet:[.024,.5],blizzard:[.0075,.4]}[_0],ee=1,ne=19;function _e(l,s){const d=ee+(ne-ee)*Math.pow(X(),1.15),x=X()*1.24-.12,R=s?1.05+X()*.06:X()*1.2-.1,y=d*ct*2,i=J0(J0(at,z0(_t,d)),J0(z0(et,(x-.5)*y),z0(It,(R-.5)*y)));V[l]=i[0],p0[l]=i[1],Z[l]=i[2];const A=Math.sqrt(-2*Math.log(X()+1e-6))*Math.cos(Q0*X()),U=t0(Qt[0]*Math.exp(Qt[1]*A),Qt[0]*.3,Qt[0]*2.3);R0[l]=U,xt[l]=O1*(.6+.4*Math.sqrt(U/Qt[0]))*(.8+X()*.4),f0[l]=jo,a0[l]=-xt[l],i0[l]=We,j0[l]=.001+X()*.99}for(let l=0;l<mt;l++)_e(l,!1);const K0=20,fo=new Float32Array(K0*K0),rt=new Float32Array(K0*K0);let q0=0;const y0=12,se=new Float32Array(y0*y0),Oe=new Float32Array(y0*y0),Ge=[];for(let l=0;l<4;l++)Ge.push([(1.6+b0()*3.4)*(b0()<.5?-1:1),(1.4+b0()*2.8)*(b0()<.5?-1:1),(.11+b0()*.31)*(b0()<.5?-1:1),b0()*Q0]);const Fn={powder:.34,wet:.2,blizzard:.9}[_0];let Xs=0;function js(l){if(!(++Xs&1))for(let s=0;s<y0;s++)for(let d=0;d<y0;d++){const x=(d+.5)/y0,R=(s+.5)/y0;let y=0,i=0;for(let A=0;A<4;A++){const U=Ge[A],G=x*U[0]*6.283+R*U[1]*6.283+l*U[2]*6.283+U[3];y+=Math.sin(G),i+=Math.cos(G*.73+U[3])}se[s*y0+d]=y*.5*Fn,Oe[s*y0+d]=i*.34*Fn}}const Vo=new Float32Array(st),Ue=new Float32Array(st),qo=new Float32Array(st),go=new Float32Array(st),Oo=new Float32Array(st),yo=new Float32Array(st),He=new Float32Array(st),re=new Float32Array(st),ls=new Float32Array(st),e1=new Uint8Array(st),n1=new Float32Array(st);let s1=0;function le(l,s,d,x,R,y){let i=-1;for(let A=0;A<st;A++){const U=(s1+A)%st;if(re[U]<=0){i=U;break}}i<0&&(i=s1),s1=(i+1)%st,Vo[i]=s[0],Ue[i]=s[1],qo[i]=s[2],go[i]=d[0],Oo[i]=d[1],yo[i]=d[2],He[i]=x,re[i]=ls[i]=R,e1[i]=l,n1[i]=y||0}const Mt=.05;let fe=.34+b0()*.1,fs=fe,r1=14+b0()*30,Xe=1,as=1,l1=2+b0()*7,cs=(Lt?300:_o?255:210)+b0()*260,Sn=0,je=0,Tn=1,is=0,f1=!0,Ke=0,Ks=0,Nn=0,Ao=0,Ln=0,Ye=0,a1=0,c1=0;const Tt=m.sound,ze=new Float32Array(Dt*L0),pr=(l,s)=>{const d=t0(Math.floor(l*K0),0,K0-1);return t0(Math.floor(s*K0),0,K0-1)*K0+d};function us(l,s,d){let x=0,R=0,y=0,i=0,A=0;for(const U of l){const G=K[U];if(G<.003)continue;K[U]=0,x+=G,R+=B0[U],y+=Mo[U],i+=H0[U],A++;const Q=t0(2+Math.floor(G*90),2,5),m0=un(B0[U],H0[U]);for(let F0=0;F0<Q;F0++)le(1,[B0[U]+(X()-.5)*.3,Mo[U]+X()*.05,H0[U]+(X()-.5)*.3],[(X()-.5)*.7*s+jo*.2,-X()*.6,(X()-.5)*.7*s],.035+G*1.5*X()+.04*X(),4,m0>=0?G/Q*.6:0);d&&le(2,[B0[U],Mo[U],H0[U]],[(X()-.5)*.4+jo*.3,-.35,(X()-.5)*.4],.3+X()*.4,1.4+X(),0)}return{tot:x,n:A,c:A?[R/A,y/A,i/A]:null}}function Pn(l,s){const d=us(l.r.cells,s,!0);if(d.tot>.004){for(const x of l.below)for(const R of x.r.cells)K[R]+=d.tot/Math.max(1,l.r.cells.length)*.35;if(Tt.on&&c1<=0){const x=d.c?t0((Xo(d.c)[0]-.5)*1.6,-1,1):0;Tt.hit("noise",.12+Math.min(.3,d.tot*2),{cutoff:900,dur:.45,pan:x}),c1=.15}}l.cd=1.5}function hs(l,s){if(l.slide)return;let d=0;for(const x of l.r.cells)d+=K[x];d/l.r.cells.length<(s?.008:l.Lc)||(l.slide={v:s?2:.6,t:0,top:s?Math.max(1,Math.floor(l.r.h*.5)):X()<.5?l.r.h-1:Math.max(1,Math.floor(l.r.h*(.5+X()*.4))),tot0:d,landed:!1})}function Ys(l){const s=l.slide,d=l.r;s.t+=Mt,s.v=Math.min(10,s.v+Mt*7);let x=s.v*Mt;for(;x>0;){const y=Math.min(1,x);x-=y;for(let i=0;i<d.w;i++){const A=d.y*L0+d.x+i,U=K[A]*y;if(U>.0015){const G=l.eave[0],Q=l.eave[1],m0=d.w>1?i/(d.w-1):.5,F0=So(G,Q,m0),O0=l.out,_=U>.02?2:1,k0=un(F0[0]+O0[0]*.8,F0[2]+O0[2]*.8);for(let S0=0;S0<_;S0++)le(1,[F0[0]+O0[0]*.1+(X()-.5)*.3,F0[1],F0[2]+O0[2]*.1+(X()-.5)*.3],[O0[0]*(.8+s.v*.15),-.3-X()*.5,O0[2]*(.8+s.v*.15)],.05+U*2+X()*.06,4,k0>=0?U/_*1.5:0);X()<.4&&le(2,F0,[O0[0]*.8,-.4,O0[2]*.8],.4+X()*.5,1.5,0)}for(let G=0;G<=s.top;G++){const Q=(d.y+G)*L0+d.x+i,m0=G+1<=s.top?K[Q+L0]:0;K[Q]=K[Q]*(1-y)+m0*y}}}let R=0;for(const y of d.cells)R+=K[y];(R<s.tot0*.08||s.t>5)&&(l.slide=null)}function Zs(){if(Ks+=Mt,f1=!0,r1-=Mt,r1<=0){const i=b0();fs=i<.26?.06+b0()*.16:i<.78?.32+b0()*.26:.72+b0()*.28,r1=12+b0()*b0()*95}fe+=(fs-fe)*Mt*.16,l1-=Mt,l1<=0&&(as=.45+b0()*b0()*1.5,l1=1.6+b0()*9),Xe+=(as-Xe)*Mt*.55;let l=0;if(je>0){if(Sn+=Mt,l=Sn/je,Sn>=je&&(je=0,cs=(Lt?260:190)+b0()*280,Tn>.6))for(let i=0;i<pt.length;i++){const A=pt[i];Ko[A]===1&&(xo[A]=Math.max(xo[A],.6*Te[A]),Rt[A]=1)}}else(cs-=Mt)<=0&&(Sn=0,je=16+b0()*40,Tn=.3+b0()*.7,Le());const s=Pe*(1+5*Ao)*(.34+1.45*fe)*(l>0?Math.max(0,1-l*4):1);Ye=l>0?Math.min(1,l*3)*(.45+.55*Tn):Math.max(0,Ye-Mt*.01);const d=l>0?(.0012+l*.004)*Tn:0,x=(++is&1)===0,R=Mt*2;for(let i=0;x&&i<$t.length;i++){const A=$t[i],U=wt[A],G=s*eo[A]*Ut[A]*R;if(U===Yo){const Q=Ko[A];if(Q===4)continue;if(Q<=2){const m0=xo[A];K[A]+=G*(1-m0),Rt[A]=Math.min(1.1,Rt[A]+G*m0*50),xo[A]=Math.max(0,m0-G*(Q===1?20:35)),Rt[A]-=R*Rt[A]*(K[A]>.03?.03:.002)}else K[A]+=G;if(d>0){const m0=Math.min(K[A],d*R*1.3*t0(2.1-Ut[A],.35,1.9));K[A]-=m0,Q<=2&&(Rt[A]=Math.min(1.1,Rt[A]+m0*40))}}else K[A]+=G*uo[A],K[A]>Uo[A]&&(K[A]=Uo[A]),d>0&&(K[A]=Math.max(0,K[A]-d*R*(U===Ve?.8:2)))}for(const i of bt){if(i.slide){Ys(i);continue}if(X()<.012*(l>0?4:1)){let A=0;for(const U of i.r.cells)A+=K[U];A/i.r.cells.length>i.Lc*(l>0?.3:1)&&hs(i,!1)}}for(const i of Wt){if(i.cd-=Mt,i.cd>0)continue;let A=0;for(const U of i.r.cells)A+=K[U];A/i.r.cells.length>i.cap*(l>0?.4:1)&&X()<.08&&Pn(i,.5)}const y=_0==="blizzard"?.25:0;(q0>.15||y>0&&is%4===0)&&Qs(q0>.15?y:y*4),q0>.2&&Js()}let $s=0;function Qs(l){let s=!1;ze.fill(0);for(let d=0;d<pt.length;d++){const x=pt[d];if(K[x]<.002||Ko[x]===4)continue;let R=me*l,y=ve*l,i=l;const A=io[x];if(A>=0&&(fo[A]>.15||fo[A]<-.15||rt[A]>.15||rt[A]<-.15)){const S0=fo[A],Nt=rt[A],yt=Math.hypot(S0,Nt);if(yt>.15){const zt=On[x],Ot=W1*S0*2*ct*Math.min(zt,12),Go=Nt*2*ct*zt*zt/Math.max(.5,at[1]-Mo[x]),De=Math.hypot(Ot,Go)||1;R+=Ot/De*yt,y+=Go/De*yt,i=Math.hypot(R,y)}}if(i<.15)continue;s=!0;const U=Math.min(.22,(i-.12)*1.4*Mt)*(i===l?.15:1),G=K[x]*U,Q=Math.abs(R)/(Math.abs(R)+Math.abs(y)+1e-6),m0=x%L0,F0=x/L0|0,O0=R>0?m0+1:m0-1,_=y>0?F0+1:F0-1;let k0=0;if(O0>=0&&O0<Ct){const S0=F0*L0+O0;!(jt[S0]&3)&&!(jt[x]&1&&!1)&&(ze[S0]+=G*Q,k0+=G*Q)}if(_>=0&&_<Dt){const S0=_*L0+m0;jt[S0]&3||(ze[S0]+=G*(1-Q),k0+=G*(1-Q))}ze[x]-=k0,i>.4&&X()<G*120+.004&&le(2,[B0[x],.1,H0[x]],[R*1.2,.3,y*1.2],.3+X()*.4,1+X()*.6,0)}if(s){for(let d=0;d<pt.length;d++){const x=pt[d];ze[x]!==0&&(K[x]=Math.max(0,K[x]+ze[x]))}if(!(++$s%4))for(let d=0;d<pt.length;d++){const x=pt[d],R=x%L0;for(let y=0;y<2;y++){const i=y===0?R+1<Ct?x+1:-1:x+L0<Dt*L0?x+L0:-1;if(i<0||jt[i]&2||(jt[i]|jt[x])&1)continue;const A=K[x]-K[i];if(A>.06||A<-.06){const U=(A>0?A-.06:A+.06)*.25;K[x]-=U,K[i]+=U}}}}}function Js(){for(let l=0;l<oe.length;l++){const s=oe[l],d=io[s];if(d<0||K[s]<.002)continue;const x=fo[d],R=rt[d];if(x<.25&&x>-.25&&R<.25&&R>-.25)continue;const y=Math.hypot(x,R);if(y<.25)continue;const i=wt[s],A=K[s]*Math.min(.5,(y-.2)*(i===de?2.5:i===Ve?.6:1.4)*Mt);K[s]-=A;const U=On[s],G=W1*x*2*ct*Math.min(U,10),Q=R*.5,m0=un(B0[s]+G*.8,H0[s]+Q);if(m0>=0&&!(jt[m0]&2)&&(K[m0]+=A*.7),X()<A*220&&le(2,[B0[s],Mo[s]+.05,H0[s]],[G*1.5,.2+R*2,Q*.5],.2+X()*.35,.9+X()*.8,0),i===de&&y>.9){const F0=Wt.find(O0=>O0.r.id===fn[s]);F0&&F0.cd<=0&&X()<.05&&Pn(F0,1)}}}let _n=!1,i1=0,u1=0,Un=0,zn=0,Ze=null,h1=30;function p1(l,s,d,x,R,y){for(let i=0;i<K0;i++)for(let A=0;A<K0;A++){const U=(A+.5)/K0,G=(i+.5)/K0,Q=(U-l)*(U-l)+(G-s)*(G-s);if(Q>R*R*4)continue;const m0=Math.exp(-Q/(R*R))*y,F0=i*K0+A;fo[F0]+=(d-fo[F0])*m0,rt[F0]+=(x-rt[F0])*m0}}const tr=(l,s,d,x)=>{const R=x[0]-d[0],y=x[1]-d[1],i=R*R+y*y||1e-9,A=t0(((l-d[0])*R+(s-d[1])*y)/i,0,1);return Math.hypot(l-d[0]-R*A,s-d[1]-y*A)},m1=X0.map(l=>{const s=Xo(l.p[0]),d=Xo(l.p[1]);return Object.assign(l,{sa:s,sb:d,zz:Math.min(s[2],d[2])})}).filter(l=>l.zz>.5);function ps(l,s){const d=l,x=1-s;let R=null,y=1e9;for(const i of m1){const A=tr(d,x,i.sa,i.sb),U=t0(.5/i.zz,.018,.05);A<U&&A/U<y&&(y=A/U,R=i)}if(Tt.on&&(Tt.hit("click",.35,{pan:(d-.5)*1.4}),Tt.note(38+Math.floor(X()*4),{dur:.08,wave:"triangle",vel:.25,cutoff:500,pan:(d-.5)*1.4})),!R){for(let i=0;i<8;i++){const A=i/8*Q0;p1(d+Math.cos(A)*.03,x+Math.sin(A)*.03,Math.cos(A)*.9,Math.sin(A)*.9,.04,.6)}return}if(R.kind==="branch"){Pn(R.br,1.2);for(const i of R.br.kids)X()<.7&&Pn(i,1)}else if(R.kind==="roof")hs(R.roof,!0);else{const i=us(R.r.cells,1,!0);Tt.on&&i.tot>.003&&Tt.hit("noise",.15+Math.min(.3,i.tot*3),{cutoff:1100,dur:.3,pan:(d-.5)*1.4})}}const $e=[0,0,0,0];if(Ie==="fox"){const l=J+ot*.5+.7,s=6.3+b0()*2.5+(Pt==="walk"?5:0),d=-(l+J+ot*.5+1),x=11,R=Math.hypot(d,x);$e[0]=l,$e[1]=s,$e[2]=d/R,$e[3]=x/R}vo==="plough"&&b0();const v1=16e3;let Cn=new Float32Array(2048),d1=0,x1=0,M1=0,Ce=0,ae=12345,w1=6+X()*10,b1=20+X()*30,ce=0;const or=[55,52,57,50][Math.floor(X()*4)];function er(l){Cn.length<l&&(Cn=new Float32Array(l));const s=Ht==="sodium"?.006:.0035;for(let d=0;d<l;d++){ae^=ae<<13,ae^=ae>>>17,ae^=ae<<5;const x=(ae>>>0)/4294967296*2-1;d1+=(x-d1)*.03,x1+=(d1-x1)*.05,M1+=(x-M1)*(.04+.2*ce),Ce+=Q0*100/v1,Ce>Q0&&(Ce-=Q0);let R=x1*.9+M1*ce*.5+(Math.sin(Ce)*.7+Math.sin(Ce*2)*.35+Math.sin(Ce*3)*.12)*s;Cn[d]=R}return Cn.subarray(0,l)}const ms=H.cmp,vs=H.flk,Dn=new Float32Array(24),g1=new Float32Array(18);let ko=0;for(let l=0;l<Fe&&ko<6;l++){const s=Xo(Yt[l].hp);s[2]<.5||(Dn.set([s[0],s[1],1,t0(Yt[l].size*.9/s[2],.004,.06)],ko*4),g1.set(z0(A0.lc,.5),ko*3),ko++)}let y1=-1;if(j==="harbour"){const l=Xo([-32,19.2,150]);l[2]>0&&(y1=ko,Dn.set([l[0],l[1],0,.012],ko*4),g1.set([1,.9,.7],ko*3),ko++)}const nr={powder:.85,wet:.95,blizzard:.75}[_0],sr={powder:.35,wet:.5,blizzard:.15}[_0],rr={powder:2.5,wet:1.4,blizzard:3.5}[_0],lr=(_0==="blizzard"?.013:.008)+(Ht==="dusk"?.004:0),fr=J*.5,ar=ot>.5?(J+ot*.55)*((b0()<.5?1:-1)*(Pt==="walk"?0:1)||-1):0,cr=[e0,g0,d0,c0,n0,lo,H.noise];let Qe=0;function A1(l,s,d,x,R,y,i,A){const U=Qe*8;S[U]=l,S[U+1]=s,S[U+2]=d,S[U+3]=x,S[U+4]=R,S[U+5]=y,S[U+6]=i,S[U+7]=A,Qe++}function ds(l){if(f1){f1=!1,Ke=0;for(let i=0;i<$t.length;i++){const A=$t[i],U=A*2,G=K[A];G>Ke&&eo[A]>.2&&(Ke=G),po[U]=G>0?Math.min(255,Math.sqrt(G*1.6667)*255+.5):0,po[U+1]=Math.min(255,Rt[A]*212+.5)}t.bindTexture(t.TEXTURE_2D,lo),t.pixelStorei(t.UNPACK_ALIGNMENT,1),t.texSubImage2D(t.TEXTURE_2D,0,0,0,L0,ie,t.RG,t.UNSIGNED_BYTE,po)}t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,l0,l0),e(),t.disable(t.DEPTH_TEST),t.useProgram(ms.p);const s=ms.u;for(let i=0;i<7;i++)t.activeTexture(t.TEXTURE0+i),t.bindTexture(t.TEXTURE_2D,cr[i]);const d=.035*(_0==="blizzard"?1.25:1)*(.72+.62*fe)*(1+2.2*Ao)*(1-.7*Ye);H.owner!==tt&&(t.uniform1i(s.tC,0),t.uniform1i(s.tS,1),t.uniform1i(s.tI,2),t.uniform1i(s.tR,3),t.uniform1i(s.tV,4),t.uniform1i(s.tA,5),t.uniform1i(s.tN,6),t.uniform3fv(s.uFogC,A0.fog),t.uniform3fv(s.uEye,at),t.uniform3fv(s.uFwd,_t),t.uniform3fv(s.uRt,et),t.uniform3fv(s.uUp,It),t.uniform1f(s.uTan,ct),t.uniform3fv(s.uHC,g1),t.uniform1i(s.uNH,ko),t.uniform4fv(s.uFx,$e),t.uniform4f(s.uSn,.93,.96,1,_0==="blizzard"?.85:0),t.uniform4f(s.uTr,fr,J,I1,ar)),y1>=0&&(Dn[y1*4+2]=Math.pow(Math.max(0,Math.sin(l*1.4)),12)*2.5),t.uniform4fv(s.uH,Dn),t.uniform4f(s.uA,l,d,Math.min(1,Ao*1.2+(_0==="blizzard"?.2:0)),A0.expo),t.uniform4f(s.uB,lr+.02*Ao,kt,l0,Ye*.8),t.uniform4f(s.uAu,vo==="aurora"?1:0,l,0,0);{const i=t0(Math.ceil(Ke/.05)+1,2,6);t.uniform1i(s.uCapN,i),t.uniform1f(s.uCapS,Math.max(.012,Math.min(.05,(Ke+.01)/i)))}t.bindVertexArray(H.vao0),t.drawArrays(t.TRIANGLES,0,3),Qe=0;for(let i=0;i<st;i++){if(re[i]<=0)continue;const A=re[i]/ls[i];e1[i]===2?A1(Vo[i],Ue[i],qo[i],He[i]*(1.6-A*.8),go[i],Oo[i],yo[i],2+Math.min(.999,A*.9)):A1(Vo[i],Ue[i],qo[i],He[i],go[i],Oo[i],yo[i],1.999)}const x=Math.floor(mt*t0(.22+.74*fe+.45*Ao,0,1)*(1-.85*Ye)),R=1+.7*Ao;for(let i=0;i<x;i++)A1(V[i],p0[i],Z[i],R0[i]*R,f0[i],a0[i],i0[i],j0[i]);t.bindBuffer(t.ARRAY_BUFFER,T),t.bufferSubData(t.ARRAY_BUFFER,0,S.subarray(0,Qe*8)),t.enable(t.BLEND),t.blendEquation(t.FUNC_ADD),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.useProgram(vs.p);const y=vs.u;t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,d0),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,H.noise),H.owner!==tt&&(t.uniform1i(y.tI,0),t.uniform1i(y.tN,1),t.uniform1f(y.uBR,kt),t.uniformMatrix4fv(y.uVP,!1,pe),t.uniform3fv(y.uAmb,z0(J0(J0(A0.sky,A0.fog),A0.moon),2)),t.uniform3fv(y.uFogF,z0(A0.fog,4)),t.uniform3fv(y.uEye,at),t.uniform3fv(y.uRt,et),t.uniform4fv(y.uLP,An),t.uniform4fv(y.uLC,kn),t.uniform1i(y.uNL,Fe),H.owner=tt),t.uniform4f(y.uC,l0,ct,l,A0.expo),t.uniform4f(y.uFoc,9,13,nr,sr*.9),t.bindVertexArray(B),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,Qe),t.bindVertexArray(null),t.disable(t.BLEND)}let ir=!1;const lt={t:-(6+b0()*18),dur:6,s:.5,v:.5,dy:0,dir:-sn},ur=(l,s)=>{s=Math.min(s,.25);const d=m.input,x=d.taps();if(d.inside&&d.down){_n||(_n=!0,Un=0,zn=0,i1=d.x,u1=d.y,Ze=x.length?x[x.length-1]:{x:d.x,y:d.y});const _=d.x-i1,k0=d.y-u1,S0=Math.hypot(_,k0);if(zn+=S0,Un+=s,S0>8e-4&&s>0){const Nt=Math.min(3.5,S0/s)/(S0/s);p1(d.x,1-d.y,_/s*Nt*1.6,-k0/s*Nt*1.6,.085,.6),ce=Math.min(1,ce+S0*6)}zn<.03&&Un>.3&&(Ln+=s),i1=d.x,u1=d.y,h1=0}else{if(_n)_n=!1,zn<.03&&Un<.3&&Ze&&ps(Ze.x,Ze.y),Ze=null;else for(const _ of x)ps(_.x,_.y);Ln=0,h1+=s}if(ir=d.inside,Ao+=((Ln>0?1:0)-Ao)*Math.min(1,s*(Ln>0?.9:.35)),h1>12)if(lt.t<0)lt.t+=s,lt.t>=0&&(lt.dur=3.5+b0()*7,lt.s=.3+b0()*.55,lt.v=.32+b0()*.5,lt.dy=(b0()-.5)*.22,lt.dir=b0()<.8?-sn:sn);else{lt.t+=s;const _=lt.t/lt.dur;_>=1?lt.t=-(16+b0()*b0()*60):(p1(Gt(lt.dir>0?-.1:1.1,lt.dir>0?1.1:-.1,_),lt.v+lt.dy*_,lt.dir*lt.s,.05+lt.dy,.12,.15*s*10),ce=Math.max(ce,lt.s*.45*Math.sin(_*Math.PI)))}const R=Math.exp(-s*1.1);q0=0;for(let _=0;_<K0*K0;_++){fo[_]*=R,rt[_]*=R;const k0=Math.abs(fo[_])+Math.abs(rt[_]);k0>q0&&(q0=k0)}ce*=Math.exp(-s*1.5),Nn+=s;let y=0;for(;Nn>=Mt&&y<6;)Nn-=Mt,y++,Zs();y>=6&&(Nn=0);const i=Math.floor(mt*t0(.22+.74*fe+.45*Ao,0,1));js(l);const A=at[0],U=at[1],G=at[2],Q=jo*(_0==="blizzard"?Xe*1.05:.55+.45*Xe),m0=We*(.5+.5*Xe),F0=Math.min(1,s*rr),O0=Math.min(1,s*5);for(let _=0;_<i;_++){const k0=V[_]-A,S0=p0[_]-U,Nt=Z[_]-G,yt=k0*_t[0]+S0*_t[1]+Nt*_t[2];if(yt<.3||yt>ne+3){_e(_,!1);continue}const zt=.5+(k0*et[0]+Nt*et[2])/(yt*ct)*.5,Ot=.5+(k0*It[0]+S0*It[1]+Nt*It[2])/(yt*ct)*.5;if(p0[_]<0||Ot<-.12){_e(_,!0);continue}if(zt<-.15){const Jt=yt*ct*2*1.28;V[_]+=et[0]*Jt,Z[_]+=et[2]*Jt;continue}if(zt>1.15){const Jt=yt*ct*2*1.28;V[_]-=et[0]*Jt,Z[_]-=et[2]*Jt;continue}Ot>1.25&&(a0[_]=-xt[_]);let Go=Q,De=-xt[_],k1=m0;if(zt>0&&zt<1&&Ot>0&&Ot<1){const Jt=((Ot*y0|0)*y0+(zt*y0|0)+(_&3)*53)%(y0*y0);Go+=se[Jt],De+=Oe[Jt],k1+=Oe[(Jt+67)%(y0*y0)]*.7}if(q0>.05&&zt>0&&zt<1&&Ot>0&&Ot<1){const Jt=(Ot*K0|0)*K0+(zt*K0|0),R1=fo[Jt],Bn=rt[Jt];if(R1!==0||Bn!==0){const F1=2*ct*Math.min(yt,9);Go+=(R1*et[0]+Bn*It[0])*F1,De+=Bn*It[1]*F1,k1+=(R1*et[2]+Bn*It[2])*F1}}const E1=q0>.3?O0:F0;f0[_]+=(Go-f0[_])*E1,a0[_]+=(De-a0[_])*E1,i0[_]+=(k1-i0[_])*E1,V[_]+=f0[_]*s,p0[_]+=a0[_]*s,Z[_]+=i0[_]*s}for(let _=0;_<st;_++)if(!(re[_]<=0))if(re[_]-=s,e1[_]===1){Oo[_]-=9.8*s*.8;const k0=Math.exp(-s*.8);if(go[_]*=k0,yo[_]*=k0,Vo[_]+=go[_]*s,Ue[_]+=Oo[_]*s,qo[_]+=yo[_]*s,Ue[_]<=.02){const S0=un(Vo[_],qo[_]);S0>=0&&n1[_]>0&&!(jt[S0]&2)&&(K[S0]+=n1[_]),X()<.5&&le(2,[Vo[_],.05,qo[_]],[go[_]*.2,.25,yo[_]*.2],.15+He[_]*2,.8,0),re[_]=0,Tt.on&&a1<=0&&He[_]>.08&&(Tt.hit("kick",.25,{pan:t0((Xo([Vo[_],0,qo[_]])[0]-.5)*1.6,-1,1)}),Tt.hit("noise",.18,{cutoff:450,dur:.6}),a1=.6)}}else go[_]+=(jo*.3-go[_])*s*.8,Oo[_]+=(-.15-Oo[_])*s*.8,yo[_]+=(We*.3-yo[_])*s*.8,Vo[_]+=go[_]*s,Ue[_]+=Oo[_]*s,qo[_]+=yo[_]*s;if(a1-=s,c1-=s,Tt.on){if(w1-=s,w1<0){const k0=X()<.3?3:1;for(let S0=0;S0<k0;S0++){const Nt=S0*2.4,yt=.09;for(const[zt,Ot,Go]of[[-12,.5,4],[0,1,3.5],[3,.55,3],[7,.4,2.5],[12,.6,2.2],[19,.2,1.4],[24,.15,1]])Tt.note(or+zt,{dur:Go,vel:yt*Ot,wave:"sine",pan:-.2,at:Nt,attack:.004})}w1=28+X()*30}if(b1-=s,b1<0){const k0=X()<.5?-.75:.75,S0=2+Math.floor(X()*2);for(let Nt=0;Nt<S0;Nt++){const yt=Nt*(.22+X()*.1);Tt.note(52+Math.floor(X()*3),{dur:.07,wave:"sawtooth",vel:.05,cutoff:650,pan:k0,at:yt}),Tt.hit("noise",.05,{cutoff:700,dur:.06,pan:k0,at:yt})}b1=40+X()*50}const _=Math.round(Math.min(s,.2)*v1);_>0&&Tt.pcm(er(_),v1,{vel:.55})}ds(l)};return m.dbg&&(m.dbg.get=()=>{let l=0,s=0,d=0,x=0,R=0,y=0;for(const i of bt)for(const A of i.r.cells)l+=K[A],s++;for(let i=0;i<pt.length;i++){const A=pt[i];Ko[A]===1?(d+=K[A],x++,R+=Rt[A]):y++}return{roof:l/Math.max(1,s),street:d/Math.max(1,x),wet:R/Math.max(1,x),cells:$t.length,verts:ge,regions:Zo.length,branches:Wt.length,roofs:bt.length,wins:so.length,knock:m1.length,slides:bt.filter(i=>i.slide).length,shY:Me,NF:mt,park:Re,veh:Io.map(i=>i.kind+":"+i.state+":"+(i.side<0?"L":"R")+i.z.toFixed(0)+(i.flip<0?"<":">")+(i.r||i.state==="left"?"":":NOREGION")),kn:m1.map(i=>[i.kind,((i.sa[0]+i.sb[0])/2).toFixed(2),(1-(i.sa[1]+i.sb[1])/2).toFixed(2),i.zz.toFixed(1)])}}),ds(0),ur};if(H.ok)return Jn();const t1=(H.progs||tn).map(e=>H[e].p);if(t.getExtension("KHR_parallel_shader_compile")&&t1.every(e=>t.getProgramParameter(e,37297)))return Jn();m.linked(t1);let o1=null;return(e,o,n)=>o1?o1(e,o,n):m.linked(t1)?(o1=Jn(),m.setUp&&m.setUp(),o1)(e,o,n):m.WAIT}})}()})(window.PrintsRtReal&&window.PrintsRtReal.drop06||window.__protoMain&&window.Proto);
