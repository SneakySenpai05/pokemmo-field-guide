// PokeMMO berry farming data.
// Recipes: PokeMMO forum "The Ultimate Guide to Berry Farming Profits" (CALLMESENSEIX, Dec 2024, edited Dec 2025).
// Grow times / yields: same guide, matching pikammo.fr's Berry Guide.
// Seed rules and plant behaviour: PokeMMO wiki (Seeds) and the forum "Advanced Berry Guide" (LuciusTellus).
// Watering windows: pikammo.fr Berry Timer defaults.
//
// Seed codes: first letter P = Plain (worth 1), V = Very (worth 2); second letter is the flavour:
//   s = Spicy, d = Dry, w = Sweet, b = Bitter, o = Sour
window.BERRIES = {
  flavors: { s: "Spicy", d: "Dry", w: "Sweet", b: "Bitter", o: "Sour" },
  // [name, growHours, yieldMin, yieldMax, category, recipe]
  list: [
    ["Cheri", 16, 3, 6, "Status", "Ps Ps Ps"], ["Chesto", 16, 3, 6, "Status", "Pd Pd Pd"], ["Pecha", 16, 3, 6, "Status", "Pw Pw Pw"],
    ["Rawst", 16, 3, 6, "Status", "Pb Pb Pb"], ["Aspear", 16, 3, 6, "Status", "Po Po Po"], ["Persim", 16, 3, 6, "Status", "Pd Ps Pw"],
    ["Oran", 16, 3, 6, "Restore", "Pb Po Pd"], ["Razz", 16, 3, 6, "Seed / other", "Vs Pd"], ["Bluk", 16, 3, 6, "Seed / other", "Pw Pw Pd"],
    ["Nanab", 16, 3, 6, "Seed / other", "Pw Pw Pb"], ["Wepear", 16, 3, 6, "Seed / other", "Po Po Vb"], ["Pinap", 16, 3, 6, "Seed / other", "Ps Po Po"],
    ["Leppa", 20, 5, 7, "Restore", "Pw Vs Pb"], ["Figy", 20, 4, 7, "Restore", "Vs Vs"], ["Wiki", 20, 4, 7, "Restore", "Vd Vd"],
    ["Mago", 20, 4, 7, "Restore", "Vw Vw"], ["Aguav", 20, 4, 7, "Restore", "Vb Vb"], ["Iapapa", 20, 4, 7, "Restore", "Vo Vo"],
    ["Cornn", 20, 4, 7, "Seed / other", "Vd Pw Pd"], ["Magost", 20, 4, 7, "Seed / other", "Vw Pb Pw"], ["Nomel", 20, 4, 7, "Seed / other", "Vo Po Ps"],
    ["Rabuta", 20, 4, 7, "Seed / other", null, "Dry + Bitter + Sour (grades not confirmed)"],
    ["Belue", 42, 7, 9, "Seed / other", "Vo Ps Po"], ["Watmel", 42, 7, 9, "Seed / other", "Vw Vw Pb"], ["Spelon", 42, 7, 9, "Seed / other", "Vs Vs Pd"],
    ["Pamtre", 42, 7, 9, "Seed / other", "Vd Vd Pw"], ["Durin", 42, 7, 9, "Seed / other", "Vb Vb Po"], ["Enigma", 42, 7, 10, "Seed / other", "Vs Vs Vd"],
    ["Occa", 42, 7, 9, "Type resist", "Vs Ps Vw"], ["Passho", 42, 7, 9, "Type resist", "Vd Vb Pd"], ["Wacan", 42, 7, 9, "Type resist", "Vw Pw Vo"],
    ["Rindo", 42, 7, 9, "Type resist", "Vb Pb Vs"], ["Yache", 42, 7, 9, "Type resist", "Vo Po Vd"], ["Chople", 42, 7, 9, "Type resist", "Vs Ps Vb"],
    ["Kebia", 42, 7, 9, "Type resist", "Vd Pd Vo"], ["Shuca", 42, 7, 9, "Type resist", "Vw Pw Vs"], ["Coba", 42, 7, 9, "Type resist", "Vb Pb Vd"],
    ["Payapa", 42, 7, 9, "Type resist", "Vo Po Vw"], ["Tanga", 42, 7, 9, "Type resist", "Vs Ps Vo"], ["Charti", 42, 7, 9, "Type resist", "Vd Pd Vs"],
    ["Kasib", 42, 7, 9, "Type resist", "Vw Pw Vd"], ["Haban", 42, 7, 9, "Type resist", "Vb Pb Vw"], ["Colbur", 42, 7, 9, "Type resist", "Vo Po Vs"],
    ["Babiri", 42, 7, 9, "Type resist", "Vs Ps Vd"], ["Chilan", 42, 7, 9, "Type resist", "Vd Pd Vw"],
    ["Pomeg", 44, 7, 9, "EV reducing", "Vs Pb Ps"], ["Kelpsy", 44, 7, 9, "EV reducing", "Vd Po Pd"], ["Qualot", 44, 7, 9, "EV reducing", "Ps Vw Pw"],
    ["Hondew", 44, 7, 9, "EV reducing", "Pd Vb Pb"], ["Grepa", 44, 7, 9, "EV reducing", "Pw Vo Po"], ["Tamato", 44, 7, 9, "EV reducing", "Vs Pd Ps"],
    ["Lum", 44, 7, 10, "Status", "Vd Vs Vw"], ["Sitrus", 44, 7, 10, "Restore", "Vw Vb Vo"], ["Micle", 44, 7, 10, "Battle boost", "Vd Vd Vw"],
    ["Custap", 44, 7, 10, "Battle boost", "Vw Vw Vd"], ["Jaboca", 44, 7, 10, "Battle boost", "Vb Vb Vo"], ["Rowap", 44, 7, 10, "Battle boost", "Vo Vo Vs"],
    ["Liechi", 67, 10, 13, "Battle boost", "Vs Pd Vw"], ["Ganlon", 67, 10, 13, "Battle boost", "Vd Pw Vb"], ["Salac", 67, 10, 13, "Battle boost", "Vw Pb Vo"],
    ["Petaya", 67, 10, 13, "Battle boost", "Vs Vb Po"], ["Apicot", 67, 10, 13, "Battle boost", "Ps Vd Vo"], ["Lansat", 67, 11, 13, "Battle boost", "Vs Vw Vo"],
    ["Starf", 67, 11, 13, "Battle boost", "Vd Vw Vb"],
  ],
  uses: {
    "Leppa": "Restores 10 PP. The best seller: everyone uses it for Sweet Scent hordes and PvP.",
    "Sitrus": "Restores 25% HP. Popular held item.", "Lum": "Cures any status. Popular held item.",
    "Pomeg": "Lowers HP EVs by 10.", "Kelpsy": "Lowers Attack EVs by 10.", "Qualot": "Lowers Defense EVs by 10.",
    "Hondew": "Lowers Sp. Atk EVs by 10.", "Grepa": "Lowers Sp. Def EVs by 10.", "Tamato": "Lowers Speed EVs by 10.",
    "Liechi": "Raises Attack at low HP.", "Ganlon": "Raises Defense at low HP.", "Salac": "Raises Speed at low HP.",
    "Petaya": "Raises Sp. Atk at low HP.", "Apicot": "Raises Sp. Def at low HP.", "Lansat": "Raises crit rate at low HP.",
    "Starf": "Sharply raises a random stat at low HP.", "Micle": "Boosts accuracy at low HP.", "Custap": "Moves first at low HP.",
    "Jaboca": "Hurts a physical attacker.", "Rowap": "Hurts a special attacker.", "Enigma": "Heals when hit super-effectively.",
    "Cheri": "Cures paralysis.", "Chesto": "Cures sleep.", "Pecha": "Cures poison.", "Rawst": "Cures burn.", "Aspear": "Cures freeze.",
    "Persim": "Cures confusion.", "Oran": "Restores 10 HP.", "Figy": "Heals at low HP (may confuse).", "Wiki": "Heals at low HP (may confuse).",
    "Mago": "Heals at low HP (may confuse).", "Aguav": "Heals at low HP (may confuse).", "Iapapa": "Heals at low HP (may confuse).",
    "Occa": "Halves a Fire hit.", "Passho": "Halves a Water hit.", "Wacan": "Halves an Electric hit.", "Rindo": "Halves a Grass hit.",
    "Yache": "Halves an Ice hit.", "Chople": "Halves a Fighting hit.", "Kebia": "Halves a Poison hit.", "Shuca": "Halves a Ground hit.",
    "Coba": "Halves a Flying hit.", "Payapa": "Halves a Psychic hit.", "Tanga": "Halves a Bug hit.", "Charti": "Halves a Rock hit.",
    "Kasib": "Halves a Ghost hit.", "Haban": "Halves a Dragon hit.", "Colbur": "Halves a Dark hit.", "Babiri": "Halves a Steel hit.",
    "Chilan": "Halves a Normal hit.",
  },
  plots: [
    { region: "Unova", spots: [["Mistralton City", 77], ["Abundant Shrine", 36], ["Lentimas Town", 18], ["Striaton City", 15], ["Floccesy Ranch", 12]] },
    { region: "Sinnoh", spots: [["Route 205", 12], ["Route 208", 8], ["Route 210", 8], ["Route 212", 8], ["Floaroma Town", 4], ["Solaceon Town", 4],
      ["Pastoria City", 4], ["Fight Area", 4], ["Resort Area", 2], ["Other Sinnoh routes (206–215, 218, 222)", 44]] },
    { region: "Hoenn", spots: [["Route 104", 9], ["Route 120", 12], ["Route 123", 12]] },
  ],
  howItWorks: [
    "Every berry is grown from seeds. There are 5 seed flavours (Spicy, Dry, Sweet, Bitter, Sour), each in a Plain or a Very version.",
    "A Plain seed counts as 1 point of its flavour and a Very seed counts as 2. The berry you get depends on the total points of each flavour, so 1 Very Spicy + 1 Plain Spicy works the same as 3 Plain Spicy (that's a Cheri).",
    "You put 2 or 3 seeds into one soil plot.",
    "To get seeds, use a Harvesting Tool on a ripe plant instead of picking the berries. Tools cost $350 from the Hoenn flower shop, the salesman near the Mistralton City plots, or the house at the Abundant Shrine. You get mostly Plain seeds with a chance of Very ones. Pickup can also find seeds in Hoenn and Unova (those can't be traded). Seeds also sell on the GTL.",
    "A watering can is required: the Wailmer Pail (Verdanturf Town, Hoenn), the Sprayduck (Mistralton City, Unova) or the SquirtBottle (Goldenrod City, Johto).",
    "Hover over a plot in game: the tooltip shows the berry's growth and wilt times.",
  ],
  watering: [
    "A new plant starts with 2 of 5 water drops (moist).",
    "Water whenever it's at 4 drops or less. Never water an already flooded plot: hitting 5 drops (flashing blue) costs one yield stage.",
    "Letting it reach 0 drops (flashing red) also costs one yield stage each time. Just being 'dry' is fine; only the very bottom hurts.",
    "16–20 hour berries: first water between hours 7 and 12, then about every 12 hours.",
    "42–67 hour berries: first water between hours 8 and 15, then about every 15 hours (23–30h, 38–45h…).",
    "A plant that keeps losing stages can die before it ripens.",
  ],
  harvest: [
    "Harvest as soon as the plant is ripe. Once a plant has fruited, water no longer matters: it starts dropping berries.",
    "Ripe plants lose 1 berry every 1.5 to 4 hours depending on the berry (the tooltip says 'wilts slowly' / 'quickly' / 'very quickly').",
    "The bloom message tells you how good the yield will be: poorly → nicely → beautifully → excellently.",
    "Use the timer below: it tells you when to water and when to harvest.",
  ],
  farmTips: [
    "Leppa is the money berry. Its recipe needs a Very Spicy seed, so many farmers also grow Cheri (Spicy) and Pecha/Rawst to harvest into seeds.",
    "A common self-sustaining mix is roughly Cheri : Chesto : Rawst : Leppa = 1 : 1 : 1.85 : 2.5 by plots.",
    "Mistralton City (77 plots) and the Abundant Shrine (36) in Unova are the main farming spots. They need the Unova story done, plus Fly and Surf for the Shrine.",
    "Profit depends on the GTL: check seed and berry prices before switching crops.",
  ],
  notes: "Belue and Nomel are listed with the same seed totals in the guide we used, so one of them is probably wrong: check in game before planting either. Rabuta's exact seed grades are unconfirmed.",
};
