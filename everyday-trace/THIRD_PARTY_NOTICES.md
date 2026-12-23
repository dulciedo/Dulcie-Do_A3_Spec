# Third-party notices and source notes

This file records the components and references identified in this project. It does not establish rights for material whose source or permission is unknown.

## p5.js 1.10.0

- Used in: `libraries/p5.min.js`, loaded by `game.html`.
- Project: p5.js contributors and the Processing Foundation; created by Lauren Lee McCarthy.
- Licence: GNU Lesser General Public License, version 2.1. Full text: `libraries/licenses/p5.LGPL-2.1.txt`.
- Versioned source: https://github.com/processing/p5.js/tree/v1.10.0
- Versioned licence: https://github.com/processing/p5.js/blob/v1.10.0/license.txt
- The included minified file is byte-identical to `lib/p5.min.js` in the official p5 1.10.0 npm package.

## Matter.js 0.19.0

- Used in: `libraries/matter.min.js`, loaded by `game.html`.
- Copyright: Liam Brummitt and contributors.
- Licence: MIT. Full text, including the copyright notice: `libraries/licenses/matter-js.MIT.txt`.
- Versioned source: https://github.com/liabru/matter-js/tree/0.19.0
- Versioned licence: https://github.com/liabru/matter-js/blob/0.19.0/LICENSE
- The included minified file is byte-identical to `build/matter.min.js` in the official matter-js 0.19.0 npm package.

## Tone.js 14.8.49

- Used in: `libraries/tone.js`, loaded by `index.html` for the background music in `ambient.js`.
- Licence: MIT. Full text: `libraries/licenses/tone.MIT.txt`.
- Source: https://github.com/Tonejs/Tone.js

## Random-number generator

`mulberry32` in `sketch.js` matches a JavaScript implementation published in the following reference: https://github.com/bryc/code/blob/master/jshash/PRNGs.md#mulberry32. This is a matching reference, not a verified record of where the project's copy was obtained. A licence for that JavaScript example has not been confirmed; verify the actual source and its permission before redistribution. Do not assume the project's GPL licence applies to that third-party example.

## Prior portfolio and class material

- `gravityfall.js` identifies `FloatingItemsPhysics` from the creator's prior portfolio as its basis: https://loulou675.github.io/LouNguyen-Portfolio/. It describes the changes made for this project. Authorship and reuse rights for the original must be confirmed by the creator.
- The pixel-picture section in `sketch.js` identifies class code as a basis for `buildArray`, a colour class with `randomize()`, and `funkyColumn`. The project report attributes these ideas to R. Bell's Week 5–7 lecture materials for COMM2754, RMIT University (2026), available via Course Teams. Confirm the original authorship and permitted use before redistribution.

## Fonts

- Reckless Standard S trial WOFF2 files from Displaay are in `fonts/` and used for local evaluation. Displaay's trial licence restricts the fonts to personal or internal testing and does not permit public-facing use or redistribution: https://displaay.net/help/licenses. Obtain a suitable web licence before publishing. Older trial OTF files and their `Befonts-License.txt` notice remain in the folder; those files are not used by the CSS.
- Neue Haas Grotesk is loaded through Adobe Fonts and is subject to Adobe Fonts terms, not this project's source-code licence: https://helpx.adobe.com/fonts/using/font-licensing.html

## Images

- `images/sdg-13-climate-action.png` depicts the UN Sustainable Development Goal 13 icon. See the UN's communications materials and conditions: https://www.un.org/sustainabledevelopment/news/communications-material/
- `images/dicaprio-un-2014.jpg` depicts Leonardo DiCaprio at the 2014 UN Climate Summit. The exact image source, photographer and reuse permission are not recorded in the project and must be confirmed by the creator.
- `images/hero-gradient.webp` and `images/closing-gradient.webp` are project design assets. Confirm their authorship and any source-asset permissions before redistribution.

## Data and AI assistance

The emission-data source and the assumptions used to approximate each gas split are documented in `README.md` and `data.js`. AI assistance is disclosed in `README.md`, with additional `AI HELPED:` comments where already noted. Review all source and permission details against the submission requirements.
