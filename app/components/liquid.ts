// Liquid ink behind the pointer: a small stable-fluids simulation (advect,
// project, splat) whose dye is cut at a threshold, so it reads as flat ink
// with a screentone rim. The canvas blends with `difference`: text under the
// liquid inverts and stays readable, and the katana cursor stays native.
// Over the hero print it does not invert: it uncovers the painted dragon,
// drawn on .hero-reveal so it sits under the headline.

const SIM = 128; // velocity rows
const DYE = 512; // ink rows
const JACOBI = 18;
// Maps every pixel outside the print (the test needs w > 0).
const NOWHERE = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 9, 9, 0, 1];
const IDLE_MS = 4000; // longer than the ink takes to fade

const VERT = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}`;

// Distances and velocities are in viewport heights, so cells are square.
const HEAD = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 o;
uniform sampler2D a, b;
uniform vec2 px, from, to, push;
uniform float aspect, dt, radius, fade;
float ink() {
  vec2 p = uv * vec2(aspect, 1.0) - from, d = to - from;
  p -= d * clamp(dot(p, d) / max(dot(d, d), 1e-9), 0.0, 1.0);
  return radius > 0.0 ? exp(-dot(p, p) / (radius * radius)) : 0.0;
}
vec2 back() { return uv - dt * texture(b, uv).xy / vec2(aspect, 1.0); }
#define L texture(a, uv - vec2(px.x, 0.0))
#define R texture(a, uv + vec2(px.x, 0.0))
#define B texture(a, uv - vec2(0.0, px.y))
#define T texture(a, uv + vec2(0.0, px.y))
`;

const FRAG = {
  velocity: `void main() {
    vec2 v = texture(a, back()).xy * exp(-1.1 * dt);
    o = vec4(mix(v, push, ink()), 0.0, 1.0);
  }`,
  curl: `void main() { o = vec4(0.5 * (R.y - L.y - T.x + B.x)); }`,
  // Vorticity confinement: keeps the eddies, so the edges tear.
  vorticity: `void main() {
    vec2 n = vec2(abs(T.x) - abs(B.x), abs(L.x) - abs(R.x));
    n *= 26.0 * texture(a, uv).x / (length(n) + 1e-4);
    o = vec4(clamp(texture(b, uv).xy + n * dt, -6.0, 6.0), 0.0, 1.0);
  }`,
  divergence: `void main() { o = vec4(0.5 * (R.x - L.x + T.y - B.y)); }`,
  pressure: `void main() { o = vec4(0.25 * (L.x + R.x + B.x + T.x - texture(b, uv).x)); }`,
  project: `void main() {
    o = vec4(texture(b, uv).xy - 0.5 * vec2(R.x - L.x, T.x - B.x), 0.0, 1.0);
  }`,
  dye: `void main() { o = vec4(max(texture(a, back()).x * exp(-fade * dt), ink())); }`,
  // Screentone dots grow into the solid: the same 45° grid as the hero.
  show: `uniform vec3 paper, accent;
  uniform float edge, cell;
  uniform vec2 view;
  uniform mat4 inverse_;
  void main() {
    // Not over the print: that part belongs to the painted dragon.
    vec4 q = inverse_ * vec4(uv.x * view.x, (1.0 - uv.y) * view.y, 0.0, 1.0);
    float outside = step(0.5 * q.w, max(abs(q.x), abs(q.y)));
    float d = texture(a, uv).x, w = max(fwidth(d), 1e-4);
    float solid = smoothstep(0.3 - w, 0.3 + w, d);
    vec2 g = vec2(gl_FragCoord.x + gl_FragCoord.y, gl_FragCoord.y - gl_FragCoord.x) * 0.7071 / cell;
    float r = sqrt(clamp((d - 0.2) / 0.1, 0.0, 1.0)) * 0.5, s = 0.75 / cell;
    float dot_ = r > 0.0 ? 1.0 - smoothstep(r - s, r + s, length(fract(g) - 0.5)) : 0.0;
    float k = max(solid, dot_);
    o = vec4(gl_FragCoord.y < edge ? accent : paper, 1.0) * k * outside;
  }`,
  // The print's own pixels: where each one lands on screen, it reads the ink.
  reveal: `uniform vec3 tint;
  uniform mat4 forward;
  uniform vec2 view;
  uniform vec3 zoom; // the picture inside the print: shift, then scale
  void main() {
    vec4 q = forward * vec4(uv.x - 0.5, 0.5 - uv.y, 0.0, 1.0);
    float d = texture(a, vec2(q.x / view.x, q.w - q.y / view.y) / q.w).x;
    float w = max(fwidth(d), 1e-4);
    float k = smoothstep(0.2 - w, 0.2 + w, d);
    // A hard jade line where one dragon tears into the other.
    float rim = 1.0 - smoothstep(0.225 - w, 0.225 + w, d);
    // The painted copy is the right half of the video's frame.
    vec2 p = (vec2(uv.x, 1.0 - uv.y) - 0.5 - zoom.xy) / zoom.z + 0.5;
    vec3 c = mix(texture(b, vec2(0.5 + 0.5 * clamp(p.x, 0.002, 1.0), p.y)).rgb, tint, rim);
    o = vec4(c, 1.0) * k;
  }`,
};

