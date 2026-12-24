// Draws the Team intro photo: grey at first, with colour spreading out from the middle.
// The graphics chip does all of it in one step per frame, so it stays smooth on phones too.
const VERTEX = `
attribute vec2 a;
varying vec2 p;
void main() {
  p = a;
  gl_Position = vec4(a, 0., 1.);
}`;

const FRAGMENT = `
precision mediump float;
varying vec2 p;
uniform sampler2D photo;
uniform vec2 cover, size;
uniform float reach;
void main() {
  vec3 colour = texture2D(photo, vec2(.5) + vec2(p.x, -p.y) * .5 * cover).rgb;
  vec3 grey = vec3(dot(colour, vec3(.2126, .7152, .0722)));
  float far = length(p * size) / length(size);
  vec3 c = mix(grey, colour, 1. - smoothstep(reach - .3, reach, far)) * .7;
  float glow = max(1. - length(p) / .99, 0.);
  gl_FragColor = vec4(mix(c, vec3(.235, .035, .424), .8 * glow), 1.);
}`;

/** Returns draw(reach), or null when this device can't do it. `reach` runs from 0 to 1.3. */
export function createWave(canvas, image) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
  if (!gl) return null;
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const at = (name) => gl.getUniformLocation(program, name);
  const [cover, size, reachAt] = [at('cover'), at('size'), at('reach')];

  return (reach) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.round(canvas.clientWidth * dpr);
    const height = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    // Same crop as background-size: cover
    const shape = (width / height) / (image.naturalWidth / image.naturalHeight);
    gl.uniform2f(cover, Math.min(shape, 1), Math.min(1 / shape, 1));
    gl.uniform2f(size, width, height);
    gl.uniform1f(reachAt, reach);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
