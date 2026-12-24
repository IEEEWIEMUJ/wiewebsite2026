import React, { useEffect, useRef, useState } from "react";
import womanClean from "../assets/woman_clean.webp";
import worldMap from "../assets/world_map.webp";
import womanStill from "../assets/woman.webp";

// Size of woman_clean.webp. All positions in the shader are in its pixels.
const W = 650;
const H = 1060;

const VERTEX = `
attribute vec2 a;
varying vec2 p;
void main() {
  p = vec2(a.x * .5 + .5, .5 - a.y * .5) * vec2(${W}., ${H}.);
  gl_Position = vec4(a, 0., 1.);
}`;

const FRAGMENT = `
precision highp float;
varying vec2 p;
uniform sampler2D woman, land;
uniform float time, px;

const vec2 GLOBE = vec2(325., 590.);
const vec2 NECK = vec2(325., 400.);
const float R = 157.;
const float TAU = 6.2831853;

mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

// Where in the still photo this point comes from: breathing, a slow head movement, hands lifting
vec2 still(vec2 q, float breath) {
  float head = 1. - smoothstep(330., 460., q.y);
  float tilt = .026 * sin(time * .62) + .009 * sin(time * 1.13);
  vec2 h = NECK + turn(-tilt * head) * (q - NECK);
  h.y -= head * 3. * sin(time * .47);
  float chest = 1. - smoothstep(560., 1000., q.y);
  float hands = smoothstep(620., 700., q.y) * (1. - smoothstep(790., 960., q.y));
  h.y += 5. * breath * chest + 3. * breath * hands;
  h.x -= (q.x - 325.) * .012 * breath * smoothstep(400., 520., q.y) * (1. - smoothstep(700., 960., q.y));
  return h;
}

// One full orbit line. x: brightness, y: 1 on the half in front of the globe
vec2 orbit(vec2 q, vec2 size, float tilt, float speed) {
  q = turn(tilt) * q;
  vec2 n = q / size;
  float f = length(n);
  float d = abs(f - 1.) * f / max(length(q / (size * size)), 1e-5);
  float line = 1. - smoothstep(.5, .5 + 1.6 * px, d);
  float along = fract(sign(speed) * (atan(n.y, n.x) - time * speed) / TAU);
  float light = pow(along, 7.);
  float a = time * speed;
  float dot_ = exp(-pow(length(q - size * vec2(cos(a), sin(a))) / 5., 2.));
  return vec2(line * (.3 + .7 * light) + exp(-d * .28) * light * .3 + dot_ * 1.3, step(0., n.y));
}

float spark(vec2 q, float id) {
  float seed = fract(sin(id * 91.7) * 4375.5);
  float life = fract(time * (.09 + .05 * seed) + seed * 7.);
  vec2 at = vec2((fract(seed * 17.3) - .5) * 430., 130. - life * 330.);
  at.x += 9. * sin(time * .7 + id);
  return exp(-pow(length(q - at) / (1.8 + 1.4 * seed), 2.)) * sin(life * 3.1416);
}

void main() {
  float breath = sin(time * 1.35);
  float glow = .5 + .5 * sin(time * 1.1);
  vec2 q = still(p, breath);
  vec4 photo = texture2D(woman, q / vec2(${W}., ${H}.));
  vec3 col = photo.rgb;
  float alpha = photo.a;
  float hand = smoothstep(.02, .12, photo.r - .8 * photo.b) * step(655., q.y) * alpha;

  vec2 centre = GLOBE - vec2(0., 5. + 5. * sin(time * .9));
  vec2 g = p - centre;
  float r = length(g);

  // Light from the globe on her clothes, hands and face
  float near = exp(-max(r - R, 0.) / 55.);
  col += (vec3(.34, .1, .66) * near * (.55 + .3 * glow) * (1. - hand * .75) + col * vec3(.5, .3, .6) * exp(-r / 260.) * glow * .55) * alpha;

  vec2 o1 = orbit(g - vec2(0., 2.), vec2(272., 74.), -.05, .75);
  vec2 o2 = orbit(g - vec2(0., 2.), vec2(236., 52.), .42, -.55);
  vec3 lineColour = vec3(.9, .76, 1.);
  float back = o1.x * (1. - o1.y) + o2.x * (1. - o2.y) * .7;
  float front = o1.x * o1.y + o2.x * o2.y * .7;

  float s = 0.;
  for (int i = 1; i <= 14; i++) s += spark(g, float(i));

  float add = back * (1. - hand);
  col += lineColour * add;
  alpha = max(alpha, min(add, 1.));

  // The turning globe
  float disc = 1. - smoothstep(R - 1.2 * px, R + .4 * px, r);
  if (disc > 0.) {
    vec2 u = g / R;
    float z = sqrt(max(1. - dot(u, u), 0.));
    vec3 n = vec3(u.x, -u.y, z);
    n.xy = turn(.2) * n.xy;
    n.yz = turn(-.28) * n.yz;
    vec2 uv = vec2(fract((atan(n.x, n.z) - time * .2 - .45) / TAU + .5), .5 - asin(clamp(n.y, -1., 1.)) / 3.14159265);
    float m = texture2D(land, uv).r;
    float ground = smoothstep(.42, .58, m);
    float coast = exp(-pow((m - .5) / .2, 2.));
    float rim = pow(1. - z, 2.4);
    vec3 ball = mix(vec3(.09, .015, .24), vec3(.17, .04, .42), .5 + .5 * u.y);
    ball = mix(ball, vec3(.47, .27, .74) * (.72 + .4 * z), ground * .92);
    ball += vec3(.75, .55, .95) * coast * .5 * smoothstep(0., .35, z);
    ball += vec3(.62, .36, .98) * rim * (.85 + .2 * glow);
    ball += vec3(.3, .16, .5) * exp(-pow(length(u - vec2(-.38, -.5)) / .42, 2.));
    ball += lineColour * back * .12;
    float over = disc * (1. - hand);
    col = mix(col, ball, over);
    alpha = max(alpha, over);
  }

  float top = front * (1. - hand) + s * .85;
  col += lineColour * top;
  alpha = max(alpha, min(top, 1.));

  // Fades out softly towards the bottom
  float fade = p.y < 860. ? 1. - .5 * smoothstep(725., 860., p.y) : .5 * (1. - smoothstep(860., 1020., p.y));
  gl_FragColor = vec4(min(col, 1.), alpha) * fade;
}`;

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