type Name = keyof typeof FRAG;
type Target = { tex: WebGLTexture; fbo: WebGLFramebuffer | null; w: number; h: number };

/** Starts on the first mouse move. Returns the teardown. */
export function liquidCursor(): () => void {
  let stop: (() => void) | null = null;
  let lost = 0;
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.removeEventListener("pointermove", onMove);
    stop = start(() => {
      stop = null;
      if (++lost <= 3) window.addEventListener("pointermove", onMove, { passive: true });
    });
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  return () => {
    window.removeEventListener("pointermove", onMove);
    stop?.();
  };
}

function start(onLost: () => void): (() => void) | null {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { antialias: false, depth: false });
  if (!context) return null;
  const gl = context;
  const release = () => gl.getExtension("WEBGL_lose_context")?.loseContext();
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = String(gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  if (
    !gl.getExtension("EXT_color_buffer_float") ||
    /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpu)
  ) {
    release();
    return null;
  }

  const programs = {} as Record<Name, WebGLProgram>;
  for (const name of Object.keys(FRAG) as (Name)[]) {
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, HEAD + FRAG[name]],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn("[liquid]", name, gl.getShaderInfoLog(shader));
        release();
        return null;
      }
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.uniform1i(gl.getUniformLocation(program, "b"), 1);
    programs[name] = program;
  }
  const locations = new Map<string, WebGLUniformLocation | null>();

  /* ----- targets ----- */
  function target(rows: number, format: number): Target {
    const w = Math.max(1, Math.round((rows * canvas.width) / canvas.height));
    const tex = gl.createTexture();
    const fbo = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, format, w, rows);
    for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, key, gl.LINEAR);
    for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fbo, w, h: rows };
  }
  let targets: Target[] = [];
  let dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(window.innerWidth * dpr));
    canvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
    for (const t of targets) {
      gl.deleteTexture(t.tex);
      gl.deleteFramebuffer(t.fbo);
    }
    const { RG16F, R16F } = gl;
    targets = [RG16F, RG16F, R16F, R16F, R16F].map((format) => target(SIM, format));
    targets.push(target(DYE, R16F), target(DYE, R16F));
  }

  function pass(name: Name, out: Target | null, a: Target, b: { tex: WebGLTexture }, values: Record<string, number[]>) {
    const program = programs[name];
    gl.useProgram(program);
    [a, b].forEach((t, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, out?.fbo ?? null);
    gl.viewport(0, 0, out?.w ?? canvas.width, out?.h ?? canvas.height);
    for (const [key, v] of Object.entries({ ...values, px: [1 / a.w, 1 / a.h] })) {
      const id = `${name}.${key}`;
      if (!locations.has(id)) locations.set(id, gl.getUniformLocation(program, key));
      const at = locations.get(id)!;
      if (v.length === 1) gl.uniform1fv(at, v);
      else if (v.length === 2) gl.uniform2fv(at, v);
      else if (v.length === 16) gl.uniformMatrix4fv(at, false, v);
      else gl.uniform3fv(at, v);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  let disposed = false;

  /* ----- the painted dragon ----- */
  const print = document.querySelector<HTMLElement>(".hero-art");
  const pin = print?.offsetParent;
  const paint = print?.querySelector<HTMLCanvasElement>(".hero-reveal")?.getContext("2d");
  const art = { tex: gl.createTexture() };
  gl.bindTexture(gl.TEXTURE_2D, art.tex);
  for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, key, gl.LINEAR);
  for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
  // The same element the print shows: both dragons are on the same frame.
  const video = print?.querySelector("video");
  let shown = -1;
  // Unit square centred on the print → CSS pixels on screen (a homography in
  // a 4×4, as the print leans in perspective). Null when it is off screen.
  function placePrint() {
    if (!video || video.readyState < 2 || !print || !pin || !paint) return null;
    const box = pin.getBoundingClientRect();
    if (box.bottom <= 0) return null;
    const w = print.clientWidth;
    const h = print.clientHeight;
    const m = new DOMMatrix(getComputedStyle(print).transform);
    const flat = new DOMMatrix([
      m.m11, m.m12, 0, m.m14, m.m21, m.m22, 0, m.m24, 0, 0, 1, 0, m.m41, m.m42, 0, m.m44,
    ]);
    const forward = new DOMMatrix()
      .translate(box.left + print.offsetLeft + print.offsetWidth / 2, box.top + print.offsetTop + print.offsetHeight / 2)
      .multiply(flat)
      .scale(w, h);
    const picture = new DOMMatrix(getComputedStyle(video).transform);
    const out = {
      video,
      zoom: [picture.e / w, picture.f / h, picture.a],
      width: Math.min(canvas.width, Math.round(w * dpr)),
      height: Math.min(canvas.height, Math.round(h * dpr)),
    };
    return { ...out, paint, forward: [...forward.toFloat32Array()], inverse: [...forward.inverse().toFloat32Array()] };
  }
  function wipe() {
    paint?.clearRect(0, 0, paint.canvas.width, paint.canvas.height);
  }

  /* ----- loop ----- */
  const contact = document.querySelector(".contact");
  const color = (token: string) => {
    const hex = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  };
  const paper = color("--paper");
  let raf = 0;
  let last = 0;
  let moved = 0;
  let frames = 0;
  let slow = 0;
  // The pointer in viewport heights, y up.
  let to: number[] | null = null;
  let from: number[] | null = null;

  function frame(now: number) {
    if (now - moved > IDLE_MS) {
      raf = 0;
      canvas.hidden = true;
      wipe();
      return;
    }
    raf = requestAnimationFrame(frame);
    const raw = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    // Frame budget: a page that keeps missing ~30 fps loses the ink.
    if (raw > 1 / 30) slow++;
    if (++frames === 90) {
      if (slow > 60) return dispose();
      frames = slow = 0;
    }

    const dt = Math.min(1 / 30, raw);
    const head = to ?? [0, 0];
    const tail = from ?? head;
    const dx = head[0] - tail[0];
    const dy = head[1] - tail[1];
    const speed = Math.hypot(dx, dy) / dt;
    // Violent over the hero, where it uncovers; calm over the reading parts.
    const wild = pin ? pin.getBoundingClientRect().bottom > (1 - head[1]) * window.innerHeight : false;
    const grow = Math.min(1, speed / 2.5);
    const radius = speed > 0.02 ? (wild ? 0.06 + 0.07 * grow : 0.011 + 0.017 * grow) : 0;
    const k = speed > 0 ? (wild ? 0.8 * Math.min(speed, 4) : 0.55 * Math.min(speed, 3)) / speed / dt : 0;
    from = to;
    const u = {
      from: tail,
      to: head,
      push: [dx * k, dy * k],
      aspect: [canvas.width / canvas.height],
      dt: [dt],
      radius: [radius],
      fade: [wild ? 0.5 : 1.9],
    };

    let [v, v2, p, p2, d, d2] = [0, 1, 2, 3, 5, 6].map((i) => targets[i]);
    const div = targets[4];
    pass("velocity", v2, v, v, { ...u, radius: [radius * 1.6] });
    [v, v2] = [v2, v];
    pass("curl", div, v, v, u);
    pass("vorticity", v2, div, v, u);
    [v, v2] = [v2, v];
    pass("divergence", div, v, v, u);
    for (let i = 0; i < JACOBI; i++) {
      pass("pressure", p2, p, div, u);
      [p, p2] = [p2, p];
    }
    pass("project", v2, p, v, u);
    [v, v2] = [v2, v];
    pass("dye", d2, d, v, u);
    [d, d2] = [d2, d];
    targets = [v, v2, p, p2, div, d, d2];
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const view = [window.innerWidth, window.innerHeight];
    const place = placePrint();
    if (place) {
      const { width, height, paint, video, zoom } = place;
      const size = { ...d, fbo: null, w: width, h: height };
      if (video.currentTime !== shown) {
        shown = video.currentTime;
        gl.bindTexture(gl.TEXTURE_2D, art.tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
      }
      pass("reveal", size, d, art, { forward: place.forward, view, zoom, tint: color("--accent") });
      const out = paint.canvas;
      if (out.width !== width || out.height !== height) Object.assign(out, { width, height });
      paint.globalCompositeOperation = "copy";
      paint.drawImage(canvas, 0, canvas.height - height, width, height, 0, 0, width, height);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    // On the accent ground the ink inverts by the accent, so it lands black.
    const edge = contact ? window.innerHeight - contact.getBoundingClientRect().top : 0;
    pass("show", null, d, d, {
      paper,
      accent: edge > 0 ? color("--accent") : paper,
      edge: [edge * dpr],
      cell: [6 * dpr],
      view,
      inverse_: place?.inverse ?? NOWHERE,
    });
  }

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    to = [e.clientX / window.innerHeight, 1 - e.clientY / window.innerHeight];
    moved = performance.now();
    if (raf) return;
    from = null;
    last = 0;
    canvas.hidden = false;
    raf = requestAnimationFrame(frame);
  };
  // Re-entering elsewhere must not draw a stroke across the page.
  const onLeave = () => (from = to = null);
  const onContextLost = () => {
    dispose();
    onLost();
  };
  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    wipe();
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("resize", resize);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    canvas.remove();
    release();
  }

  resize();
  canvas.className = "liquid";
  canvas.ariaHidden = "true";
  canvas.hidden = true;
  document.body.append(canvas);
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("resize", resize);
  document.documentElement.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("webglcontextlost", onContextLost);
  return dispose;
}
