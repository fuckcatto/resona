<picture><source media="(prefers-color-scheme: dark)" srcset="assets/resona-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/resona-light.svg"><img src="assets/resona-dark.svg" alt="Resona — sound in code" width="100%"></picture>

<p align="center"><a href="https://resona.lol"><b>Open Resona ↗</b></a> &nbsp;·&nbsp; <a href="#how-it-works">How it works</a> &nbsp;·&nbsp; <a href="#compatibility">Compatibility</a></p>

## sound, in code.

Reconstruct audio as a Roblox Luau script, locally in your browser. No conversion server, account, or new Roblox audio upload is required.

<img src="docs/readme/reconstruction.svg" width="100%" alt="Illustrated source waveform, reconstruction stages and Luau export">

<details><summary>Choose a workflow</summary>

- **Compare:** import your own audio and listen to the original and reconstructed simulation before exporting.
- **Export:** copy the generated Luau or use the Studio model export.
- **Validate:** test playback in your own experience. The browser simulation cannot establish Roblox playback quality or asset access.

</details>

| Runs on your device | Export target | Status |
|---|---|---|
| Browser audio reconstruction | Roblox Luau / Studio model | Experimental playback |


## how it works

1. Choose an audio file.
2. Reconstruct and compare the original with the simulated preview.
3. Copy the Luau script or export a Studio model.

## compatibility

Resona uses Roblox sound objects and an existing reference tone. The reference asset must be available to your experience. The browser preview is a simulation, not an in-game recording; Roblox playback remains experimental. Only convert audio you own or have permission to use.

<details><summary>Distribution & privacy</summary>

This repository contains only the production website. Audio processing happens on your device. The original reconstruction source, tools and diagnostic data are maintained privately. All rights reserved; no redistribution or modification license is granted for the proprietary implementation.

</details>
