import type { Node } from "three/webgpu";
import {
  abs,
  atan,
  float,
  floor,
  fract,
  hash,
  length,
  mix,
  mx_fractal_noise_float,
  saturate,
  sin,
  smoothstep,
  sqrt,
  step,
  vec2,
  vec3,
} from "three/tsl";

/* TSL port of ink.wgsl for three's WebGL2 backend, which cannot compile
   WGSL. The WebGPU path uses the vgpu module itself; keep the two in step —
   same names, inputs and constants. Only the noise differs: MaterialX
   perlin stands in for vgpu's simplex. */

type F = Node<"float">;
type V2 = Node<"vec2">;
type V3 = Node<"vec3">;

const one = float(1);

function tone(pixel: V2, cell: number, amount: F): F {
  const r = vec2(pixel.x.add(pixel.y), pixel.y.sub(pixel.x)).mul(0.7071 / cell);
  const d = length(fract(r).sub(0.5));
  const radius = sqrt(saturate(amount)).mul(0.72);
  return one
    .sub(smoothstep(radius.sub(0.05), radius.add(0.05), d))
    .mul(step(0.001, amount));
}

export function sky(i: {
  uv: V2;
  pixel: V2;
  aspect: F;
  time: F;
  sun: V2;
  sunR: F;
  rush: F;
  bg: V3;
  paper: V3;
  accent: V3;
}) {
  const p = i.uv.sub(i.sun).mul(vec2(i.aspect, 1));
  const r = length(p);

  const n = mx_fractal_noise_float(
    vec3(
      i.uv.x.mul(i.aspect).mul(1.1).add(i.time.mul(0.02)),
      i.uv.y.mul(2.8),
      i.time.mul(0.012),
    ).mul(1.6),
    4,
    2,
    0.5,
  );
  const cloud = saturate(n.mul(0.5).add(0.5));
  let col: V3 = mix(
    i.bg,
    mix(i.bg, i.paper, 0.1),
    tone(i.pixel, 6, saturate(cloud.sub(0.5).mul(3.2))),
  );
  col = mix(col, mix(i.bg, i.paper, 0.07), step(0.63, cloud));

  const disc = one.sub(smoothstep(i.sunR.sub(0.002), i.sunR.add(0.002), r));
  const bars = step(0.66, cloud.add(sin(i.uv.y.mul(40)).mul(0.1)));
  col = mix(col, i.accent, disc.mul(one.sub(bars)));
  col = mix(
    col,
    i.accent,
    one.sub(smoothstep(0, 0.003, abs(r.sub(i.sunR.mul(1.14))))).mul(0.7),
  );

  const a = atan(p.y, p.x).mul(44);
  const lane = floor(a);
  const h = hash(lane.mul(1.31).add(103));
  const w = abs(fract(a).sub(0.5));
  const start = mix(0.28, 0.75, hash(lane.mul(2.17).add(209))).mul(
    float(1.5).sub(i.rush),
  );
  const streak = step(one.sub(i.rush.mul(0.6)), h)
    .mul(step(w, h.mul(i.rush).mul(0.3).add(0.08)))
    .mul(smoothstep(start, start.add(0.3), r));
  return mix(col, i.paper, streak);
}
