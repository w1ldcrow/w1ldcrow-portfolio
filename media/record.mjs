// node record.mjs <url> <out.mp4> — records a scripted tour with ffmpeg x11grab. Run through run.sh on a 1920x1080 virtual screen.
import { spawn } from "node:child_process"; import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const [url, out] = process.argv.slice(2); const W = 1920, H = 1080, SH = 1140; // SH: virtual screen height, room for the browser infobar
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9800 + Math.floor(Math.random() * 90), dir = path.join(os.tmpdir(), "shot-" + port);
const b = spawn("brave", [`--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, "--no-first-run", "--ozone-platform=x11", "--window-position=0,0", `--window-size=${W},${SH}`, "--kiosk", "--hide-scrollbars",
  "--enable-unsafe-webgpu", "--ignore-gpu-blocklist", "--use-angle=vulkan", "--enable-features=Vulkan", "--disable-vulkan-surface", "--disable-renderer-backgrounding", "--disable-background-timer-throttling", "about:blank"], { stdio: "ignore" });
const bye = (code) => { b.kill("SIGKILL"); fs.rmSync(dir, { recursive: true, force: true }); process.exit(code); };
setTimeout(() => { console.log("WATCHDOG"); bye(2); }, 120000);
let t; for (let i = 0; i < 80; i++) { try { t = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); break; } catch { await sleep(250); } }
const ws = new WebSocket(t.find((x) => x.type === "page").webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const P = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (P.has(d.id)) { P.get(d.id)(d.result); P.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; P.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => (await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true })).result?.value;
// A drawn cursor, for the recording only: CDP input does not move the X pointer.
await send("Page.addScriptToEvaluateOnNewDocument", { source: `addEventListener("DOMContentLoaded",()=>{const c=document.createElement("div");c.style.cssText="position:fixed;left:0;top:0;width:26px;height:26px;margin:-13px;border:3px solid #fff;border-radius:50%;mix-blend-mode:difference;pointer-events:none;z-index:2147483647;transform:translate(-99px,-99px)";document.body.append(c);addEventListener("mousemove",e=>c.style.transform="translate("+e.clientX+"px,"+e.clientY+"px)",true)})` });
let mx = W / 2, my = H / 2;
// Wall-clock paced, so a slow frame never stretches the take.
const move = async (x, y, ms = 600) => { const x0 = mx, y0 = my, t0 = Date.now();
  for (let k = 0; k < 1; ) { k = Math.min(1, (Date.now() - t0) / ms); const e = k * k * (3 - 2 * k); mx = x0 + (x - x0) * e; my = y0 + (y - y0) * e; await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: mx, y: my }); await sleep(8); } };
const wheel = async (total, ms) => { const t0 = Date.now(); let done = 0;
  while (done < total) { const want = total * Math.min(1, (Date.now() - t0) / ms); await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: mx, y: my, deltaX: 0, deltaY: want - done }); done = want; await sleep(8); } };
const click = async () => { for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: mx, y: my, button: "left", clickCount: 1 }); };
const center = (sel, i = 0) => ev(`(()=>{const r=document.querySelectorAll(${JSON.stringify(sel)})[${i}].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
const shadow = (host, sel, i = 0) => ev(`(()=>{const r=document.querySelector(${JSON.stringify(host)}).shadowRoot.querySelectorAll(${JSON.stringify(sel)})[${i}].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);

await send("Page.navigate", { url: "about:blank" }); await sleep(1500);
const bar = SH - (await ev("innerHeight")); console.log("infobar", bar);
const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "x11grab", "-draw_mouse", "0", "-framerate", "30", "-video_size", `${W}x${H}`, "-i", `${process.env.DISPLAY}+0,${Math.max(0, SH - H)}`, "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
await sleep(800);
await send("Page.navigate", { url }); await sleep(5200);
console.log("fx", await ev("document.querySelector('.hero').dataset.fx"), await ev("innerWidth+'x'+innerHeight"));
await ev("window.__f=0;(function l(){window.__f++;requestAnimationFrame(l)})();window.__t=performance.now();1");
await move(900, 300, 900); await move(1300, 500, 900); await sleep(600);          // the kabuto watches
await move(...(await center(".spirits button", 1)), 800); await sleep(1300);          // dragon
await move(1250, 330, 800); await move(520, 260, 1000); await move(380, 640, 800); await move(1050, 760, 900); await move(1500, 380, 900); await sleep(300);
await move(...(await center(".spirits button", 0)), 900); await sleep(2600);          // samurai, the coil
await move(960, 560, 500); await wheel(2350, 3600); await sleep(700);                 // dive into Work
for (const i of [0, 1, 3, 2]) { await move(...(await center(".panel", i)), 550); await sleep(500); }
await wheel(1250, 2200); await sleep(700);
await move(...(await shadow("sakuga-tabs", "button", 1)), 700); await click(); await sleep(1500);
await move(...(await shadow("sakuga-tabs", "button", 2)), 500); await click(); await sleep(1300);
await wheel(1600, 2400); await sleep(700);
await move(...(await center("sakuga-button")), 700); await click(); await sleep(2600);
await move(...(await center(".contact .btn")), 700); await sleep(1200);
console.log("avg fps", await ev("Math.round(window.__f/((performance.now()-window.__t)/1000))"));
ff.stdin.write("q"); await new Promise((r) => ff.once("exit", r));
console.log("saved", out); ws.close(); bye(0);
