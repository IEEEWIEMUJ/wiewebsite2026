import { useEffect, useRef } from 'react';

const VERTEX = `
attribute vec2 a;
varying vec2 vUv;
void main() {
  vUv = a * .5 + .5;
  gl_Position = vec4(a, 0., 1.);
}`;

const FRAGMENT = `
precision highp float;
varying vec2 vUv;
uniform float uTime, uSpeed, uScale, uRotation, uNoise;
uniform vec3 uColor;

float noise(vec2 p) {
  vec2 r = 2.718281828 * sin(2.718281828 * p);
  return fract(r.x * r.y * (1. + p.x));
}

void main() {
  float c = cos(uRotation), s = sin(uRotation);
  vec2 tex = mat2(c, -s, s, c) * (vUv * uScale) * uScale;
  float t = uSpeed * uTime;
  tex.y += .03 * sin(8. * tex.x - t);
  float pattern = .6 + .4 * sin(5. * (tex.x + tex.y + cos(3. * tex.x + 5. * tex.y) + .02 * t)
    + sin(20. * (tex.x + tex.y - .1 * t)));
  vec3 colour = uColor * pattern - noise(gl_FragCoord.xy) / 15. * uNoise;
  gl_FragColor = vec4(colour, 1.);
}`;

const FRAME = 1000 / 40; // the folds drift slowly, so more frames than this can't be seen

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** Slowly moving purple folds behind every page. Drawn directly, so it needs no 3D library. */
export default function Silk({ speed = 5, scale = 1, color = '#7b7481', noiseIntensity = 1.5, rotation = 0 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
    if (!gl) return undefined; // the plain gradient behind stays visible

    const program = gl.createProgram();
    [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      canvas.style.display = 'none';
      return undefined;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);

    const at = (name) => gl.getUniformLocation(program, name);
    gl.uniform1f(at('uSpeed'), speed);
    gl.uniform1f(at('uScale'), scale);
    gl.uniform1f(at('uRotation'), rotation);
    gl.uniform1f(at('uNoise'), noiseIntensity);
    gl.uniform3fv(at('uColor'), toRgb(color));
    const uTime = at('uTime');

    let frame;
    let last = 0;
    let time = 0;
    const draw = () => {
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw();
    };
    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      const passed = now - last;
      if (passed < FRAME - 2) return;
      last = now;
      time += Math.min(passed, 100) / 10000;
      draw();
    };
    resize();
    frame = requestAnimationFrame(tick);
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const onLost = () => {
      cancelAnimationFrame(frame);
      canvas.style.display = 'none';
    };
    canvas.addEventListener('webglcontextlost', onLost);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', onLost);
    };
  }, [speed, scale, color, noiseIntensity, rotation]);

  return <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />;
}
