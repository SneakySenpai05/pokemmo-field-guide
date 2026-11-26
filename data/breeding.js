// Breeding, IVs and Battle Points for PokeMMO.
// Sources: PokeMMO ShoutWiki (Breeding, rev. Oct 30 2026; Battle points), pokemmo.wiki breeding guide,
// pikammo.fr IV breeding guide, PokeMMO forum Elite Four rebattle guide. Rewritten in our own words.
window.BREEDING = {
  basics: [
    "Breeding is how players make Pokémon with perfect stats. Unlike the main games, the two parents are used up when you breed, so you're turning two Pokémon into one better one.",
    "Talk to the Day Care man and hand over two compatible parents; you get an egg back. The egg hatches after a set amount of time (not steps), even if you stand still.",
    "A Pokémon with Flame Body or Magma Armor first in your party makes eggs hatch faster.",
    "Parents must share an egg group and be male + female. Ditto can breed with almost anything and takes the place of either gender.",
    "The baby is the species of the female parent (or of the non-Ditto parent).",
    "Pokémon in the Undiscovered egg group (most legendaries, and babies like Pichu) can't breed. Genderless Pokémon (like Magnemite or Bronzor) can only breed with Ditto.",
  ],
  daycares: [["Kanto", "Four Island (Sevii)"], ["Johto", "Route 34"], ["Hoenn", "Route 117"], ["Sinnoh", "Solaceon Town"], ["Unova", "Route 3"]],
  ivRules: [
    "Each baby gets exactly 3 IVs passed straight down from the parents (any mix: 2 from one and 1 from the other, or 3 from one).",
    "The other 3 IVs are the average of the two parents' values for that stat, rounded down.",
    "That's why breeding works: if both parents have 31 in a stat, even the average is 31, so shared perfect stats are never lost.",
    "A Power item held by a parent forces that stat to be one of the 3 passed down. It doesn't add a 4th.",
    "An Everstone held by a parent passes its nature. Each parent can hold only one item, so an Everstone parent can't also hold a Power item.",
  ],
  powerItems: [
    ["HP", "Power Weight"], ["Attack", "Power Bracer"], ["Defense", "Power Belt"],
    ["Sp. Atk", "Power Lens"], ["Sp. Def", "Power Band"], ["Speed", "Power Anklet"],
  ],
  powerNote: "Power items cost about $10,000 each and are used up by the breed. Also check the GTL.",
  gender: [["50% male / 50% female", "$5,000"], ["75% / 25%", "$10,000"], ["87.5% / 12.5%", "$25,000"]],
  genderNote: "You can pay the Day Care man to choose the baby's gender. The price depends on how rare that gender is for the species. You only need this for parents you'll breed again; skip it on the final Pokémon unless the gender matters to you.",
  extras: [
    "Hidden abilities: reported to pass about 60% of the time from a female parent that has it (a male can pass it only when bred with Ditto).",
    "Egg moves: a parent that knows an egg move can pass it to the baby. Check the Pokédex for which moves are egg moves.",
    "Shinies: a shiny can only breed with another shiny, and two shinies always give a shiny egg. Two normal parents can still give a shiny at the normal odds (boosted by donator status and shiny charms; event boosts don't apply to eggs).",
    "Particle effects pass down if either parent has them.",
  ],
  mistakes: [
    "Forgetting that both parents are gone after breeding.",
    "Giving the Everstone parent a Power item too: each parent holds one item.",
    "Pairing parents that don't share the right perfect stats, so a 31 gets averaged with a low IV.",
    "Breeding with the wrong female: the baby is always the female's species.",
    "Paying for the gender on the final Pokémon when it doesn't matter.",
    "Using old price guides. GTL prices change constantly.",
  ],
  steps: [
    "Decide the final Pokémon: which stats need to be 31 (usually 5 of them; the unused attack stat doesn't matter) and its nature.",
    "Buy or catch cheap 1x31 Pokémon (one perfect stat each) in the right egg group. Ditto 1x31s work too but usually cost more.",
    "Breed pairs into 2x31s, pairs of those into 3x31s, and so on. Each time, the two parents share all their 31s except one each, and each holds the Power item for its unique stat.",
    "For a nature, add an Everstone parent in the last layers (it doubles the number of 1x31s needed).",
    "Pay for gender on every parent that will breed again, so you always have a male and a female for the next step.",
  ],
  // pikammo.fr estimates on average GTL prices (no nature unless stated)
  costTable: [["2x31", 2, 1, "~30k"], ["3x31", 4, 3, "~80k"], ["4x31", 8, 7, "~195k"], ["5x31", 16, 15, "~425k"], ["5x31 + nature", 32, 31, "~935k"], ["6x31", 32, 31, "~885k"]],
};

