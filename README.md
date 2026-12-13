# Resona — local release

Home: `index.html`. Converter: `convert.html`. Both share the same responsive visual system.

Audio conversion runs entirely in a browser worker. No conversion API, upload endpoint or account server is needed. Only the static `dist/` directory is meant to be public. Keep this source repository private.

## Run or deploy

A prebuilt release is in `dist/`. From that directory, run `python -m http.server 8080` and open `http://localhost:8080` in a browser. Serve over HTTPS in production. Do not open the HTML directly from disk, since workers and WASM loading require a web origin. For resona.lol, publish only the contents of `dist/` to a static hosting provider. Do not publish this source archive, `src/`, `tools/`, `test/` or `dev/`.

## Rebuild

Requirements: Node 20+, TypeScript 5.x (`npm install`), and clang with the wasm32 target and wasm-ld. Run `npm run build`, then `npm test`. `npm run debug` generates a separate `dev/` directory with real console diagnostics; serve it locally and never deploy it. The compiled FFT uses the same double-precision transform as the earlier engine. Other reconstruction logic remains in JavaScript; production bound identifiers are shortened and comments removed. No source maps are emitted.

## Protection and limits

The public activity display shows real stage and percentage only. Developer logs retain detailed measurements, but are excluded from the release. The generated Luau contains playback data and its playback runtime, not the converter analysis implementation. Success prints and explanatory implementation comments are removed; actionable playback errors remain. The audio tag is mixed into the opening before analysis. The packed playback data is masked with a randomized seed and checked for accidental corruption. This is not strong encryption, authentication, or DRM: the decoder and seed must be available to Roblox. Client-side code and WASM are inspectable; a determined party can reverse engineer them or recreate the technique. A paid tag-free export would need server-side entitlement enforcement and a threat model beyond local masking.

## Verification

The release tests run the transformed production worker and compiled WASM on a 12-second synthetic source, validate the full preview duration and masked payload integrity, and check the release directory for source maps and diagnostic output. The environment blocks Chromium navigation to the local server, so browser UI regression testing was not completed here. Actual Roblox playback and perceived sound quality remain unverified. Only use audio you own or have permission to use.
