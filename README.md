# OAS WARRIOR 🔪🍑

*They made your mouth itch. Now they answer for it.*

A Fruit Ninja–style slicing game themed around **Oral Allergy Syndrome**. You name the specific fruits that betray you, then you slice them. It's revenge, and it's validation.

## The twist

- **Personalized targets** — the foods flying up the screen are *your* triggers, picked before the round.
- **Safe foods are the bombs** — heat denatures OAS proteins, so cooked foods never hurt you. Apple pie, banana bread, tomato sauce fly up mixed in. Slice one and you lose a life. *The applesauce was innocent.*

## How to play

1. Hit **Begin**, then name the ones who wronged you (quick-pick chips or add your own).
2. **Avenge me.** Swipe (mouse or touch) to slice your triggers as they arc up the screen.
3. Cut ≥2 in one swipe for a **CROSS-REACTIVITY COMBO**. Let a trigger escape unsliced and it costs a life — *it got away with it, as they always do.*
4. At 0 lives you get a score, a dramatic archetype title, and a one-tap share for the group chat.

## Running it

It's a fully static site — no build step, no backend.

```sh
# any static server works, e.g.
npx serve .
# or
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Deploys as-is to Vercel (framework preset: **Other**, no build command, output directory: root).

## Tech

- HTML5 canvas play surface, `requestAnimationFrame` loop, delta-time physics
- Pointer Events for a shared mouse/touch code path; segment-vs-circle slice detection
- Emoji pre-rendered to offscreen canvases as sprites
- `localStorage` for high score + last-used trigger set
- Respects `prefers-reduced-motion`
