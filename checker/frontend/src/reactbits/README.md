# React Bits components

These files are copied from [React Bits](https://reactbits.dev) by David Haz
(<https://github.com/DavidHDev/react-bits>, TypeScript + CSS variants, commit `9dccc7e`) and used here under
its MIT + Commons Clause license, which is in `LICENSE.md` next to them.

| File | React Bits component | Used for |
| --- | --- | --- |
| `BlurText.tsx` | Text Animations / Blur Text | The welcome headline on the empty assignments page |
| `CountUp.tsx` | Text Animations / Count Up | The numbers on an assignment's summary tiles |
| `ShinyText.tsx` | Text Animations / Shiny Text | "N to check" on the assignments list |
| `SpotlightCard.tsx` | Components / Spotlight Card | The assignments list and an assignment's summary tiles |
| `ClickSpark.tsx` | Animations / Click Spark | A small spark where you click |
| `DotGrid.tsx` | Backgrounds / Dot Grid | The backdrop behind the welcome text |

They are unchanged. The app only uses them through `src/ui/fx.tsx`, which sets their
colours from the theme and turns motion down when the system asks for reduced motion.