window.IVS = {
  what: [
    "IVs (individual values) are a Pokémon's hidden genes: a number from 0 to 31 for each of its 6 stats (HP, Attack, Defense, Sp. Atk, Sp. Def, Speed).",
    "They're set when the Pokémon is caught or hatched and never change. In PokeMMO you can see them on the summary screen.",
    "Higher is better: at level 100, every IV point is +1 to that stat, so a 31 has 31 more points than a 0. At level 50 (where most PvP happens) it's about half that.",
    "Players describe Pokémon by how many perfect stats they have: '5x31' means five stats at 31. More 31s = more expensive on the GTL.",
  ],
  vs: [
    ["IVs", "0–31 per stat, decided at catch/hatch, can't be changed. Improve them by breeding."],
    ["EVs", "0–252 per stat (510 total), earned by battling. Train them with hordes (see EVs tab)."],
    ["Nature", "+10% to one stat and −10% to another. Passed with an Everstone when breeding."],
  ],
  tips: [
    "For the story and Elite Four runs, IVs barely matter. Don't spend money on them early.",
    "For PvP and hard rematches, aim for 5x31 with the right nature.",
    "Special attackers usually don't need a 31 in Attack (a 0 in Attack even reduces confusion and Foul Play damage). Physical attackers don't need Sp. Atk.",
    "For Trick Room teams, a 0 in Speed is best.",
    "Hidden Power's type depends on IVs, so Hidden Power users often need specific non-31 values.",
    "Wild catches have random IVs. A 1x31 catch is worth breeding or selling; check what it goes for on the GTL.",
  ],
};

window.BP = {
  earn: [
    ["Elite Four rematches", "Each region, every 18 hours. A full run is the biggest source: community guides list about 2,000 BP per member and 10,000 for beating the whole League."],
    ["Ranked PvP", "BP for winning ranked matches."],
    ["Trainer Tower (Kanto)", "Seven Island, after the Kanto story."],
    ["Battle Tower (Hoenn)", "At the Battle Frontier."],
    ["Holding a legendary", "BP for defending against other trainers while you hold a legendary Pokémon."],
  ],
  where: "Spend BP at the Battle Frontier in Hoenn (the exchange counter near the Battle Tower). A special move tutor nearby also takes BP.",
  // [item, BP, use]
  shop: [
    ["Mental Herb", 85, "Cures Taunt/Encore once"], ["White Herb", 100, "Restores lowered stats once"], ["Power Herb", 100, "Skips a charge turn once"],
    ["Absorb Bulb", 100, "+Sp. Atk when hit by Water"], ["Cell Battery", 100, "+Attack when hit by Electric"], ["Red Card", 100, "Forces the attacker out"],
    ["Eject Button", 100, "Switches you out when hit"], ["Air Balloon", 100, "Immune to Ground until hit"], ["Focus Sash", 100, "Survives one hit from full HP"],
    ["Focus Band", 3200, "Sometimes survives a hit"], ["Up-Grade", 3200, "Evolves Porygon (trade)"], ["BrightPowder", 3200, "Lowers foe accuracy"],
    ["Leftovers", 4800, "Heals 1/16 HP each turn"], ["Wise Glasses", 4800, "+10% special damage"], ["Muscle Band", 4800, "+10% physical damage"],
    ["Scope Lens", 4800, "Higher crit rate"], ["Zoom Lens", 4800, "Accuracy up when moving last"], ["Wide Lens", 4800, "+10% accuracy"],
    ["Rocky Helmet", 4800, "Hurts contact attackers"], ["Dubious Disc", 4800, "Evolves Porygon2 (trade)"], ["Razor Claw", 4800, "Crits / evolves Sneasel"],
    ["Razor Fang", 4800, "Flinch / evolves Gligar"], ["Iron Ball", 4800, "Halves Speed (Fling/Trick)"], ["Ring Target", 4800, "Removes type immunities"],
    ["Binding Band", 4800, "Stronger trapping moves"],
    ["Life Orb", 6400, "+30% damage, costs HP"], ["Toxic Orb", 6400, "Badly poisons the holder (Poison Heal, Guts)"], ["Flame Orb", 6400, "Burns the holder (Guts)"],
    ["Choice Band", 9800, "+50% Attack, locked into one move"], ["Choice Scarf", 9800, "+50% Speed, locked into one move"],
    ["Choice Specs", 9800, "+50% Sp. Atk, locked into one move"], ["Eviolite", 9800, "+50% defenses on unevolved Pokémon"], ["Assault Gear", 9800, "+50% Sp. Def, attacking moves only"],
  ],
  advice: [
    "New players: grab cheap battle helpers first. Focus Sash and Air Balloon (100 BP each) make tough fights much easier.",
    "Saving up: Leftovers (4,800) and a Choice item or Life Orb (6,400–9,800) are the items most teams want. Buy what your main team will hold.",
    "Making money: BP items can be sold on the GTL. Use the calculator below with current GTL prices to see which item gives the most PokéYen per BP.",
    "Don't spend big amounts until you know what your team needs: BP takes a long time to earn.",
  ],
};
