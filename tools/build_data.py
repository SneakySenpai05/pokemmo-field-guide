"""Build data/pokedex.json for the PokeMMO Guide app.

Sources (downloaded into a folder you pass as the first argument):
  pokemon-data.json  from https://github.com/PokeMMOZone/PokeMMO-Data (GPL-2.0)
                     built from PokeAPI plus PokeMMO's own supported export
                     (Settings > Utilities > Dump Moddable Resources > Pokedex Data).

Optional second argument: a monsters.json from YOUR OWN PokeMMO client export
(same menu as above, found under the dump's info folder). When given, its
"locations" replace the bundled ones, so catch spots match the current game.

Usage:
  python -I tools/build_data.py <raw_folder> [path/to/your/monsters.json]
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "data", "pokedex.js")

SEASONS = {"SEASON0": "Spring", "SEASON1": "Summer", "SEASON2": "Autumn", "SEASON3": "Winter"}
STAT_KEYS = {"hp": "hp", "attack": "atk", "defense": "def",
             "special-attack": "spa", "special-defense": "spd", "speed": "spe"}
NAME_FIX = {"nidoran♀": "nidoran-f", "nidoran♂": "nidoran-m", "farfetch'd": "farfetchd",
            "mr. mime": "mr-mime", "mime jr.": "mime-jr"}
RARITY_ORDER = ["Very Common", "Common", "Uncommon", "Rare", "Very Rare", "Horde", "Lure", "Special"]


def nice(s):
    return " ".join(w.capitalize() for w in s.replace("-", " ").split())


def place(s):
    # Source mixes "VIRIDIAN FOREST" and "Trophy Garden"; normalise to Title Case.
    s = s.strip()
    if s.isupper():
        s = s.title()
    return re.sub(r"\s+", " ", s)


def parse_time(t):
    """'Day/Morning/SEASON1' -> (['Day','Morning'], ['Summer'])."""
    if not t or t == "ALL":
        return [], []
    times, seasons = [], []
    for part in t.split("/"):
        part = part.strip()
        if part in SEASONS:
            seasons.append(SEASONS[part])
        elif part:
            times.append(part.capitalize())
    return times, seasons


def evo_method(d):
    if not d:
        return ""
    d = d[0]
    trig = (d.get("trigger") or {}).get("name")
    bits = []
    if d.get("min_level"):
        bits.append(f"Lv {d['min_level']}")
    if d.get("item"):
        bits.append(nice(d["item"]["name"]))
    if d.get("held_item"):
        bits.append("holding " + nice(d["held_item"]["name"]))
    if d.get("min_happiness"):
        bits.append("high friendship")
    if d.get("known_move"):
        bits.append("knowing " + nice(d["known_move"]["name"]))
    if d.get("time_of_day"):
        bits.append("at " + d["time_of_day"])
    if d.get("location"):
        bits.append("at " + nice(d["location"]["name"]))
    if trig == "trade":
        bits.insert(0, "Trade")
    if not bits:
        bits.append(nice(trig or "special"))
    return ", ".join(bits)


def flatten_chain(node, out, depth=0, how=""):
    sp = node["species"]
    out.append({"name": sp["name"], "id": sp.get("id"), "stage": depth, "how": how})
    for nxt in node.get("evolves_to", []):
        flatten_chain(nxt, out, depth + 1, evo_method(nxt.get("evolution_details")))


def build_locations(raw_locs):
    seen = set()
    locs = []
    for l in raw_locs:
        name = l.get("location", "")
        time = l.get("time", "ALL")
        m = re.search(r"\(([^)]+)\)", name)
        if m:  # client export puts time in the name: "Route 1 (Day/Morning)"
            time = m.group(1)
            name = re.sub(r"\s*\([^)]+\)", "", name)
        times, seasons = parse_time(time)
        rec = {
            "r": l.get("region_name", "?"),
            "p": place(name),
            "m": l.get("type", "?"),
            "lo": l.get("min_level"),
            "hi": l.get("max_level"),
            "rar": l.get("rarity", "?"),
        }
        if times:
            rec["t"] = times
        if seasons:
            rec["s"] = seasons
        key = json.dumps(rec, sort_keys=True)
        if key not in seen:
            seen.add(key)
            locs.append(rec)
    locs.sort(key=lambda x: (x["r"], x["p"], RARITY_ORDER.index(x["rar"]) if x["rar"] in RARITY_ORDER else 99))
    return locs


def main():
    raw = sys.argv[1]
    own_dump = sys.argv[2] if len(sys.argv) > 2 else None
    with open(os.path.join(raw, "pokemon-data.json"), encoding="utf-8") as f:
        src = json.load(f)

    override = {}
    if own_dump:
        with open(own_dump, encoding="utf-8") as f:
            for mon in json.load(f):
                n = mon["name"].lower()
                override[NAME_FIX.get(n, n)] = mon.get("locations", [])
        print(f"Using your client export for locations ({len(override)} Pokémon)")

    dex = []
    for key, p in src.items():
        if p["id"] >= 10000:  # alternate forms: keep the dex to one entry per species
            continue
        stats, evs = {}, {}
        for s in p["stats"]:
            k = STAT_KEYS[s["stat_name"]]
            stats[k] = s["base_stat"]
            if s["effort"]:
                evs[k] = s["effort"]
        chain = []
        try:
            flatten_chain(p["evolution_chain"]["chain"], chain)
        except (KeyError, TypeError):
            pass
        raw_locs = override.get(key, p.get("location_area_encounters", [])) if override else p.get("location_area_encounters", [])
        tier = (p.get("pvp") or [{}])[0].get("tier", "")
        dex.append({
            "id": p["id"],
            "key": key,
            "name": p["name_translations"]["en"]["name"] if "en" in p.get("name_translations", {}) else nice(key),
            "types": p["types"],
            "stats": stats,
            "bst": sum(stats.values()),
            "evs": evs,
            "exp": p.get("base_experience"),
            "abilities": [{"n": nice(a["ability_name"]), "h": a["is_hidden"]} for a in p.get("abilities", [])],
            "egg": [nice(e) for e in p.get("egg_groups", [])],
            "catch": p.get("capture_rate"),
            "growth": nice(p.get("growth_rate", "")),
            "held": [nice(h["item_name"]) for h in p.get("held_items", [])],
            "tier": tier,
            "alpha": p.get("alpha") == "yes",
            "obtainable": bool(p.get("obtainable")),
            "legend": bool(p.get("is_legendary") or p.get("is_mythical")),
            "evo": chain if len(chain) > 1 else [],
            "locs": build_locations(raw_locs),
        })
    dex.sort(key=lambda x: x["id"])

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    payload = {"source": "PokeMMOZone/PokeMMO-Data (GPL-2.0), PokeAPI" + (" + your client export" if own_dump else ""),
               "ownExport": bool(own_dump), "count": len(dex), "pokemon": dex}
    # Written as a script so the app also works when index.html is opened straight from disk.
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("window.POKEDEX=")
        json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    with_locs = sum(1 for d in dex if d["locs"])
    print(f"Wrote {len(dex)} Pokémon ({with_locs} with catch spots) -> {os.path.normpath(OUT)} "
          f"({os.path.getsize(OUT) // 1024} KB)")


if __name__ == "__main__":
    main()
