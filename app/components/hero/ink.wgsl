// Hero ground: flat manga tones only (two tones, a line, screentone between).
// Pure functions; three.js owns the stages and calls these through vgpu/three.
// Colours are sRGB values straight from the CSS tokens.

import { fbmSimplex3d } from "@vgpu/wgsl-std/noise/simplex";
import { hash1 } from "@vgpu/wgsl-std/hash";
import { saturate } from "@vgpu/wgsl-std/math";

// Screentone: a 45° dot grid in CSS pixels. `amount` 0..1 is ink coverage.
fn tone(pixel: vec2f, cell: f32, amount: f32) -> f32 {
  let r = vec2f(pixel.x + pixel.y, pixel.y - pixel.x) * 0.7071 / cell;
  let d = length(fract(r) - 0.5);
  let radius = sqrt(saturate(amount)) * 0.72;
  return (1.0 - smoothstep(radius - 0.05, radius + 0.05, d)) * step(0.001, amount);
}

// The ground: ink night, two flat cloud tones with screentone, a sun disc
// the clouds cut across, and radial speed lines that open with `rush`.
export fn sky(
  uv: vec2f,
  pixel: vec2f,
  aspect: f32,
  time: f32,
  sun: vec2f,
  sunR: f32,
  rush: f32,
  bg: vec3f,
  paper: vec3f,
  accent: vec3f,
) -> vec3f {
  let p = (uv - sun) * vec2f(aspect, 1.0);
  let r = length(p);

  let n = fbmSimplex3d(vec3f(uv.x * aspect * 1.1 + time * 0.02, uv.y * 2.8, time * 0.012), 4, 2.0, 0.5);
  let cloud = saturate(n * 0.5 + 0.5);
  var col = bg;
  col = mix(col, mix(bg, paper, 0.1), tone(pixel, 6.0, saturate((cloud - 0.5) * 3.2)));
  col = mix(col, mix(bg, paper, 0.07), step(0.63, cloud));

  let disc = 1.0 - smoothstep(sunR - 0.002, sunR + 0.002, r);
  let bars = step(0.66, cloud + 0.1 * sin(uv.y * 40.0));
  col = mix(col, accent, disc * (1.0 - bars));
  col = mix(col, accent, (1.0 - smoothstep(0.0, 0.003, abs(r - sunR * 1.14))) * 0.7);

  let a = atan2(p.y, p.x) * 44.0;
  let lane = floor(a);
  let h = hash1(lane * 1.31 + 3.0);
  let w = abs(fract(a) - 0.5);
  let start = mix(0.28, 0.75, hash1(lane * 2.17 + 9.0)) * (1.5 - rush);
  let streak = step(1.0 - rush * 0.6, h) * step(w, 0.08 + 0.3 * h * rush) * smoothstep(start, start + 0.3, r);
  col = mix(col, paper, streak);
  return col;
}
