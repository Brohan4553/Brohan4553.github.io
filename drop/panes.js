/* One photo, cut into as many panes as there are entries. Whole, split, turned over, or joined again from the winners. */
const Panes = (() => {
  const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 a; layout(location=3) in vec4 b; layout(location=4) in float you;
uniform vec4 uGrid; // half size of a pane, half size of a joined pane (both -1..1)
uniform vec4 uCam;  // aspect, distance back, tilt x, tilt y
uniform vec4 uS;    // split, off, join, time
uniform vec4 uWin;  // photo window: centre, half size
uniform float uYou, uFlat, uWave;
out vec2 vUv; out vec3 vN; out vec3 vP; out vec2 vL; out vec2 vS; out float vK; out float vY; out float vR; flat out float vW;
mat3 rx(float t){float c=cos(t),s=sin(t);return mat3(1,0,0,0,c,s,0,-s,c);} mat3 ry(float t){float c=cos(t),s=sin(t);return mat3(c,0,-s,0,1,0,s,0,c);}
float ez(float t){t=clamp(t,0.,1.);return t*t*t*(t*(t*6.-15.)+10.);}
void main(){
  float A=uCam.x, w=b.z, r=b.w, J=ez(uS.z*1.25-r*.25)*w;
  vec2 c=mix(a.xy,b.xy,J), h=mix(a.zw,uGrid.zw,J);
  float s=uS.x, gap=1.-.085*s*(1.-uS.z)-.02*uS.z*s;
  float d=(a.x*.5+.5)*.62+r*.38, off=ez(uS.y*1.45-d)*(1.-w);
  float unit=min(a.z*A,a.w);
  vec3 q=vec3(p.xy*h*vec2(A,1.)*gap,(p.z-1.)*unit*.16*s);
  float t=uS.w, br=s*(1.-.75*uS.z);
  float yr=off*3.14159265+br*.13*sin(t*.7+a.x*4.+a.y*1.5)+uWave*.55*exp(-pow((a.x-uWave*2.6+1.3)*3.2,2.))*s;
  float xr=br*.09*sin(t*.55+a.y*5.-a.x*2.);
  mat3 R=ry(yr)*rx(xr); q=R*q; vec3 N=R*n;
  float z=br*.05*sin(t*.6+a.x*3.+a.y*4.)+w*s*uS.y*(.16*(1.-J))-(1.-w)*uS.z*1.1+you*uYou*s*.13+sin(off*3.14159)*.1;
  vec3 g=vec3(c*vec2(A,1.),0.)+q+vec3(0,0,z);
  mat3 C=rx(uCam.z)*ry(uCam.w); g=C*g; N=C*N; g.z-=uCam.y;
  float D=3.2; gl_Position=vec4(g.x*D/A,g.y*D,(D-g.z)*.25-.25,D-g.z);
  if(uFlat>.5){gl_Position=vec4(p.xy,.5,1.);N=vec3(0,0,1);}
  vec2 e=uFlat>.5?p.xy:c+p.xy*h; vUv=uWin.xy+e*vec2(1.,-1.)*uWin.zw; vS=e; vN=N; vP=g; vL=p.xy; vK=abs(n.z)>.5?(n.z>0.?1.:-1.):0.; vY=you; vR=r; vW=w;
}`;
  const FS = `#version 300 es
precision highp float; uniform sampler2D uT; uniform vec4 uS; uniform vec4 uWin; uniform vec3 uSun; uniform vec2 uEye; uniform float uYou,uFlat,uRaw; uniform vec3 uInk,uGnd,uRim; uniform float uDep;
in vec2 vUv; in vec3 vN; in vec3 vP; in vec2 vL; in vec2 vS; in float vK; in float vY; in float vR; flat in float vW; out vec4 o;
float blob(vec2 u,vec2 c,vec2 r){vec2 d=(u-c)/r;return exp(-dot(d,d));}
void main(){
  float s=uFlat>.5?0.:uS.x;
  // the person stands nearer than the tunnel, so they move a little more
  float dep=max(blob(vUv,vec2(.52,.375),vec2(.10,.07)),blob(vUv,vec2(.50,.60),vec2(.17,.17)));
  vec2 u=vUv+uEye*(dep*uDep-.35)*(1.-s);
  vec3 c=texture(uT,u).rgb;
  // sun through the slats of the tunnel
  float x=vS.x+vS.y*.34, st=smoothstep(.2,.8,.5+.5*sin(x*7.-uSun.y*9.));
  if(uDep>.5){float shaft=smoothstep(-.55,.25,uSun.x*3.2-1.5-abs(x+.05));
  float lit=mix(shaft*mix(1.,st,uSun.z),1.,smoothstep(.75,1.,uSun.x));
  c*=.045+1.03*lit;}
  if(uFlat>.5){o=vec4(c,1);return;}
  vec3 N=normalize(vN),V=normalize(vec3(0,0,3.2)-vP),L=normalize(vec3(-1.1+sin(uS.w*.35)*.5,1.5,1.5)-vP),H=normalize(L+V);
  float dif=max(dot(N,L),0.),sp=pow(max(dot(N,H),0.),90.),fr=pow(1.-max(dot(N,V),0.),4.);
  vec3 col;
  if(vK>.5){ // front
    vec2 e=smoothstep(vec2(.86),vec2(1.),abs(vL)); float ed=max(e.x,e.y)*s;
    col=c*mix(1.,mix(mix(.64+.36*dif,.55+.75*dif,uDep),1.,uS.z),s)+vec3(1.,.95,.86)*sp*.20*s*(1.-uS.z)+fr*.12*s+ed*.05*(.4+dif);
    float on=vW*smoothstep(.45,.95,uS.y)*(1.-uS.z); col=mix(col,c*1.42+vec3(.05,.042,.03),on); col+=uRim*on*smoothstep(.90,1.,max(abs(vL.x),abs(vL.y)))*.5; col=mix(col,uRim,on*(1.-uDep)*smoothstep(.86,.9,max(abs(vL.x),abs(vL.y)))); 
    float rim=smoothstep(.80,.9,max(abs(vL.x),abs(vL.y)))*vY*uYou*s; col=mix(col,uInk,rim);
  } else if(vK<-.5){ // back: dark felt
    float g=fract(sin(dot(floor(vL*46.),vec2(12.99,78.2))+vR*9.)*43758.5); col=vec3(.030,.037,.034)*(.55+.9*dif)+(g-.5)*.008+vec3(.8,.9,1.)*sp*.05;
    float rim=smoothstep(.80,.9,max(abs(vL.x),abs(vL.y)))*vY*uYou; col=mix(col,uInk*.8,rim);
  } else col=c*.35+vec3(.75,.72,.66)*(.06+.5*dif)*.5;
  float far=clamp((-vP.z-.25)*.8,0.,1.)*(1.-vW)*uS.z; col=mix(col,uGnd,far*.96);
  o=vec4(col,1);
}`;
  const CUBE = (() => { const v = []; for (const [ax, sg] of [[2, 1], [2, -1], [0, 1], [0, -1], [1, 1], [1, -1]]) { const U = (ax + 1) % 3, W = (ax + 2) % 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const p = [0, 0, 0], n = [0, 0, 0]; p[ax] = sg; p[U] = a; p[W] = b; n[ax] = sg; v.push(...p, ...n) } } return new Float32Array(v) })();
  return class {
    constructor(cv, src, photo, look = {}) {
      const gl = this.gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw Error('no webgl'); this.cv = cv; this.ph = photo; this.ready = false; this.look = { gnd: [.012, .02, .016], rim: [1, .93, .8], ink: [1, .36, .2], dep: 0, ...look };
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o };
      const P = this.P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P); this.u = new Proxy({}, { get: (o, k) => o[k] ??= gl.getUniformLocation(P, k) });
      gl.bindVertexArray(gl.createVertexArray()); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, CUBE, gl.STATIC_DRAW); for (const [i, o] of [[0, 0], [1, 12]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, o) }
      this.ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.ib); for (const [i, n, o] of [[2, 4, 0], [3, 4, 16], [4, 1, 32]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 36, o); gl.vertexAttribDivisor(i, 1) }
      gl.enable(gl.DEPTH_TEST);  this.S = { split: 0, off: 0, join: 0, you: 0, wave: 0, back: 0, tx: 0, ty: 0, sun: 1, slat: 0, pan: 0, x: .5, y: .5, zoom: 1, ex: 0, ey: 0 };
      const im = new Image(); im.decoding = 'async'; im.src = src; this.loaded = im.decode().then(() => self.createImageBitmap ? createImageBitmap(im, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).catch(() => im) : im).then(im => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8); this.ready = true });
    }
    // n entries in rows of nearly equal length; the drawn ones and yours are numbers counted from 1
    wall(n, win, you, jc = 4, jr = 3, rows = 0) {
      rows ||= Math.max(1, Math.round(Math.sqrt(n * this.h / this.w))); const at = [0], D = new Float32Array(n * 9); this.n = n; this.j = [jc, jr]; let i = 0;
      for (let r = 0; r < rows; r++) { const c = Math.floor((r + 1) * n / rows) - Math.floor(r * n / rows); for (let k = 0; k < c; k++) at[++i] = [(k + .5) / c * 2 - 1, 1 - (r + .5) / rows * 2, 1 / c, 1 / rows] }
      // each winner joins the free place nearest to where it stood
      const goal = {}; if (win.length === jc * jr) for (let f = 0; f < jc * jr; f++) { const F = [(f % jc + .5) / jc * 2 - 1, 1 - ((f / jc | 0) + .5) / jr * 2]; let b = 0, bd = 9; for (const k of win) { if (goal[k]) continue; const d = Math.hypot(at[k][0] - F[0], at[k][1] - F[1]); if (d < bd) { bd = d; b = k } } goal[b] = F }
      for (let k = 1; k <= n; k++) { const g = goal[k] || at[k]; D.set([...at[k], g[0], g[1], win.includes(k) ? 1 : 0, Math.abs(Math.sin(k * 91.7 + 3.1) * 43758.5) % 1, you.includes(k) ? 1 : 0], (k - 1) * 9) }
      this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.ib); this.gl.bufferData(this.gl.ARRAY_BUFFER, D, this.gl.STATIC_DRAW); this.youAt = at[you[0]] || [0, 0]; this.youH = 1 / rows;
    }
    size(w, h, dpr) { this.w = w; this.h = h; const W = Math.round(w * dpr), H = Math.round(h * dpr); if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H } this.gl.viewport(0, 0, W, H) }
    // half of the photo window that covers the screen at zoom 1
    window(cover) { const A = this.w / this.h, P = this.ph[0] / this.ph[1]; let hw = cover / 2, hh = hw * P / A; if (hh > .5) { hh = .5; hw = hh * A / P } return [hw, hh] }
    // where a pane stands on the screen, for the label
    spot(z = 0) { const s = this.S, A = this.w / this.h, [x, y] = this.youAt, cx = Math.cos(s.tx), sx = Math.sin(s.tx), cy = Math.cos(s.ty), sy = Math.sin(s.ty); let X = x * A * cy + z * sy, Z = -x * A * sy + z * cy, Y = y; const Y2 = Y * cx - Z * sx, Z2 = Y * sx + Z * cx - s.back, k = 3.2 / (3.2 - Z2); return [(X * k / A * .5 + .5) * this.w, (.5 - Y2 * k * .5) * this.h, k * this.h * this.youH / 2] }
    kill() { this.ready = false; this.gl.getExtension('WEBGL_lose_context')?.loseContext() }
    draw(t) {
      if (!this.ready) return; const gl = this.gl, u = this.u, s = this.S, A = this.w / this.h, [hw, hh] = this.window(s.cover ?? 1), z = 1 / s.zoom;
      gl.clearColor(...this.look.gnd, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform4f(u.uGrid, 0, 0, 1 / this.j[0], 1 / this.j[1]); gl.uniform4f(u.uCam, A, s.back, s.tx, s.ty); gl.uniform4f(u.uS, s.split, s.off, s.join, t); gl.uniform4f(u.uWin, s.x, s.y, hw * z, hh * z); gl.uniform1f(u.uYou, s.you); gl.uniform1f(u.uWave, s.wave); gl.uniform3f(u.uSun, s.sun, s.pan, s.slat); gl.uniform2f(u.uEye, s.ex, s.ey); const k = this.look; gl.uniform3f(u.uInk, ...k.ink); gl.uniform3f(u.uGnd, ...k.gnd); gl.uniform3f(u.uRim, ...k.rim); gl.uniform1f(u.uDep, k.dep);
      const flat = s.split < .001; gl.uniform1f(u.uFlat, flat ? 1 : 0); if (flat) gl.drawArrays(gl.TRIANGLES, 0, 6); else gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, this.n)
    }
  }
})();
