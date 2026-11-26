# Field Guide for PokeMMO

An unofficial guide app for PokeMMO that runs on phone and PC. It never touches the game: no memory reading, no file changes.

**Live:** https://sneakysenpai05.github.io/pokemmo-field-guide/

To install it, open that link and choose "Add to Home screen" (Android Chrome / iPhone Safari) or use the install icon in the
address bar (Chrome / Edge on PC). Once installed, it works offline.

## Updating the live site
Commit and push to `main`; GitHub Pages rebuilds within a minute or two. If you change any file, bump `VERSION` in `sw.js` so
installed copies fetch the new files.
```powershell
git add -A
git commit -m "Describe the change"
git push
```

## Sections
- **Start**: which region to start in, starter picks, region rules, utility Pokémon, first steps, common mistakes
- **Pokédex**: all 649 Pokémon with stats, EV yield, abilities, type matchups, evolutions, catch spots per region, a caught checklist,
  shiny sprites, and a catch-chance calculator for every ball (same formula as the community PokeMMO calculator)
- **Story**: a step-by-step walkthrough for each region from starter to Champion, with gym and Elite Four tables and saved progress
- **Maps**: a simple map of each region with the number of trainers on every route and in each cave or building
- **Berries**: all 64 seed recipes (Plain/Very seed grades, plus other mixes that give the same berry), a seed checker,
  watering and harvest rules, plot locations, and planting timers with notifications and "Add to calendar" alarms
- **Breeding & IVs**: how PokeMMO breeding works, a breeding planner (parents, breeds, Power items, cost and a full
  breeding tree for any Nx31 + nature), and an IV explainer with a stat calculator
- **BP**: how to earn Battle Points, the full Battle Frontier shop, and a BP-to-PokéYen value calculator
- **Items**: key item locations per region, evolution stones, and a search for items wild Pokémon hold
- **Money**: 15 money methods with income, cooldown and requirements, plus income boosters
- **EVs**: best horde per stat, EV rules, EV-lowering berries, and a horde finder
- **XP**: leveling advice by stage, XP boosts, team roles, and a horde XP ranking

## Run it on your PC
```powershell
python -m http.server 8642 --directory PokeMMOGuide
```
Then open http://localhost:8642. Opening `index.html` directly also works, but without offline mode.

## Put it on your phone
Offline mode and "Add to Home screen" need HTTPS, so the folder has to be hosted. Free option: GitHub Pages
(push this folder to a repo, then Settings → Pages → deploy from the main branch).

## Files
- `data/guide.js`: the written guide text (start, money, EV, XP, items). Edit this to add or fix tips.
- `data/pokedex.js`: generated Pokédex data. Don't edit by hand.
- `data/story.js`: story walkthrough steps, gyms and Elite Four per region.
- `data/maps.js`: map layout and trainer counts. Kanto, Johto, Hoenn and Sinnoh counts come from the pret decompilation projects
  (FireRed, HeartGold, Emerald, Platinum map data); Unova counts come from Serebii's Black/White trainer lists.
- `tools/build_data.py`: rebuilds `data/pokedex.js`.
- `tools/make_icons.py`: redraws the PNG icons.

## Updating catch locations
The bundled catch spots come from PokeMMOZone/PokeMMO-Data (GPL-2.0, mid-2025), built from PokeAPI and
PokeMMO's own supported export. Spawns changed in the summer 2026 encounter rework, so for current data:

1. In PokeMMO: **Settings → Utilities → Dump Moddable Resources → Pokedex Data**. This is a built-in, supported feature.
2. Find `monsters.json` in the dump's `info` folder.
3. Download `pokemon-data.json` from https://github.com/PokeMMOZone/PokeMMO-Data/tree/main/data into a folder, then run:
```powershell
python -I tools/build_data.py <folder-with-pokemon-data.json> <path-to-your-monsters.json>
```
After a data change, bump `VERSION` in `sw.js` so installed copies pick up the update.

## Credits
Guide facts come from pikammo.fr, pokemmo.wiki and the PokeMMO ShoutWiki, rewritten in our own words. Stats and sprites come from PokeAPI.
Pokémon belongs to Nintendo / Game Freak / The Pokémon Company. This guide isn't affiliated with PokeMMO.
