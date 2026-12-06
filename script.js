/*
 * Sprite Log: tracks which Sprites and variants you own and have mastered.
 *
 * This file reads top to bottom in five parts:
 *   1. Rarities and variants
 *   2. Sprites, in release order: Runners (C7S3), Override (C7S4),
 *      Treasure Hunters (C7S5), Infinite (S1)
 *   3. Seasons and mastery rewards
 *   4. Art files in img/
 *   5. The app: state, saving, rendering, toolbar, cloud sync
 *
 * Adding a Sprite: add one line to its season list in part 2. Use the season
 * prefix in the id: th- for Treasure Hunters, inf- for Infinite, ov- and ru- as before.
 * Adding art: save the image in img/ named after the id (img/<id>.webp for base art,
 * img/<id>-<variant>.webp for variants), then add the sprite to HAS_IMG or VARIANT_ART.
 *
 * Sprite ids are saved with each player's progress. Never change an id that has
 * shipped; if you must rename one, add it to RENAMED_IDS so saved progress moves over.
 */
(function () {

  /* ---------- 1. Rarities and variants ---------- */

  var RARITY = {
    rare: "Rare", epic: "Epic", legendary: "Legendary", mythic: "Mythic",
    specialL: "Special Legendary", specialM: "Special Mythic",
    unknown: "Unconfirmed"
  };
  var VARIANTS = [
    { key: "base", label: "Base" },
    { key: "fortune", label: "Fortune", note: "reveals nearby Chests" },
    { key: "cursed", label: "Cursed", note: "better odds at rare variants, but water hurts you" },
    { key: "gold", label: "Gold", note: "3x elimination XP while equipped" }
  ];
  var OV_VARIANTS = [
    VARIANTS[0],
    { key: "gold", label: "Gold" },
    { key: "cheat", label: "Cheat Master" },
    { key: "loot", label: "Loot Hacker" },
    { key: "bounty", label: "Bounty Hunter" },
    { key: "trick", label: "Trick or Treat" }
  ];
  var OV_QUACK = OV_VARIANTS.concat([{ key: "quack", label: "Quack" }]);
  var VKEY = {};
  [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "gem", label: "Gem" }, { key: "holo", label: "Holofoil" }, { key: "cube", label: "Cube" }, { key: "quack", label: "Quack" }].forEach(function (x) { VKEY[x.key] = x; });
  var RV_BASE_GOLD_GUMMY_GALAXY_HOLO_CUBE = [VKEY.base, VKEY.gold, VKEY.gummy, VKEY.galaxy, VKEY.holo, VKEY.cube];
  var RV_BASE_GOLD_GUMMY_GALAXY_GEM_HOLO_QUACK = [VKEY.base, VKEY.gold, VKEY.gummy, VKEY.galaxy, VKEY.gem, VKEY.holo, VKEY.quack];
  var RV_BASE_GOLD_GUMMY_GALAXY_GEM_CUBE_QUACK = [VKEY.base, VKEY.gold, VKEY.gummy, VKEY.galaxy, VKEY.gem, VKEY.cube, VKEY.quack];
  var RV_BASE_GOLD_GUMMY_GALAXY_HOLO_CUBE_QUACK = [VKEY.base, VKEY.gold, VKEY.gummy, VKEY.galaxy, VKEY.holo, VKEY.cube, VKEY.quack];
  var RV_BASE_GOLD_GUMMY_GALAXY_GEM = [VKEY.base, VKEY.gold, VKEY.gummy, VKEY.galaxy, VKEY.gem];
  var RV_BASE_GOLD_GUMMY_GALAXY_HOLO = [VKEY.base, VKEY.gold, VKEY.gummy, VKEY.galaxy, VKEY.holo];
  var RV_BASE_GOLD_GUMMY_GALAXY_CUBE = [VKEY.base, VKEY.gold, VKEY.gummy, VKEY.galaxy, VKEY.cube];
  var RV_BASE_GOLD_GUMMY_GALAXY_GEM_HOLO_CUBE_QUACK = [VKEY.base, VKEY.gold, VKEY.gummy, VKEY.galaxy, VKEY.gem, VKEY.holo, VKEY.cube, VKEY.quack];
  var RV_BASE_GOLD_GUMMY_GALAXY_GEM_HOLO_CUBE = [VKEY.base, VKEY.gold, VKEY.gummy, VKEY.galaxy, VKEY.gem, VKEY.holo, VKEY.cube];
  var VNOTE = {
    gold: "Gain 3x bonus XP from eliminations",
    gummy: "Gain 20% more Sprite Dust upon Extraction",
    quack: "Gives 50% Sprite XP to all other Sprites in your inventory",
    galaxy: "Gain 30% more Ammo whenever picked up in the world",
    gem: "Take 30% less Fall damage",
    holo: "5% chance for your squad to find rare Sprite Variants from looting chests",
    cube: "While in the Storm, gain the Overdrive Effect",
    cheat: "Button mash! All inputs are correct when entering cheat codes found in the world",
    loot: "Increases chances of spawning items from your Loot Hacks.",
    bounty: "Chance to find sprites when eliminating opponents. Only gains sprite XP from eliminations, unless sprite has special XP rules.",
    trick: "Chance to find candy when opening containers."
  };

  /* ---------- 2. Sprites, in release order ---------- */

  /* C7S3 Runners */
  var RUNNERS = [
    { id: "ru-johnwick", name: "John Wick", rarity: "mythic", v: false, power: "Knocking a player reveals nearby enemies for a duration." },
    { id: "ru-batman", name: "Batman", rarity: "mythic", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_HOLO_CUBE, power: "Grants the ability to launch in the air and deploy the Bat Cape!" },
    { id: "ru-water", name: "Water", rarity: "rare", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_GEM_HOLO_QUACK, power: "Replenish shield while in water for you and your nearby Squad!" },
    { id: "ru-earth", name: "Earth", rarity: "rare", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_GEM_CUBE_QUACK, power: "You have a chance to find additional rare items when opening chests." },
    { id: "ru-fire", name: "Fire", rarity: "rare", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_HOLO_CUBE_QUACK, power: "Creates a fiery burst when you deal enough damage to an enemy!" },
    { id: "ru-duck", name: "Duck", rarity: "epic", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_GEM, power: "Emoting or Jamming replenishes shields." },
    { id: "ru-ghost", name: "Ghost", rarity: "epic", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_HOLO, power: "Grants cloak for a duration upon reloading." },
    { id: "ru-dream", name: "Dream", rarity: "legendary", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_CUBE, power: "Grants a random item at each level, exploding with legendary loot at Max Level." },
    { id: "ru-demon", name: "Demon", rarity: "epic", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_GEM, power: "Siphon some health and shields when you eliminate an opponent." },
    { id: "ru-punk", name: "Punk", rarity: "legendary", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_CUBE, power: "Possibly nothing... or infinitely something." },
    { id: "ru-king", name: "King", rarity: "epic", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_HOLO, power: "Your pickaxe deals more damage." },
    { id: "ru-burntpeanut", name: "Burnt Peanut", rarity: "mythic", v: false, power: "Goop! When eliminating players, you may find more loot. Sometimes mythic!" },
    { id: "ru-vinijr", name: "Vini Jr.", rarity: "mythic", v: false, power: "Sprinting for a short time makes your slide destructive. Slidekicking enemies increases rate of fire and reload speed." },
    { id: "ru-zeropoint", name: "Zero Point", rarity: "mythic", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_GEM_HOLO_CUBE_QUACK, power: "Spawn a Shield Bubble Jr. when you use a healing item on yourself (excluding splashes and grenades)." },
    { id: "ru-fishy", name: "Fishy", rarity: "rare", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_CUBE, power: "Swim speed greatly increased. Taking damage also briefly increases movement speed." },
    { id: "ru-striker", name: "Striker", rarity: "epic", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_HOLO, power: "Gain the Overdrive effect when you mantle, hurdle, or wall scramble." },
    { id: "ru-aura", name: "Aura", rarity: "epic", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_GEM, power: "Gain a Shock Rock charge when you deal enough damage to enemies!" },
    { id: "ru-boss", name: "Boss", rarity: "legendary", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_CUBE, power: "Grants an increase to your max HP and Shield." },
    { id: "ru-grim", name: "Grim", rarity: "mythic", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_GEM_HOLO_CUBE, power: "Players who attack you are marked for a duration." },
    { id: "ru-air", name: "Air", rarity: "rare", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_HOLO, power: "Increases sprinting speed and jump height." },
    { id: "ru-seven", name: "Seven", rarity: "legendary", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_HOLO, power: "Enemy player foot trails are visible in the world for your Squad." },
    { id: "ru-ironmouse", name: "Ironmouse", rarity: "mythic", v: false, power: "Regenerates health over time when your health is low. While healing, grants Cloak and reduced gravity!" },
    { id: "ru-pollo", name: "Pollo", rarity: "mythic", v: false, power: "Upon earning an elimination, slowly replenish shield for you and nearby squad members for a duration." },
    { id: "ru-llama", name: "Lootin' Llama", rarity: "legendary", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_GEM, power: "Opening Ammo Boxes has a chance to grant a weapon upgrade." },
    { id: "ru-peely", name: "Peeky Peely", rarity: "legendary", v: true, vs: RV_BASE_GOLD_GUMMY_GALAXY_HOLO, power: "Emits a ping showing nearby players who have rare Sprites, but also marks your own position on the map." }
  ];

  /* C7S4 Override */
  var OVERRIDE = [
    { id: "ov-jonesy", name: "Jonesy", rarity: "rare", v: true, vs: OV_QUACK, power: "Restores health or shields shortly after you take damage." },
    { id: "ov-adventure", name: "Adventure", rarity: "rare", v: true, vs: OV_QUACK, power: "Upgrades a random item in your inventory on each level-up." },
    { id: "ov-bush", name: "Bush", rarity: "rare", v: true, vs: OV_QUACK, power: "Places a bush on you after a delay." },
    { id: "ov-sonic", name: "Sonic", rarity: "epic", v: true, vs: OV_VARIANTS, power: "Increases your sprint speed." },
    { id: "ov-tails", name: "Tails", rarity: "epic", v: true, vs: OV_VARIANTS, power: "Lets you hover." },
    { id: "ov-shadow", name: "Shadow", rarity: "epic", v: true, vs: OV_VARIANTS, power: "Auto-reloads unequipped weapons over time." },
    { id: "ov-8bit", name: "8-Bit", rarity: "rare", v: true, vs: OV_VARIANTS, power: "Spawns an 8-Bit Shotgun in your first chest." },
    { id: "ov-jackrabbit", name: "JackRabbit", rarity: "legendary", v: true, vs: OV_VARIANTS, power: "Allows a double jump in mid-air." },
    { id: "ov-crown", name: "Crown", rarity: "mythic", v: true, vs: OV_VARIANTS, power: "Levels up through match wins." },
    { id: "ov-killswitch", name: "KillSwitch", rarity: "legendary", v: true, vs: OV_VARIANTS, power: "Improves aim accuracy while jumping or falling." },
    { id: "ov-klombo", name: "Klombo", rarity: "mythic", v: true, vs: OV_QUACK, power: "Grants random items as it levels up." },
    { id: "ov-megaman", name: "Mega Man", rarity: "rare", v: false, power: "Slip and slide around with reduced friction while Sliding." },
    { id: "ov-overshield", name: "Overshield", rarity: "epic", v: true, vs: OV_VARIANTS, power: "Grants overshield, scaling with level." },
    { id: "ov-pond", name: "Pond", rarity: "epic", v: true, vs: OV_VARIANTS, power: "Increases your speed in water." },
    { id: "ov-xray", name: "X-Ray", rarity: "legendary", v: true, vs: OV_VARIANTS, power: "Briefly lets you see players through walls." },
    { id: "ov-onigiri", name: "Onigiri", rarity: "rare", v: true, vs: OV_VARIANTS, power: "Applies Overdrive after eating or drinking a Consumable." },
    { id: "ov-stormscout", name: "Storm Scout", rarity: "rare", v: true, vs: OV_VARIANTS, power: "Grants Overdrive after storm damage." },
    { id: "ov-blinky", name: "Blinky", rarity: "legendary", v: true, vs: OV_VARIANTS, power: "Grants Cloak for a Duration when you take damage." },
    { id: "ov-dumpsterdive", name: "Dumpster Dive", rarity: "epic", v: true, vs: OV_VARIANTS, power: "Food provides bonus healing. Find food when jumping out of props, and a small chance when opening containers." },
    { id: "ov-birthday", name: "Birthday", rarity: "rare", v: true, vs: OV_VARIANTS, power: "Opening chests has a chance to spawn a piece of cake. Eliminations can spawn cake at max level." },
    { id: "ov-crash", name: "Crash Bandicoot", rarity: "legendary", v: true, vs: OV_VARIANTS, power: "(Active - Jump In Air) Triggers a whirlwind attack, damaging and knocking back nearby enemies." },
    { id: "ov-morgana", name: "Morgana", rarity: "epic", v: true, vs: OV_VARIANTS, power: "Increases the effectiveness of items." },
    { id: "ov-spookydash", name: "Spooky Dash", rarity: "mythic", v: true, vs: OV_QUACK, power: "(Active - Jump In Air) Spooky Dash lets you phase through some objects. Gain charges over time." },
    { id: "ov-deer", name: "The Deer", rarity: "legendary", v: true, vs: OV_VARIANTS, power: "Melee attacks deal more damage." },
    { id: "ov-vampire", name: "Vampire", rarity: "legendary", v: true, vs: OV_VARIANTS, power: "Recover health when damaging an enemy." },
    { id: "ov-honey", name: "Honey", rarity: "epic", v: true, vs: OV_VARIANTS, power: "Chance to spawn bees at the hit location upon dealing damage with a ranged weapon." },
    { id: "ov-willow", name: "One Wish Willow", rarity: "mythic", v: true, vs: OV_VARIANTS, power: "Extract other players equipped Sprites when eliminating them. Push everything away when damaged. Gets upset when removed and marks you on the map." }
  ];

  /* C7S5 Treasure Hunters */
  var TREASURE = [
    { id: "th-halfpeeld", name: "Halfpeel'd", rarity: "rare", v: true, power: "Marks eliminations on the map." },
    { id: "th-repete", name: "Re-Pete", rarity: "rare", v: true, power: "Faster reloads, with a chance to refund ammo." },
    { id: "th-barry", name: "Barry O'Fish", rarity: "rare", v: true, power: "Less sprint stamina drain in water. Gains Slap at max level." },
    { id: "th-wayfinder", name: "Wayfinder", rarity: "rare", v: true, power: "Reveals nearby Sprites and gives more items from Buried Chests." },
    { id: "th-chester", name: "Chester", rarity: "epic", v: true, power: "Chance of extra Treasure Chest loot. No fall damage." },
    { id: "th-kelper", name: "Kelper", rarity: "epic", v: true, power: "Heals you over time while in water." },
    { id: "th-exmarks", name: "Exmarks", rarity: "epic", v: true, power: "Reveals Treasure Maps and Wanted Posters." },
    { id: "th-squibbly", name: "Lil' Squibbly", rarity: "epic", v: true, power: "Jump into fishing holes to fish them for bonus loot." },
    { id: "th-squiplash", name: "Squiplash", rarity: "epic", v: true, power: "Healing Smoke Bomb at low health." },
    { id: "th-flacko", name: "Lil' Flacko", rarity: "legendary", v: true, power: "Shockwave on landing. No fall damage." },
    { id: "th-uzi", name: "Lil' Uzi Vert Jr.", rarity: "legendary", v: true, power: "Chug Splash when you restore shields." },
    { id: "th-oscar", name: "Sir Oscar the Second", rarity: "legendary", v: true, power: "More Pickaxe damage and a speed burst when your shield breaks." },
    { id: "th-plundarrgh", name: "Plundarrgh", rarity: "mythic", v: true, power: "Opening a Chest boosts Pickaxe and movement speed." },
    { id: "th-miku", name: "Mini Miku", rarity: "mythic", v: true, power: "Friendship Bubble when you emote with others." },
    { id: "th-snail", name: "Transponder Snail", rarity: "legendary", v: false, power: "Extra resources on pickup, shared with teammates." },
    { id: "th-dreams", name: "Sweet Dreams", rarity: "mythic", v: false, power: "Random item each level, Mythic loot at max level." },
    { id: "th-zee", name: "Zee", rarity: "mythic", v: false, power: "Regenerates Zero Point dash charges." }
  ];

  /* S1 Infinite */
  var INFINITE_VARIANTS = [
    { key: "base", label: "Base" },
    { key: "infinite", label: "Infinite" }
  ];
  var INFINITE = [
    { id: "inf-nox", name: "Nox", rarity: "legendary", v: true, vs: INFINITE_VARIANTS, power: "All cooldown and recharge times are reduced!" },
    { id: "inf-nox-out-of-time", name: "Nox (Out of Time)", rarity: "specialL", v: false, power: "All cooldown and recharge times are reduced!" },
    { id: "inf-specks", name: "Specks", rarity: "rare", v: true, vs: INFINITE_VARIANTS, power: "Sprites in your inventory gain a percentage of the Sprite XP you gain." },
    { id: "inf-stitchup", name: "Stitchup", rarity: "rare", v: true, vs: INFINITE_VARIANTS, power: "All healing effects now heal for more!" },
    { id: "inf-fixem", name: "Fixem", rarity: "rare", v: true, vs: INFINITE_VARIANTS, power: "Vehicles you ride have extra health and consume fuel more slowly." },
    { id: "inf-burdie", name: "Burdie", rarity: "epic", v: true, vs: INFINITE_VARIANTS, power: "Allies near you get a portion of any healing consumable you use." },
    { id: "inf-durrry", name: "Durrry", rarity: "epic", v: true, vs: INFINITE_VARIANTS, power: "Chance to find food when looting containers and food grants bonus healing!" },
    { id: "inf-maddival", name: "Maddival", rarity: "epic", v: true, vs: INFINITE_VARIANTS, power: "When your shield breaks, a shield bubble jr. spawns on top of you!" },
    { id: "inf-cammo", name: "Cammo", rarity: "legendary", v: true, vs: INFINITE_VARIANTS, power: "Gain ammo with each Level Up!" },
    { id: "inf-dirk", name: "Dirk", rarity: "legendary", v: true, vs: INFINITE_VARIANTS, power: "Remaining crouched for a few seconds grants cloak for a duration." },
    { id: "inf-fin", name: "Fin", rarity: "mythic", v: true, vs: INFINITE_VARIANTS, power: "While you're an Infinite and at max level, you can equip 2 Infinite rarity items." }
  ];

  /* ---------- 3. Seasons and mastery rewards ---------- */

  var SETS = {
    runners: { label: "Runners", tag: "C7S3", sprites: RUNNERS },
    override: { label: "Override", tag: "C7S4", sprites: OVERRIDE },
    treasure: { label: "Treasure Hunters", tag: "C7S5", sprites: TREASURE },
    infinity: { label: "Infinite", tag: "\u221eS1", get sprites() { return INFINITE; } }
  };
  var REWARDS_BY_SET = {
    treasure: [
      [1, "3x Golden Firework"], [2, "5,000 Sprite Dust"], [3, "40,000 XP"], [4, "3x Portable Extractor"],
      [5, "5,000 Sprite Dust"], [6, "5x Extraction Accelerator"], [7, "Sprite Mastery Strongbox (Back Bling)"],
      [8, "3x Portable Extractor"], [9, "5,000 Sprite Dust"], [10, "2x Sprite Locator"], [11, "40,000 XP"],
      [12, "1x Lucky Locator"], [13, "3x Golden Firework"], [14, "5,000 Sprite Dust"], [15, "2x Sprite Locator"],
      [16, "40,000 XP"], [18, "Silver Strongbox style"], [20, "80,000 XP"], [25, "20,000 Sprite Dust"],
      [30, "1x Lucky Locator"], [35, "Scorchin' Sprite Mastery Strongbox style"], [40, "Navigator's Nosedive Umbrella"]
    ],
    override: [
      [1, "40,000 Season XP"], [2, "3x Cheat Code Locator"], [3, "5,000 Sprite Dust"], [4, "4x Spicy Taco"], [5, "40,000 Season XP"], [6, "5,000 Sprite Dust"], [7, "2x Portable Extractor"], [8, "3x Extraction Accelerator"], [9, "40,000 Season XP"], [10, "3x Cheat Code Locator"], [11, "5,000 Sprite Dust"], [12, "2x Portable Extractor"], [13, "40,000 Season XP"], [14, "2x Llama Supply Drop"], [15, "5,000 Sprite Dust"], [16, "3x Cheat Code Locator"], [17, "40,000 Season XP"], [18, "5x Spicy Taco"], [19, "3x Extraction Accelerator"], [20, "40,000 Season XP"], [21, "1x Lucky Locator"], [22, "3x Extraction Accelerator"], [23, "40,000 Season XP"], [24, "2x Portable Extractor"], [25, "2x Llama Supply Drop"], [26, "5,000 Sprite Dust"], [27, "40,000 Season XP"], [28, "Pixel Polli Skin"]
    ],
    runners: [
      [1, "Extraction Frame Back Bling"],
      [2, "4x Portable Extractor"],
      [3, "7,500 Sprite Dust"],
      [4, "40,000 Season XP"],
      [5, "7,500 Sprite Dust"],
      [6, "4x Portable Extractor"],
      [7, "Extraction Frame (Stealth) Back Bling"],
      [8, "2x Portable Extractor"],
      [9, "40,000 Season XP"],
      [10, "The Guardian's Friend Frame Back Bling"],
      [11, "10,000 Sprite Dust"],
      [12, "Sloane's Extraction Frame Back Bling"],
      [13, "40,000 Season XP"],
      [14, "Cluster's Ex-quack-tion Frame Back Bling"],
      [15, "3x Extraction Site Booster"],
      [16, "The Voidblade's Extraction Frame Back Bling"],
      [17, "3x Sprite Locator"],
      [18, "1,000 Season XP"],
      [19, "Dylan's Extraction Frame Back Bling"],
      [20, "3x Extraction Site Booster"],
      [21, "Air Sprite Shade Glider"],
      [22, "Wolfe's Extraction Frame Back Bling"],
      [23, "Unknown (currently glitched)"],
      [24, "John Wick's Extraction Frame Back Bling"],
      [25, "3x Sprite Locator"],
      [26, "40,000 Season XP"],
      [28, "PJ's Extraction Frame Back Bling"],
      [30, "Water Sprite Shade Glider"],
      [35, "Quack Water Sprite"],
      [40, "Quack Earth Sprite"],
      [45, "Quack Fire Sprite"],
      [50, "1x Lucky Locator"],
      [55, "Quack Zero Point Sprite"],
      [60, "Fire Sprite Shade Glider"],
      [70, "Sprite Party Emote"]
    ]
  };
  var REWARD_NOTES = {
    treasure: "",
    override: "",
    runners: "Reward 23 is currently glitched in game, so its item is unknown."
  };

  /* ---------- 4. Art files (img/) ---------- */

  /* File names match the sprite id: img/<id>.webp for base art, img/<id>-<variant>.webp for variants. */
  function baseArtSrc(id) { return "img/" + id + ".webp"; }
  function variantArtSrc(id, key) { return "img/" + id + "-" + key + ".webp"; }

  /* Sprites with base art: img/<id>.webp */
  var HAS_IMG = {};
  [
    /* Treasure Hunters */
    "th-exmarks",
    "th-flacko",
    "th-halfpeeld",
    "th-kelper",
    "th-plundarrgh",
    "th-repete",
    "th-snail",
    "th-squibbly",
    "th-squiplash",
    "th-dreams",
    "th-uzi",
    "th-wayfinder",
    "th-zee",
    "th-oscar",
    "th-miku",
    "th-barry",
    "th-chester",
    /* Override */
    "ov-bush",
    "ov-8bit",
    "ov-overshield",
    "ov-onigiri",
    "ov-megaman",
    "ov-sonic",
    "ov-tails",
    "ov-shadow",
    "ov-pond",
    "ov-killswitch",
    "ov-jackrabbit",
    "ov-xray",
    "ov-crash",
    "ov-jonesy",
    "ov-adventure",
    "ov-stormscout",
    "ov-birthday",
    "ov-morgana",
    "ov-dumpsterdive",
    "ov-honey",
    "ov-crown",
    "ov-klombo",
    "ov-blinky",
    "ov-spookydash",
    "ov-deer",
    "ov-vampire",
    "ov-willow",
    /* Runners */
    "ru-johnwick",
    "ru-batman",
    "ru-water",
    "ru-earth",
    "ru-fire",
    "ru-duck",
    "ru-ghost",
    "ru-dream",
    "ru-demon",
    "ru-punk",
    "ru-king",
    "ru-vinijr",
    "ru-burntpeanut",
    "ru-zeropoint",
    "ru-fishy",
    "ru-striker",
    "ru-aura",
    "ru-boss",
    "ru-grim",
    "ru-air",
    "ru-seven",
    "ru-ironmouse",
    "ru-pollo",
    "ru-llama",
    "ru-peely"
  ].forEach(function (id) { HAS_IMG[id] = 1; });

  /* Variant art: img/<id>-<variant>.webp. Lists the variants that have real art. */
  var VARIANT_ART = {
    /* Treasure Hunters */
    "th-barry": ["cursed", "fortune", "gold"],
    "th-chester": ["cursed", "fortune", "gold"],
    "th-exmarks": ["cursed", "fortune", "gold"],
    "th-flacko": ["cursed", "fortune", "gold"],
    "th-halfpeeld": ["cursed", "fortune", "gold"],
    "th-kelper": ["cursed", "fortune", "gold"],
    "th-miku": ["cursed", "fortune", "gold"],
    "th-oscar": ["cursed", "fortune", "gold"],
    "th-plundarrgh": ["cursed", "fortune", "gold"],
    "th-repete": ["cursed", "fortune", "gold"],
    "th-squibbly": ["cursed", "fortune", "gold"],
    "th-squiplash": ["cursed", "fortune", "gold"],
    "th-uzi": ["cursed", "fortune", "gold"],
    "th-wayfinder": ["cursed", "fortune", "gold"],
    /* Override */
    "ov-8bit": ["bounty", "cheat", "gold", "loot", "trick"],
    "ov-adventure": ["bounty", "cheat", "gold", "loot", "quack", "trick"],
    "ov-birthday": ["bounty", "cheat", "gold", "loot", "trick"],
    "ov-blinky": ["bounty", "cheat", "gold", "loot", "trick"],
    "ov-bush": ["bounty", "cheat", "gold", "loot", "quack", "trick"],
    "ov-crash": ["bounty", "cheat", "gold", "loot", "trick"],
    "ov-crown": ["bounty", "cheat", "gold", "loot", "trick"],
    "ov-deer": ["bounty", "cheat", "gold", "loot", "trick"],
    "ov-dumpsterdive": ["bounty", "cheat", "gold", "loot", "trick"],
    "ov-honey": ["bounty", "cheat", "gold", "loot", "trick"],
    "ov-jackrabbit": ["bounty", "cheat", "gold", "loot", "trick"],
    "ov-jonesy": ["bounty", "cheat", "gold", "loot", "quack", "trick"],
    "ov-killswitch": ["bounty", "cheat", "gold", "loot", "trick"],
    "ov-klombo": ["bounty", "cheat", "gold", "loot", "quack", "trick"],
    "ov-morgana": ["bounty", "cheat", "gold", "loot", "trick"],
    "ov-onigiri": ["bounty", "cheat", "gold", "loot", "trick"],
    "ov-overshield": ["bounty", "cheat", "gold", "loot", "trick"],
    "ov-pond": ["bounty", "cheat", "gold", "loot", "trick"],
    "ov-shadow": ["bounty", "cheat", "gold", "loot", "trick"],
    "ov-sonic": ["cheat", "gold"],
    "ov-spookydash": ["bounty", "cheat", "gold", "loot", "quack", "trick"],
    "ov-stormscout": ["bounty", "cheat", "gold", "loot", "trick"],
    "ov-tails": ["bounty", "cheat", "gold", "loot", "trick"],
    "ov-vampire": ["bounty", "cheat", "gold", "loot", "trick"],
    "ov-willow": ["bounty", "cheat", "gold", "loot", "trick"],
    "ov-xray": ["bounty", "cheat", "gold", "loot", "trick"],
    /* Runners */
    "ru-air": ["galaxy", "gold", "gummy", "holo"],
    "ru-aura": ["galaxy", "gem", "gold", "gummy"],
    "ru-batman": ["cube", "galaxy", "gold", "gummy", "holo"],
    "ru-boss": ["cube", "galaxy", "gold", "gummy"],
    "ru-demon": ["galaxy", "gem", "gold", "gummy"],
    "ru-dream": ["cube", "galaxy", "gold", "gummy"],
    "ru-duck": ["galaxy", "gem", "gold", "gummy"],
    "ru-earth": ["cube", "galaxy", "gem", "gold", "gummy", "quack"],
    "ru-fire": ["cube", "galaxy", "gold", "gummy", "holo", "quack"],
    "ru-fishy": ["cube", "galaxy", "gold", "gummy"],
    "ru-ghost": ["galaxy", "gold", "gummy", "holo"],
    "ru-grim": ["cube", "galaxy", "gem", "gold", "gummy", "holo"],
    "ru-king": ["galaxy", "gold", "gummy", "holo"],
    "ru-llama": ["galaxy", "gem", "gold", "gummy"],
    "ru-peely": ["galaxy", "gold", "gummy", "holo"],
    "ru-punk": ["cube", "galaxy", "gold", "gummy"],
    "ru-seven": ["galaxy", "gold", "gummy", "holo"],
    "ru-vinijr": ["galaxy", "gold", "gummy", "holo"],
    "ru-water": ["galaxy", "gem", "gold", "gummy", "holo", "quack"],
    "ru-zeropoint": ["cube", "galaxy", "gem", "gold", "gummy", "holo", "quack"]
  };
  var VIMG = {};
  Object.keys(VARIANT_ART).forEach(function (id) {
    VARIANT_ART[id].forEach(function (key) { VIMG[id + ":" + key] = 1; });
  });

  /* Sprite ids that gained a th- or inf- prefix. Saved progress under the old id is moved to the new id. */
  var RENAMED_IDS = {
    "burdie": "inf-burdie",
    "cammo": "inf-cammo",
    "dirk": "inf-dirk",
    "durrry": "inf-durrry",
    "fin": "inf-fin",
    "fixem": "inf-fixem",
    "maddival": "inf-maddival",
    "nox": "inf-nox",
    "nox-out-of-time": "inf-nox-out-of-time",
    "specks": "inf-specks",
    "stitchup": "inf-stitchup",
    "barry": "th-barry",
    "chester": "th-chester",
    "dreams": "th-dreams",
    "exmarks": "th-exmarks",
    "flacko": "th-flacko",
    "halfpeeld": "th-halfpeeld",
    "kelper": "th-kelper",
    "miku": "th-miku",
    "oscar": "th-oscar",
    "plundarrgh": "th-plundarrgh",
    "repete": "th-repete",
    "snail": "th-snail",
    "squibbly": "th-squibbly",
    "squiplash": "th-squiplash",
    "uzi": "th-uzi",
    "wayfinder": "th-wayfinder",
    "zee": "th-zee"
  };
  function migrateKey(k) {
    var i = k.indexOf(":");
    var id = i < 0 ? k : k.slice(0, i);
    if (!Object.prototype.hasOwnProperty.call(RENAMED_IDS, id)) return k;
    return RENAMED_IDS[id] + (i < 0 ? "" : k.slice(i));
  }

  /* ---------- 5. The app ---------- */

  var STATUS_LABELS = ["Missing", "Owned", "Mastered"];
  var TILT = {};
  var LS_KEY = "sprite-log-v1";

  var state = { status: {}, custom: [], set: "treasure" };
  var filters = { q: "", rarity: "all", view: "all" };
  var rev = 0, savedRev = 0, writing = false, again = false, saveTimer = null;
  var docRef = null, hasSnapshot = false;

  function h(tag, props) {
    var e = document.createElement(tag);
    for (var k in (props || {})) {
      var v = props[k];
      if (k === "class") e.className = v;
      else if (k.indexOf("on") === 0) e.addEventListener(k.slice(2), v);
      else if (v === true) e.setAttribute(k, "");
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    for (var i = 2; i < arguments.length; i++) {
      var kids = [].concat(arguments[i]);
      for (var j = 0; j < kids.length; j++) {
        var c = kids[j];
        if (c == null || c === false) continue;
        e.append(c.nodeType ? c : document.createTextNode(String(c)));
      }
    }
    return e;
  }

  var CROWN_SVG = '<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M4 17.5 4.8 8 9 12.4 12 5.6 15 12.4 19.2 8 20 17.5Z" fill="#f5ce56" stroke="#f5ce56" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  function crown() {
    var e = document.createElement("span");
    e.className = "crown";
    e.innerHTML = CROWN_SVG;
    return e;
  }

  function topCrown(on) {
    var e = crown();
    e.classList.add("topcrown");
    if (on) e.classList.add("on");
    return e;
  }

  function allSprites() {
    var custom = state.custom.map(function (c) {
      return { id: c.id, name: c.name, rarity: c.rarity, v: false, power: "Added by you.", custom: true };
    });
    var set = SETS[state.set] || SETS.treasure;
    return set.sprites.concat(set === SETS.treasure ? custom : []);
  }
  function rowsOf(s) { return s.vs || (s.v ? VARIANTS : [VARIANTS[0]]); }
  function keyOf(s, v) { return s.id + ":" + v.key; }
  function stat(key) { return state.status[key] | 0; }

  function counts() {
    var total = 0, owned = 0, mastered = 0;
    allSprites().forEach(function (s) {
      rowsOf(s).forEach(function (v) {
        total++;
        var st = stat(keyOf(s, v));
        if (st >= 1) owned++;
        if (st === 2) mastered++;
      });
    });
    return { total: total, owned: owned, mastered: mastered };
  }

  function normalize(d) {
    var out = { status: {}, custom: [], set: "treasure" };
    if (d && typeof d === "object") {
      if (typeof d.set === "string" && SETS[d.set]) out.set = d.set;
      var st = d.status || {};
      Object.keys(st).forEach(function (k) {
        var n = st[k] | 0;
        if (n === 1 || n === 2) out.status[migrateKey(k)] = n;
      });
      if (Array.isArray(d.custom)) {
        d.custom.slice(0, 100).forEach(function (c) {
          if (c && typeof c.id === "string" && typeof c.name === "string" && RARITY[c.rarity]) {
            out.custom.push({ id: c.id.slice(0, 40), name: c.name.slice(0, 40), rarity: c.rarity });
          }
        });
      }
    }
    return out;
  }

  /* ---------- saving ---------- */
  function setSync(msg) { var e = document.getElementById("sync"); if (e) e.textContent = msg; }

  function scheduleSave() {
    rev++;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, 450);
  }
  async function flush() {
    if (writing) { again = true; return; }
    writing = true;
    var myRev = rev;
    var payload = JSON.parse(JSON.stringify(state));
    try { localStorage.setItem(LS_KEY, JSON.stringify(payload)); } catch (e) {}
    if (docRef) {
      try { await docRef.set(payload); setSync("Saved to your account."); }
      catch (e) { docRef = null; setSync("Saved in this browser only. Your account couldn't be reached."); }
    } else {
      setSync("Saved in this browser only.");
    }
    writing = false;
    savedRev = myRev;
    if (again || rev !== savedRev) { again = false; clearTimeout(saveTimer); flush(); }
  }

  /* ---------- rendering ---------- */
  function renderSummary() {
    var c = counts();
    var root = document.getElementById("summary");
    root.textContent = "";
    function meter(label, n, cls) {
      var pct = c.total ? Math.round(n / c.total * 100) : 0;
      var bar = h("div", { class: "bar " + cls }, h("i"));
      bar.firstChild.style.width = pct + "%";
      return h("div", { class: "meter" },
        h("div", { class: "top" },
          h("span", { class: "lab" }, label),
          h("span", { class: "num" }, String(n), h("small", null, " / " + c.total))),
        bar);
    }
    root.append(meter("Owned", c.owned, "own"), meter("Mastered", c.mastered, "mas"));
  }

  function matches(s) {
    if (filters.rarity !== "all" && s.rarity !== filters.rarity) return false;
    if (filters.q && s.name.toLowerCase().indexOf(filters.q.toLowerCase()) < 0) return false;
    var rows = rowsOf(s), o = 0, m = 0;
    rows.forEach(function (v) { var st = stat(keyOf(s, v)); if (st >= 1) o++; if (st === 2) m++; });
    if (filters.view === "missing") return o < rows.length;
    if (filters.view === "unmastered") return m < rows.length;
    if (filters.view === "complete") return m === rows.length;
    return true;
  }

  function initials(name) {
    return name.split(/\s+/).map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase();
  }

  var previewVar = {}; /* sprite id -> variant key currently previewed on its card */

  function card(s) {
    var rows = rowsOf(s), o = 0, m = 0;
    rows.forEach(function (v) { var st = stat(keyOf(s, v)); if (st >= 1) o++; if (st === 2) m++; });
    var pic = !s.custom && HAS_IMG[s.id];
    var src = baseArtSrc(s.id);
    var badge = m === rows.length ? null : o === rows.length ? "\u2713 Complete" : null;
    var maskCss = "-webkit-mask-image:url(" + src + ");mask-image:url(" + src + ")";
    var pv = previewVar[s.id] && previewVar[s.id] !== "base" ? previewVar[s.id] : null;
    var sprEl = null, tagEl = null, imgEl = null, tintEl = null, shineEl = null;
    function paintPv(key) {
      if (!imgEl) return;
      var on = key && key !== "base";
      var real = !!(on && VIMG[s.id + ":" + key]);
      imgEl.setAttribute("src", real ? variantArtSrc(s.id, key) : src);
      tintEl.style.display = real ? "none" : "";
      shineEl.style.display = real ? "none" : "";
      if (sprEl) { if (on && !real) sprEl.setAttribute("data-var", key); else sprEl.removeAttribute("data-var"); }
    }
    function labelOf(key) {
      for (var i = 0; i < rows.length; i++) if (rows[i].key === key) return rows[i].label;
      return "";
    }
    function setPv(key) {
      if (key) previewVar[s.id] = key; else delete previewVar[s.id];
      var on = key && key !== "base";
      paintPv(key);
      if (tagEl) { tagEl.textContent = on ? labelOf(key) : ""; tagEl.hidden = !on; }
    }
    if (pic) {
      imgEl = h("img", { src: src, alt: "", width: 192, height: 192 });
      tintEl = h("span", { class: "tint", "aria-hidden": "true", style: maskCss });
      shineEl = h("span", { class: "shine", "aria-hidden": "true", style: maskCss });
      sprEl = h("div", { class: "spr" },
        h("div", { class: "sprin", style: TILT[s.id] ? "transform: rotate(" + TILT[s.id] + "deg); transform-origin: 50% 90%;" : null },
          imgEl, tintEl, shineEl));
      paintPv(pv);
      tagEl = null; /* variant name tag removed */
    }
    var el = h("article", { class: "card r-" + s.rarity + (o === rows.length ? " done" : ""),
      onpointerleave: function (e) { if (e.pointerType === "mouse") setPv(null); } },
      h("div", { class: "art" },
        pic ? sprEl : h("div", { class: "mono", "aria-hidden": "true" }, initials(s.name)),
        pic ? tagEl : null,
        topCrown(m === rows.length),
        badge ? h("span", { class: "badge " + (m === rows.length ? "mastered" : "complete") }, badge) : null),
      h("div", { class: "body" },
        h("div", { class: "nameline" },
          h("div", { class: "name" }, s.custom ? s.name : s.name + " Sprite"),
          h("span", { class: "rpill" }, RARITY[s.rarity])),
        h("p", { class: "power", title: s.power }, s.power),
        h("div", { class: "vars" }, rows.map(function (v) {
          var key = keyOf(s, v), cur = stat(key);
          return h("button", {
            type: "button", class: "vp", "data-v": v.key, "data-s": cur, "data-key": key,
            "aria-label": s.name + " " + v.label + ": " + STATUS_LABELS[cur] + ". Tap to change.",
            onpointerenter: function (e) { if (e.pointerType === "mouse") setPv(v.key); },
            onfocus: function (e) { if (e.target.matches && e.target.matches(":focus-visible")) setPv(v.key); },
            onclick: function () { previewVar[s.id] = v.key; setStatus(key, (stat(key) + 1) % 3); }
          },
            h("span", { class: "vlab" }, cur === 2 ? crown() : cur === 1 ? "\u2713 " : null, v.label));
        })),
        h("div", { class: "bulk" },
          h("button", { type: "button", onclick: function () { bulkSet(s, 0); }, "aria-label": "Mark every variant of " + s.name + " as missing" }, "Missing"),
          h("button", { type: "button", onclick: function () { bulkSet(s, 1); }, "aria-label": "Mark every variant of " + s.name + " as owned" }, "Owned"),
          h("button", { type: "button", onclick: function () { bulkSet(s, 2); }, "aria-label": "Mark every variant of " + s.name + " as mastered" }, "Master")),
        h("div", { class: "foot" },
          h("span", null, o + "/" + rows.length + " owned \u00b7 " + m + " mastered"),
          s.custom ? removeBtn(s) : null)));
    return el;
  }

  function bulkSet(s, val) {
    rowsOf(s).forEach(function (v) {
      var k = keyOf(s, v);
      if (val === 0) delete state.status[k]; else state.status[k] = val;
    });
    scheduleSave(); render();
  }

  function bulkAll(val) {
    allSprites().filter(matches).forEach(function (s) {
      rowsOf(s).forEach(function (v) {
        var k = keyOf(s, v);
        if (val === 0) delete state.status[k]; else state.status[k] = val;
      });
    });
    scheduleSave(); render();
  }
  (function wireBulkBar() {
    document.getElementById("bulkMaster").addEventListener("click", function () { bulkAll(2); });
    document.getElementById("bulkCollect").addEventListener("click", function () { bulkAll(1); });
    var miss = document.getElementById("bulkMissing"), armed = false, timer = null;
    miss.addEventListener("click", function () {
      if (!armed) {
        armed = true; miss.classList.add("armed"); miss.textContent = "Tap again to confirm";
        timer = setTimeout(function () { armed = false; miss.classList.remove("armed"); miss.textContent = "Missing All"; }, 3000);
        return;
      }
      clearTimeout(timer); armed = false; miss.classList.remove("armed"); miss.textContent = "Missing All";
      bulkAll(0);
    });
  })();

  function removeBtn(s) {
    var btn = h("button", { class: "link", type: "button" }, "Remove");
    var armed = false;
    btn.addEventListener("click", function () {
      if (!armed) {
        armed = true; btn.textContent = "Tap again to remove";
        setTimeout(function () { armed = false; btn.textContent = "Remove"; }, 3000);
        return;
      }
      state.custom = state.custom.filter(function (c) { return c.id !== s.id; });
      delete state.status[s.id + ":base"];
      scheduleSave(); render();
    });
    return btn;
  }

  function renderGrid() {
    var grid = document.getElementById("grid");
    grid.textContent = "";
    var list = allSprites().filter(matches);
    if (!list.length) { grid.append(h("p", { class: "empty" }, "No Sprites match these filters.")); return; }
    list.forEach(function (s) { grid.append(card(s)); });
  }

  function showDbg() {
    var box = document.getElementById("season");
    if (!box) return;
    var line = document.getElementById("dbgline");
    if (!line) { line = document.createElement("p"); line.id = "dbgline"; line.style.cssText = "margin:4px 0 0;font-size:12px;opacity:.7;width:100%"; box.appendChild(line); }
    line.textContent = "Season: " + state.set + " | " + allSprites().length + " cards shown" + (dbgErr ? " | ERROR " + dbgErr : "");
  }
  var chosenSet = null;
  var dbgErr = "";
  function render(focus) {
    if (chosenSet) state.set = chosenSet; /* the season the viewer picked wins */
    dbgErr = "";
    try { renderSummary(); } catch (e) { dbgErr = "summary: " + e.message; }
    try { renderGrid(); } catch (e) { dbgErr = "grid: " + e.message; }
    try { renderRewards(); } catch (e) { dbgErr = dbgErr || ("rewards: " + e.message); }
    showDbg();
    if (focus) {
      var b = document.querySelector('button[data-key="' + focus.key + '"]');
      if (b) b.focus();
    }
  }

  function setStatus(key, val) {
    if (val === 0) delete state.status[key]; else state.status[key] = val;
    scheduleSave();
    render({ key: key, val: val });
  }

  /* ---------- toolbar ---------- */
  function buildChips(id, items, prop) {
    var root = document.getElementById(id);
    root.textContent = "";
    items.forEach(function (it) {
      root.append(h("button", {
        class: "chip", type: "button", "data-v": it[0],
        "aria-pressed": filters[prop] === it[0] ? "true" : "false",
        onclick: function () { filters[prop] = it[0]; buildAll(); render(); }
      }, it[1]));
    });
  }
  function buildAll() {
    var root = document.getElementById("viewChips");
    root.textContent = "";
    var sel = h("select", { id: "viewSelect", "aria-label": "Show" },
      [["all", "Show: All Sprites"], ["missing", "Something missing"], ["unmastered", "Not fully mastered"], ["complete", "Fully mastered"]].map(function (o) {
        return h("option", { value: o[0] }, o[1]);
      }));
    sel.value = filters.view;
    sel.addEventListener("change", function () { filters.view = sel.value; render(); });
    root.append(sel);
  }

  function seasonKeys() {
    var keys = ["runners", "override", "treasure"];
    keys.push("infinity");
    return keys;
  }
  function buildSeason() {
    buildLegend();
    var cur = SETS[state.set] || SETS.treasure;
    var btn = document.getElementById("seasonBtn");
    btn.textContent = cur.label + " | " + cur.tag + " \u25be";
    var menu = document.getElementById("seasonMenu");
    menu.textContent = "";
    seasonKeys().forEach(function (k) {
      menu.append(h("button", {
        type: "button", role: "menuitemradio", "aria-checked": state.set === k ? "true" : "false",
        onclick: function () {
          chosenSet = k; state.set = k; menu.hidden = true; btn.setAttribute("aria-expanded", "false");
          try { buildSeason(); scheduleSave(); render(); }
          catch (err) { setSync("Could not switch season: " + (err && err.message ? err.message : err)); }
        }
      }, h("span", null, SETS[k].label), h("span", { class: "tag" }, SETS[k].tag)));
    });
  }
  document.getElementById("seasonBtn").addEventListener("click", function (e) {
    var menu = document.getElementById("seasonMenu");
    menu.hidden = !menu.hidden;
    e.currentTarget.setAttribute("aria-expanded", menu.hidden ? "false" : "true");
    e.stopPropagation();
  });
  document.addEventListener("click", function (e) {
    var menu = document.getElementById("seasonMenu");
    if (!menu.hidden && !document.getElementById("season").contains(e.target)) {
      menu.hidden = true; document.getElementById("seasonBtn").setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      var menu = document.getElementById("seasonMenu");
      if (!menu.hidden) { menu.hidden = true; document.getElementById("seasonBtn").setAttribute("aria-expanded", "false"); document.getElementById("seasonBtn").focus(); }
    }
  });

  document.getElementById("q").addEventListener("input", function (e) { filters.q = e.target.value.trim(); render(); });

  /* Text turns black on light backgrounds and white on dark ones. */
  function contrastText(el) {
    var m = (getComputedStyle(el).backgroundColor || "").match(/[\d.]+/g);
    if (!m || m.length < 3) return;
    function lin(c) { c = c / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    var L = 0.2126 * lin(+m[0]) + 0.7152 * lin(+m[1]) + 0.0722 * lin(+m[2]);
    var col = L > 0.179 ? "#000" : "#fff";
    el.style.color = col;
    Array.prototype.forEach.call(el.querySelectorAll("b, .vdesc"), function (x) {
      x.style.color = col;
      x.style.webkitTextFillColor = col; /* variant labels use a transparent gradient fill */
      x.style.backgroundImage = "none";
      x.style.webkitBackgroundClip = "border-box"; x.style.backgroundClip = "border-box";
    });
  }
  function buildLegend() {
    var legend = document.getElementById("legend");
    legend.textContent = "";
    var set = state.set || "treasure";
    legend.setAttribute("data-set", set);
    var items = set === "override"
      ? [["gold", "Gold"], ["cheat", "Cheat Master"], ["quack", "Quack"], ["loot", "Loot Hacker"], ["bounty", "Bounty Hunter"], ["trick", "Trick or Treat"]].map(function (x) { return { key: x[0], label: x[1], note: VNOTE[x[0]] }; })
      : set === "runners"
      ? [["gold", "Gold"], ["gummy", "Gummy"], ["galaxy", "Galaxy"], ["gem", "Gem"], ["holo", "Holofoil"], ["cube", "Cube"], ["quack", "Quack"]].map(function (x) { return { key: x[0], label: x[1], note: VNOTE[x[0]] }; })
      : set === "treasure" ? VARIANTS.slice(1)
      : set === "infinity" ? [{ key: "infinite", label: "Infinite" }, { key: "unknown", label: "Unknown" }]
      : [];
    items.forEach(function (v) {
      var cls = v.key === "cursed" ? "cursedtxt" : v.key === "fortune" ? "fortunetxt" : v.key === "gold" ? "goldtxt" : "vt vt-" + v.key;
      var bub = h("span", { class: "vbub vb-" + v.key }, h("b", { class: cls }, v.label), v.note ? h("span", { class: "vdesc" }, v.note) : null);
      legend.append(bub);
      if (v.key === "unknown") contrastText(bub);
    });
  }

  function masteredIn(setKey) {
    var set = SETS[setKey] || SETS.treasure, n = 0;
    set.sprites.forEach(function (sp) {
      rowsOf(sp).forEach(function (v) { if (stat(keyOf(sp, v)) === 2) n++; });
    });
    return n;
  }

  function rwIcon(text) {
    var k = /Llama Supply Drop/i.test(text) ? "llama" : /Cheat Code Locator/i.test(text) ? "cheat" : /Spicy Taco/i.test(text) ? "taco" : /Golden Firework/i.test(text) ? "firework" : /Accelerator/i.test(text) ? "accel" : /Scorchin/i.test(text) ? "scorch" : /Silver Strongbox/i.test(text) ? "silver" : /Strongbox/i.test(text) ? "strongbox" : /Lucky Locator/i.test(text) ? "lucky" : /Sprite Locator/i.test(text) ? "spritelocator" : /Umbrella/i.test(text) ? "umbrella" : /Stealth/i.test(text) ? "stealth" : /Extraction Frame|Ex-quack-tion Frame|Frame Back Bling/i.test(text) ? "frame" : /Portable Extractor/i.test(text) ? "extractor" : /Sprite Dust/i.test(text) ? "dust" : /\bXP\b/.test(text) ? "xp" : null;
    return k ? h("img", { class: "ic", src: "img/rw-" + k + ".webp", alt: "", width: 64, height: 64 }) : h("span", { class: "ic" });
  }

  var rwSet = null;
  function renderRewards() {
    var view = document.getElementById("rewardsView");
    if (!view || view.hidden) return;
    var key = rwSet || state.set || "treasure";
    var set = SETS[key] || SETS.treasure;
    var list = REWARDS_BY_SET[key] || [];
    var tm = masteredIn(key);
    document.getElementById("rwSeasonBtn").textContent = set.label + " | " + set.tag + " \u25be";
    var menu = document.getElementById("rwSeasonMenu");
    menu.textContent = "";
    seasonKeys().forEach(function (k) {
      menu.append(h("button", {
        type: "button", role: "menuitemradio", "aria-checked": key === k ? "true" : "false",
        onclick: function () { rwSet = k; menu.hidden = true; document.getElementById("rwSeasonBtn").setAttribute("aria-expanded", "false"); renderRewards(); }
      }, h("span", null, SETS[k].label), h("span", { class: "tag" }, SETS[k].tag)));
    });
    document.getElementById("rwSub").textContent = "Rewards for mastering Sprites in " + set.label + " (" + set.tag + ").";
    var unlocked = list.filter(function (r) { return r[0] <= tm; }).length;
    var sum = document.getElementById("rwSummary");
    sum.textContent = "";
    var pct = list.length ? Math.round(unlocked / list.length * 100) : 0;
    var bar = h("div", { class: "bar mas" }, h("i"));
    bar.firstChild.style.width = pct + "%";
    sum.append(
      h("div", { class: "meter" },
        h("div", { class: "top" }, h("span", { class: "lab" }, "Mastered in this season"), h("span", { class: "num" }, String(tm))), h("div", { style: "height:8px" })),
      h("div", { class: "meter" },
        h("div", { class: "top" }, h("span", { class: "lab" }, "Rewards unlocked"), h("span", { class: "num" }, String(unlocked), h("small", null, " / " + list.length))),
        bar));
    var ol = document.getElementById("rwList");
    ol.textContent = "";
    var nextDone = false;
    list.forEach(function (r) {
      var got = r[0] <= tm, nxt = !got && !nextDone;
      if (nxt) nextDone = true;
      ol.append(h("li", { class: "rw" + (got ? " got" : "") + (nxt ? " nxt" : "") },
        h("span", { class: "n" }, String(r[0])),
        rwIcon(r[1]),
        h("span", { class: "t" }, r[1], h("small", null, r[0] + (r[0] === 1 ? " Sprite" : " Sprites") + " mastered")),
        h("span", { class: "s" }, got ? "\u2713 Unlocked" : nxt ? "Next" : "Locked")));
    });
    document.getElementById("rwNote").textContent = REWARD_NOTES[key] || "";
  }

  function route() {
    var onRewards = (location.hash || "").replace("#", "") === "rewards";
    document.getElementById("mainView").hidden = onRewards;
    document.getElementById("rewardsView").hidden = !onRewards;
    if (onRewards) { rwSet = rwSet || state.set; renderRewards(); }
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  window.addEventListener("hashchange", route);
  document.addEventListener("click", function (e) {
    var menu = document.getElementById("rwSeasonMenu");
    if (menu && !menu.hidden && !document.getElementById("rwSeason").contains(e.target)) {
      menu.hidden = true; document.getElementById("rwSeasonBtn").setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("keydown", function (e) {
    var menu = document.getElementById("rwSeasonMenu");
    if (e.key === "Escape" && menu && !menu.hidden) { menu.hidden = true; document.getElementById("rwSeasonBtn").setAttribute("aria-expanded", "false"); }
  });
  document.getElementById("rwSeasonBtn").addEventListener("click", function (e) {
    var menu = document.getElementById("rwSeasonMenu");
    menu.hidden = !menu.hidden;
    e.currentTarget.setAttribute("aria-expanded", menu.hidden ? "false" : "true");
    e.stopPropagation();
  });

  /* ---------- boot ---------- */
  buildAll();
  var localHad = false;
  try {
    var raw = localStorage.getItem(LS_KEY);
    if (raw) { state = normalize(JSON.parse(raw)); localHad = true; }
  } catch (e) {}
  buildSeason();
  render();
  route();
  setSync("Loading your saved progress…");

  async function connect() {
    var db = null, user = null;
    try { db = await claude.use("db"); user = await claude.use("user"); } catch (e) {}
    var id = null;
    try { id = user ? await user.id() : null; } catch (e) {}
    if (!db || !id) { setSync("Saved in this browser only."); return; }
    try {
      docRef = db.collection("data/users/" + id).doc("sprite-progress");
    } catch (e) { setSync("Saved in this browser only."); return; }
    var slow = setTimeout(function () {
      if (!hasSnapshot) setSync("Your account hasn't answered yet. Changes are kept in this browser for now.");
    }, 10000);
    docRef.onSnapshot(function (snap) {
      if (!snap.metadata.fromCache) { clearTimeout(slow); }
      hasSnapshot = true;
      if (snap.metadata.hasPendingWrites || rev !== savedRev || writing) return;
      if (snap.exists) {
        var next = normalize(snap.data());
        next.set = state.set; /* keep the season chosen on this device */
        if (JSON.stringify(next) !== JSON.stringify(state)) { state = next; buildSeason(); render(); }
        setSync("Saved to your account.");
      } else {
        if (localHad || Object.keys(state.status).length || state.custom.length) scheduleSave();
        else setSync("Saved to your account as you go.");
      }
    }, function () {
      docRef = null;
      setSync("Saved in this browser only. Your account couldn't be reached.");
    });
  }
  connect();
  (function preloadVariants() {
    var keys = Object.keys(VIMG);
    var i = 0;
    function next() {
      for (var n = 0; n < 8 && i < keys.length; n++, i++) {
        var parts = keys[i].split(":");
        var im = new Image();
        im.src = variantArtSrc(parts[0], parts[1]);
      }
      if (i < keys.length) setTimeout(next, 120);
    }
    setTimeout(next, 300);
  })();
})();
