// Koi Pond: from /home/fleet/code/worlds-overnight-prints/lab/drop/pieces/183.js (import-lab-drop.mjs), wrapped to get the runtime as Proto, minified
(function(xt){xt&&function(){"use strict";const pt=new WeakMap,ee=Math.PI,z=2*ee,k=(t,e,G)=>t<e?e:t>G?G:t,B0=12,v0=16,Se=v0+3,te=1.3,L=`#version 300 es
// w183 s9e42a
precision highp float;
precision highp int;
precision highp sampler2D;
`,r0=`layout(std140) uniform S { vec4 s[32]; };
layout(std140) uniform D { vec4 d[6]; };
`,U0=L+`out vec2 vUv;
void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); vUv = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`,bt=L+r0+`out vec3 vRay; out vec2 vUv;
void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); vUv = p; vec2 n = p * 2.0 - 1.0;
  vRay = s[5].xyz + s[6].xyz * n.x + s[7].xyz * n.y; gl_Position = vec4(n, 0.0, 1.0); }`,ke=`
vec2 EV(vec3 R) { return (R.xz / (R.y + 0.35) - s[14].xy) * s[14].z + 0.5; }
vec3 ENV(vec4 e) { return e.rgb * e.rgb * s[12].w; }
vec3 FIN(vec3 c) {
  c *= s[7].w;
  c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
  vec2 q = gl_FragCoord.xy / s[5].w - 0.5;
  c *= 1.0 - 0.42 * dot(q, q);
  return pow(clamp(c, 0.0, 1.0), vec3(0.4545));
}
vec4 CL(vec4 a, vec2 p) { return vec4(dot(a.xy, p), 0.0, 0.0, 0.0); }
`,Ye=`vec4 CLIP(vec3 W) { vec4 q = vec4(W, 1.0); return vec4(dot(s[0], q), dot(s[1], q), dot(s[2], q), dot(s[3], q)); }
`,ao=L+r0+`in vec2 vUv; out vec4 o; uniform sampler2D uSim; uniform sampler2D uRock;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy), m = textureSize(uSim, 0) - ivec2(1);
  vec4 c = texelFetch(uSim, p, 0);
  float a = texelFetch(uSim, min(p + ivec2(1, 0), m), 0).r, b = texelFetch(uSim, max(p - ivec2(1, 0), ivec2(0)), 0).r;
  float e = texelFetch(uSim, min(p + ivec2(0, 1), m), 0).r, f = texelFetch(uSim, max(p - ivec2(0, 1), ivec2(0)), 0).r;
  float sum4 = a + b + e + f, lap = 0.25 * sum4 - c.r, bih = 20.0 * c.r - 8.0 * sum4;
  for (int i = 0; i < int(s[17].w); i++) { // the far ring of the 13-point biharmonic: gives short ripples their lead
    ivec2 q = i < 4 ? ivec2(i == 0 ? 2 : i == 1 ? -2 : 0, i == 2 ? 2 : i == 3 ? -2 : 0) : ivec2(i == 4 || i == 6 ? 1 : -1, i < 6 ? 1 : -1);
    bih += texelFetch(uSim, clamp(p + q, ivec2(0), m), 0).r * (i < 4 ? 1.0 : 2.0);
  }
  float v = (c.g + s[15].x * lap - s[15].y * bih * 0.0625) * s[15].z;
  float h = c.r + v;
  float k = 1.0 - textureLod(uRock, vUv, 0.0).a;
  vec2 q = abs(vUv - 0.5) * 2.0;
  float ed = 1.0 - 0.14 * smoothstep(0.86, 1.0, max(q.x, q.y));
  o = vec4(h * k * ed, v * k * ed, 0.0, 1.0);
}`,ro=L+r0+`layout(location=0) in vec4 iA; out vec2 vQ; out float vA; out float vB;
void main() { vec2 q = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1)) * 2.0 - 1.0; vQ = q * 2.2; vA = iA.w; vB = iA.w * d[3].w;
  vec2 P = iA.xy + q * 2.2 * iA.z; gl_Position = vec4(P * s[6].w * 2.0, 0.0, 1.0); }`,so=L+`in vec2 vQ; in float vA; in float vB; out vec4 o;
void main() { float r = dot(vQ, vQ), g = (1.0 - r * 0.55) * exp(-r); o = vec4(vA * g, vB * g, 0.0, 0.0); }`,no=L+r0+`in vec2 vUv; out vec4 o; uniform sampler2D uSim; uniform sampler2D uN;
void main() {
  float e = s[16].w;
  vec2 g = vec2(texture(uSim, vUv + vec2(e, 0.0)).r - texture(uSim, vUv - vec2(e, 0.0)).r,
                texture(uSim, vUv + vec2(0.0, e)).r - texture(uSim, vUv - vec2(0.0, e)).r) / (2.0 * s[8].w);
  vec2 P = (vUv - 0.5) / s[6].w;
  float gust = d[2].z * (0.25 + 1.5 * texture(uN, P * 0.05 + d[2].xy).r);
  vec2 w = vec2(0.0);
  for (int i = 0; i < int(s[14].w); i++) { vec4 q = s[19 + i]; w += q.xy * q.z * cos(dot(q.xy, P) - q.w * d[0].x); }
  g += w * gust;
  o = vec4((g - s[16].x) / s[15].w, 0.0, 0.0);
}`,io=L+r0+`layout(location=0) in vec4 iA; layout(location=1) in vec4 iB; out vec2 vL; out vec3 vD; flat out vec2 vC;
void main() { vec2 q = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1)) * 2.0 - 1.0;
  float r = iB.x, cs = cos(iA.w), sn = sin(iA.w), cell = iB.z;
  vL = q * 1.3; vD = vec3(cs, sn, r); vC = vec2(mod(cell, 4.0), floor(cell / 4.0)); vec2 l = q * 1.3 * r; vec2 P = iA.xz + vec2(cs * l.x - sn * l.y, sn * l.x + cs * l.y);
  gl_Position = iA.y > 0.008 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(P * s[6].w * 2.0, 0.0, 1.0); }`,co=L+r0+`in vec2 vL; in vec3 vD; flat in vec2 vC; out vec4 o; uniform sampler2D uAtlas;
float A(vec2 l) { vec2 c = clamp(l, vec2(-0.98), vec2(0.98)); return textureLod(uAtlas, (vC + c * 0.5 + 0.5) * 0.25, 2.6).a * step(max(abs(l.x), abs(l.y)), 1.0); }
void main() { float e = 0.03, a = A(vL), ax = A(vL + vec2(e, 0.0)), ay = A(vL + vec2(0.0, e));
  vec2 gr = vec2(ax - a, ay - a) / (e * vD.z), w = vec2(vD.x * gr.x - vD.y * gr.y, vD.y * gr.x + vD.x * gr.y);
  float gm = length(w), sd = gm > 1e-3 ? dot(w / gm, normalize(s[10].xz + vec2(1e-4))) : 0.0;
  o = vec4(-w * 0.0013, 0.0, a * 0.08 + min(gm * 0.0045, 0.3) * sd); }`,lo=L+r0+`layout(location=0) in vec2 aG; uniform sampler2D uSurf; out vec2 vOld; out vec2 vNew;
void main() { vec2 g = textureLod(uSurf, aG, 0.0).xy * s[15].w + s[16].x, P = (aG - 0.5) / s[6].w, Q = P + g * s[16].y;
  vOld = P; vNew = Q; gl_Position = vec4(Q * s[6].w * 2.0, 0.0, 1.0); }`,fo=L+`in vec2 vOld; in vec2 vNew; out vec4 o;
void main() { vec2 a = dFdx(vOld), b = dFdy(vOld), c = dFdx(vNew), e = dFdy(vNew);
  float A = abs(a.x * b.y - a.y * b.x), B = abs(c.x * e.y - c.y * e.x);
  o = vec4(vec3(min(A / max(B, 1e-9), 6.0) * 0.22), 1.0); }`,At=r0+Ye+`layout(location=0) in vec4 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aUV;
uniform sampler2D uF;
out vec3 vW; out vec3 vNr; out vec3 vT; out vec2 vUV; out vec2 vLc; flat out vec4 vI;
uniform float uAbove;
void main() {
  int f = gl_InstanceID;
  vec4 i0 = texelFetch(uF, ivec2(${v0}, f), 0), i1 = texelFetch(uF, ivec2(${v0+1}, f), 0), i2 = texelFetch(uF, ivec2(${v0+2}, f), 0);
  float L = i0.x, kind = aP.w, u = aP.x;
  float x = clamp(u, 0.0, 1.0) * ${(v0-1).toFixed(1)}, fl = min(floor(x), ${(v0-2).toFixed(1)}), a = x - fl; int i = int(fl);
  vec3 p0 = texelFetch(uF, ivec2(max(i - 1, 0), f), 0).xyz, p1 = texelFetch(uF, ivec2(i, f), 0).xyz;
  vec3 p2 = texelFetch(uF, ivec2(i + 1, f), 0).xyz, p3 = texelFetch(uF, ivec2(min(i + 2, ${v0-1}), f), 0).xyz;
  vec3 m1 = (p2 - p0) * 0.5, m2 = (p3 - p1) * 0.5; float a2 = a * a, a3 = a2 * a;
  vec3 p = (2.0 * a3 - 3.0 * a2 + 1.0) * p1 + (a3 - 2.0 * a2 + a) * m1 + (-2.0 * a3 + 3.0 * a2) * p2 + (a3 - a2) * m2;
  vec3 T = normalize((6.0 * a2 - 6.0 * a) * p1 + (3.0 * a2 - 4.0 * a + 1.0) * m1 + (-6.0 * a2 + 6.0 * a) * p2 + (3.0 * a2 - 2.0 * a) * m2);
  vec3 R = normalize(cross(vec3(0.0, 1.0, 0.0), T)), Up = cross(T, R);
  float cr = cos(i0.w * (1.0 - u * 0.5)), sr = sin(i0.w * (1.0 - u * 0.5)); vec3 R2 = R * cr + Up * sr; Up = Up * cr - R * sr; R = R2;
  // the body wave: an S that travels tailward and grows along the fish
  float amp = i1.y * L, ph = i1.x - 5.6 * u, A = amp * (0.004 + 0.085 * u * u * u + 0.012 * u), sw = sin(ph), cw = cos(ph);
  p += R * A * sw;
  T = normalize(T + R * ((amp * (0.255 * u * u + 0.012)) * sw - A * 5.6 * cw) / L);
  vec3 W = p, Nr = Up; vec2 uv = aUV; vec2 lc = aP.yz;
  if (kind < 0.5) { // body
    float mo = smoothstep(0.07, 0.0, u) * i0.z;
    float lat = aP.y * i0.y * (1.0 + mo * 0.9), up = aP.z + mo * 0.004;
    W = p + L * (R * lat + Up * up);
    Nr = R * aN.x + Up * aN.y + T * aN.z;
    lc = vec2(lat, up);
  } else if (kind < 1.5) { // paired fins: a fan that folds back at speed and sculls when slow
    float sd = aN.z, sz = aP.y * i2.x, sp = i1.z, sc = aN.x;
    float phi = mix(1.2, 0.5, sp) + (aUV.y - 0.5) * 1.05 + 0.14 * sin(i2.z + u * 9.0) * sp;
    vec3 dir = R * sd * cos(phi) + T * sin(phi);
    float dr = -0.25 * sc * sc + sin(i2.z * 1.1 - sc * 3.0 + sd) * sc * 0.14 * (0.3 + sp);
    W = p + L * (R * sd * aP.z * i0.y - Up * 0.045 + (dir + Up * dr) * sc * sz);
    Nr = normalize(Up - R * sd * dr * 0.9 + T * 0.1);
  } else if (kind < 2.5) { // dorsal: a soft sail leaning with the wave
    float h = aP.y * aN.y * i2.x, lean = 0.55 * cos(ph + 0.8) + i0.w * 0.6;
    W = p + L * (Up * (aP.z + h) + R * h * lean);
    Nr = normalize(R * (-1.0) + Up * 0.5);
  } else if (kind < 3.5) { // tail: a soft fan carried off the end of the spine, lagging behind the wave
    float sv = aN.x, tv = aN.y, tl = i2.y;
    vec3 side = normalize(R * 0.86 + Up * 0.5);
    float lag = sin(ph - sv * 2.6) * amp * (0.12 + 0.06 * sv) * (1.0 + 0.9 * (tl - 1.0)) * sv + sin(ph - 1.0 - sv * 3.4 + tv * 1.6) * 0.02 * tl * sv * L;
    W = p + L * (T * sv * tl * 0.2 * (1.0 + 0.12 * abs(tv)) + side * tv * (0.012 + sv * 0.092) * tl) + R * lag;
    Nr = normalize(Up * 0.86 - R * 0.5 + R * cos(ph - sv * 2.6) * 0.4);
  } else { // barbels
    float sv = aN.x, sd = aN.y;
    W = p + L * (R * sd * (aP.y + sv * aP.z + aUV.y * 0.0042) + T * sv * sv * aP.z * 0.5 - Up * (0.012 + sv * 0.012)) + R * sin(i2.z * 1.6 + sv * 4.0 + sd) * sv * 0.004 * L;
    Nr = Up;
  }
  vW = W; vNr = Nr; vT = T; vUV = uv; vLc = lc; vI = vec4(float(f), L, i0.z, kind);
`,Rt=L+At+`
  vec3 Q = vec3(W.x, W.y < 0.0 ? W.y * 0.75 : W.y, W.z);
  gl_Position = (uAbove > 0.5 && i1.w < 0.5) ? vec4(2.0, 2.0, 2.0, 1.0) : CLIP(Q);
}`,uo=L+At+`
  vec2 xz = W.xz - s[10].xz / s[10].y * 1.25 * (s[4].w + W.y); // set off down-sun, clear of the fish
  gl_Position = vec4(xz * s[6].w * 2.0, 0.0, 1.0);
}`,vo=L+r0+`in vec3 vW; in vec3 vNr; flat in vec4 vI; out vec4 o;
void main() { float kk = smoothstep(0.1, 0.65, abs(normalize(vNr).y)), dp = clamp(-vW.y / s[4].w, 0.0, 1.0);
  o = vec4(vec3(kk * mix(0.55 + 0.45 * dp, 1.0, s[11].w) * (vI.w > 0.5 ? 0.4 : 1.0)), 1.0); }`,yt=r0+ke+`in vec3 vW; in vec3 vNr; in vec3 vT; in vec2 vUV; in vec2 vLc; flat in vec4 vI;
uniform sampler2D uPat; uniform sampler2D uScale; uniform sampler2D uCau; uniform sampler2D uEnv; uniform float uAbove;
out vec4 o;
`,Et=`
float GOB(vec2 P) { return 1.0 - s[10].w * smoothstep(0.12, 0.55, textureLod(uEnv, P * 0.3 + 0.5 + d[0].zw, 3.0).a); }
vec3 UNDER(vec3 c) { float dist = max(-vW.y, 0.0) * 1.3; vec3 tr = exp(-s[8].rgb * dist); return c * tr + s[9].rgb * (1.0 - tr); }
`,mo=L+yt+Et+`
void main() {
  vec3 N = normalize(vNr), T = normalize(vT), B = normalize(cross(N, T));
  float u = vUV.x, v = vUV.y, L = vI.y;
  float latA = abs(vLc.x), gill = u - (0.178 + 5.5 * latA * latA);
  float sm = smoothstep(0.0, 0.018, gill) * (1.0 - smoothstep(0.93, 1.0, u));
  vec4 sc = texture(uScale, vec2(u * 38.0, v * 42.0) * 0.25);
  vec2 off = sc.xy * 2.0 - 1.0;
  vec2 puv = vec2(u, v) - off * vec2(1.0 / 38.0, 1.0 / 42.0) * sm;
  vec4 pat = texture(uPat, vec2(clamp(puv.x, 0.004, 0.98), (vI.x + clamp(puv.y, 0.01, 0.99)) / ${B0}.0));
  vec3 alb = pat.rgb;
  float ridge = smoothstep(0.45, 0.98, normalize(vNr).y), nm = smoothstep(0.7, 0.3, pat.a);
  float redn = clamp((alb.r - alb.g) * 2.2 - 0.2, 0.0, 1.0) * nm;
  alb = mix(alb, alb * vec3(0.92, 0.6, 0.52), redn * ridge * 0.75);
  alb = mix(alb, mix(alb, vec3(dot(alb, vec3(0.3, 0.55, 0.15))), 0.3) * 1.06, redn * (1.0 - ridge) * 0.7);
  vec2 ss = vec2(off.x * 0.72 + 0.28 + (sc.b - 0.5) * 0.34, off.y * 0.75 + (fract(sc.b * 7.3) - 0.5) * 0.24) * sm;
  vec3 Ns = normalize(N + T * ss.x * 0.85 + B * ss.y * 0.85);
  // pockets between the scales: stronger on metallic fish, where the net reads
  alb *= mix(1.0, mix(0.6, 0.4, pat.a) + mix(0.4, 0.6, pat.a) * sc.a, sm);
  // the head: bony plates, a gill line, nostrils, an eye
  float lat = latA, up = vLc.y;
  // the gill cover's arc: a dark crease with a lit edge on the head side
  float gl1 = smoothstep(0.012, 0.0, abs(gill));
  alb *= 1.0 - 0.34 * gl1;
  Ns = normalize(Ns + T * gl1 * 0.6 * sign(gill));
  float wet = 0.0;
  if (gill < 0.02) {
    float brow = smoothstep(0.014, 0.0, abs(lat - (0.018 + u * 0.2))) * smoothstep(0.03, 0.06, u);
    alb *= 1.0 - 0.2 * brow;
    Ns = normalize(Ns + B * sign(vLc.x) * brow * 0.34);
    float nos = smoothstep(0.0055, 0.0032, length(vec2(u - 0.037, lat - 0.019)));
    alb *= 1.0 - 0.8 * nos;
    Ns = normalize(Ns + T * sin(u * 70.0) * 0.03);
    alb *= 1.0 - 0.3 * smoothstep(0.024, 0.01, length(vec3(u - 0.086, lat - 0.047, up - 0.047)));
    wet = 0.5;
  }
  // the lip and the mouth
  float lip = smoothstep(0.03, 0.006, u);
  alb = mix(alb, vec3(0.8, 0.56, 0.44) * (0.5 + 0.5 * alb), lip * 0.72);
  float mouth = u < 0.0 ? 1.0 : 0.0;
  alb *= 1.0 - mouth * 0.97;
  // lighting: soft sky from above, sun through the moving light
  vec3 V_ = normalize(s[4].xyz - vW);
  vec2 cuv = vW.xz * s[6].w + 0.5;
  float ca = texture(uCau, cuv).r / 0.22;
  float gb = GOB(vW.xz);
  float ndl = max(dot(Ns, s[10].xyz), 0.0);
  vec3 amb = s[12].rgb * (0.16 + 0.84 * max(Ns.y, 0.0) * max(Ns.y, 0.0)) * mix(1.0, 0.7 + 0.3 * ca, s[11].w * 0.5);
  vec3 dif = s[11].rgb * ndl * (0.3 + 0.7 * gb) * mix(1.0, 0.3 + ca * 0.9, s[11].w);
  vec3 col = alb * (amb + dif) * (0.66 + 0.34 * smoothstep(0.0, 0.7, N.y));
  // each scale is a small mirror, tilted its own way: rows catch the sky, a few flash
  vec3 Rf = reflect(-V_, Ns);
  vec4 e = textureLod(uEnv, EV(Rf), 3.0);
  float fr = min(0.03 + 0.97 * pow(1.0 - max(dot(Ns, V_), 0.0), 5.0), 0.2);
  vec3 ec = ENV(e);
  float pearl = mix(0.05, 0.42, pat.a);
  col += ec * alb * pearl * (0.2 + 0.6 * sm * smoothstep(0.35, 0.95, sc.b));
  col += ec * fr * (0.45 + wet);
  vec3 H = normalize(V_ + s[10].xyz);
  float ns = max(dot(normalize(Ns + (T * (sc.b - 0.5) + B * (fract(sc.b * 7.3) - 0.5)) * 0.2 * sm), H), 0.0);
  col += s[11].rgb * gb * (pow(ns, 90.0) * (0.25 + 0.75 * pat.a) * (0.5 + ca) + pow(ns, 700.0) * 2.5 * sm * sc.b);
  // the eye sits in its socket: gold ring, black pupil, a small hard reflection of the sky
  vec3 eQ = vec3(u - 0.086, lat - 0.047, up - 0.047);
  float er = length(eQ);
  if (er < 0.016) {
    float rim = smoothstep(0.0128, 0.0106, er), pu = smoothstep(0.0072, 0.0058, er);
    vec3 eye = mix(vec3(0.34, 0.22, 0.07) * (0.75 + 0.25 * sin(atan(eQ.x, eQ.y) * 14.0)), vec3(0.002), pu);
    eye *= 0.2 + amb + dif;
    eye += smoothstep(0.003, 0.0016, length(eQ.xy - vec2(-0.0025, 0.002))) * 0.65;
    col = mix(col * 0.5, eye, rim);
  }
  col *= 1.0 - mouth * 0.96;
  float rl = smoothstep(0.25, 0.97, N.y);
  col = mix(col, mix(col * 0.4 + s[9].rgb * 0.5, col * 1.1, rl), mix(1.0, 0.35, pat.a));
  if (uAbove > 0.5) {
    if (vW.y < 0.002) discard;
    col += alb * s[12].rgb * 0.16;
    col *= 0.62 + 0.38 * smoothstep(0.002, 0.012, vW.y);
    col += ec * 0.06 + s[11].rgb * pow(max(dot(Ns, normalize(V_ + s[13].xyz)), 0.0), 120.0) * 1.2;
    o = vec4(FIN(col), 1.0);
    return;
  }
  o = vec4(sqrt(max(UNDER(col), vec3(0.0))), clamp(-vW.y / s[4].w, 0.0, 1.0));
}`,ho=L+yt+Et+`
void main() {
  float sv = vUV.x, tv = vUV.y, kind = vI.w;
  if (kind > 3.5) {
    vec3 c = vec3(0.62, 0.44, 0.34) * (s[12].rgb + s[11].rgb * 0.6);
    o = vec4(sqrt(UNDER(c)), 0.9 * (1.0 - sv * 0.2));
    return;
  }
  vec3 tint = texture(uPat, vec2(0.992, (vI.x + 0.5) / ${B0}.0)).rgb;
  vec3 root = texture(uPat, vec2(0.992, (vI.x + 0.1) / ${B0}.0)).rgb;
  float rn = kind < 1.5 ? 11.0 : kind < 2.5 ? 20.0 : 15.0;
  float ang = kind < 2.5 ? tv : tv * 0.5 + 0.5;
  // bony rays that fork halfway out, a clear membrane between them, an edge scalloped from ray to ray
  float rp = ang * rn * TAU_C + sin(sv * 6.0) * 0.4;
  float fw = fwidth(rp) + 1e-4;
  float ray = mix(mix(smoothstep(0.5, 0.96, 0.5 + 0.5 * cos(rp)), 0.24, smoothstep(1.2, 2.6, fw)),
                  mix(smoothstep(0.5, 0.96, 0.5 + 0.5 * cos(rp * 2.0)), 0.24, smoothstep(0.4, 1.0, fw)), smoothstep(0.4, 0.62, sv));
  if (kind > 2.5) root = mix(root, texture(uPat, vec2(0.95, (vI.x + 0.5) / ${B0}.0)).rgb, 0.55);
  vec3 alb = mix(root, tint, smoothstep(0.08, 0.6, sv)) * mix(0.62, 0.9, ray);
  float al = mix(0.58, 0.9, ray) * (1.0 - sv * sv * 0.3) * smoothstep(0.0, 0.035, 1.0 - sv - 0.05 * (1.0 - ray));
  if (kind > 2.5) al *= smoothstep(1.0, 0.92, abs(tv));
  vec3 N = normalize(vNr);
  vec2 cuv = vW.xz * s[6].w + 0.5;
  float ca = texture(uCau, cuv).r / 0.22, gb = GOB(vW.xz);
  vec3 lit = s[12].rgb * (0.65 + 0.35 * abs(N.y)) * mix(1.0, 0.7 + 0.3 * ca, s[11].w * 0.5) + s[11].rgb * (0.4 + 0.6 * abs(dot(N, s[10].xyz))) * gb * mix(1.0, ca, s[11].w);
  vec3 col = alb * lit;
  col += ENV(textureLod(uEnv, EV(reflect(vec3(0.0, -1.0, 0.0), normalize(N + vec3(ray - 0.5) * 0.3))), 3.0)) * 0.02 * ray;
  o = vec4(sqrt(max(UNDER(col), vec3(0.0))), al);
}`.replace("TAU_C","6.2831853"),xo=L+r0+`in vec3 vRay; out vec4 o; uniform sampler2D uBot; uniform sampler2D uCau; uniform sampler2D uSurf; uniform sampler2D uShadow; uniform sampler2D uEnv;
void main() {
  float t = (-s[4].w * 0.75 - s[4].y) / vRay.y; vec3 P = s[4].xyz + vRay * t;
  vec2 uv = P.xz * s[6].w + 0.5;
  vec4 b = texture(uBot, uv);
  vec2 g = texture(uSurf, uv).xy * s[15].w + s[16].x;
  float dp = b.a * s[4].w;
  float ca = texture(uCau, uv).r / 0.22;
  float sh = min(texture(uShadow, uv + g * 0.02).r * s[16].z, 0.95);
  float gb = 1.0 - s[10].w * smoothstep(0.12, 0.55, textureLod(uEnv, P.xz * 0.3 + 0.5 + d[0].zw, 3.0).a);
  vec3 lit = s[12].rgb * mix(1.0, 0.62 + 0.38 * ca, s[11].w * 0.8) * (1.0 - sh * 0.8) + s[11].rgb * gb * (1.0 - sh) * max(s[10].y, 0.0) * mix(1.0, ca, s[11].w);
  vec3 tr = exp(-s[8].rgb * dp * 1.6);
  vec3 c = b.rgb * b.rgb * lit * tr + s[9].rgb * (1.0 - tr);
  o = vec4(sqrt(c), b.a);
}`,po=L+r0+ke+`in vec3 vRay; out vec4 o;
uniform sampler2D uLay; uniform sampler2D uSurf; uniform sampler2D uEnv; uniform sampler2D uRock; uniform sampler2D uTile; uniform sampler2D uRing; uniform sampler2D uN;
const vec2 TP[4] = vec2[4](vec2(0.7, 0.3), vec2(-0.3, 0.7), vec2(-0.7, -0.3), vec2(0.3, -0.7));
void main() {
  vec3 Rd = normalize(vRay);
  float t = -s[4].y / vRay.y; vec3 P = s[4].xyz + vRay * t;
  vec2 uv = P.xz * s[6].w + 0.5;
  vec4 sf = texture(uSurf, uv);
  vec2 g = sf.xy * s[15].w + s[16].x;
  vec2 mi = texture(uTile, P.xz * 1.6 + d[1].xy).rg + texture(uTile, P.xz * 2.9 + d[1].zw).rg - 1.0;
  // rain: rings from a baked field of drop sites, each with its own moment
  float rain = d[0].y;
  vec2 rg = vec2(0.0);
  for (int i = 0; i < int(d[3].z); i++) {
    float fi = float(i), sc = 2.2 + fi * 1.7;
    vec4 r = texture(uRing, P.xz * sc * 0.5 + vec2(fi * 0.37, fi * 0.61));
    float tt = fract(d[0].x * (0.62 + fi * 0.13) + r.a * 7.0), rad = tt * 0.9, dist = r.b;
    float on = step(fract(r.a * 13.7), rain * (1.0 - fi * 0.12));
    float en = on * exp(-tt * 3.4) * smoothstep(0.3, 0.0, abs(dist - rad)) * smoothstep(1.0, 0.72, dist);
    rg += (r.rg * 2.0 - 1.0) * sin((dist - rad) * 21.0) * en * (0.13 - fi * 0.025);
  }
  vec2 gt = g + mi * 0.022 + rg;
  vec3 n = normalize(vec3(-gt.x, 1.0, -gt.y));
  // what's below, bent by the surface in proportion to how deep it lies
  vec2 sv = gl_FragCoord.xy / s[5].w, bend = vec2(g.x + mi.x * 0.016 + rg.x * 0.12, -(g.y + mi.y * 0.016 + rg.y * 0.12));
  bend *= s[18].w / (1.0 + length(bend) * 2.6);
  float d0 = textureLod(uLay, sv, 0.0).a;
  vec2 q = sv + bend * (d0 * s[4].w + 0.05);
  vec4 c1 = texture(uLay, q);
  float dp = c1.a;
  q = sv + bend * (dp * s[4].w + 0.05);
  c1 = texture(uLay, q);
  dp = c1.a;
  vec3 cc = c1.rgb * c1.rgb;
  float br = 0.0007 + 0.0036 * dp * dp + 0.0009 * rain;
  for (int i = 0; i < int(d[3].y); i++) { vec3 v = texture(uLay, q + TP[i] * br).rgb; cc += v * v; }
  cc /= 1.0 + d[3].y;
  // what's above, off the moving mirror
  vec2 gm = g * 0.42 + mi * 0.009 + rg * 1.1;
  vec3 Rf = reflect(Rd, normalize(vec3(-gm.x, 1.0, -gm.y)));
  float c = max(-dot(Rd, n), 0.0), F = s[9].w + (1.0 - s[9].w) * pow(1.0 - c, 5.0);
  vec2 ee = EV(Rf);
  vec3 sky = ENV(textureLod(uEnv, ee, 2.4));
  if (s[18].z > 0.0) {
    vec2 lq = (EV(reflect(Rd, normalize(vec3(-g.x * 0.3, 1.0, -g.y * 0.3)))) - s[18].xy) * 30.0;
    float ll = dot(lq, lq);
    // a paper globe seen in the water: soft-edged, hot at the heart, a few faint ribs
    float rl = length(lq * vec2(1.0, 0.86)), rib = 0.9 + 0.1 * cos(lq.y * 8.0);
    float globe = exp(-rl * rl * 1.7) * rib;
    sky += vec3(3.0, 1.15, 0.26) * s[18].z * (exp(-ll * 0.16) * 0.28 + globe * 2.1);
  }
  // the banks and stones lie in the mirror too
  float rkm = textureLod(uRock, uv + Rf.xz * 0.11, 3.5).a;
  sky = mix(sky, s[12].rgb * vec3(0.17, 0.19, 0.16), rkm);
  float glint = pow(max(dot(normalize(n + vec3(mi.x, 0.0, mi.y) * 0.22), normalize(s[13].xyz - Rd)), 0.0), 2600.0) * s[13].w;
  // each ring's near wall tips toward the sky and shows it far brighter than the flat water does
  F += rain * (min(dot(rg, rg) * 4.5, 0.3) + max(dot(rg, vec2(-0.5, -0.86)), 0.0) * 1.3);
  F = min(F + rain * 0.03, 0.6);
  vec3 col = mix(cc, sky, F) * (1.0 - sf.a * 0.55);
  col += s[11].rgb * glint * 2.4;
  vec4 rk = texture(uRock, uv);
  col = mix(col, rk.rgb * rk.rgb * 1.5, rk.a);
  col = FIN(col);
  float gr = texture(uN, gl_FragCoord.xy / 256.0 + d[1].xz * 11.0).r - 0.5;
  o = vec4(col + gr * 0.016, 1.0);
}`,bo=L+r0+Ye+`layout(location=0) in vec4 iA; layout(location=1) in vec4 iB; layout(location=2) in vec4 iC; layout(location=3) in vec2 aQ;
out vec3 vW; out vec3 vN; out vec2 vUv; out vec2 vL; flat out vec4 vK; flat out vec2 vC;
void main() {
  vec2 l = aQ * 2.0 - 1.0; vC = iA.xz;
  float cu = iB.y, sd = iB.w;
  float ax = 0.7 + 0.5 * fract(sd * 7.1), az = 0.8 + 0.6 * fract(sd * 3.3), tw = (fract(sd * 11.3) - 0.5) * 1.4;
  float y0 = cu * (ax * l.x * l.x + az * l.y * l.y + tw * l.x * l.y + 0.35 * (fract(sd * 5.7) - 0.5) * l.y);
  vec3 nl = normalize(vec3(-cu * (2.0 * ax * l.x + tw * l.y), 1.0 / iB.x * 0.04 + 0.04, -cu * (2.0 * az * l.y + tw * l.x)));
  float cs = cos(iA.w), sn = sin(iA.w), r = iB.x;
  vec3 q = vec3(l.x * r, y0 * r, l.y * r);
  // in the air it tumbles
  float ca = cos(iC.x), sa = sin(iC.x), cb = cos(iC.y), sb = sin(iC.y);
  q = vec3(q.x * ca - q.y * sa, q.x * sa + q.y * ca, q.z); q = vec3(q.x, q.y * cb - q.z * sb, q.y * sb + q.z * cb);
  nl = vec3(nl.x * ca - nl.y * sa, nl.x * sa + nl.y * ca, nl.z); nl = vec3(nl.x, nl.y * cb - nl.z * sb, nl.y * sb + nl.z * cb);
  vec3 W = iA.xyz + vec3(cs * q.x - sn * q.z, q.y, sn * q.x + cs * q.z) + vec3(0.0, 0.0015, 0.0);
  vec3 N = vec3(cs * nl.x - sn * nl.z, nl.y, sn * nl.x + cs * nl.z);
  float cell = iB.z;
  vUv = (vec2(mod(cell, 4.0), floor(cell / 4.0)) + aQ) * 0.25;
  vW = W; vN = N; vL = l; vK = vec4(iB.xy, cell, sd);
  gl_Position = CLIP(W);
}`,Ao=L+r0+ke+`in vec3 vW; in vec3 vN; in vec2 vUv; in vec2 vL; flat in vec4 vK; flat in vec2 vC; out vec4 o; uniform sampler2D uAtlas; uniform sampler2D uEnv; uniform float uAlpha;
void main() {
  vec4 a = texture(uAtlas, vUv);
  if (a.a < 0.03) discard;
  float rr = length(vL), an = atan(vL.y, vL.x), kk = vK.z;
  // pleats: a maple folds along its veins; pads are flat with a faint radial
  float pl = kk < 3.5 || kk > 9.5 ? 7.0 : kk > 5.5 && kk < 6.5 ? 18.0 : 3.0;
  bool mp = kk < 3.5 || kk > 9.5;
  vec3 N = normalize(vN + vec3(-sin(an), 0.0, cos(an)) * sin(an * pl + 1.6) * (mp ? 0.5 : kk > 5.5 && kk < 6.5 ? 0.012 : 0.05) * rr);
  if (N.y < 0.0) N = -N;
  vec3 V_ = normalize(s[4].xyz - vW);
  float gb = 1.0 - s[10].w * 0.75 * smoothstep(0.12, 0.55, textureLod(uEnv, vW.xz * 0.3 + 0.5 + d[0].zw, 3.0).a);
  vec3 lit = s[12].rgb * (0.16 + 0.84 * N.y * N.y) * 1.08 + s[11].rgb * gb * max(dot(N, s[13].xyz), 0.0) * 1.22;
  // where it touches the water it's soaked and darker; where it curls up it's lit through
  float low = smoothstep(0.0, 0.016, vW.y);
  vec3 col = a.rgb * lit * mix(0.72, 1.0, low) + a.rgb * s[12].rgb * 0.24 * low * rr;
  // the rim: lit where it faces the sun, shaded on the side away, never a line all round
  float ed = 1.0 - smoothstep(0.35, 0.95, textureLod(uAtlas, vUv, 2.0).a);
  float sside = dot(normalize(vW.xz - vC + vec2(1e-5)), normalize(s[13].xz + vec2(1e-4)));
  col *= 1.0 + ed * (sside > 0.0 ? 0.3 * sside * gb : 0.4 * sside);
  vec3 Rf = reflect(-V_, N);
  float fr = 0.03 + 0.97 * pow(1.0 - max(dot(N, V_), 0.0), 5.0);
  col += ENV(textureLod(uEnv, EV(Rf), 2.2)) * (fr * 1.4 + (kk > 5.5 && kk < 6.5 ? 0.04 : 0.012));
  o = vec4(FIN(col), clamp(a.a * 1.8 - 0.05, 0.0, 1.0) * uAlpha);
}`,Ro=L+r0+`layout(location=0) in vec4 iA; layout(location=1) in vec4 iB; layout(location=3) in vec2 aQ; out vec2 vUv;
void main() { vec2 l = (aQ * 2.0 - 1.0) * iB.x; float cs = cos(iA.w), sn = sin(iA.w), cell = iB.z;
  vec2 xz = iA.xz + vec2(cs * l.x - sn * l.y, sn * l.x + cs * l.y) - s[10].xz / s[10].y * 1.25 * (s[4].w + iA.y);
  vUv = (vec2(mod(cell, 4.0), floor(cell / 4.0)) + aQ) * 0.25;
  gl_Position = vec4(xz * s[6].w * 2.0, 0.0, 1.0); }`,yo=L+`in vec2 vUv; out vec4 o; uniform sampler2D uAtlas; uniform float uSt;
void main() { o = vec4(vec3(textureLod(uAtlas, vUv, 1.5).a * uSt), 1.0); }`,Eo=L+r0+Ye+`layout(location=0) in vec4 aP; layout(location=1) in vec2 aK; out vec2 vK; out vec3 vW;
void main() { vec4 c = CLIP(aP.xyz); gl_Position = c; vK = aK; vW = aP.xyz; gl_PointSize = max(aP.w * s[5].w * 2.0 / (c.w * length(s[6].xyz)) , 1.5); }`,Fo=L+r0+ke+`in vec2 vK; in vec3 vW; out vec4 o;
void main() { vec2 p = gl_PointCoord * 2.0 - 1.0; float r = dot(p, p); if (r > 1.0) discard;
  float a; vec3 c; float k = vK.x;
  vec3 N = vec3(p.x, sqrt(1.0 - r), -p.y);
  if (k < 0.5) { // a pellet: a matte, slightly speckled ball
    float l = 0.5 + 0.5 * dot(N, normalize(vec3(-0.3, 0.8, 0.4)));
    c = vec3(0.17, 0.095, 0.04) * (s[12].rgb + s[11].rgb * 0.7) * (0.35 + 0.95 * l) + s[12].rgb * pow(max(N.z * 0.5 + N.y * 0.8, 0.0), 24.0) * 0.5;
    c *= 1.0 - 0.4 * smoothstep(0.5, 0.95, r);
    a = (1.0 - smoothstep(0.8, 1.0, r)) * vK.y;
  } else if (k < 1.5) { // a thrown droplet: bright rim, sky inside
    c = s[12].rgb * 1.6 + s[11].rgb * pow(max(N.y, 0.0), 8.0);
    a = (1.0 - smoothstep(0.3, 1.0, r)) * vK.y;
  } else { // snow, out of focus when close
    c = vec3(1.0) * (s[12].rgb * 1.5);
    a = (1.0 - smoothstep(0.0, 1.0, r)) * (1.0 - smoothstep(0.0, 1.0, r)) * vK.y;
  }
  o = vec4(FIN(c), a); }`,To=L+`in vec2 vUv; out vec4 o; uniform vec4 uW[24]; uniform int uC;
void main() { vec2 p = vUv * 6.2831853, g = vec2(0.0); float h = 0.0;
  for (int i = 0; i < uC; i++) { vec4 w = uW[i]; float a = dot(w.xy, p) + w.w; g += w.xy * w.z * cos(a); h += w.z * sin(a); }
  o = vec4(g * 0.5 + 0.5, h * 0.5 + 0.5, 1.0); }`,No=L+`in vec2 vUv; out vec4 o; uniform sampler2D uN; uniform vec4 uP; uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform vec3 uT2;
uniform int uFb;
float fbm(vec2 p) { float a = 0.5, r = 0.0; for (int i = 0; i < uFb; i++) { r += a * texture(uN, p).r; p = p * 2.03 + 0.37; a *= 0.5; } return r / (1.0 - a * 1.0); }
void main() {
  float u = vUv.x, v = vUv.y, kind = uP.x; vec2 sd = uP.yz;
  if (u > 0.985) { o = vec4(v < 0.3 ? uC : uT2, 1.0); return; } // fin colour swatch
  float dors = 1.0 - abs(v - 0.5) * 2.0; // 1 on the back, 0 on the belly
  float nA = fbm(vec2(u * 0.021, abs(v - 0.5) * 0.019 + v * 0.002) + sd);
  float nB = fbm(vec2(u * 0.016, v * 0.012) + sd.yx * 1.7);
  float nC = fbm(vec2(u * 0.05, v * 0.04) + sd * 2.3);
  vec3 c = uA; float metal = 0.25;
  float fade = smoothstep(0.1, 0.5, dors);
  if (kind < 0.5) { // kohaku: a white body, stepped red patches over the back and a cap on the head
    float th = 0.5 + (1.0 - fade) * 0.2;
    float fA = nA + 0.085 * sin(u * 15.0 + sd.x * 19.0);
    float fB = fbm(vec2((u + 0.012) * 0.021, abs(v - 0.5) * 0.019 + v * 0.002) + sd) + 0.085 * sin((u + 0.012) * 15.0 + sd.x * 19.0);
    float red = smoothstep(th, th + mix(0.012, 0.06, smoothstep(0.0, -0.006, fB - fA)), fA);
    float cap = smoothstep(0.05, 0.075, u) * (1.0 - smoothstep(0.16, 0.2, u)) * smoothstep(0.42, 0.72, dors + (nC - 0.5) * 0.5);
    red = max(red * smoothstep(0.17, 0.235, u) * (1.0 - smoothstep(0.84, 0.95, u + (nC - 0.5) * 0.1)), cap);
    c = mix(uA * (0.92 + 0.14 * nC), uB * (0.8 + 0.45 * nB), red);
  } else if (kind < 1.5) { // ogon: one metallic colour, deeper along the back
    c = mix(uB, uA, smoothstep(0.1, 0.8, 1.0 - dors + (nB - 0.5) * 0.5));
    metal = 1.0;
  } else if (kind < 2.5) { // showa: sumi wraps in bands, hi rides on top, white between
    float sumi = smoothstep(0.46, 0.53, nB + 0.09 * sin(u * 16.0 + v * 4.0 + sd.y * 7.0) + 0.1 * (1.0 - smoothstep(0.0, 0.35, u)));
    float red = smoothstep(0.49, 0.5, nA + 0.06 * sin(u * 13.0 + sd.x * 17.0)) * fade;
    c = mix(uA * 0.95, uB * (0.8 + 0.4 * nC), red);
    c = mix(c, uC * (0.9 + 0.3 * nC), sumi * (1.0 - red * 0.72));
    c *= 1.0 - 0.18 * smoothstep(0.9, 1.0, u);
  } else { // asagi: blue-grey net on the back, warm red low on the flank and cheek
    float low = 1.0 - smoothstep(0.18, 0.42, dors + (nC - 0.5) * 0.2);
    float cheek = (1.0 - smoothstep(0.1, 0.22, u)) * (1.0 - smoothstep(0.35, 0.7, dors));
    c = mix(uA * (0.85 + 0.3 * nC), uB * (0.85 + 0.3 * nB), max(low, cheek));
    metal = 0.55;
  }
  if (u < 0.05) c = mix(c, vec3(0.75, 0.62, 0.5), 0.45 * (1.0 - u / 0.05));
  c = mix(vec3(0.72, 0.7, 0.64), c, smoothstep(0.0, 0.12, dors));
  o = vec4(c, metal);
}`,wo=L+`in vec2 vUv; out vec4 o; uniform sampler2D uN; uniform vec4 uK; uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform int uLobes;
void main() {
  vec2 p = vUv * 2.0 - 1.0; float k = uK.x, sd = uK.y;
  float nz = texture(uN, vUv * 0.02 + sd).r, nf = texture(uN, vUv * 0.05 + sd * 1.3).g;
  float a = 0.0, vein = 1.0, tip = 0.0;
  if (k < 0.5) { // a Japanese maple: seven deep narrow serrated lobes on a small palm
    vec2 q = p + vec2(0.0, 0.3);
    for (int i = 0; i < uLobes; i++) {
      float fi = float(i) - float(uLobes - 1) * 0.5, an = fi * (0.74 + uK.w) + (nz - 0.5) * 0.06;
      vec2 dr = vec2(sin(an), cos(an));
      float Lb = (1.22 - 0.1 * abs(fi) - 0.05 * fi * fi) * (0.9 + 0.1 * uK.z) * (0.86 + 0.24 * fract(sin(fi * 12.9898 + sd * 78.233) * 43758.5453));
      float along = dot(q, dr), ac = dot(q, vec2(dr.y, -dr.x)), st = along / Lb;
      if (st > 0.0 && st < 1.0) {
        float wd = Lb * 0.2 * pow(st, 0.42) * pow(1.0 - st, 0.72) * 2.0;
        float ser = 0.012 * sin(st * 48.0 + fi) + 0.007 * sin(st * 89.0);
        float d = wd + ser * step(0.2, st) - abs(ac);
        a = max(a, smoothstep(-0.008, 0.008, d));
        vein = min(vein, smoothstep(0.0, 0.018, abs(ac)));
        tip = max(tip, st * smoothstep(-0.01, 0.01, d));
      }
    }
    float palm = 0.2 - length(q * vec2(1.0, 1.15));
    a = max(a, smoothstep(-0.01, 0.01, palm));
    vec2 st2 = p - vec2(0.0, -0.62);
    a = max(a, smoothstep(0.02, 0.008, abs(st2.x + st2.y * st2.y * 0.2)) * smoothstep(0.32, 0.3, abs(st2.y)));
    vec3 c = mix(uB, uA, smoothstep(0.1, 0.62, tip + (nz - 0.5) * 0.45));
    c = mix(c, uC, smoothstep(0.62, 0.95, tip + (nf - 0.5) * 0.3));
    // veins run pale and yellow from the stalk toward each tip
    c = mix(c, uB * 1.3 + vec3(0.05, 0.04, 0.0), (1.0 - vein) * (1.0 - 0.7 * tip) * 0.6);
    c *= 0.9 + (nf - 0.5) * 0.24;
    c = mix(c, vec3(0.1, 0.055, 0.025), 0.55 * smoothstep(0.76, 0.9, texture(uN, vUv * 0.05 + sd * 2.0).b));
    o = vec4(c, a);
  } else if (k < 1.5) { // a blossom petal: a notched oval, deeper at the base
    vec2 q = p * vec2(1.25, 1.0);
    float notch = 0.14 * smoothstep(0.2, 0.0, abs(q.x)) * smoothstep(0.1, 0.9, q.y);
    float d = 0.86 - length(q * vec2(1.0, 1.0 + 0.2 * q.y)) - notch;
    a = smoothstep(-0.015, 0.015, d);
    vec3 c = mix(uB, uA, smoothstep(-0.7, 0.2, p.y + (nz - 0.5) * 0.3));
    c *= 0.94 + 0.08 * sin(atan(p.x, p.y + 1.1) * 60.0);
    o = vec4(c, a);
  } else if (k < 2.5) { // a lily pad: an uneven disc, a notch, faint branching veins, a thin dull lip
    float r = length(p), an = atan(p.x, p.y + 0.001);
    float rim = 0.93 + (nz - 0.5) * 0.09 + 0.012 * sin(an * 7.0 + sd * 20.0);
    float notch = smoothstep(0.022, 0.0, abs(an) - 0.05 - 0.05 * r);
    a = smoothstep(rim, rim - 0.018, r) * (1.0 - notch);
    float vn = smoothstep(0.93, 1.0, cos(an * 15.0 + sin(r * 9.0 + an * 3.0) * 0.3)) * smoothstep(0.08, 0.3, r);
    vec3 c = mix(uA, uB, smoothstep(0.32, 0.68, nf * 0.6 + nz * 0.4));
    c *= 1.0 + vn * 0.12 - 0.12 * (1.0 - r);
    c *= 0.78 + 0.44 * texture(uN, vUv * 0.14 + sd).g;
    c = mix(c, uC, smoothstep(rim - 0.05, rim - 0.015, r) * 0.45);
    o = vec4(c, a);
  } else { // a lily petal, long and pointed
    vec2 q = p * vec2(2.0, 1.0);
    float d = 1.0 - (abs(q.x) + q.y * q.y * 0.9);
    a = smoothstep(-0.03, 0.03, d);
    vec3 c = mix(uB, uA, smoothstep(-0.5, 0.95, p.y));
    c *= 0.86 + 0.14 * cos(p.x * 34.0);
    o = vec4(c, a);
  }
}`,_o=L+`in vec2 vUv; out vec4 o; uniform sampler2D uN; uniform vec3 uA; uniform vec3 uB; uniform vec4 uP; uniform int uFb;
float fbm(vec2 p) { float a = 0.5, r = 0.0; for (int i = 0; i < uFb; i++) { r += a * texture(uN, p).r; p = p * 2.03 + 0.37; a *= 0.5; } return r; }
void main() {
  float f = fbm(vUv * 0.07 + uP.xy), f2 = fbm(vUv * 0.16 + uP.yx + 0.3);
  vec3 c = mix(uA, uB, smoothstep(uP.z, uP.w, f + (f2 - 0.5) * 0.4));
  o = vec4(sqrt(c), 0.0);
}`,Mo=L+`layout(location=0) in vec4 iA; layout(location=1) in vec2 iB; out vec2 vQ; out vec4 vS; out vec2 vR;
void main() { float t = float(gl_VertexID & 1), sd = float((gl_VertexID >> 1) & 1) * 2.0 - 1.0;
  vec2 a = iA.xy, b = iA.zw, dv = b - a; float l = max(length(dv), 1e-4); vec2 d = dv / l, nr = vec2(-d.y, d.x);
  float R = max(iB.x, iB.y) * 1.5 + 0.004;
  vec2 q = mix(a - d * R, b + d * R, t) + nr * sd * R;
  vQ = q; vS = iA; vR = iB;
  gl_Position = vec4(q * 2.0 - 1.0, 0.0, 1.0); }`,Bo=L+`in vec2 vQ; in vec4 vS; in vec2 vR; out vec4 o; uniform vec3 uA;
void main() { vec2 a = vS.xy, b = vS.zw, ba = b - a, pa = vQ - a; float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0.0, 1.0);
  float r = mix(vR.x, vR.y, h), d = length(pa - ba * h) - r;
  float al = 1.0 - smoothstep(-0.0012, 0.0012 + r * 0.3, d);
  o = vec4(uA, al); }`,Uo=L+`layout(location=0) in vec4 iA; layout(location=1) in vec2 iB; layout(location=3) in vec2 aQ; out vec2 vUv; out float vB;
void main() { vec2 l = (aQ * 2.0 - 1.0) * iA.w; float cs = cos(iA.z), sn = sin(iA.z), cell = iB.x;
  vec2 P = iA.xy + vec2(cs * l.x - sn * l.y, sn * l.x + cs * l.y);
  vUv = (vec2(mod(cell, 4.0), floor(cell / 4.0)) + aQ) * 0.25; vB = iB.y;
  gl_Position = vec4(P * 2.0 - 1.0, 0.0, 1.0); }`,zo=L+`in vec2 vUv; in float vB; out vec4 o; uniform sampler2D uAtlas; uniform vec3 uA;
void main() { vec4 a = texture(uAtlas, vUv); o = vec4(sqrt(a.rgb * uA * vB), a.a * 0.92); }`,De=`float fbm(vec2 p) { float a = 0.5, r = 0.0; for (int i = 0; i < uFb; i++) { r += a * texture(uN, p).r; p = p * 2.03 + 0.37; a *= 0.5; } return r; }
`,Lo=L+`in vec2 vUv; out vec4 o; uniform sampler2D uN; uniform vec4 uP; uniform int uFb;
`+De+`void main() {
  float f = fbm(vUv * 0.5 + uP.yz), f2 = fbm(vUv * 1.3 + uP.zy);
  if (uP.x < 0.5) { // silt and grit
    vec3 c = mix(vec3(0.16, 0.13, 0.09), vec3(0.27, 0.23, 0.16), f);
    c *= 0.85 + 0.3 * f2;
    o = vec4(sqrt(c) + (texture(uN, gl_FragCoord.xy / 256.0).g - 0.5) / 255.0, 1.0);
  } else { // pond liner: black rubber in slack folds, silt in the troughs
    float f3 = fbm(vUv * 0.18 + uP.yz + 0.2);
    float fold = abs(fract(f3 * 3.0 + f * 0.25) - 0.5) * 2.0, ridge = smoothstep(0.15, 0.0, fold);
    vec3 c = vec3(0.03, 0.032, 0.034) * (0.75 + 0.5 * f) + vec3(0.075, 0.08, 0.085) * ridge;
    c = mix(c, vec3(0.13, 0.11, 0.08) * (0.7 + 0.6 * f2), smoothstep(0.52, 0.72, f + (1.0 - fold) * 0.18) * 0.32);
    o = vec4(sqrt(c) + (texture(uN, gl_FragCoord.xy / 256.0).g - 0.5) / 255.0, 1.0);
  }
}`,Po=L+`in vec2 vUv; out vec4 o; uniform sampler2D uN; uniform vec4 uP; uniform vec3 uQ; uniform int uK; uniform int uFb;
`+De+`void main() {
  vec2 p = (vUv - 0.5) * ${(2*te).toFixed(2)} * uP.x + uP.yz;
  p += (texture(uN, p * 0.011).rg - 0.5) * 0.26;
  vec2 ip = floor(p), fp = p - ip, rel = vec2(0.0), id = vec2(0.0); float f1 = 9.0, f2 = 9.0;
  for (int i = 0; i < uK; i++) {
    vec2 g = vec2(float(i % 3) - 1.0, float(i / 3) - 1.0);
    vec4 h = textureLod(uN, (ip + g + 0.5) / 256.0, 0.0);
    float an = h.b * 6.2831853, cs = cos(an), sn = sin(an), sq = 1.0 + h.a * 0.65;
    vec2 r = g + h.rg - fp; vec2 rr = vec2(cs * r.x - sn * r.y, (sn * r.x + cs * r.y) * sq);
    float dd = length(rr);
    if (dd < f1) { f2 = f1; f1 = dd; id = ip + g; rel = r; } else if (dd < f2) f2 = dd;
  }
  vec4 hs = textureLod(uN, (id + 0.5) / 256.0 * 1.73, 0.0);
  float edge = f2 - f1;
  float present = step(hs.a, uP.w);
  float dome = smoothstep(0.0, 0.6, edge);
  // river stones come in families: slate, ochre, rust, quartz; speckled and veined
  float pk = hs.r;
  vec3 c = pk < 0.4 ? vec3(0.1, 0.11, 0.115) : pk < 0.68 ? vec3(0.16, 0.135, 0.095) : pk < 0.88 ? vec3(0.17, 0.105, 0.07) : vec3(0.3, 0.28, 0.25);
  c *= 0.55 + 0.75 * hs.g;
  float spk = texture(uN, p * 0.17).b, grain = fbm(p * 0.06 + hs.xy);
  c *= 0.76 + 0.5 * grain;
  c *= 1.0 - 0.25 * smoothstep(0.62, 0.8, spk);
  float vn = smoothstep(0.03, 0.0, abs(fract(dot(rel, vec2(hs.g - 0.5, hs.r - 0.5)) * 7.0 + grain) - 0.5));
  c = mix(c, vec3(0.5, 0.48, 0.42), vn * step(hs.b, 0.3) * 0.5);
  vec3 N = normalize(vec3(rel * (1.0 - dome * 0.45) * 1.5, 0.62));
  c *= 0.25 + 0.95 * max(dot(N, normalize(vec3(-0.3, 0.45, 0.8))), 0.0);
  c *= uQ;
  // a skin of silt on top; a dark contact shadow around each stone
  float al = present * smoothstep(0.0, 0.09, edge);
  c = mix(c * 0.28, c, smoothstep(0.02, 0.2, edge));
  o = vec4(sqrt(max(c, vec3(0.0))) + (texture(uN, gl_FragCoord.xy / 256.0).g - 0.5) / 255.0, al);
}`,go=L+r0+`in vec2 vUv; out vec4 o; uniform sampler2D uN;
void main() { vec2 P = (vUv - 0.5) / s[6].w;
  float rd = s[17].z - length(P - s[17].xy) + (texture(uN, P * 0.031 + 0.3).r - 0.5) * 0.25;
  o = vec4(0.0, 0.0, 0.0, 0.22 + 0.78 * smoothstep(0.0, 0.5, rd)); }`,So=L+r0+`in vec2 vUv; out vec4 o; uniform sampler2D uN; uniform int uK; uniform int uFb;
`+De+`void main() {
  vec2 P = (vUv - 0.5) / s[6].w;
  float rd = s[17].z - length(P - s[17].xy) + (texture(uN, P * 0.031 + 0.3).r - 0.5) * 0.25;
  vec2 p = P * 2.3 + vec2(11.3, 7.9);
  p += (texture(uN, p * 0.009).rg - 0.5) * 0.35;
  vec2 ip = floor(p), fp = p - ip, id = vec2(0.0); float f1 = 9.0, f2 = 9.0;
  for (int i = 0; i < uK; i++) {
    vec2 g = vec2(float(i % 3) - 1.0, float(i / 3) - 1.0);
    vec4 h = textureLod(uN, (ip + g + 0.5) / 256.0, 0.0);
    vec2 r = g + h.rg - fp; float dd = length(r);
    if (dd < f1) { f2 = f1; f1 = dd; id = ip + g; } else if (dd < f2) f2 = dd;
  }
  vec4 hs = textureLod(uN, (id + 0.5) / 256.0 * 1.31, 0.0);
  float e = f2 - f1;
  float dome = sqrt(smoothstep(0.0, 0.62, e) * smoothstep(1.05, 0.4, f1));
  float f = fbm(P * 0.09 + 0.2), f3 = fbm(P * 0.42 + hs.xy);
  // boulders of their own heights, split by cracks, on a bank that climbs away from the water
  float H = -rd * 0.8 - 0.06 + dome * (0.1 + 0.15 * hs.g) * smoothstep(0.34, -0.12, rd) + (f - 0.5) * 0.06 + (f3 - 0.5) * 0.012;
  H -= 0.02 * smoothstep(0.05, 0.0, e);
  H = clamp(H * 0.5 + 0.3, 0.0, 0.9999);
  float h1 = floor(H * 255.0) / 255.0;
  o = vec4(h1, (H - h1) * 255.0, fract(hs.b + hs.r * 3.0), 1.0);
}`,ko=L+r0+`in vec2 vUv; out vec4 o; uniform sampler2D uN; uniform sampler2D uH; uniform int uK; uniform int uFb; uniform vec4 uP;
`+De+`float G(ivec2 p) { vec4 t = texelFetch(uH, p, 0); return (t.r + t.g / 255.0 - 0.3) * 2.0; }
void main() {
  ivec2 q = ivec2(gl_FragCoord.xy); vec2 P = (vUv - 0.5) / s[6].w; float ts = uP.x;
  float h = G(q), g0 = 0.0, g1 = 0.0, ao = 0.0;
  for (int i = 0; i < uK; i++) {
    float an = float(i) * 0.7854, cs = cos(an), sn = sin(an);
    float rr = i % 2 == 0 ? 2.0 : 9.0;
    float g = G(q + ivec2(vec2(cs, sn) * rr));
    if (i % 2 == 0) { g0 += g * cs; g1 += g * sn; }
    ao += max(g - h, 0.0);
  }
  vec2 gr = vec2(g0, g1) / (2.0 * 2.0 * ts);
  float f = fbm(P * 0.2 + 0.1), f2 = fbm(P * 0.9), sp = texture(uN, P * 0.9).g, sp2 = texture(uN, P * 2.3).b;
  gr += (vec2(texture(uN, P * 0.12).r, texture(uN, P * 0.12 + 0.37).r) - 0.5) * 0.5;
  gr += (vec2(texture(uN, P * 1.1).r, texture(uN, P * 1.1 + 0.4).r) - 0.5) * 0.09;
  vec3 N = normalize(vec3(-gr.x * 2.0, 1.0, -gr.y * 2.0));
  // a granite boulder: dry and paler on top with rosettes of lichen, a fine grain, no blotches
  float occ = 1.0 / (1.0 + ao * 2.6);
  float top = smoothstep(0.8, 0.97, N.y) * smoothstep(0.03, 0.1, h) * occ;
  vec3 al = mix(vec3(0.085, 0.08, 0.07), vec3(0.15, 0.142, 0.128), smoothstep(0.25, 0.8, f + (f2 - 0.5) * 0.25));
  al *= (0.93 + 0.14 * sp) * (1.0 + 0.4 * top);
  al = mix(al, vec3(0.28, 0.27, 0.24), smoothstep(0.86, 0.94, sp2) * 0.18);
  al = mix(al, vec3(0.33, 0.35, 0.29), smoothstep(0.6, 0.7, fbm(P * 0.9 + 1.7)) * (0.15 + 0.4 * top));
  // moss as soft cushions in the crevices and on the damp shaded side, not dots
  float mossN = fbm(P * 0.3 + 3.1) + (N.y - 0.8) * 0.25 - h * 0.8 + (1.0 - occ) * 0.15;
  float moss = smoothstep(0.44, 0.62, mossN) * smoothstep(0.015, 0.07, h);
  vec3 mc = mix(vec3(0.024, 0.04, 0.012), vec3(0.075, 0.105, 0.03), f2) * (0.9 + 0.2 * sp);
  al = mix(al, mc, moss);
  // the waterline: soaked dark for a span, a line of algae right at the wet edge
  float wetl = 1.0 - smoothstep(0.0, 0.075, h + (f2 - 0.5) * 0.03);
  al = mix(al, al * 0.36, wetl * (1.0 - moss * 0.6));
  if (uP.y > 0.5) { // snow on what faces up
    float sn2 = smoothstep(0.86, 0.97, N.y + (f - 0.5) * 0.25) * smoothstep(0.012, 0.05, h);
    al = mix(al, vec3(0.8, 0.84, 0.88), sn2);
  }
  vec3 V_ = normalize(s[4].xyz - vec3(P.x, max(h, 0.0), P.y));
  vec3 lit = s[12].rgb * (0.3 + 0.7 * N.y) * occ * 1.06 + s[11].rgb * max(dot(N, s[13].xyz), 0.0) * (0.45 + 0.55 * occ);
  vec3 c = al * lit;
  vec3 Rf = reflect(-V_, N);
  float fr = 0.04 + 0.96 * pow(1.0 - max(dot(N, V_), 0.0), 5.0);
  float gloss = (1.0 - moss * 0.9) * (0.2 + 0.8 * wetl);
  c += s[12].rgb * 1.1 * fr * gloss * occ * max(Rf.y, 0.0) * (0.7 + 2.5 * pow(max(dot(Rf, normalize(s[13].xyz + vec3(0.0, 0.3, 0.0))), 0.0), 14.0));
  c += (s[12].rgb * 0.08 + s[11].rgb * 0.1) * smoothstep(0.004, 0.0, abs(h - 0.008)) * (1.0 - moss) * max(dot(normalize(N.xz + vec2(1e-4)), normalize(s[13].xz + vec2(1e-4))), 0.0);
  c *= mix(vec3(0.8, 0.92, 0.62), vec3(1.0), occ);
  c = min(c / 1.5, vec3(1.0));
  float ra = smoothstep(0.0, 0.0065, h);
  o = vec4(sqrt(c), ra);
}`;function Do(t){const e={sim:[U0,ao],splat:[ro,so],surf:[U0,no],dim:[io,co],cau:[lo,fo],fsh:[uo,vo],body:[Rt,mo],fin:[Rt,ho],bot:[bt,xo],comp:[bt,po],leaf:[bo,Ao],lsh:[Ro,yo],pt:[Eo,Fo],micro:[U0,To],pat:[U0,No],atlas:[U0,wo],sky:[U0,_o],branch:[Mo,Bo],eleaf:[Uo,zo],bed:[U0,Lo],stones:[U0,Po],depth:[U0,go],rkh:[U0,So],rk:[U0,ko]},G=!!(t.getExtension("EXT_color_buffer_float")||t.getExtension("EXT_color_buffer_half_float")),A=t.getExtension("EXT_texture_filter_anisotropic"),C=new Map,O={},T0=(l,u)=>{let p=C.get(u);return p||(p=t.createShader(l),t.shaderSource(p,u),t.compileShader(p),C.set(u,p)),p};for(const l in e){const u=t.createProgram();t.attachShader(u,T0(t.VERTEX_SHADER,e[l][0])),t.attachShader(u,T0(t.FRAGMENT_SHADER,e[l][1])),t.linkProgram(u),O[l]=u}t.flush();const O0=(l,u,p,x,v,d,m)=>{const f=t.createTexture();return t.bindTexture(t.TEXTURE_2D,f),t.texImage2D(t.TEXTURE_2D,0,p,l,u,0,x,v,null),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,d),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,d===t.NEAREST?t.NEAREST:t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,m||t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,m||t.CLAMP_TO_EDGE),f},n=l=>{const u=t.createFramebuffer();return t.bindFramebuffer(t.FRAMEBUFFER,u),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,l,0),u},V0=(l,u,p,x)=>{const v=t.createTexture();return t.bindTexture(t.TEXTURE_2D,v),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,l,l,0,t.RGBA,t.UNSIGNED_BYTE,u),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,x?t.LINEAR_MIPMAP_LINEAR:t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,p),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,p),x&&t.generateMipmap(t.TEXTURE_2D),v};let B=183183;const h0=()=>{B=B+1831565813|0;let l=Math.imul(B^B>>>15,1|B);return l=l+Math.imul(l^l>>>7,61|l)^l,(l^l>>>14)>>>0},Qe=new Uint8Array(256*256*4);{const l=new Uint32Array(Qe.buffer);for(let u=0;u<l.length;u++)l[u]=h0()}const oe=V0(256,Qe,t.REPEAT,!1),z0=128,L0=z0/4,$=new Uint8Array(z0*z0*4),Ie=new Float32Array(16);for(let l=0;l<16;l++)Ie[l]=(h0()&1023)/1023;for(let l=0;l<z0;l++)for(let u=0;u<z0;u++){const p=u/L0,x=l/L0;let v=!1,d=0,m=0,f=1,R=0;for(let V=Math.floor(p)-2;V<=Math.floor(p)+1&&!v;V++)for(let X=Math.floor(x)-1;X<=Math.floor(x)+2&&!v;X++){const n0=V+(X&1)*.5,u0=p-n0,q0=x-X,_0=Math.hypot(u0*.92,q0);_0<.86&&(v=!0,d=u0,m=q0,f=_0/.86,R=Ie[(V%4+4)%4+(X%4+4)%4*4])}const g=(u+l*z0)*4;$[g]=k(127.5+d*127.5,0,255),$[g+1]=k(127.5+m*127.5,0,255),$[g+2]=R*255,$[g+3]=k((1-Math.pow(f,5))*255,0,255)}const _e=V0(z0,$,t.REPEAT,!0);t.bindTexture(t.TEXTURE_2D,_e),A&&t.texParameterf(t.TEXTURE_2D,A.TEXTURE_MAX_ANISOTROPY_EXT,4);const y0=256,f0=14,A0=new Uint8Array(y0*y0*4),ae=new Float32Array(f0*f0),re=new Float32Array(f0*f0),se=new Uint8Array(f0*f0);for(let l=0;l<f0*f0;l++)ae[l]=(h0()&1023)/1023,re[l]=(h0()&1023)/1023,se[l]=h0()&255;for(let l=0;l<y0;l++)for(let u=0;u<y0;u++){const p=u/y0*f0,x=l/y0*f0,v=Math.floor(p),d=Math.floor(x);let m=9,f=0,R=0,g=0;for(let n0=-1;n0<=1;n0++)for(let u0=-1;u0<=1;u0++){const q0=(v+u0+f0)%f0,_0=(d+n0+f0)%f0,i=q0+_0*f0,D=v+u0+ae[i]-p,q=d+n0+re[i]-x,t0=D*D+q*q;t0<m&&(m=t0,f=D,R=q,g=se[i])}const V=Math.sqrt(m)||1,X=(u+l*y0)*4;A0[X]=k(127.5-f/V*127,0,255),A0[X+1]=k(127.5-R/V*127,0,255),A0[X+2]=k(V*255,0,255),A0[X+3]=g}const ve=V0(y0,A0,t.REPEAT,!1),P0=t.createVertexArray(),ne=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,ne);const m0=8,ie=new Float32Array((m0+1)*(m0+1)*2),J=new Uint16Array(m0*m0*6);{let l=0,u=0;for(let p=0;p<=m0;p++)for(let x=0;x<=m0;x++)ie[l++]=x/m0,ie[l++]=p/m0;for(let p=0;p<m0;p++)for(let x=0;x<m0;x++){const v=x+p*(m0+1),d=v+1,m=v+m0+1,f=m+1;J[u++]=v,J[u++]=d,J[u++]=m,J[u++]=d,J[u++]=f,J[u++]=m}}t.bufferData(t.ARRAY_BUFFER,ie,t.STATIC_DRAW);const G0=t.createBuffer();t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,G0),t.bufferData(t.ELEMENT_ARRAY_BUFFER,J,t.STATIC_DRAW);const Y=[],s0=[],K=[],g0=[[0,.013,.011],[.008,.026,.022],[.02,.036,.034],[.05,.05,.054],[.09,.066,.072],[.16,.086,.094],[.26,.103,.112],[.36,.11,.118],[.48,.104,.112],[.62,.086,.094],[.76,.06,.068],[.88,.034,.042],[1,.014,.02]],S0=(l,u)=>{for(let p=1;p<g0.length;p++)if(l<=g0[p][0]){const x=g0[p-1],v=g0[p];let d=(l-x[0])/(v[0]-x[0]);return d=d*d*(3-2*d)*.35+d*.65,x[u]+(v[u]-x[u])*d}return g0[g0.length-1][u]},k0=(l,u,p,x,v,d,m,f,R)=>(Y.push(l,u,p,x,v,d,m,f,R),Y.length/9-1),Y0=44,D0=22,me=0,Ft=l=>{const u=l/Y0;return u<.3?.14*Math.pow(u/.3,1.8):.14+.86*(u-.3)/.7};for(let l=0;l<=Y0;l++){const u=Ft(l),p=S0(u,1),x=S0(u,2),v=(S0(Math.min(u+.01,1),1)-S0(Math.max(u-.01,0),1))/.02;for(let d=0;d<=D0;d++){const m=(d/D0-.5)*z,f=Math.sin(m),R=Math.cos(m),g=R>=0?x*Math.pow(R,.9):x*.86*R,V=p*Math.sign(f)*Math.pow(Math.abs(f),.88),X=f/Math.max(p,.001),n0=R/Math.max(x,.001),u0=Math.hypot(X,n0),q0=-v*1.1,_0=Math.hypot(X/u0,n0/u0,q0);k0(u,V,g,0,X/u0/_0,n0/u0/_0,q0/_0,u,d/D0)}}for(let l=0;l<=D0;l++){const u=(l/D0-.5)*z,p=Math.sin(u),x=Math.cos(u);k0(.016,.003*p,.003*x,0,0,0,1,-.05,l/D0)}for(let l=0;l<=Y0;l++)for(let u=0;u<D0;u++){const p=me+(l===Y0?Y0+1:l)*(D0+1)+u,x=p+1,v=me+(l===Y0?0:l+1)*(D0+1)+u,d=v+1;if(l===Y0){s0.push(p,x,v,x,d,v);continue}s0.push(p,x,v,x,d,v)}const ce=(l,u,p,x)=>{const m=Y.length/9;for(let f=0;f<=7;f++)for(let R=0;R<=10;R++){const g=f/7,V=R/10,X=(1-.62*Math.pow(2*V-1,2))*(1-.18*V);k0(l,u,p*S0(l,1),1,g*X,0,x,g,V)}for(let f=0;f<7;f++)for(let R=0;R<10;R++){const g=m+f*11+R,V=g+1,X=g+10+1,n0=X+1;K.push(g,V,X,V,n0,X)}};ce(.235,.2,.82,1),ce(.235,.2,.82,-1),ce(.56,.12,.6,1),ce(.56,.12,.6,-1),ce(.74,.075,.3,1),ce(.74,.075,.3,-1);{const u=Y.length/9;for(let p=0;p<=18;p++)for(let x=0;x<=2;x++){const v=p/18,d=.36+v*.36,m=x/2,f=.068*Math.pow(Math.sin(Math.min(v*3.5,ee/2)),.8)*(1-v*.72);k0(d,f,S0(d,2)*.98,2,v,m,0,m,v)}for(let p=0;p<18;p++)for(let x=0;x<2;x++){const v=u+p*3+x,d=v+1,m=v+3,f=m+1;K.push(v,d,m,d,f,m)}}{const p=Y.length/9;for(let x=0;x<=8;x++)for(let v=0;v<=10;v++){const d=x/8,m=v/10*2-1,f=1-.34*(1-Math.abs(m))*(1-Math.abs(m))*1.2;k0(1,0,0,3,d*f,m,0,d*f,m)}for(let x=0;x<8;x++)for(let v=0;v<10;v++){const d=p+x*11+v,m=d+1,f=d+10+1,R=f+1;K.push(d,m,f,m,R,f)}}const he=(l,u,p,x)=>{const d=Y.length/9;for(let m=0;m<=5;m++)for(let f=0;f<=1;f++)k0(l,u,p,4,m/5,x,0,m/5,f*(1-m/5));for(let m=0;m<5;m++){const f=d+m*2,R=f+1,g=f+2,V=g+1;K.push(f,R,g,R,V,g)}};he(.008,.015,.082,1),he(.008,.015,.082,-1),he(.02,.028,.044,1),he(.02,.028,.044,-1);const Ce=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,Ce),t.bufferData(t.ARRAY_BUFFER,new Float32Array(Y),t.STATIC_DRAW);const $0=t.createBuffer(),Me=new Uint16Array(s0.length+K.length);Me.set(s0,0),Me.set(K,s0.length),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,$0),t.bufferData(t.ELEMENT_ARRAY_BUFFER,Me,t.STATIC_DRAW);const de=t.createVertexArray();t.bindVertexArray(de),t.bindBuffer(t.ARRAY_BUFFER,Ce),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,4,t.FLOAT,!1,36,0),t.enableVertexAttribArray(1),t.vertexAttribPointer(1,3,t.FLOAT,!1,36,16),t.enableVertexAttribArray(2),t.vertexAttribPointer(2,2,t.FLOAT,!1,36,28),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,$0);const P=192,N0=new Float32Array((P+1)*(P+1)*2),I0=new Uint16Array(P*P*6);{let l=0,u=0;for(let p=0;p<=P;p++)for(let x=0;x<=P;x++)N0[l++]=x/P,N0[l++]=p/P;for(let p=0;p<P;p++)for(let x=0;x<P;x++){const v=x+p*(P+1),d=v+1,m=v+P+1,f=m+1;I0[u++]=v,I0[u++]=d,I0[u++]=m,I0[u++]=d,I0[u++]=f,I0[u++]=m}}const Ke=t.createBuffer(),le=t.createBuffer(),C0=t.createVertexArray();t.bindVertexArray(C0),t.bindBuffer(t.ARRAY_BUFFER,Ke),t.bufferData(t.ARRAY_BUFFER,N0,t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,le),t.bufferData(t.ELEMENT_ARRAY_BUFFER,I0,t.STATIC_DRAW),t.bindVertexArray(null);const d0={},w0={P:O,LOC:d0,flt:G,tex:O0,fbo:n,noise:oe,scale:_e,ring:ve,tile:null,atlas:null,vao0:P0,qb:ne,qe:G0,QN:J.length,vaoFish:de,nB:s0.length,nF:K.length,vaoCau:C0,nC:I0.length,done:!1};return w0.finish=()=>{if(w0.done)return;for(const v in e)if(!t.getProgramParameter(O[v],t.LINK_STATUS)){const d=t.getProgramInfoLog(O[v])||"",m=t.getShaderInfoLog(T0(t.VERTEX_SHADER,e[v][0])),f=t.getShaderInfoLog(T0(t.FRAGMENT_SHADER,e[v][1]));throw pt.get(t)===w0&&pt.delete(t),new Error("183 "+v+": "+d+" "+m+" "+f)}const l={uSurf:0,uCau:1,uShadow:2,uLay:3,uEnv:4,uBot:5,uRock:6,uTile:7,uRing:8,uF:9,uPat:10,uScale:11,uAtlas:12,uSim:13,uN:14,uH:15};for(const v in O){const d=O[v],m=t.getUniformBlockIndex(d,"S"),f=t.getUniformBlockIndex(d,"D");m!==t.INVALID_INDEX&&t.uniformBlockBinding(d,m,0),f!==t.INVALID_INDEX&&t.uniformBlockBinding(d,f,1),t.useProgram(d);for(const X in l){const n0=t.getUniformLocation(d,X);n0&&t.uniform1i(n0,l[X])}const R=t.getUniformLocation(d,"uFb");R&&t.uniform1i(R,v==="pat"?3:5);const g=t.getUniformLocation(d,"uK");g&&v!=="atlas"&&t.uniform1i(g,v==="rk"?8:9);const V=t.getUniformLocation(d,"uLobes");V&&t.uniform1i(V,7),d0[v]=X=>t.getUniformLocation(d,X)}t.useProgram(O.lsh),t.uniform1f(d0.lsh("uSt"),.8),t.disable(t.BLEND),t.disable(t.DEPTH_TEST),t.disable(t.SCISSOR_TEST),t.disable(t.CULL_FACE),t.colorMask(!0,!0,!0,!0),t.activeTexture(t.TEXTURE14),t.bindTexture(t.TEXTURE_2D,oe);const u=O0(256,256,t.RGBA8,t.RGBA,t.UNSIGNED_BYTE,t.LINEAR,t.REPEAT);t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR);{const v=n(u);t.viewport(0,0,256,256),t.useProgram(O.micro);const d=new Float32Array(96);for(let m=0;m<24;m++){const f=3+22*Math.pow(m/23,1.2),R=h0()/4294967296*z;let g=Math.round(Math.cos(R)*f),V=Math.round(Math.sin(R)*f);!g&&!V&&(g=1),d.set([g,V,.8/Math.pow(Math.hypot(g,V),1)/6,h0()/4294967296*z],m*4)}t.uniform4fv(d0.micro("uW"),d),t.uniform1i(d0.micro("uC"),24),t.bindVertexArray(P0),t.drawArrays(t.TRIANGLES,0,3),t.bindFramebuffer(t.FRAMEBUFFER,null),t.deleteFramebuffer(v),t.bindTexture(t.TEXTURE_2D,u),t.generateMipmap(t.TEXTURE_2D)}t.activeTexture(t.TEXTURE14),t.bindTexture(t.TEXTURE_2D,oe),t.activeTexture(t.TEXTURE0);const p=768,x=O0(p,p,t.RGBA8,t.RGBA,t.UNSIGNED_BYTE,t.LINEAR);t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR);{const v=n(x);t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.useProgram(O.atlas),t.bindVertexArray(P0);const d=(f,R,g,V,X,n0,u0)=>{t.viewport(f%4*p/4,Math.floor(f/4)*p/4,p/4,p/4),t.uniform4f(d0.atlas("uK"),R,g,V,f===2?-.1:f===0?.05:f===8?.12:0),t.uniform1i(d0.atlas("uLobes"),f===1||f===8||f===11?5:7),t.uniform3fv(d0.atlas("uA"),X),t.uniform3fv(d0.atlas("uB"),n0),t.uniform3fv(d0.atlas("uC"),u0),t.drawArrays(t.TRIANGLES,0,3)};t.uniform1i(d0.atlas("uLobes"),7);const m=f=>{const R=f[0]*.3+f[1]*.55+f[2]*.15;return f.map(g=>g*.68+R*.32)};d(0,0,.13,1,m([.3,.022,.018]),m([.36,.1,.02]),m([.13,.01,.014])),d(1,0,.47,.3,m([.4,.06,.014]),m([.46,.18,.024]),m([.2,.016,.012])),d(2,0,.71,.7,m([.44,.18,.022]),m([.36,.26,.05]),m([.28,.05,.014])),d(10,0,.39,.8,m([.5,.34,.05]),m([.42,.36,.08]),m([.38,.17,.025])),d(11,0,.91,.4,m([.36,.14,.03]),m([.14,.19,.035]),m([.28,.05,.02])),d(3,0,.29,.5,[.11,.07,.04],[.14,.09,.05],[.06,.04,.03]),d(4,1,.33,0,[.82,.58,.62],[.68,.27,.36],[0,0,0]),d(5,1,.61,0,[.9,.82,.8],[.74,.45,.5],[0,0,0]),d(6,2,.17,0,[.022,.085,.03],[.05,.14,.04],[.11,.08,.03]),d(7,3,.53,0,[.78,.36,.5],[.86,.74,.72],[0,0,0]),d(9,1,.11,0,[.72,.5,.1],[.66,.34,.05],[0,0,0]),d(8,0,.83,.6,[.1,.27,.05],[.14,.33,.05],[.06,.2,.04]),t.bindFramebuffer(t.FRAMEBUFFER,null),t.deleteFramebuffer(v),t.bindTexture(t.TEXTURE_2D,x),t.generateMipmap(t.TEXTURE_2D)}t.bindVertexArray(null),w0.tile=u,w0.atlas=x,w0.done=!0},w0}xt.add({num:183,name:"Koi Pond",fam:"Worlds",recipe:"A garden koi pond seen through the water from above, where the real waves bend the fish, mirror the trees and throw moving light on the stones. The koi and how many there are, the season, the water, the light, the bottom and the weather change every mint. Tap to drop pellets, drag a finger through the water and the fish shy away, or hold for rain and the koi sink.",interactive:"Tap to drop pellets and start a feeding frenzy. Drag to trail a finger through the water; the fish shy from it. Hold for rain, thousands of rings, and the koi sink.",music:!0,gl:!0,fps:30,seed:0,make(t){const e=t.gl,G=t.size;let A=pt.get(e);A||(A=Do(e),pt.set(e,A));const C=A.P,O=A.LOC;let T0=2654435769;const O0=t.hash.slice(2);for(let i=0;i<O0.length;i+=8)T0=Math.imul(T0^parseInt(O0.slice(i,i+8),16),1540483477)>>>0;const n=()=>{T0=T0+1831565813|0;let i=Math.imul(T0^T0>>>15,1|T0);return i=i+Math.imul(i^i>>>7,61|i)^i,((i^i>>>14)>>>0)/4294967296},V0=i=>{let D=n(),q;for(q in i)if(D-=i[q],D<=0)return q;return q},B={mix:V0({kohaku:.42,ogon:.22,showa:.26,"butterfly long-fin":.1}),count:V0({3:.34,7:.42,12:.24}),season:V0({"autumn maple":.45,"spring blossom":.25,"summer lilies":.2,"snow melting":.1}),water:V0({clear:.66,"green-tinted":.34}),light:V0({overcast:.5,"dappled sun":.38,"dusk lantern":.12}),bottom:V0({"river stones":.68,"dark liner":.32})};t.home&&(B.mix="kohaku",B.count="3",B.season="autumn maple",B.water="clear",B.light="dappled sun",B.bottom="river stones"),t.trait("Koi",B.mix),t.trait("Count",+B.count),t.trait("Season",B.season),t.trait("Water",B.water),t.trait("Light",B.light),t.trait("Bottom",B.bottom);let h0=25403678;for(let i=0;i<O0.length;i+=8)h0=Math.imul(h0^parseInt(O0.slice(i,i+8),16),668265263)^h0>>>15;const oe=(()=>{h0=h0+1831565813|0;let i=Math.imul(h0^h0>>>15,1|h0);return i=i+Math.imul(i^i>>>7,61|i)^i,((i^i>>>14)>>>0)/4294967296})(),z0=t.home||oe>=.3&&oe<.86?"light breeze":oe<.3?"still air":"drizzle";t.trait("Weather",z0);let L0=25412290;for(let i=0;i<O0.length;i+=8)L0=Math.imul(L0^parseInt(O0.slice(i,i+8),16),374761393)^L0>>>13;const $=()=>{L0=L0+1831565813|0;let i=Math.imul(L0^L0>>>15,1|L0);return i=i+Math.imul(i^i>>>7,61|i)^i,((i^i>>>14)>>>0)/4294967296},Ie=z0==="still air"?.4:1,_e=z0==="drizzle"?.27:0,y0=+B.count,f0=G<=400?.5:1,A0=G<=400?192:384,ae=G<=400?256:512,re=G<=400?256:512,se=G<=400?256:512,ve=Math.round(768*f0),P0=Math.round(1024*f0),ne=.9,m0=.27,ie=3.5,J=1/ie,G0=[0,ie*Math.cos(m0),ie*Math.sin(m0)],Y=[0,-Math.cos(m0),-Math.sin(m0)],s0=[1,0,0],K=[0,-Y[2]*1,Y[1]*1*-1];K[0]=s0[1]*Y[2]-s0[2]*Y[1],K[1]=s0[2]*Y[0]-s0[0]*Y[2],K[2]=s0[0]*Y[1]-s0[1]*Y[0],K[2]>0&&(K[0]=-K[0],K[1]=-K[1],K[2]=-K[2]);const g0=.5,S0=8,k0=(S0+g0)/(S0-g0),Y0=-2*S0*g0/(S0-g0),D0=(i,D)=>i[0]*D[0]+i[1]*D[1]+i[2]*D[2],me=(i,D,q)=>[i[0]*D,i[1]*D,i[2]*D,q-D0(i,G0)*D],Ft=0,ce=0,he=me(s0,1/J,0),Ce=me(K,1/J,0),$0=me(Y,1,0),Me=[$0[0]*k0,$0[1]*k0,$0[2]*k0,$0[3]*k0+Y0],de=(i,D)=>{const q=i*2-1,t0=1-D*2,Q0=Y[0]+s0[0]*J*q+K[0]*J*t0,S=Y[1]+s0[1]*J*q+K[1]*J*t0,e0=Y[2]+s0[2]*J*q+K[2]*J*t0,fe=-G0[1]/S;return[G0[0]+Q0*fe,G0[2]+e0*fe]},P={overcast:{amb:[.86,.9,.92],sun:[.22,.22,.2],cm:.34,gob:0,gl:0,shs:.5,gain:3.2,a:[.74,.78,.84],b:[1,1.04,1.08],sa:.3,sb:.7,exp:1.08,F0:.058},"dappled sun":{amb:[.44,.49,.54],sun:[1.2,1.06,.82],cm:1,gob:.86,gl:1,shs:.8,gain:3.2,a:[.42,.56,.8],b:[1.3,1.3,1.3],sa:.38,sb:.62,exp:1,F0:.075},"dusk lantern":{amb:[.2,.2,.33],sun:[.62,.32,.17],cm:.4,gob:.3,gl:.3,shs:.5,gain:1.8,a:[.09,.13,.33],b:[.78,.42,.25],sa:.3,sb:.72,exp:1.25,F0:.075}}[B.light],N0=B.water==="clear"?{k:[1.15,.44,.5],sc:[.012,.042,.052]}:{k:[1.5,.56,1.25],sc:[.018,.075,.03]};B.bottom==="dark liner"&&(N0.sc=N0.sc.map(i=>i*.15));const I0=B.light==="dusk lantern"?[.42,.75,-.3]:[.28,.88,.3],Ke=Math.hypot(...I0),le=I0.map(i=>i/Ke),C0=[le[0]*.75,0,le[2]*.75];C0[1]=Math.sqrt(Math.max(0,1-C0[0]*C0[0]-C0[2]*C0[2]));const d0=11,w0=new Float32Array(44),l=n()*z;for(let i=0;i<d0;i++){const D=.09+.3*Math.pow(1-i/(d0-1),1.4),q=z/D,t0=l+i*2.39996+(n()-.5)*.5,Q0=Math.sqrt(9.8*q)*.62;w0.set([Math.cos(t0)*q,Math.sin(t0)*q,.00105*Math.pow(D/.25,1.1)*(.7+n()*.6),Q0],i*4)}const u=t.home?2.42:n()*z,p=.3+n()*.17,x=1.36+n()*.16,v=[Math.cos(u)*p,Math.sin(u)*p],d=(i,D)=>x-Math.hypot(i-v[0],D-v[1]),m=new Float32Array(32*4),f=new Float32Array(6*4),R=(i,D,q,t0,Q0)=>{m[i*4]=D,m[i*4+1]=q,m[i*4+2]=t0,m[i*4+3]=Q0};R(0,...he),R(1,...Ce),R(2,...Me),R(3,...$0),R(4,G0[0],G0[1],G0[2],ne),R(5,Y[0],Y[1],Y[2],G),R(6,s0[0]*J,s0[1]*J,s0[2]*J,1/(2*te)),R(7,K[0]*J,K[1]*J,K[2]*J,P.exp);const g=2*te/A0;R(8,N0.k[0],N0.k[1],N0.k[2],g),R(9,N0.sc[0],N0.sc[1],N0.sc[2],P.F0),R(10,C0[0],C0[1],C0[2],P.gob),R(11,P.sun[0],P.sun[1],P.sun[2],P.cm),R(12,P.amb[0],P.amb[1],P.amb[2],P.gain),R(13,le[0],le[1],le[2],P.gl);{const i=[Y[0],-Y[1],Y[2]];R(14,i[0]/(i[1]+.35),i[2]/(i[1]+.35),1.5,d0)}const V=(G<=400,.62);R(15,V,.1,.9958,A.flt?1:2),R(16,A.flt?0:-1,.42*ne,P.shs,1/A0),R(17,v[0],v[1],x,8);const n0=B.light==="dusk lantern";{const i=n()*z;R(18,.5+Math.cos(i)*.2,.5+Math.sin(i)*.2,n0?1:0,.22)}for(let i=0;i<d0;i++)R(19+i,w0[i*4],w0[i*4+1],w0[i*4+2],w0[i*4+3]);const u0=()=>{A.finish();const i=e.createBuffer(),D=e.createBuffer();e.bindBuffer(e.UNIFORM_BUFFER,i),e.bufferData(e.UNIFORM_BUFFER,m,e.STATIC_DRAW),e.bindBuffer(e.UNIFORM_BUFFER,D),e.bufferData(e.UNIFORM_BUFFER,f,e.DYNAMIC_DRAW),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,0,i),e.bindBufferBase(e.UNIFORM_BUFFER,1,D);const q=A.tex,t0=A.fbo,Q0=()=>e.createBuffer(),S=(a,s)=>{e.activeTexture(e.TEXTURE0+a),e.bindTexture(e.TEXTURE_2D,s)};e.disable(e.BLEND),e.disable(e.DEPTH_TEST),e.disable(e.SCISSOR_TEST),e.disable(e.CULL_FACE),e.colorMask(!0,!0,!0,!0),e.depthMask(!0),S(14,A.noise),S(12,A.atlas),S(11,A.scale),S(7,A.tile),S(8,A.ring);const e0={"autumn maple":{cells:[0,1,0,2,1],leafN:t.home?10:15,size:.085,curl:.3,fall:4.5,sunk:16,sunkCell:3,sky:[1.5,1.2,1.1],envCells:[0,1,2,0],envN:900},"spring blossom":{cells:[4,5,4],leafN:46,size:.026,curl:.3,fall:.7,sunk:14,sunkCell:4,sky:[1.5,1.45,1.45],envCells:[4,5,5],envN:1500},"summer lilies":{cells:[8],leafN:4,size:.055,curl:.2,fall:16,sunk:9,sunkCell:3,sky:[1,1.2,.9],envCells:[8,8],envN:1e3},"snow melting":{cells:[3],leafN:3,size:.06,curl:.28,fall:40,sunk:12,sunkCell:3,sky:[.5,.5,.5],envCells:[],envN:0}}[B.season],fe=512,je=q(fe,fe,e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,e.LINEAR,e.MIRRORED_REPEAT);e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR);const ra=t0(je);e.viewport(0,0,fe,fe),e.useProgram(C.sky),e.bindVertexArray(A.vao0);const Tt=a=>[a[0]/P.gain,a[1]/P.gain,a[2]/P.gain];e.uniform3fv(O.sky("uA"),Tt(P.a)),e.uniform3fv(O.sky("uB"),Tt(P.b)),e.uniform4f(O.sky("uP"),n(),n(),P.sa,P.sb),e.drawArrays(e.TRIANGLES,0,3);{const a=[],s=[];let o=n;const r=(y,w,H,l0,j,o0)=>{const to=3+Math.floor(o()*2);for(let M0=0;M0<to;M0++){H+=(o()-.5)*.52;const W0=y+Math.cos(H)*j,ge=w+Math.sin(H)*j,ue=l0*.92;if(a.push(y,w,W0,ge,l0,ue),y=W0,w=ge,l0=ue,o0<=2&&o()<.8)for(let He=0;He<(o0===0?3:2);He++){const Te=.02+o()*.05,Ne=o()*z;s.push(y+Math.cos(Ne)*Te,w+Math.sin(Ne)*Te,o()*z,.014+o()*.016)}}if(o0>0&&l0>.0012&&a.length<6*(o===n?900:1800)){const M0=o0>3?2:2+(o()<.4?1:0);for(let W0=0;W0<M0;W0++)r(y,w,H+(W0-(M0-1)/2)*(.5+o()*.5),l0*.7,j*.78,o0-1)}},h=t.home?2:1+Math.floor(n()*2);for(let y=0;y<h;y++){const w=(t.home?3.9:n()*z)+y*2.1,H=.5+Math.cos(w)*.68,l0=.5+Math.sin(w)*.68;r(H,l0,w+ee+(n()-.5)*.5,.013,.052,6)}const T=B.bottom==="dark liner",F=s.length;if(T){o=$;for(let y=0;y<3;y++){const w=$()*z,H=.5+Math.cos(w)*.42,l0=.5+Math.sin(w)*.42;r(H,l0,w+ee+($()-.5)*.5,.016,.05,6)}o=n}e.enable(e.BLEND),e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);const c=e.createVertexArray();e.bindVertexArray(c);const b=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,b),e.bufferData(e.ARRAY_BUFFER,new Float32Array(a),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,24,0),e.vertexAttribDivisor(0,1),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,2,e.FLOAT,!1,24,16),e.vertexAttribDivisor(1,1),e.useProgram(C.branch);const E=B.light==="dusk lantern"?[.018,.02,.04]:[.09,.085,.09];e.uniform3fv(O.branch("uA"),E),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,a.length/6);const N=Math.min(e0.envN,F/4),_=T?Math.min(e0.envN*3,s.length/4):N;if(_>0&&e0.envCells.length){const y=new Float32Array(_*6);for(let j=0;j<_;j++)y[j*6]=s[j*4],y[j*6+1]=s[j*4+1],y[j*6+2]=s[j*4+2],y[j*6+3]=s[j*4+3]*(e0.envCells[0]>=4&&e0.envCells[0]<6?.85:1),y[j*6+4]=e0.envCells[j%e0.envCells.length],y[j*6+5]=.75+(j<N?n():$())*.5;const w=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,w),e.bufferData(e.ARRAY_BUFFER,y,e.STATIC_DRAW);const H=e.createVertexArray();e.bindVertexArray(H),e.bindBuffer(e.ARRAY_BUFFER,w),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,24,0),e.vertexAttribDivisor(0,1),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,2,e.FLOAT,!1,24,16),e.vertexAttribDivisor(1,1),e.bindBuffer(e.ARRAY_BUFFER,A.qb),e.enableVertexAttribArray(3),e.vertexAttribPointer(3,2,e.FLOAT,!1,0,0),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,A.qe),e.useProgram(C.eleaf);const l0=B.light==="dusk lantern"?[.38,.3,.3]:[e0.sky[0]*1.15/P.gain*1,e0.sky[1]*1.15/P.gain*1,e0.sky[2]*1.15/P.gain*1];e.uniform3fv(O.eleaf("uA"),T?l0.map(j=>j*.4):l0),e.drawElementsInstanced(e.TRIANGLES,A.QN,e.UNSIGNED_SHORT,0,_),e.deleteBuffer(w),e.deleteVertexArray(H)}e.deleteBuffer(b),e.bindVertexArray(null),e.deleteVertexArray(c),e.disable(e.BLEND),S(4,je),e.generateMipmap(e.TEXTURE_2D)}const Nt=q(ve,ve,e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,e.LINEAR,e.MIRRORED_REPEAT),sa=t0(Nt);e.viewport(0,0,ve,ve),e.bindVertexArray(A.vao0);const wt=B.bottom==="dark liner";e.useProgram(C.bed),e.uniform4f(O.bed("uP"),wt?1:0,n(),n(),0),e.drawArrays(e.TRIANGLES,0,3),e.enable(e.BLEND),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA),e.colorMask(!0,!0,!0,!1),e.useProgram(C.stones);const Be=(a,s,o)=>{e.uniform4f(O.stones("uP"),a,n()*50,n()*50,s),e.uniform3fv(O.stones("uQ"),o),e.drawArrays(e.TRIANGLES,0,3)};wt?(Be(12,.09,[.72,.72,.72]),Be(6.5,.08,[.9,.9,.9])):(Be(31,.9,[.9,.9,.9]),Be(17,.84,[1,1,1]),Be(8.5,.55,[1.05,1.05,1.05]));{const a=e0.sunk,s=new Float32Array(a*12);for(let h=0;h<a;h++){const T=h*12;s[T]=(n()-.5)*2.2,s[T+1]=-ne,s[T+2]=(n()-.5)*2.2,s[T+3]=n()*z,s[T+4]=(.05+n()*.035)*(e0.sunkCell===4?.5:1),s[T+5]=0,s[T+6]=e0.sunkCell,s[T+7]=n()}const o=e.createVertexArray(),r=e.createBuffer();e.bindVertexArray(o),e.bindBuffer(e.ARRAY_BUFFER,r),e.bufferData(e.ARRAY_BUFFER,s,e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,48,0),e.vertexAttribDivisor(0,1),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,4,e.FLOAT,!1,48,16),e.vertexAttribDivisor(1,1),e.bindBuffer(e.ARRAY_BUFFER,A.qb),e.enableVertexAttribArray(3),e.vertexAttribPointer(3,2,e.FLOAT,!1,0,0),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,A.qe),e.useProgram(C.lsh),e.uniform1f(O.lsh("uSt"),.55),e.blendFunc(e.ZERO,e.ONE_MINUS_SRC_COLOR),e.drawElementsInstanced(e.TRIANGLES,A.QN,e.UNSIGNED_SHORT,0,a),e.uniform1f(O.lsh("uSt"),.8),e.deleteBuffer(r),e.bindVertexArray(A.vao0),e.deleteVertexArray(o)}if(B.season==="autumn maple"){const a=t.home?[[-.15,.25,0,.085,1.2],[.25,.55,10,.07,3.9],[-.75,-.05,3,.08,.4],[.15,-.8,2,.065,5.1]]:[];if(!t.home)for(let h=0,T=3+Math.floor($()*4);h<T;h++)a.push([($()-.5)*2,($()-.5)*2,[0,1,2,3,10][Math.floor($()*5)],.05+$()*.04,$()*z]);const s=new Float32Array(a.length*6);a.forEach((h,T)=>s.set([h[0]/(2*te)+.5,h[1]/(2*te)+.5,h[4],h[3]/(2*te),h[2],.42+.3*(T*.37%1)],T*6));const o=e.createVertexArray(),r=e.createBuffer();e.bindVertexArray(o),e.bindBuffer(e.ARRAY_BUFFER,r),e.bufferData(e.ARRAY_BUFFER,s,e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,24,0),e.vertexAttribDivisor(0,1),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,2,e.FLOAT,!1,24,16),e.vertexAttribDivisor(1,1),e.bindBuffer(e.ARRAY_BUFFER,A.qb),e.enableVertexAttribArray(3),e.vertexAttribPointer(3,2,e.FLOAT,!1,0,0),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,A.qe),e.useProgram(C.eleaf),e.uniform3fv(O.eleaf("uA"),[.78,.64,.5]),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA),e.drawElementsInstanced(e.TRIANGLES,A.QN,e.UNSIGNED_SHORT,0,a.length),e.deleteBuffer(r),e.bindVertexArray(A.vao0),e.deleteVertexArray(o)}e.disable(e.BLEND),e.colorMask(!1,!1,!1,!0),e.useProgram(C.depth),e.drawArrays(e.TRIANGLES,0,3),e.colorMask(!0,!0,!0,!0);const $e=q(P0,P0,e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,e.LINEAR);e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR);const Ze=e.createTexture();S(15,Ze),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,P0,P0,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);{const a=A.fbo(Ze);e.viewport(0,0,P0,P0),e.useProgram(C.rkh),e.drawArrays(e.TRIANGLES,0,3),e.deleteFramebuffer(a)}const na=t0($e);e.useProgram(C.rk),e.uniform4f(O.rk("uP"),2*te/P0,B.season==="snow melting"?1:0,0,0),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),e.deleteTexture(Ze),S(6,$e),e.generateMipmap(e.TEXTURE_2D);const Io={kohaku:{k:0,a:[.74,.71,.62],b:[.68,.085,.012],c:[.04,.035,.035],fr:[.88,.5,.36],ft:[.88,.84,.76]},kohaku2:{k:0,a:[.76,.72,.6],b:[.8,.17,.014],c:[.04,.035,.035],fr:[.86,.68,.5],ft:[.9,.85,.76]},ogon:{k:1,a:[.97,.66,.16],b:[.72,.36,.05],c:[.04,.035,.035],fr:[.86,.56,.14],ft:[.92,.72,.3]},platinum:{k:1,a:[.92,.9,.82],b:[.62,.6,.54],c:[.04,.035,.035],fr:[.82,.8,.72],ft:[.9,.88,.82]},showa:{k:2,a:[.72,.69,.6],b:[.66,.075,.012],c:[.018,.017,.02],fr:[.022,.02,.022],ft:[.65,.58,.5]},asagi:{k:3,a:[.25,.34,.45],b:[.7,.2,.05],c:[.04,.035,.035],fr:[.7,.28,.1],ft:[.56,.52,.5]}},Co=B.mix==="butterfly long-fin",qo=a=>{const s=n();return t.home?["kohaku","ogon","showa"][a%3]:B.mix==="kohaku"?s<.62?n()<.5?"kohaku":"kohaku2":s<.8?"asagi":s<.9?"platinum":"showa":B.mix==="ogon"?s<.55?"ogon":s<.85?"platinum":"kohaku2":B.mix==="showa"?s<.68?"showa":s<.85?"kohaku":"asagi":s<.3?"kohaku2":s<.55?"ogon":s<.78?"platinum":s<.9?"showa":"asagi"},_t=G<=400?256:512,Je=(G<=400?48:96)*B0,Mt=q(_t,Je,e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,e.LINEAR),ia=t0(Mt);e.useProgram(C.pat),e.bindVertexArray(A.vao0);const Oo=[];for(let a=0;a<B0;a++){const s=qo(a),o=Io[s];Oo.push(s),e.viewport(0,Math.round(Je*a/B0),_t,Math.round(Je/B0)),e.uniform4f(O.pat("uP"),o.k,n(),n(),0),e.uniform3fv(O.pat("uA"),o.a),e.uniform3fv(O.pat("uB"),o.b),e.uniform3fv(O.pat("uC"),o.fr),e.uniform3fv(O.pat("uT2"),o.ft),e.drawArrays(e.TRIANGLES,0,3)}e.bindFramebuffer(e.FRAMEBUFFER,null);const Ue=A.flt,xe=Ue?[e.RGBA16F,e.RGBA,e.HALF_FLOAT]:[e.RGBA8,e.RGBA,e.UNSIGNED_BYTE],qe=[q(A0,A0,e.RGBA16F,e.RGBA,e.HALF_FLOAT,e.LINEAR),q(A0,A0,e.RGBA16F,e.RGBA,e.HALF_FLOAT,e.LINEAR)],et=Ue?[t0(qe[0]),t0(qe[1])]:[null,null],tt=q(ae,ae,xe[0],xe[1],xe[2],e.LINEAR,e.MIRRORED_REPEAT),Vo=t0(tt),ot=q(re,re,e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,e.LINEAR,e.MIRRORED_REPEAT),Go=t0(ot),at=q(se,se,e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,e.LINEAR,e.MIRRORED_REPEAT),Wo=t0(at),Bt=q(G,G,xe[0],xe[1],xe[2],e.LINEAR),Xo=t0(Bt),Ut=e.createRenderbuffer();if(e.bindRenderbuffer(e.RENDERBUFFER,Ut),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,G,G),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,Ut),Ue)for(const a of et)e.bindFramebuffer(e.FRAMEBUFFER,a),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT);e.bindFramebuffer(e.FRAMEBUFFER,null);const zt=e.createTexture();S(9,zt),e.texImage2D(e.TEXTURE_2D,0,e.RGBA32F,Se,B0,0,e.RGBA,e.FLOAT,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST);const x0=new Float32Array(Se*B0*4),rt=210,R0=new Float32Array(rt*12),Lt=Q0(),Oe=e.createVertexArray();e.bindVertexArray(Oe),e.bindBuffer(e.ARRAY_BUFFER,Lt),e.bufferData(e.ARRAY_BUFFER,R0,e.DYNAMIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,48,0),e.vertexAttribDivisor(0,1),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,4,e.FLOAT,!1,48,16),e.vertexAttribDivisor(1,1),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,4,e.FLOAT,!1,48,32),e.vertexAttribDivisor(2,1),e.bindBuffer(e.ARRAY_BUFFER,A.qb),e.enableVertexAttribArray(3),e.vertexAttribPointer(3,2,e.FLOAT,!1,0,0),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,A.qe);const Pt=96,pe=new Float32Array(Pt*4),gt=Q0(),St=e.createVertexArray();e.bindVertexArray(St),e.bindBuffer(e.ARRAY_BUFFER,gt),e.bufferData(e.ARRAY_BUFFER,pe,e.DYNAMIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,0,0),e.vertexAttribDivisor(0,1);const kt=240,Z0=new Float32Array(kt*6),Dt=Q0(),It=e.createVertexArray();e.bindVertexArray(It),e.bindBuffer(e.ARRAY_BUFFER,Dt),e.bufferData(e.ARRAY_BUFFER,Z0,e.DYNAMIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,24,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,2,e.FLOAT,!1,24,16),e.bindVertexArray(null);const Ct=O.body("uAbove"),Ho=O.fin("uAbove"),Yo=O.leaf("uAlpha");e.useProgram(C.fin),e.uniform1f(Ho,0),e.useProgram(C.leaf),e.uniform1f(Yo,1);const Qo=y0===3?1.06:y0===7?.74:.52,Q=[];for(let a=0;a<y0;a++){const s=Qo*(.8+n()*.32),o=n()*z,r=.15+n()*.55;Q.push({i:a,L:s,x:Math.cos(o)*r,y:-.14-n()*.42,z:Math.sin(o)*r,yaw:n()*z,spd:.1,wx:0,wz:0,cy:-.14-n()*.45,tt:0,vd:.12,ph:n()*z,amp:.5,fin:.7,flap:n()*z,mouth:0,roll:0,pit:.07,nod:new Float32Array(v0*3),rise:0,riseX:0,riseZ:0,pulse:0,hunger:.5+n()*.7,wid:.92+n()*.16,wake:0,fx:0,fz:0,breakT:0,gulps:0,dive:0})}if(t.home){const a=Q[0],s=Q[1],o=Q[2];a.L=1.06,a.x=.26,a.z=-.44,a.y=-.07,a.yaw=-.62,a.cy=-.2,a.rise=2.2,a.riseX=.3,a.riseZ=-.47,a.wid=1.04,s.L=.92,s.x=.64,s.z=.32,s.y=-.17,s.yaw=1.74,s.cy=-.17,s.wx=.56,s.wz=.8,s.tt=9,s.vd=.1,o.L=.98,o.x=-.46,o.z=.58,o.y=-.3,o.yaw=2.6,o.cy=-.3,o.wx=-.85,o.wz=.82,o.tt=9,o.vd=.1,a.wx=.5,a.wz=-.62,a.tt=9,a.vd=.08}const Ko=a=>{const s=a.L/(v0-1),o=Math.cos(a.yaw),r=Math.sin(a.yaw);for(let h=0;h<v0;h++){const T=h*s,F=Math.sin(h*.2+a.i)*.05*(h/v0)*a.L;a.nod[h*3]=a.x-o*T-r*F,a.nod[h*3+1]=Math.min(a.y,-.14*a.L)-T*.09,a.nod[h*3+2]=a.z-r*T+o*F}};for(const a of Q)Ko(a);const qt=Co?1:0,i0=[],Ve=(a,s,o,r)=>({x:a,z:s,y:o,vy:0,vx:0,vz:0,ang:n()*z,spin:(n()-.5)*.14,size:e0.size*(.72+n()*.56),curl:e0.curl*(.45+n()*.85),cell:r,sd:n(),tumb:n()*z,tumb2:n()*z,soak:0,sw:n()*z}),Ot=()=>e0.cells[Math.floor(n()*e0.cells.length)];if(B.season==="summer lilies"){const a=4+Math.floor(n()*4);for(let s=0;s<a;s++){const o=n()*z,r=.42+n()*.7,h=v[0]+Math.cos(o)*(x-.08-n()*.42),T=v[1]+Math.sin(o)*(x-.08-n()*.42),F=Ve(k(h,-.98,.98),k(T,-.98,.98),0,6);if(F.size=.085+n()*.075,F.curl=.035,F.spin=.01,F.lily=1,i0.push(F),n()<.45){const c=F.x+(n()-.5)*F.size*.5,b=F.z+(n()-.5)*F.size*.5,E=n()*z,N=(_,y,w,H,l0,j)=>{const o0=Ve(c+Math.cos(_)*y,b+Math.sin(_)*y,w,j);o0.ang=_-ee/2,o0.size=H,o0.curl=l0,o0.spin=0,o0.lily=2,o0.px=F,o0.ox=o0.x-F.x,o0.oz=o0.z-F.z,i0.push(o0)};for(let _=0;_<9;_++)N(E+_/9*z,.036,.01,.038,.22,7);for(let _=0;_<8;_++)N(E+.4+_/8*z,.024,.024,.031,.34,7);for(let _=0;_<6;_++)N(E+.2+_/6*z,.012,.038,.024,.46,7);N(E,0,.046,.0125,.1,9)}}}for(let a=0;a<e0.leafN;a++){const s=n()*z,o=.15+n()*.85;i0.push(Ve(Math.cos(s)*o,Math.sin(s)*o,0,Ot()))}if(t.home)[[.46,-.7,0,.1,.24,.7],[.82,-.3,1,.09,.4,2.8],[-.68,-.28,0,.1,.32,4.1],[-.62,.34,2,.08,.44,5.6],[-.28,.86,1,.095,.26,2.1],[.8,.72,0,.085,.34,3.3],[-.86,.72,2,.075,.36,.3],[.46,.5,1,.08,.42,1.2],[-.32,-.82,1,.085,.3,4.9],[-.5,-.62,0,.07,.5,3.9]].forEach((o,r)=>{const h=i0[r];h.x=o[0],h.z=o[1],h.cell=o[2],h.size=o[3],h.curl=o[4],h.ang=o[5]}),[[.76,-.44,0,.1,.32,.9],[.69,-.35,10,.072,.42,2.6],[.78,-.3,3,.055,.75,4.4],[-.58,-.6,1,.09,.3,4.1],[-.66,.3,11,.066,.4,5.6],[.12,.84,2,.112,.34,2.1]].forEach((o,r)=>{const h=i0[r];h.x=o[0],h.z=o[1],h.cell=o[2],h.size=o[3],h.curl=o[4],h.ang=o[5]}),i0.length=6;else if(B.season==="autumn maple"){for(let h=i0.length-1;h>=0;h--)$()<.45&&i0.splice(h,1);const a=Math.atan2(-v[1],-v[0])+($()-.5)*1.3,s=k(v[0]+Math.cos(a)*(x-.09),-.85,.85),o=k(v[1]+Math.sin(a)*(x-.09),-.85,.85),r=Math.min(i0.length-2,3+Math.floor($()*3));for(let h=0;h<r;h++){const T=i0[h],F=$()*z,c=.03+$()*.09;T.x=s+Math.cos(F)*c,T.z=o+Math.sin(F)*c}for(const h of i0)h.size*=.78+.5*$(),h.cell=[0,0,1,1,2,10,11,3][Math.floor($()*8)]}const K0=[],be=[],ca=[],Vt=B.season==="snow melting",Z=Vt?new Float32Array(100*5):null;if(Z)for(let a=0;a<100;a++){const s=a*5;Z[s]=(n()-.5)*2.4,Z[s+1]=n()*1.3,Z[s+2]=(n()-.5)*2.4,Z[s+3]=n()*z,Z[s+4]=.0035+n()*.0055}let c0=0,Ge=0,Ae=0,p0=_e,Gt=2+n()*e0.fall,Wt=t.home?2.5:1.8+n()*2,Xt=.8,Ht=.3,ze=0,st=!1,nt=0,it=0,ct=0,Le=0,Re=0,ye=0,Ee=!1,Fe=!1,lt=0,ft=0,We=0,Xe=0,ut=0;const J0={n:0},b0=(a,s,o,r)=>{if(J0.n<Pt){const h=J0.n*4;pe[h]=a,pe[h+1]=s,pe[h+2]=o,pe[h+3]=r,J0.n++}},E0=t.sound,jo=(a,s,o)=>{E0.note(o,{dur:.12,vel:a,wave:"sine",cutoff:1300,attack:.004,pan:s}),E0.note(o+7,{dur:.09,vel:a*.6,wave:"sine",cutoff:1800,attack:.01,at:.03,pan:s}),E0.hit("noise",a*.35,{cutoff:1800,dur:.1,pan:s})},$o=(a,s,o,r)=>{for(let h=0;h<o&&be.length<90;h++){const T=n()*z,F=r*(.3+n());be.push({x:a,y:.01,z:s,vx:Math.cos(T)*F,vy:.55+n()*.75,vz:Math.sin(T)*F,r:.0036+n()*.0048,life:1})}},Zo=(a,s)=>{const o=10+Math.floor(n()*7);for(let r=0;r<o&&K0.length<60;r++){const h=n()*z,T=Math.pow(n(),.6)*.12,F={x:a+Math.cos(h)*T,z:s+Math.sin(h)*T,vx:Math.cos(h)*.035,vz:Math.sin(h)*.035,sd:n()*z,r:.0048+n()*.0018,on:0,life:9+n()*8};K0.push(F),b0(F.x,F.z,.016,-.009)}jo(.4,k(a,-1,1),66);for(const r of Q)r.hunger=Math.max(r.hunger,.6+n()*.4)},Yt=a=>{const s=c0;for(let o=0;o<Q.length;o++){const r=Q[o];if(r.tt-=a,r.tt<=0||Math.hypot(r.wx-r.x,r.wz-r.z)<.14){const M=n()*z,U=.1+n()*.72;r.wx=Math.cos(M)*U,r.wz=Math.sin(M)*U,r.tt=6+n()*9,r.vd=.1+n()*.1,r.cy=-.1-r.L*.13-n()*.36*(y0===3?.6:1)}let h=r.wx-r.x,T=r.wz-r.z,F=Math.hypot(h,T)+1e-4,c=h/F*.8,b=T/F*.8,E=r.vd,N=r.cy,_=0,y=0,w=null,H=9;if(K0.length&&p0<.3)for(const M of K0){if(M.on>M.life)continue;const U=Math.hypot(M.x-r.x,M.z-r.z);U<H&&(H=U,w=M)}if(w){y=k(1.2-H*.7,.2,1)*r.hunger;const M=w.x-r.x,U=w.z-r.z,I=H+1e-4;c=c*(1-y)+M/I*2.6*y,b=b*(1-y)+U/I*2.6*y,E=H<.26?.07+H*.9:.15+(.28+.36*y)*(1+k(H,0,.8)),N=-.02-k(H-.12,0,1)*.3,H<.34&&(_=1,N=.02),H<.07+r.L*.03&&r.y>-.07&&(w.dead=1,r.hunger*=.92,r.gulps++,b0(w.x,w.z,.032,-.024),b0(r.x,r.z,.05,.012),$o(w.x,w.z,3+Math.floor(n()*5),.18),ze<=0&&(E0.note(52+n()*6,{dur:.1,vel:.5,wave:"sine",cutoff:800,attack:.002,pan:k(r.x,-1,1)}),E0.hit("noise",.2,{cutoff:1100,dur:.09,pan:k(r.x,-1,1)}),ze=.07))}if(r.rise>0){r.rise-=a;const M=r.riseX-r.x,U=r.riseZ-r.z,I=Math.hypot(M,U)+1e-4;c=c*.2+M/I,b=b*.2+U/I,E=I>.05?.09:.01,N=.018,_=I<.2?.55+.45*Math.sin(s*9):0}let l0=0;if(Fe){const M=r.x-We,U=r.z-Xe,I=Math.hypot(M,U)+1e-4;if(I<.62){const a0=1-I/.62;l0=a0,c+=M/I*a0*4.5,b+=U/I*a0*4.5,E=Math.max(E,.2+a0*.9),N-=a0*.4,_=0}}N-=p0*.62,p0>.3&&!w&&(E=Math.min(E,.13));for(let M=0;M<Q.length;M++)if(M!==o){const U=Q[M],I=r.x-U.x,a0=r.z-U.z,F0=Math.hypot(I,a0)+1e-4,X0=(r.L+U.L)*(w?.13:.52);if(F0<X0&&Math.abs(r.y-U.y)<.4){const H0=(1-F0/X0)*(w?1.1:1.3);c+=I/F0*H0,b+=a0/F0*H0,w&&(r.yaw+=(n()-.5)*.02)}else!w&&F0<.9&&(c+=Math.cos(U.yaw)*.06,b+=Math.sin(U.yaw)*.06)}const j=d(r.x,r.z);if(j<.34){const M=v[0]-r.x,U=v[1]-r.z,I=Math.hypot(M,U)+1e-4,a0=(.34-j)*9;c+=M/I*a0,b+=U/I*a0}const o0=t.home&&c0<7?1.02:1-.24*r.L;Math.abs(r.x)>o0&&(c-=Math.sign(r.x)*(Math.abs(r.x)-o0)*7),Math.abs(r.z)>o0&&(b-=Math.sign(r.z)*(Math.abs(r.z)-o0)*7);let M0=Math.atan2(b,c)-r.yaw;for(;M0>ee;)M0-=z;for(;M0<-ee;)M0+=z;const W0=w&&H<.55&&Math.abs(M0)>.75?1:0;W0&&(E=Math.min(E,.04));const ge=Math.min(.28+r.spd/(.42*r.L)+y*.7+l0*1.2+W0*1.1,2.4),ue=k(M0*1.5,-ge,ge);r.yaw+=ue*a;const He=E>r.spd?1+3*(y+l0):.5+W0*2.5;r.spd+=(E-r.spd)*Math.min(He*a,1);const Te=Math.cos(r.yaw),Ne=Math.sin(r.yaw);r.x+=Te*r.spd*a,r.z+=Ne*r.spd*a;const ta=k(N,-ne+.14,_>.1?.006:-.012-r.L*.075);r.y+=k(ta-r.y,-.26-y,.26+y*.5)*Math.min((.8+y*1.2+l0*2)*a,1)*(r.rise>0?1.8:1);const oo=k((E-r.spd)*3+r.spd*2.2,0,2.3),oa=.5+.5*Math.sin(s*(.33+o%5*.07)+o*1.7),aa=k(.42+oo*.4+Math.abs(ue)*.45-oa*.2,.2,1.05);r.amp+=(aa-r.amp)*Math.min(a*2.2,1),r.ph+=a*(1.9+oo*7.2+Math.abs(ue)*2.2),r.fin+=(k(1.1-r.spd*2.2,0,1)-r.fin)*Math.min(a*2.2,1),r.flap+=a*(1.3+r.fin*1.8),r.mouth+=(_-r.mouth)*Math.min(a*9,1),r.pit+=((_>.1?.3:.07)-r.pit)*Math.min(a*2,1),r.roll+=(-ue*.34-r.roll)*Math.min(a*3,1);const W=r.nod,we=r.L/(v0-1);W[0]=r.x,W[1]=r.y,W[2]=r.z;for(let M=1;M<v0;M++){const U=(M-1)*3,I=M*3;let a0=W[I]-W[U],F0=W[I+1]-W[U+1],X0=W[I+2]-W[U+2],H0=Math.hypot(a0,F0,X0)+1e-5;if(a0/=H0,F0/=H0,X0/=H0,M>1){const ht=(M-2)*3,dt=M<6?.55:M<11?.36:.16;a0+=((W[U]-W[ht])/we-a0)*dt,F0+=((W[U+1]-W[ht+1])/we-F0)*dt,X0+=((W[U+2]-W[ht+2])/we-X0)*dt,H0=Math.hypot(a0,F0,X0)+1e-5,a0/=H0,F0/=H0,X0/=H0}W[I]=W[U]+a0*we,W[I+1]=Math.min(W[U+1]+F0*we,-.018),W[I+2]=W[U+2]+X0*we,W[I+1]+=(Math.min(r.y,-.02)-r.pit*r.L*M/v0-W[I+1])*Math.min(a*1.1,1),M>1&&(W[I+1]=Math.min(W[I+1],-.012-r.L*.122*(M<6?.55+M*.09:1.05-(M-6)*.07)+y*.05))}const mt=k(1+r.y/.26,0,1);if(mt>.05){const M=r.spd;if(r.wake-=a,M>.05&&r.wake<=0){r.wake=.05;const U=k(M*.06,0,.022)*mt*mt;b0(r.x+Te*.035,r.z+Ne*.035,.038+r.L*.018,U*.5);const I=5*3;b0(W[I],W[I+2],.05+r.L*.03,-U*.35);const a0=13*3;b0(W[a0],W[a0+2],.03,Math.sin(r.ph*1)*U*.4)}}if(r.mouth>.3&&r.y>-.022&&(r.pulse-=a,r.pulse<=0)){r.pulse=.18+n()*.08;const M=r.x+Te*r.L*.012,U=r.z+Ne*r.L*.012;b0(M,U,.03+r.L*.012,r.rise>0?-.0135:-.0095),ze<=0&&(E0.note(60+n()*4,{dur:.07,vel:.14,wave:"sine",cutoff:900,attack:.002,pan:k(r.x,-1,1)}),ze=.08)}}},Jo=a=>{for(let s=K0.length-1;s>=0;s--){const o=K0[s];if(o.on+=a,o.dead||o.on>o.life+2.5){K0.splice(s,1);continue}o.vx*=1-a*1.4,o.vz*=1-a*1.4,o.x+=o.vx*a,o.z+=o.vz*a;for(const r of Q){const h=o.x-r.x,T=o.z-r.z,F=Math.hypot(h,T)+1e-4;F<.1&&r.y>-.18&&(o.vx+=h/F*a*.75,o.vz+=T/F*a*.75)}if(Fe){const r=o.x-We,h=o.z-Xe;Math.hypot(r,h)+1e-4<.12&&(o.vx+=lt*a*4,o.vz+=ft*a*4)}}for(let s=i0.length-1;s>=0;s--){const o=i0[s];if(o.y>5e-4&&!o.lily)o.sw+=a*2.1,o.tumb+=a*1.9,o.tumb2+=a*1.3,o.x+=Math.sin(o.sw)*a*.09,o.z+=Math.cos(o.sw*.7)*a*.05,o.y-=a*(.22+.1*Math.sin(o.sw*2)),o.ang+=a*.5,o.y<=5e-4&&(o.y=0,b0(o.x,o.z,.02,-.0065),n()<.7&&E0.hit("noise",.05,{cutoff:2400,dur:.05,pan:k(o.x,-1,1)}));else{if(o.tumb*=1-Math.min(a*8,1),o.tumb2*=1-Math.min(a*8,1),o.lily===2){o.x=o.px.x+o.ox,o.z=o.px.z+o.oz;continue}const r=o.lily?2.5:1;o.vx*=1-Math.min(a*.7*r,1),o.vz*=1-Math.min(a*.7*r,1);const h=Math.sin(c0*.06+1.4)*.006,T=Math.cos(c0*.05)*.005;o.x+=(o.vx+h*(o.lily?.3:1))*a,o.z+=(o.vz+T*(o.lily?.3:1))*a,o.ang+=(o.spin+(o.vx-o.vz)*2)*a;for(const c of Q)if(c.y>-.22){const b=o.x-c.x,E=o.z-c.z,N=Math.hypot(b,E)+1e-4;if(N<.16){const _=(1-N/.16)*(1+c.y*4)*c.spd;o.vx+=(b/N*.7+Math.cos(c.yaw)*.5)*_*a*6,o.vz+=(E/N*.7+Math.sin(c.yaw)*.5)*_*a*6}}if(Fe){const c=o.x-We,b=o.z-Xe;Math.hypot(c,b)+1e-4<.14&&(o.vx+=lt*a*5,o.vz+=ft*a*5)}const F=d(o.x,o.z);if(F<.1){const c=v[0]-o.x,b=v[1]-o.z,E=Math.hypot(c,b)+1e-4;o.vx+=c/E*(.1-F)*a*8,o.vz+=b/E*(.1-F)*a*8}if(Math.abs(o.x)>1.25||Math.abs(o.z)>1.25){if(i0.length>8){i0.splice(s,1);continue}o.x=k(o.x,-1.2,1.2),o.z=k(o.z,-1.2,1.2)}}}for(let s=be.length-1;s>=0;s--){const o=be[s];o.vy-=3.8*a,o.x+=o.vx*a,o.y+=o.vy*a,o.z+=o.vz*a,o.y<0&&(b0(o.x,o.z,.008+o.r,-.0045),be.splice(s,1))}if(Z)for(let s=0;s<100;s++){const o=s*5;Z[o+3]+=a*1.3,Z[o]+=Math.sin(Z[o+3])*a*.04,Z[o+2]+=Math.cos(Z[o+3]*.8)*a*.03,Z[o+1]-=a*.24,Z[o+1]<0&&(b0(Z[o],Z[o+2],.011,-.0022),Z[o]=(n()-.5)*2.4,Z[o+1]=1.1+n()*.3,Z[o+2]=(n()-.5)*2.4)}},Qt=a=>{c0+=a,ze-=a;const s=t.input;Fe=!1;let o=null;if(s.inside&&s.down){if(!st){nt=c0,it=s.x,ct=s.y,Le=0,Ee=!1;const N=de(s.x,s.y);Re=N[0],ye=N[1]}Le=Math.max(Le,Math.hypot(s.x-it,s.y-ct));const c=de(s.x,s.y),b=(c[0]-Re)/Math.max(a,.001),E=(c[1]-ye)/Math.max(a,.001);if(Le>=.03){Fe=!0,We=c[0],Xe=c[1],lt=b,ft=E;const N=Math.hypot(c[0]-Re,c[1]-ye),_=Math.min(4,1+Math.floor(N/.04)),y=k(Math.hypot(b,E),0,3);for(let w=1;w<=_;w++){const H=w/_;b0(Re+(c[0]-Re)*H,ye+(c[1]-ye)*H,.03,-.012*k(.5+y*.5,0,1.6)/Math.sqrt(_))}y>.3&&n()<a*7&&E0.hit("noise",.05+y*.04,{cutoff:1300+y*400,dur:.13,pan:k(c[0],-1,1)})}else c0-nt>.33&&(Ee=!0);Re=c[0],ye=c[1]}else st&&!Ee&&Le<.03&&c0-nt<.33&&(o=de(it,ct)),Ee=!1;if(s.taps(),st=s.inside&&s.down,o&&Zo(o[0],o[1]),p0+=((Ee?1:_e)-p0)*Math.min(a*(Ee?1.5:.6),1),p0<.002&&(p0=0),p0>.05){const c=Math.floor(p0*3+n());for(let b=0;b<c;b++)b0((n()-.5)*2.2,(n()-.5)*2.2,.014+n()*.009,-.0032);ut-=a,ut<=0&&(ut=.28,E0.hit("noise",.11*p0+.03,{cutoff:4600,dur:.56,pan:n()-.5}),E0.hit("hat",.018*p0,{pan:n()-.5}))}if(c0>Gt&&(Gt=c0+e0.fall*(.6+n()*.8),i0.length<rt-8&&e0.leafN>0&&!Vt)){const c=Ve((n()-.5)*1.9,(n()-.5)*1.9,.9+n()*.5,Ot());B.season==="autumn maple"&&(c.cell=[0,1,2,10,11][Math.floor($()*5)]),i0.push(c)}if(c0>Wt){Wt=c0+3.5+n()*6;const c=Q[t.home&&c0<6?0:Math.floor(n()*Q.length)];if(t.home&&c0<6)c.rise=3.2,c.riseX=c.x+Math.cos(c.yaw)*.05,c.riseZ=c.z+Math.sin(c.yaw)*.05;else if(p0<.3&&!K0.length&&!Fe){const b=c.yaw+(n()-.5)*.6,E=.08+n()*.12,N=c.x+Math.cos(b)*E,_=c.z+Math.sin(b)*E;d(N,_)>.3&&Math.abs(N)<.86&&Math.abs(_)<.86&&(c.rise=2.6+n()*1.6,c.riseX=N,c.riseZ=_)}}c0>Xt&&(Xt=c0+1.8+n()*2.8,E0.note(75+Math.floor(n()*5),{dur:.11,vel:.07,wave:"sine",cutoff:2200,attack:.005,pan:.6}),E0.hit("noise",.018,{cutoff:2100,dur:.55,pan:.6})),c0>Ht&&(Ht=c0+.5+n()*.2,E0.hit("noise",.012,{cutoff:3100,dur:.5,pan:.55})),Yt(a),Jo(a);for(let c=0;c<Q.length;c++){const b=Q[c],E=c*Se*4;for(let y=0;y<v0;y++)x0[E+y*4]=b.nod[y*3],x0[E+y*4+1]=b.nod[y*3+1],x0[E+y*4+2]=b.nod[y*3+2];const N=E+v0*4;x0[N]=b.L,x0[N+1]=b.wid,x0[N+2]=b.mouth,x0[N+3]=b.roll;let _=0;for(let y=0;y<v0;y+=3)b.nod[y*3+1]>-.06&&(_=1);x0[N+4]=b.ph,x0[N+5]=b.amp,x0[N+6]=b.fin,x0[N+7]=_,x0[N+8]=qt?1.42:1,x0[N+9]=qt?1.75:1,x0[N+10]=b.flap,x0[N+11]=0}let r=0;for(let c=0;c<i0.length&&r<rt;c++){const b=i0[c],E=r*12;R0[E]=b.x,R0[E+1]=b.y,R0[E+2]=b.z,R0[E+3]=b.ang,R0[E+4]=b.size,R0[E+5]=b.curl*(1-p0*.2),R0[E+6]=b.cell,R0[E+7]=b.sd;const N=b.y>5e-4&&!b.lily;R0[E+8]=N?Math.sin(b.tumb)*.9:0,R0[E+9]=N?Math.sin(b.tumb2)*.9:0,R0[E+10]=0,R0[E+11]=0,r++}j0=r;let h=0;const T=(c,b,E,N,_,y)=>{if(h<kt){const w=h*6;Z0[w]=c,Z0[w+1]=b,Z0[w+2]=E,Z0[w+3]=N,Z0[w+4]=_,Z0[w+5]=y,h++}};for(const c of K0){const b=k((c.on-c.life)/2.5,0,1);T(c.x,.006-b*.05,c.z,c.r*1.25,0,1-b)}for(const c of be)T(c.x,c.y,c.z,c.r,1,1);if(Z)for(let c=0;c<100;c++){const b=c*5,E=Z[b+1];T(Z[b],E,Z[b+2],Z[b+4]*(1+E*.3),2,.92/(1+E*.4))}Pe=h;const F=c0;f[0]=F,f[1]=p0,f[2]=Math.sin(F*.11)*.006+Math.sin(F*.37)*.002,f[3]=Math.cos(F*.09)*.006,f[4]=F*.012,f[5]=F*.009,f[6]=-F*.015,f[7]=F*.021,f[8]=F*.0031,f[9]=F*.0023,f[10]=Ie+p0*.5,f[11]=0,f[12]=0,f[13]=G<=400?0:4,f[14]=p0>0?G<=400?1:3:0,f[15]=.2};let j0=0,Pe=0;const Kt=()=>{e.bindBuffer(e.UNIFORM_BUFFER,D),e.bufferSubData(e.UNIFORM_BUFFER,0,f),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,0,i),e.bindBufferBase(e.UNIFORM_BUFFER,1,D),S(9,zt),e.texSubImage2D(e.TEXTURE_2D,0,0,0,Se,B0,e.RGBA,e.FLOAT,x0),S(14,A.noise),S(12,A.atlas),S(11,A.scale),S(7,A.tile),S(8,A.ring),S(4,je),S(5,Nt),S(6,$e),S(10,Mt),S(0,tt),S(1,ot),S(2,at),e.disable(e.DEPTH_TEST),e.disable(e.CULL_FACE),e.disable(e.SCISSOR_TEST),e.colorMask(!0,!0,!0,!0),e.depthMask(!0)},vt=a=>{if(Ue){e.viewport(0,0,A0,A0),J0.n&&(e.bindFramebuffer(e.FRAMEBUFFER,et[Ae]),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.colorMask(!0,!0,!1,!1),e.useProgram(C.splat),e.bindVertexArray(St),e.bindBuffer(e.ARRAY_BUFFER,gt),e.bufferData(e.ARRAY_BUFFER,pe.subarray(0,J0.n*4),e.DYNAMIC_DRAW),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,J0.n),e.disable(e.BLEND),e.colorMask(!0,!0,!0,!0),J0.n=0),e.useProgram(C.sim),e.bindVertexArray(A.vao0);for(let s=0;s<a;s++)S(13,qe[Ae]),e.bindFramebuffer(e.FRAMEBUFFER,et[1-Ae]),e.drawArrays(e.TRIANGLES,0,3),Ae=1-Ae}},jt=()=>{S(13,qe[Ae]),S(0,null),e.bindFramebuffer(e.FRAMEBUFFER,Vo),e.viewport(0,0,ae,ae),e.useProgram(C.surf),e.bindVertexArray(A.vao0),e.drawArrays(e.TRIANGLES,0,3),Ue&&j0&&(e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.useProgram(C.dim),e.bindVertexArray(Oe),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,j0),e.disable(e.BLEND)),S(0,tt),S(1,null),e.bindFramebuffer(e.FRAMEBUFFER,Go),e.viewport(0,0,re,re),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.useProgram(C.cau),e.bindVertexArray(A.vaoCau),e.drawElements(e.TRIANGLES,A.nC,e.UNSIGNED_SHORT,0),S(1,ot),e.disable(e.BLEND)},$t=()=>{S(2,null),e.bindFramebuffer(e.FRAMEBUFFER,Wo),e.viewport(0,0,se,se),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.useProgram(C.fsh),e.bindVertexArray(A.vaoFish),e.drawElementsInstanced(e.TRIANGLES,A.nB,e.UNSIGNED_SHORT,0,Q.length),j0&&(e.useProgram(C.lsh),e.bindVertexArray(Oe),e.drawElementsInstanced(e.TRIANGLES,A.QN,e.UNSIGNED_SHORT,0,j0)),e.disable(e.BLEND),S(2,at)},Zt=()=>{S(3,null),e.bindFramebuffer(e.FRAMEBUFFER,Xo),e.viewport(0,0,G,G),e.clearDepth(1),e.clear(e.DEPTH_BUFFER_BIT),e.useProgram(C.bot),e.bindVertexArray(A.vao0),e.drawArrays(e.TRIANGLES,0,3),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.useProgram(C.body),e.uniform1f(Ct,0),e.bindVertexArray(A.vaoFish),e.drawElementsInstanced(e.TRIANGLES,A.nB,e.UNSIGNED_SHORT,0,Q.length),e.depthMask(!1),e.colorMask(!0,!0,!0,!1),e.enable(e.BLEND),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA),e.useProgram(C.fin),e.drawElementsInstanced(e.TRIANGLES,A.nF,e.UNSIGNED_SHORT,A.nB*2,Q.length),e.disable(e.BLEND),e.disable(e.DEPTH_TEST),e.depthMask(!0),e.colorMask(!0,!0,!0,!0),S(3,Bt)},Jt=()=>{e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,G,G),e.useProgram(C.comp),e.bindVertexArray(A.vao0),e.drawArrays(e.TRIANGLES,0,3),e.enable(e.SCISSOR_TEST),e.scissor(0,0,G,G),e.colorMask(!0,!0,!0,!1),e.depthMask(!0),e.clearDepth(1),e.clear(e.DEPTH_BUFFER_BIT),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.useProgram(C.body),e.uniform1f(Ct,1),e.bindVertexArray(A.vaoFish),e.drawElementsInstanced(e.TRIANGLES,A.nB,e.UNSIGNED_SHORT,0,Q.length),e.disable(e.DEPTH_TEST),e.enable(e.BLEND),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA),j0&&(e.useProgram(C.leaf),e.bindVertexArray(Oe),e.drawElementsInstanced(e.TRIANGLES,A.QN,e.UNSIGNED_SHORT,0,j0)),Pe&&(e.useProgram(C.pt),e.bindVertexArray(It),e.drawArrays(e.POINTS,0,Pe)),e.disable(e.BLEND),e.disable(e.SCISSOR_TEST),e.colorMask(!0,!0,!0,!0),e.bindVertexArray(null),e.bindBufferBase(e.UNIFORM_BUFFER,0,null),e.bindBufferBase(e.UNIFORM_BUFFER,1,null)},eo=()=>{j0&&(e.bindBuffer(e.ARRAY_BUFFER,Lt),e.bufferData(e.ARRAY_BUFFER,R0.subarray(0,j0*12),e.DYNAMIC_DRAW)),Pe&&(e.bindBuffer(e.ARRAY_BUFFER,Dt),e.bufferData(e.ARRAY_BUFFER,Z0.subarray(0,Pe*6),e.DYNAMIC_DRAW))},ea=(a,s)=>{const o=Math.min(s,.1),r=o>.05?2:1;for(let F=0;F<r;F++)Qt(o/r);Kt(),eo(),Ge+=o;const h=G<=400?1/30:1/60;let T=0;for(;Ge>=h&&T<3;)Ge-=h,T++;T>=3&&(Ge=0),vt(T),jt(),$t(),Zt(),Jt()};if(!t.home){for(const a of Q)a.tt=0;for(let a=0;a<300||a<1200&&Math.hypot(Q.reduce((s,o)=>s+o.x,0),Q.reduce((s,o)=>s+o.z,0))>.3*Q.length;a++)Yt(.05);J0.n=0}if(Qt(1/30),t.home){const a=Q[0];b0(a.x+.02,a.z-.02,.03,-.022)}else{const a=Q[0];b0(a.x,a.z,.03,-.015)}Kt(),eo(),vt(G<=400?10:22);for(let a=0;a<3;a++)b0((n()-.5)*1.6,(n()-.5)*1.6,.024,-.012);return vt(G<=400?6:12),jt(),$t(),Zt(),Jt(),e.bindFramebuffer(e.FRAMEBUFFER,null),ea};if(A.done)return u0();const q0=Object.values(C);if(e.getExtension("KHR_parallel_shader_compile")&&q0.every(i=>e.getProgramParameter(i,37297)))return u0();t.linked(q0);let _0=null;return(i,D)=>_0?_0(i,D):t.linked(q0)?(_0=u0())(i,D):t.WAIT}})}()})(window.PrintsRtReal&&window.PrintsRtReal.drop06||window.__protoMain&&window.Proto);
