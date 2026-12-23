# Everyday Trace

**Version:** 1.0  
**Date:** December 2026  
**Team:** Thang Long bam Sai Gon bac: Nguyen Phuong Linh, Do Minh Anh, Pham Nam Phuong and Nguyen Nghia Dung

## Usage Notes

Everyday Trace is a scrolling website about everyday choices and climate action. Its food section, **How Much Is on Your Plate?**, is an interactive generative experience made with p5.js and Matter.js that compares the greenhouse gas emissions of 1 kg of 12 foods.

Each food is an illustrated figure. The geometric blocks inside it are generated using a new random seed when the page loads. Their areas represent the project's estimated gas breakdown:

- circle / half circle = CO₂ (carbon dioxide)
- rectangle = CH₄ (methane)
- pill = N₂O (nitrous oxide)

The body area of each figure is proportional to its emissions per kilogram.

1. **Game.** Scroll past the introduction and climate-action section to reach the game. One food is the reference; the other is the mystery food. Drag the orange handle (or the figure, or use the arrow keys) to resize the mystery food, then press **Lock in** to see the true size and your accuracy.
2. **Explore.** Foods drop into a shared area beside the pixel picture; on narrow screens the picture is below them. On a computer, hover over a food for details and click it to release particles. On a touchscreen, tap once to see the details and tap the same food again to release them. Each particle represents the same area; a food with higher emissions releases more particles, and their shapes approximate its estimated gas split. The picture develops warmer areas as foods are released. The restart button drops the foods again; **Try another pair** after locking in starts a new round.

The future warming readout is an illustrative 0–2°C scale driven by the share of the game's total emissions released. It is not a forecast or a conversion of the foods' emissions into actual global temperature change. The picture's colors are likewise illustrative rather than a temperature measurement.

The y-axis is an area scale: a square that reaches a tick has the same area as that many kg CO₂e, so ticks are not evenly spaced.

## Generative design and display

- The sketch uses arrays and loops to place geometric shapes and draw the pixel picture. A new seed changes the food pair, shapes and colour patterns on reload; the food order and particle motion also vary.
- The layout adapts to the browser viewport and is designed to be viewed at 1920 × 1080. For an unobstructed presentation, use the browser's fullscreen mode.
- The p5 sketch sets a **30 fps target**. The actual frame rate depends on the device and browser; the Matter.js physics runner updates separately.

## Sound

`ambient.js` generates the background music in the browser with Tone.js (no audio files). It is on by default and starts at the visitor’s first click, tap or key press (browsers block sound before that). The button in the bottom-right corner turns it off. The music grows more urgent as more of the game's emissions are released.

The music gets quieter in the game. On the explore screen it cross-fades to `chart-sound.js`: each note sounds when a colour band reaches the top or bottom of its wave, and a sound effect plays when a red area appears.

Sound effects in `sounds/` are played by `sfx.js`: a bubble for the game buttons, a drop when a food bursts, and a separate brush sound when the pointer pushes particles (hover is desktop only). The source and licence of these files still need to be recorded.

## Data

- Emissions per kg and per supply-chain stage: Our World in Data, _Food: greenhouse gas emissions across the supply chain_, based on Poore & Nemecek (2018), _Science_ 360(6392), 2022 update (mean values, including losses). <https://ourworldindata.org/food-choice-vs-eating-local>
- "Losses" (shown as _Lost on the way_) are the emissions from food that is lost or spoiled in the supply chain before it reaches the shop. Household waste is not included.
- **The split by gas is an estimate made for this project**, because OWID publishes CO₂e totals only. Each stage is split as follows, then summed:

| Stage                                    | CO₂  | CH₄ | N₂O |
| ---------------------------------------- | ---- | --- | --- |
| Land use change                          | 100% | –   | –   |
| Processing, transport, retail, packaging | 100% | –   | –   |
| Animal feed                              | 60%  | –   | 40% |
| Farm: ruminants (beef, lamb, milk)       | 5%   | 75% | 20% |
| Farm: pigs (FAO GLEAM)                   | 11%  | 62% | 27% |
| Farm: poultry (eggs)                     | 50%  | 20% | 30% |
| Farm: aquaculture (fish, prawns)         | 60%  | 30% | 10% |
| Farm: crops                              | 40%  | –   | 60% |

Losses are split in the same proportions as the other stages of that food.

## Installation Instructions

Use a modern web browser and a local web server. Python 3 is one option; VS Code Live Server is another. p5.js and Matter.js are included in `libraries/`. Adobe Fonts requires an internet connection; fallback fonts are provided.

1. Open a terminal in the project folder.
2. Start a local web server:

   ```bash
   python3 -m http.server 8000
   ```

3. Open <http://localhost:8000> in the browser.

### Fonts

- **Neue Haas Grotesk Display Pro** (titles, numbers and labels): loaded as `neue-haas-grotesk-display` from the Adobe Fonts web project linked in `index.html`.
- **Reckless Standard S** (body text, buttons): trial OTF files are included in `fonts/`. The downloaded package states “Personal Use Only”; check the licence before publishing or other use. Replace them and the CSS URLs with appropriately licensed webfonts when available. Without the files, the page falls back to Georgia.

## File structure

| File                     | What it does                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------------------- |
| `index.html`             | Everyday Trace introduction, climate-action, food and team sections                                     |
| `site.css`, `site.js`    | Scrolling website styling and navigation menu                                                           |
| `game.html`              | Embedded food game and its interface                                                                    |
| `style.css`              | Colours, fonts, buttons, card                                                                           |
| `data.js`                | The 12 foods: emissions, stages, gas split, frame paths from `Asset_1.svg` (milk carton: `Asset_2.svg`) |
| `gravityfall.js`         | Falling physics, **reused from the earlier portfolio code** (`FloatingItemsPhysics`) and adapted        |
| `sketch.js`              | p5 sketch: block generation, game, explore screen, pixel picture, spilled blocks                        |
| `ambient.js`             | Generative background music and changes in intensity                                                   |
| `chart-sound.js`         | Music and notes responding to the pixel picture                                                        |
| `sfx.js`, `sounds/`      | Sound effects for buttons, released foods and particle interactions                                    |
| `images/`                | Gradient, SDG 13 and climate-summit images                                                              |
| `libraries/`, `fonts/`   | Local libraries, licence texts and trial font files                                                     |
| `THIRD_PARTY_NOTICES.md` | Third-party licences, credits and provenance notes                                                      |

## License Information

The project’s source code is released under the GNU General Public License, version 3. See the LICENSE file for the full license text.

Third-party libraries retain their own licences. Full licence texts, exact versions and source links are listed in `THIRD_PARTY_NOTICES.md` and `libraries/licenses/`. The included Reckless trial fonts have separate restrictions and are not covered by this project's GPL licence. Neue Haas Grotesk is served under Adobe Fonts terms.

## Credits

Created by the Everyday Trace team as a generative art project. Illustrations by the creator.

The falling physics reuses code attributed to the creator's earlier portfolio (`gravityfall.js`). The pixel picture is based on class code (`buildArray`, a colour class with `randomize()`, and `funkyColumn`). Their original authorship, exact sources and reuse permissions need to be confirmed by the creator; see `THIRD_PARTY_NOTICES.md`.

AI assisted with website development and code including block packing, heat diffusion, animation timing and refactoring. Some individual sections are additionally marked `AI HELPED:` in the source code. The team should review and understand these sections and complete any AI-use disclosure required by the course.
