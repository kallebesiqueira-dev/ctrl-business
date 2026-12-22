"use client";

import { useEffect, useRef, type RefObject } from "react";

const VERT = `#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));
void main(){ gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0); }
`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uHover;
uniform float uClick;
uniform vec2 uClickPos;
out vec4 fragColor;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0; float a = 0.5;
  for(int i = 0; i < 5; i++){
    v += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = uv * vec2(uRes.x / uRes.y, 1.0);
  float speed = 0.18 + uHover * 0.42;
  float t = uTime * speed;
  vec2 flow = vec2(fbm(p * 2.4 + t), fbm(p * 2.4 - t + 4.2));
  float n = fbm(p * 3.1 + flow * 1.6 + vec2(t * 0.7, -t));
  float ridge = smoothstep(0.35, 0.85, n);
  vec3 deep = vec3(0.231, 0.027, 0.392);
  vec3 mid = vec3(0.427, 0.157, 0.851);
  vec3 bright = vec3(0.486, 0.227, 0.929);
  vec3 lilac = vec3(0.659, 0.333, 0.969);
  vec3 spec = vec3(0.953, 0.910, 1.0);
  vec3 col = mix(deep, mid, smoothstep(0.15, 0.55, n));
  col = mix(col, bright, ridge);
  col = mix(col, lilac, smoothstep(0.62, 0.92, n) * 0.7);
  float shine = pow(smoothstep(0.72, 0.98, n + 0.08 * sin(t * 3.0 + p.x * 6.0)), 2.0);
  col = mix(col, spec, shine * 0.55);
  vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
  float md = length((uv - uMouse) * aspect);
  float hoverGlow = smoothstep(0.34, 0.0, md) * (0.12 + uHover * 0.55);
  col += spec * hoverGlow;
  col += lilac * smoothstep(0.18, 0.0, md) * uHover * 0.35;
  float cd = length((uv - uClickPos) * aspect);
  float ring = smoothstep(0.08, 0.0, abs(cd - uClick * 0.42)) * (1.0 - uClick);
  col += spec * ring * 0.85;
  fragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function MoltenPurple({ hostRef }: { hostRef: RefObject<HTMLDivElement | null> }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
    if (!gl) return;
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const uRes = gl.getUniformLocation(program, "uRes");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uMouse = gl.getUniformLocation(program, "uMouse");
    const uHover = gl.getUniformLocation(program, "uHover");
    const uClick = gl.getUniformLocation(program, "uClick");
    const uClickPos = gl.getUniformLocation(program, "uClickPos");
    const mouse = { x: 0.5, y: 0.5 };
    const click = { x: 0.5, y: 0.5, age: 1 };
    let hover = 0;
    let hoverTarget = 0;

    const setPointer = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      mouse.x = (event.clientX - rect.left) / Math.max(rect.width, 1);
      mouse.y = 1 - (event.clientY - rect.top) / Math.max(rect.height, 1);
      host.style.setProperty("--lp-mx", `${mouse.x * 100}%`);
      host.style.setProperty("--lp-my", `${(1 - mouse.y) * 100}%`);
    };
    const onMove = (event: PointerEvent) => {
      hoverTarget = 1;
      setPointer(event);
    };
    const onEnter = (event: PointerEvent) => {
      hoverTarget = 1;
      setPointer(event);
    };
    const onLeave = () => {
      hoverTarget = 0;
    };
    const onClick = (event: PointerEvent) => {
      setPointer(event);
      click.x = mouse.x;
      click.y = mouse.y;
      click.age = 0;
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerdown", onClick);

    let raf = 0;
    const start = performance.now();
    const draw = (now: number) => {
      hover += (hoverTarget - hover) * 0.12;
      click.age = Math.min(1, click.age + 0.035);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uHover, hover);
      gl.uniform1f(uClick, click.age);
      gl.uniform2f(uClickPos, click.x, click.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onClick);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [hostRef]);

  return <canvas ref={ref} className="lp-footer-word-canvas" />;
}
