# HyperFrames motion workspace
This folder contains the first editable motion composition for Omar's portfolio. It is independent from the live website so rendering dependencies do not affect interactive navigation or load time.

## First composition
- Directory: `identity-intro/`
- Duration: 9 seconds, 1920 x 1080.
- Art direction: modern Pixel edition, charcoal grid, teal and warm orange.
- Plain HTML and CSS with a paused GSAP timeline registered for HyperFrames.
- No new client claims, audio, or imported reference art.

## Local workflow
Use Node.js 22.19+ and FFmpeg. From this directory:
```sh
cd identity-intro
npx hyperframes check
npx hyperframes preview
npx hyperframes render --output identity-intro.mp4
```
For Claude Code, install the official HyperFrames skills in your checkout with:
```sh
npx hyperframes skills update
```
Official framework: https://github.com/heygen-com/hyperframes
Documentation: https://hyperframes.heygen.com/

## Portfolio integration
Use HyperFrames for showreels, project reveals, animated brand presentations and motion studies. Keep interactive UI, navigation, keyboard movement, touch gestures and accessibility in the existing website code. Export approved compositions as optimized videos or bundle the official player for opt-in playback. Do not enable automatic motion for visitors who prefer reduced motion.

## Validation status
This is an authored first composition. The HyperFrames CLI/render has not been run in the current environment (npm registry connectivity and the required Node.js minor version are unavailable). Verify with the CLI before publishing a rendered video.
