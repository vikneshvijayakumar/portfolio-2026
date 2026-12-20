/**
 * Hero background: a slow sheet of silk, drawn by one fragment shader on a raw WebGL
 * canvas (no three.js). The pointer drags the folds a little. Stops when off screen or
 * the tab is hidden; reduced motion draws a single still frame.
 */
const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `
precision highp float;
uniform vec2 res;
uniform float t;
uniform vec2 m;
uniform vec3 c0;
uniform vec3 c1;
uniform vec3 c2;

float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}

void main(){
  vec2 uv=gl_FragCoord.xy/res;
  vec2 p=(gl_FragCoord.xy-.5*res)/res.y;
  float d=length(p-m*vec2(res.x/res.y,1.)*.5);
  p+=.12*(m-.0)*exp(-d*2.5);
  vec2 q=vec2(fbm(p*1.4+t*.05),fbm(p*1.4-t*.04+3.1));
  vec2 r=vec2(fbm(p*1.6+2.*q+vec2(1.7,9.2)+t*.07),fbm(p*1.6+2.*q+vec2(8.3,2.8)-t*.06));
  float f=fbm(p*1.2+2.4*r);
  // Thin bright ridges where the folds catch the light.
  float ridge=pow(1.-abs(sin(f*9.+r.x*4.)),6.);
  vec3 col=mix(c0,c1,smoothstep(.2,.9,f));
  col=mix(col,c2,ridge*.55*smoothstep(.1,.8,r.y));
  col*=.9+.15*uv.y;
  gl_FragColor=vec4(col,1.);
}`;

type RGB = [number, number, number];
const PALETTE: Record<"light" | "dark", RGB[]> = {
  light: [[0.93, 0.91, 0.86], [0.75, 0.79, 0.68], [0.12, 0.23, 0.18]],
  dark: [[0.05, 0.06, 0.055], [0.13, 0.2, 0.16], [0.85, 0.95, 0.42]],
};

export interface Silk {
  setTheme(theme: "light" | "dark"): void;
  setPointer(x: number, y: number): void;
  dispose(): void;
}

export function mountSilk(canvas: HTMLCanvasElement, theme: "light" | "dark", still: boolean): Silk | null {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (k: string) => gl.getUniformLocation(prog, k);
  const [uRes, uT, uM, uC0, uC1, uC2] = ["res", "t", "m", "c0", "c1", "c2"].map(u);

  const setTheme = (th: "light" | "dark") => {
    const [a, b, c] = PALETTE[th];
    gl.uniform3fv(uC0, a);
    gl.uniform3fv(uC1, b);
    gl.uniform3fv(uC2, c);
  };
  setTheme(theme);

  // Half resolution: the silk is soft anyway, and it keeps the GPU cool.
  const scale = Math.min(window.devicePixelRatio, 2) * 0.5;
  const resize = () => {
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
  };
  resize();

  let mx = 0, my = 0, tx = 0, ty = 0, time = 12, raf = 0, visible = true, last = 0;
  const draw = () => {
    mx += (tx - mx) * 0.04;
    my += (ty - my) * 0.04;
    gl.uniform1f(uT, time);
    gl.uniform2f(uM, mx, my);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (now: number) => {
    time += Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    draw();
    raf = requestAnimationFrame(loop);
  };
  const start = () => {
    if (still || raf || !visible || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const ro = new ResizeObserver(() => {
    resize();
    draw();
  });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) start();
    else stop();
  });
  io.observe(canvas);
  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVis);
  draw();
  start();

  return {
    setTheme(th) {
      setTheme(th);
      draw();
    },
    setPointer(x, y) {
      tx = x;
      ty = y;
    },
    dispose() {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