function createScene(canvas) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) throw new Error("WebGL is not available");
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) || "Shader failed");
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Shader failed");
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);

  const texture = (unit, name, img, wrap) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
  };
  const time = gl.getUniformLocation(program, "time");
  const px = gl.getUniformLocation(program, "px");

  return {
    setImages(woman, land) {
      texture(0, "woman", woman, gl.CLAMP_TO_EDGE);
      texture(1, "land", land, gl.REPEAT);
    },
    draw(seconds) {
      const width = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
      if (!width) return;
      if (canvas.width !== width) {
        canvas.width = width;
        canvas.height = Math.round((width * H) / W);
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      gl.uniform1f(px, W / width);
      gl.uniform1f(time, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    free: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

/** The woman breathing softly while the globe turns above her hands. */
export default function LivingPortrait({ alt }) {
  const holder = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (failed) return undefined;
    const canvas = document.createElement("canvas");
    holder.current.append(canvas);
    let frame = 0;
    let ended = false;
    let observer;
    let scene;
    const onLost = () => !ended && setFailed(true);
    canvas.addEventListener("webglcontextlost", onLost);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    try {
      scene = createScene(canvas);
    } catch {
      setFailed(true);
      return () => canvas.remove();
    }

    Promise.all([loadImage(womanClean), loadImage(worldMap)])
      .then(([woman, land]) => {
        if (ended) return;
        scene.setImages(woman, land);
        const start = performance.now();
        const loop = (now) => {
          scene.draw(Math.max(0, now - start) / 1000);
          if (!calm) frame = requestAnimationFrame(loop);
        };
        // Rests while it is off the screen
        observer = new IntersectionObserver(([entry]) => {
          cancelAnimationFrame(frame);
          if (entry.isIntersecting) frame = requestAnimationFrame(loop);
        });
        observer.observe(canvas);
        canvas.classList.add("is-ready");
      })
      .catch(() => !ended && setFailed(true));

    return () => {
      ended = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      scene.free();
      canvas.remove();
    };
  }, [failed]);

  if (failed) return <img className="about-woman-still" src={womanStill} width="1692" height="1332" alt={alt} />;
  return <div ref={holder} className="about-woman" role="img" aria-label={alt} />;
}
