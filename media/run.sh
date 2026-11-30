#!/bin/bash
# run.sh <WxH of virtual screen> <script.mjs> args... — real browser on a private X display (never the user's Wayland session).
scr=$1; shift
env -u WAYLAND_DISPLAY VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/radeon_icd.json xvfb-run -a -s "-screen 0 ${scr}x24" node "$@"
