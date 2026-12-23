/*
 * Sprite Log: tracks which Sprites and variants you own and have mastered.
 *
 * This file reads top to bottom in five parts:
 *   1. Rarities and variants
 *   2. Sprites, in release order: Runners (C7S3), Override (C7S4),
 *      Treasure Hunters (C7S5), Infinite (S1)
 *   3. Seasons
 *   4. Art files in img/Sprites/
 *   5. The app: state, saving, rendering, toolbar, cloud sync
 *
 * Adding a Sprite: add one line to its season list in part 2. Use the season
 * prefix in the id: th- for Treasure Hunters, inf- for Infinite, ov- and ru- as before.
 * Adding art: save the image in img/Sprites/ named after the id (img/Sprites/<id>.webp
 * for base art, img/Sprites/<id>-<variant>.webp for variants), then add the sprite to
 * HAS_IMG or VARIANT_ART.
 *
 * Sprite ids are saved with each player's progress. Never change an id that has
 * shipped; if you must rename one, add it to RENAMED_IDS so saved progress moves over.
 */
(function () {
  /* Fixed reference point so the Special Legendary/Mythic holo animation can
     resume mid-cycle on every re-render, instead of restarting from 0. */
  var HOLO_EPOCH = Date.now();
  var HOLO_DURATION_MS = 8000;
  function holoDelay() {
    return "-" + ((Date.now() - HOLO_EPOCH) % HOLO_DURATION_MS) + "ms";
  }

  /* ---------- 1. Rarities and variants ---------- */

  var RARITY = {
    rare: "Rare", epic: "Epic", legendary: "Legendary", mythic: "Mythic",
    specialL: "Special Legendary", specialM: "Special Mythic",
    unknown: "Unconfirmed"
  };

  /* C7S3 Runners */
  var RU_VARIANTS = {};
  [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "gem", label: "Gem" }, { key: "holo", label: "Holofoil" }, { key: "cube", label: "Cube" }, { key: "quack", label: "Quack" }].forEach(function (x) { RU_VARIANTS[x.key] = x; });
  var RV_BASE_GOLD_GUMMY_GALAXY_HOLO_CUBE = [RU_VARIANTS.base, RU_VARIANTS.gold, RU_VARIANTS.gummy, RU_VARIANTS.galaxy, RU_VARIANTS.holo, RU_VARIANTS.cube];
  var RV_BASE_GOLD_GUMMY_GALAXY_GEM_HOLO_QUACK = [RU_VARIANTS.base, RU_VARIANTS.gold, RU_VARIANTS.gummy, RU_VARIANTS.galaxy, RU_VARIANTS.gem, RU_VARIANTS.holo, RU_VARIANTS.quack];
  var RV_BASE_GOLD_GUMMY_GALAXY_GEM_CUBE_QUACK = [RU_VARIANTS.base, RU_VARIANTS.gold, RU_VARIANTS.gummy, RU_VARIANTS.galaxy, RU_VARIANTS.gem, RU_VARIANTS.cube, RU_VARIANTS.quack];
  var RV_BASE_GOLD_GUMMY_GALAXY_HOLO_CUBE_QUACK = [RU_VARIANTS.base, RU_VARIANTS.gold, RU_VARIANTS.gummy, RU_VARIANTS.galaxy, RU_VARIANTS.holo, RU_VARIANTS.cube, RU_VARIANTS.quack];
  var RV_BASE_GOLD_GUMMY_GALAXY_GEM = [RU_VARIANTS.base, RU_VARIANTS.gold, RU_VARIANTS.gummy, RU_VARIANTS.galaxy, RU_VARIANTS.gem];
  var RV_BASE_GOLD_GUMMY_GALAXY_HOLO = [RU_VARIANTS.base, RU_VARIANTS.gold, RU_VARIANTS.gummy, RU_VARIANTS.galaxy, RU_VARIANTS.holo];
  var RV_BASE_GOLD_GUMMY_GALAXY_CUBE = [RU_VARIANTS.base, RU_VARIANTS.gold, RU_VARIANTS.gummy, RU_VARIANTS.galaxy, RU_VARIANTS.cube];
  var RV_BASE_GOLD_GUMMY_GALAXY_GEM_HOLO_CUBE_QUACK = [RU_VARIANTS.base, RU_VARIANTS.gold, RU_VARIANTS.gummy, RU_VARIANTS.galaxy, RU_VARIANTS.gem, RU_VARIANTS.holo, RU_VARIANTS.cube, RU_VARIANTS.quack];
  var RV_BASE_GOLD_GUMMY_GALAXY_GEM_HOLO_CUBE = [RU_VARIANTS.base, RU_VARIANTS.gold, RU_VARIANTS.gummy, RU_VARIANTS.galaxy, RU_VARIANTS.gem, RU_VARIANTS.holo, RU_VARIANTS.cube];

  /* C7S4 Override */
  var OV_VARIANTS = [
    { key: "base", label: "Base" },
    { key: "gold", label: "Gold" },
    { key: "cheat", label: "Cheat Master" },
    { key: "loot", label: "Loot Hacker" },
    { key: "bounty", label: "Bounty Hunter" },
    { key: "trick", label: "Trick or Treat" }
  ];
  var OV_QUACK = OV_VARIANTS.concat([{ key: "quack", label: "Quack" }]);

  /* C7S5 Treasure Hunters */
  var TH_VARIANTS = [
    { key: "base", label: "Base" },
    { key: "fortune", label: "Fortune", note: "reveals nearby Chests" },
    { key: "cursed", label: "Cursed", note: "better odds at rare variants, but water hurts you" },
    { key: "gold", label: "Gold", note: "3x elimination XP while equipped" }
  ];

  /* S1 Infinite */
  var INF_VARIANTS = [
    { key: "base", label: "Base" },
    { key: "infinite", label: "Infinite" }, { key: "frozen", label: "Frozen", unreleased: true }
  ];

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
    { id: "th-dreams", name: "Sweet Dreams", rarity: "specialM", v: false, power: "Random item each level, Mythic loot at max level." },
    { id: "th-zee", name: "Zee", rarity: "specialM", v: false, power: "Regenerates Zero Point dash charges." }
  ];

  /* S1 Infinite */
  var INFINITE = [
    { id: "inf-nox", name: "Nox", rarity: "legendary", v: true, vs: INF_VARIANTS, power: "All cooldown and recharge times are reduced!" },
    { id: "inf-nox-time", name: "Nox (Out of Time)", rarity: "specialL", v: false, power: "All cooldown and recharge times are reduced!" },
    { id: "inf-specks", name: "Specks", rarity: "rare", v: true, vs: INF_VARIANTS, power: "Sprites in your inventory gain a percentage of the Sprite XP you gain." },
    { id: "inf-stitchup", name: "Stitchup", rarity: "rare", v: true, vs: INF_VARIANTS, power: "All healing effects now heal for more!" },
    { id: "inf-fixem", name: "Fixem", rarity: "rare", v: true, vs: INF_VARIANTS, power: "Vehicles you ride have extra health and consume fuel more slowly." },
    { id: "inf-burdie", name: "Burdie", rarity: "epic", v: true, vs: INF_VARIANTS, power: "Allies near you get a portion of any healing consumable you use." },
    { id: "inf-durrry", name: "Durrry", rarity: "epic", v: true, vs: INF_VARIANTS, power: "Chance to find food when looting containers and food grants bonus healing!" },
    { id: "inf-maddival", name: "Maddival", rarity: "epic", v: true, vs: INF_VARIANTS, power: "When your shield breaks, a shield bubble jr. spawns on top of you!" },
    { id: "inf-cammo", name: "Cammo", rarity: "legendary", v: true, vs: INF_VARIANTS, power: "Gain ammo with each Level Up!" },
    { id: "inf-dirk", name: "Dirk", rarity: "legendary", v: true, vs: INF_VARIANTS, power: "Remaining crouched for a few seconds grants cloak for a duration." },
    { id: "inf-fin", name: "Fin", rarity: "mythic", v: true, vs: INF_VARIANTS, power: "While you're an Infinite and at max level, you can equip 2 Infinite rarity items." },
    { id: "inf-pepp", name: "Pepp", rarity: "rare", v: true, vs: INF_VARIANTS, power: "When you sprint, gain Spicy for a few seconds." },
    { id: "inf-chiri", name: "Chiri", rarity: "epic", v: true, vs: INF_VARIANTS, power: "You get revived and revive your allies faster." },
    { id: "inf-snowbud", name: "Snowbud", rarity: "legendary", v: true, vs: INF_VARIANTS, power: "Power up your sliding with ice, allowing you to slide faster." },
    { id: "inf-glitch", name: "Glitch", rarity: "mythic", v: true, vs: INF_VARIANTS, power: "Upgrades a random item in the player's inventory with each Level Up!" }
  ];

  /* ---------- 3. Seasons ---------- */

  /* A real array, not a computed getter, so it's directly editable right here. */
  var ALL_SPRITES = [
    { id: "ru-water", name: "Water", rarity: "rare", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "gem", label: "Gem" }, { key: "holo", label: "Holofoil" }, { key: "quack", label: "Quack" }], power: "Replenish shield while in water for you and your nearby Squad!" },
    { id: "ru-earth", name: "Earth", rarity: "rare", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "gem", label: "Gem" }, { key: "cube", label: "Cube" }, { key: "quack", label: "Quack" }], power: "You have a chance to find additional rare items when opening chests." },
    { id: "ru-fire", name: "Fire", rarity: "rare", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "holo", label: "Holofoil" }, { key: "cube", label: "Cube" }, { key: "quack", label: "Quack" }], power: "Creates a fiery burst when you deal enough damage to an enemy!" },
    { id: "ru-fishy", name: "Fishy", rarity: "rare", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "cube", label: "Cube" }], power: "Swim speed greatly increased. Taking damage also briefly increases movement speed." },
    { id: "ru-air", name: "Air", rarity: "rare", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "holo", label: "Holofoil" }], power: "Increases sprinting speed and jump height." },
    { id: "ov-jonesy", name: "Jonesy", rarity: "rare", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }, { key: "quack", label: "Quack" }], power: "Restores health or shields shortly after you take damage." },
    { id: "ov-adventure", name: "Adventure", rarity: "rare", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }, { key: "quack", label: "Quack" }], power: "Upgrades a random item in your inventory on each level-up." },
    { id: "ov-bush", name: "Bush", rarity: "rare", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }, { key: "quack", label: "Quack" }], power: "Places a bush on you after a delay." },
    { id: "ov-8bit", name: "8-Bit", rarity: "rare", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Spawns an 8-Bit Shotgun in your first chest." },
    { id: "ov-megaman", name: "Mega Man", rarity: "rare", v: false, power: "Slip and slide around with reduced friction while Sliding." },
    { id: "ov-onigiri", name: "Onigiri", rarity: "rare", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Applies Overdrive after eating or drinking a Consumable." },
    { id: "ov-stormscout", name: "Storm Scout", rarity: "rare", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Grants Overdrive after storm damage." },
    { id: "ov-birthday", name: "Birthday", rarity: "rare", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Opening chests has a chance to spawn a piece of cake. Eliminations can spawn cake at max level." },
    { id: "th-halfpeeld", name: "Halfpeel'd", rarity: "rare", v: true, power: "Marks eliminations on the map." },
    { id: "th-repete", name: "Re-Pete", rarity: "rare", v: true, power: "Faster reloads, with a chance to refund ammo." },
    { id: "th-barry", name: "Barry O'Fish", rarity: "rare", v: true, power: "Less sprint stamina drain in water. Gains Slap at max level." },
    { id: "th-wayfinder", name: "Wayfinder", rarity: "rare", v: true, power: "Reveals nearby Sprites and gives more items from Buried Chests." },
    { id: "inf-specks", name: "Specks", rarity: "rare", v: true, vs: [{ key: "base", label: "Base" }, { key: "infinite", label: "Infinite" }, { key: "frozen", label: "Frozen", unreleased: true }], power: "Sprites in your inventory gain a percentage of the Sprite XP you gain." },
    { id: "inf-stitchup", name: "Stitchup", rarity: "rare", v: true, vs: [{ key: "base", label: "Base" }, { key: "infinite", label: "Infinite" }, { key: "frozen", label: "Frozen", unreleased: true }], power: "All healing effects now heal for more!" },
    { id: "inf-fixem", name: "Fixem", rarity: "rare", v: true, vs: [{ key: "base", label: "Base" }, { key: "infinite", label: "Infinite" }, { key: "frozen", label: "Frozen", unreleased: true }], power: "Vehicles you ride have extra health and consume fuel more slowly." },
    { id: "inf-pepp", name: "Pepp", rarity: "rare", v: true, vs: [{ key: "base", label: "Base" }, { key: "infinite", label: "Infinite" }, { key: "frozen", label: "Frozen", unreleased: true }], power: "When you sprint, gain Spicy for a few seconds." },
    { id: "ru-duck", name: "Duck", rarity: "epic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "gem", label: "Gem" }], power: "Emoting or Jamming replenishes shields." },
    { id: "ru-ghost", name: "Ghost", rarity: "epic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "holo", label: "Holofoil" }], power: "Grants cloak for a duration upon reloading." },
    { id: "ru-demon", name: "Demon", rarity: "epic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "gem", label: "Gem" }], power: "Siphon some health and shields when you eliminate an opponent." },
    { id: "ru-king", name: "King", rarity: "epic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "holo", label: "Holofoil" }], power: "Your pickaxe deals more damage." },
    { id: "ru-striker", name: "Striker", rarity: "epic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "holo", label: "Holofoil" }], power: "Gain the Overdrive effect when you mantle, hurdle, or wall scramble." },
    { id: "ru-aura", name: "Aura", rarity: "epic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "gem", label: "Gem" }], power: "Gain a Shock Rock charge when you deal enough damage to enemies!" },
    { id: "ov-sonic", name: "Sonic", rarity: "epic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Increases your sprint speed." },
    { id: "ov-tails", name: "Tails", rarity: "epic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Lets you hover." },
    { id: "ov-shadow", name: "Shadow", rarity: "epic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Auto-reloads unequipped weapons over time." },
    { id: "ov-overshield", name: "Overshield", rarity: "epic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Grants overshield, scaling with level." },
    { id: "ov-pond", name: "Pond", rarity: "epic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Increases your speed in water." },
    { id: "ov-dumpsterdive", name: "Dumpster Dive", rarity: "epic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Food provides bonus healing. Find food when jumping out of props, and a small chance when opening containers." },
    { id: "ov-morgana", name: "Morgana", rarity: "epic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Increases the effectiveness of items." },
    { id: "ov-honey", name: "Honey", rarity: "epic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Chance to spawn bees at the hit location upon dealing damage with a ranged weapon." },
    { id: "th-chester", name: "Chester", rarity: "epic", v: true, power: "Chance of extra Treasure Chest loot. No fall damage." },
    { id: "th-kelper", name: "Kelper", rarity: "epic", v: true, power: "Heals you over time while in water." },
    { id: "th-exmarks", name: "Exmarks", rarity: "epic", v: true, power: "Reveals Treasure Maps and Wanted Posters." },
    { id: "th-squibbly", name: "Lil' Squibbly", rarity: "epic", v: true, power: "Jump into fishing holes to fish them for bonus loot." },
    { id: "th-squiplash", name: "Squiplash", rarity: "epic", v: true, power: "Healing Smoke Bomb at low health." },
    { id: "inf-burdie", name: "Burdie", rarity: "epic", v: true, vs: [{ key: "base", label: "Base" }, { key: "infinite", label: "Infinite" }, { key: "frozen", label: "Frozen", unreleased: true }], power: "Allies near you get a portion of any healing consumable you use." },
    { id: "inf-durrry", name: "Durrry", rarity: "epic", v: true, vs: [{ key: "base", label: "Base" }, { key: "infinite", label: "Infinite" }, { key: "frozen", label: "Frozen", unreleased: true }], power: "Chance to find food when looting containers and food grants bonus healing!" },
    { id: "inf-maddival", name: "Maddival", rarity: "epic", v: true, vs: [{ key: "base", label: "Base" }, { key: "infinite", label: "Infinite" }, { key: "frozen", label: "Frozen", unreleased: true }], power: "When your shield breaks, a shield bubble jr. spawns on top of you!" },
    { id: "inf-chiri", name: "Chiri", rarity: "epic", v: true, vs: [{ key: "base", label: "Base" }, { key: "infinite", label: "Infinite" }, { key: "frozen", label: "Frozen", unreleased: true }], power: "You get revived and revive your allies faster." },
    { id: "ru-dream", name: "Dream", rarity: "legendary", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "cube", label: "Cube" }], power: "Grants a random item at each level, exploding with legendary loot at Max Level." },
    { id: "ru-punk", name: "Punk", rarity: "legendary", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "cube", label: "Cube" }], power: "Possibly nothing... or infinitely something." },
    { id: "ru-boss", name: "Boss", rarity: "legendary", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "cube", label: "Cube" }], power: "Grants an increase to your max HP and Shield." },
    { id: "ru-seven", name: "Seven", rarity: "legendary", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "holo", label: "Holofoil" }], power: "Enemy player foot trails are visible in the world for your Squad." },
    { id: "ru-llama", name: "Lootin' Llama", rarity: "legendary", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "gem", label: "Gem" }], power: "Opening Ammo Boxes has a chance to grant a weapon upgrade." },
    { id: "ru-peely", name: "Peeky Peely", rarity: "legendary", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "holo", label: "Holofoil" }], power: "Emits a ping showing nearby players who have rare Sprites, but also marks your own position on the map." },
    { id: "ov-jackrabbit", name: "JackRabbit", rarity: "legendary", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Allows a double jump in mid-air." },
    { id: "ov-killswitch", name: "KillSwitch", rarity: "legendary", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Improves aim accuracy while jumping or falling." },
    { id: "ov-xray", name: "X-Ray", rarity: "legendary", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Briefly lets you see players through walls." },
    { id: "ov-blinky", name: "Blinky", rarity: "legendary", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Grants Cloak for a Duration when you take damage." },
    { id: "ov-crash", name: "Crash Bandicoot", rarity: "legendary", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "(Active - Jump In Air) Triggers a whirlwind attack, damaging and knocking back nearby enemies." },
    { id: "ov-deer", name: "The Deer", rarity: "legendary", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Melee attacks deal more damage." },
    { id: "ov-vampire", name: "Vampire", rarity: "legendary", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Recover health when damaging an enemy." },
    { id: "th-flacko", name: "Lil' Flacko", rarity: "legendary", v: true, power: "Shockwave on landing. No fall damage." },
    { id: "th-uzi", name: "Lil' Uzi Vert Jr.", rarity: "legendary", v: true, power: "Chug Splash when you restore shields." },
    { id: "th-oscar", name: "Sir Oscar the Second", rarity: "legendary", v: true, power: "More Pickaxe damage and a speed burst when your shield breaks." },
    { id: "th-snail", name: "Transponder Snail", rarity: "legendary", v: false, power: "Extra resources on pickup, shared with teammates." },
    { id: "inf-nox", name: "Nox", rarity: "legendary", v: true, vs: [{ key: "base", label: "Base" }, { key: "infinite", label: "Infinite" }, { key: "frozen", label: "Frozen", unreleased: true }], power: "All cooldown and recharge times are reduced!" },
    { id: "inf-cammo", name: "Cammo", rarity: "legendary", v: true, vs: [{ key: "base", label: "Base" }, { key: "infinite", label: "Infinite" }, { key: "frozen", label: "Frozen", unreleased: true }], power: "Gain ammo with each Level Up!" },
    { id: "inf-dirk", name: "Dirk", rarity: "legendary", v: true, vs: [{ key: "base", label: "Base" }, { key: "infinite", label: "Infinite" }, { key: "frozen", label: "Frozen", unreleased: true }], power: "Remaining crouched for a few seconds grants cloak for a duration." },
    { id: "inf-snowbud", name: "Snowbud", rarity: "legendary", v: true, vs: [{ key: "base", label: "Base" }, { key: "infinite", label: "Infinite" }, { key: "frozen", label: "Frozen", unreleased: true }], power: "Power up your sliding with ice, allowing you to slide faster." },
    { id: "ru-johnwick", name: "John Wick", rarity: "mythic", v: false, power: "Knocking a player reveals nearby enemies for a duration." },
    { id: "ru-batman", name: "Batman", rarity: "mythic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "holo", label: "Holofoil" }, { key: "cube", label: "Cube" }], power: "Grants the ability to launch in the air and deploy the Bat Cape!" },
    { id: "ru-burntpeanut", name: "Burnt Peanut", rarity: "mythic", v: false, power: "Goop! When eliminating players, you may find more loot. Sometimes mythic!" },
    { id: "ru-vinijr", name: "Vini Jr.", rarity: "mythic", v: false, power: "Sprinting for a short time makes your slide destructive. Slidekicking enemies increases rate of fire and reload speed." },
    { id: "ru-zeropoint", name: "Zero Point", rarity: "mythic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "gem", label: "Gem" }, { key: "holo", label: "Holofoil" }, { key: "cube", label: "Cube" }, { key: "quack", label: "Quack" }], power: "Spawn a Shield Bubble Jr. when you use a healing item on yourself (excluding splashes and grenades)." },
    { id: "ru-grim", name: "Grim", rarity: "mythic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "gummy", label: "Gummy" }, { key: "galaxy", label: "Galaxy" }, { key: "gem", label: "Gem" }, { key: "holo", label: "Holofoil" }, { key: "cube", label: "Cube" }], power: "Players who attack you are marked for a duration." },
    { id: "ru-ironmouse", name: "Ironmouse", rarity: "mythic", v: false, power: "Regenerates health over time when your health is low. While healing, grants Cloak and reduced gravity!" },
    { id: "ru-pollo", name: "Pollo", rarity: "mythic", v: false, power: "Upon earning an elimination, slowly replenish shield for you and nearby squad members for a duration." },
    { id: "ov-crown", name: "Crown", rarity: "mythic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Levels up through match wins." },
    { id: "ov-klombo", name: "Klombo", rarity: "mythic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }, { key: "quack", label: "Quack" }], power: "Grants random items as it levels up." },
    { id: "ov-spookydash", name: "Spooky Dash", rarity: "mythic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }, { key: "quack", label: "Quack" }], power: "(Active - Jump In Air) Spooky Dash lets you phase through some objects. Gain charges over time." },
    { id: "ov-willow", name: "One Wish Willow", rarity: "mythic", v: true, vs: [{ key: "base", label: "Base" }, { key: "gold", label: "Gold" }, { key: "cheat", label: "Cheat Master" }, { key: "loot", label: "Loot Hacker" }, { key: "bounty", label: "Bounty Hunter" }, { key: "trick", label: "Trick or Treat" }], power: "Extract other players equipped Sprites when eliminating them. Push everything away when damaged. Gets upset when removed and marks you on the map." },
    { id: "th-plundarrgh", name: "Plundarrgh", rarity: "mythic", v: true, power: "Opening a Chest boosts Pickaxe and movement speed." },
    { id: "th-miku", name: "Mini Miku", rarity: "mythic", v: true, power: "Friendship Bubble when you emote with others." },
    { id: "inf-fin", name: "Fin", rarity: "mythic", v: true, vs: [{ key: "base", label: "Base" }, { key: "infinite", label: "Infinite" }, { key: "frozen", label: "Frozen", unreleased: true }], power: "While you're an Infinite and at max level, you can equip 2 Infinite rarity items." },
    { id: "inf-glitch", name: "Glitch", rarity: "mythic", v: true, vs: [{ key: "base", label: "Base" }, { key: "infinite", label: "Infinite" }, { key: "frozen", label: "Frozen", unreleased: true }], power: "Upgrades a random item in the player's inventory with each Level Up!" },
    { id: "inf-nox-time", name: "Nox (Out of Time)", rarity: "specialL", v: false, power: "All cooldown and recharge times are reduced!" },
    { id: "th-dreams", name: "Sweet Dreams", rarity: "specialM", v: false, power: "Random item each level, Mythic loot at max level." },
    { id: "th-zee", name: "Zee", rarity: "specialM", v: false, power: "Regenerates Zero Point dash charges." }
  ];
  var SETS = {
    all: { label: "All Sprites", tag: "All", sprites: ALL_SPRITES },
    runners: { label: "Runners", tag: "C7S3", sprites: RUNNERS },
    override: { label: "Override", tag: "C7S4", sprites: OVERRIDE },
    treasure: { label: "Treasure Hunters", tag: "C7S5", sprites: TREASURE },
    infinity: { label: "Infinite", tag: "C8S1", get sprites() { return INFINITE; } }
  };

  /* ---------- 4. Art files (img/Sprites/) ---------- */

  /* File names match the sprite id: img/Sprites/<id>.webp for base art, img/Sprites/<id>-<variant>.webp for variants. */
  function baseArtSrc(id) { return "img/Sprites/" + id + ".webp"; }
  function variantArtSrc(id, key) { return "img/Sprites/" + id + "-" + key + ".webp"; }

  /* Sprites with base art: img/Sprites/<id>.webp */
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
    "ru-peely",
    /* Infinite */
    "inf-nox",
    "inf-nox-time",
    "inf-specks",
    "inf-stitchup",
    "inf-fixem",
    "inf-burdie",
    "inf-durrry",
    "inf-maddival",
    "inf-cammo",
    "inf-dirk",
    "inf-fin",
    "inf-pepp",
    "inf-chiri",
    "inf-snowbud",
    "inf-glitch"
  ].forEach(function (id) { HAS_IMG[id] = 1; });

  /* Variant art: img/Sprites/<id>-<variant>.webp. Lists the variants that have real art. */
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
    "ov-sonic": ["bounty", "cheat", "gold", "loot", "trick"],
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
    "ru-striker": ["galaxy", "gold", "gummy", "holo"],
    "ru-vinijr": ["galaxy", "gold", "gummy", "holo"],
    "ru-water": ["galaxy", "gem", "gold", "gummy", "holo", "quack"],
    "ru-zeropoint": ["cube", "galaxy", "gem", "gold", "gummy", "holo", "quack"],
    /* Infinite */
    "inf-nox": ["infinite", "frozen"],
    "inf-specks": ["infinite", "frozen"],
    "inf-stitchup": ["infinite", "frozen"],
    "inf-fixem": ["infinite", "frozen"],
    "inf-burdie": ["infinite", "frozen"],
    "inf-durrry": ["infinite", "frozen"],
    "inf-maddival": ["infinite", "frozen"],
    "inf-cammo": ["infinite", "frozen"],
    "inf-dirk": ["infinite", "frozen"],
    "inf-fin": ["infinite", "frozen"],
    "inf-pepp": ["infinite", "frozen"],
    "inf-chiri": ["infinite", "frozen"],
    "inf-snowbud": ["infinite", "frozen"],
    "inf-glitch": ["infinite", "frozen"]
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
    "nox-out-of-time": "inf-nox-time",
    "inf-nox-out-of-time": "inf-nox-time",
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

  var state = { status: {}, custom: [], set: "runners" };
  var filters = { q: "", rarity: "all", view: "all", unvaulted: false, showUnreleased: false };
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
    return set.sprites.concat(set === SETS.treasure || set === SETS.all ? custom : []);
  }
  /* Show Unvaulted? (Infinite only): these sprites are pinned to the top
     there, with their variants. The lineup rotates on a schedule. */
  var UNVAULT_PHASES = [
    { from: new Date(2024, 0, 1), ids: ["ru-water", "ru-ghost", "ru-zeropoint", "ru-aura", "ru-air", "ru-peely"] },
    { from: new Date(2027, 0, 9), ids: ["ov-klombo", "ov-jackrabbit", "ov-xray", "ov-pond", "ov-8bit", "ov-onigiri"] },
    { from: new Date(2027, 1, 4), ids: ["th-dreams", "th-squibbly", "th-chester", "th-barry", "th-halfpeeld"] },
    { from: new Date(2027, 1, 18), ids: ["th-dreams", "th-squibbly", "th-chester", "th-barry", "th-halfpeeld", "th-zee"] }
  ];
  function currentPinnedInfiniteIds() {
    var now = devNow(), ids = UNVAULT_PHASES[0].ids;
    UNVAULT_PHASES.forEach(function (p) { if (now >= p.from) ids = p.ids; });
    return ids;
  }
  function pinnedInfiniteSprites() {
    return currentPinnedInfiniteIds().map(function (id) {
      return ALL_SPRITES.find(function (x) { return x.id === id; });
    }).filter(Boolean);
  }
  function rowsOf(s) {
    var all = s.vs || (s.v ? TH_VARIANTS : [TH_VARIANTS[0]]);
    return filters.showUnreleased ? all : all.filter(function (v) { return !v.unreleased; });
  }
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
    var out = { status: {}, custom: [], set: "runners" };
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
  /* Dev Panel: click "Owned" in the progress bar and enter the password to open it.
     The panel holds toggles for development. It never lists hidden seasons. */
  var DEV_SALT = "5e3168da6bd1f8fb4536994a801ff893";
  var DEV_HASH = "17c1c8a24380303dfe56c54d7e5f055e943b5516066d6d719d810857707017ad";
  var devUnlocked = false; /* the panel hides again on every reload */
  var devFlags = { showIds: false, timeOverride: null }; /* Dev Panel switches; they reset on reload */
  function devNow() { return devFlags.timeOverride ? new Date(devFlags.timeOverride) : new Date(); }
  var DEV_TOGGLES = [
    { label: "Show Sprite id", get: function () { return devFlags.showIds; },
      set: function (on) { devFlags.showIds = on; render(); } }
  ];
  function refreshDateDependent() { buildAll(); buildLegend(); render(); }
  function renderDev() {
    var old = document.getElementById("devView");
    if (old) old.remove();
    if (!devUnlocked) return;
    var list = h("ul", { class: "devtoggles" });
    DEV_TOGGLES.forEach(function (t) {
      var on = !!t.get();
      list.append(h("li", null, h("button", { type: "button", class: "devpill", "aria-pressed": on ? "true" : "false",
        onclick: function () { t.set(!on); renderDev(); } }, t.label)));
    });

    var now = devNow();
    var pad = function (n) { return String(n).length < 2 ? "0" + n : String(n); };
    var dateVal = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
    var dateInput = h("input", { type: "date", value: dateVal, class: "devdate", "aria-label": "Site date override" });
    dateInput.addEventListener("change", function () {
      if (!dateInput.value) return;
      var parts = dateInput.value.split("-").map(Number);
      devFlags.timeOverride = new Date(parts[0], parts[1] - 1, parts[2]).getTime();
      refreshDateDependent(); renderDev();
    });
    var resetBtn = h("button", { type: "button", class: "devpill" }, "Reset to real date");
    resetBtn.addEventListener("click", function () {
      devFlags.timeOverride = null;
      refreshDateDependent(); renderDev();
    });
    var timeRow = h("div", { class: "devtime" },
      h("label", { style: "margin-right:8px;font-weight:700;" }, "Site date"),
      dateInput, resetBtn,
      devFlags.timeOverride ? h("span", { class: "sub", style: "margin-left:8px;" }, "Overridden — used in place of today's date everywhere on the site.") : null);

    var panel = h("section", { id: "devView", class: "devview", "aria-label": "Dev Panel" },
      h("h2", null, "Dev Panel"), list, timeRow);
    var grid = document.getElementById("grid");
    grid.parentNode.insertBefore(panel, grid);
  }
  function hexToBytes(hex) { var out = new Uint8Array(hex.length / 2); for (var i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16); return out; }
  function bytesToHex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
  function checkDevPassword(pw) {
    if (!window.crypto || !crypto.subtle) return Promise.resolve(false);
    return crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]).then(function (key) {
      return crypto.subtle.deriveBits({ name: "PBKDF2", salt: hexToBytes(DEV_SALT), iterations: 200000, hash: "SHA-256" }, key, 256);
    }).then(function (bits) { return bytesToHex(bits) === DEV_HASH; }, function () { return false; });
  }
  function showDevForm() {
    if (devUnlocked || document.getElementById("devForm")) return;
    var input = h("input", { type: "password", autocomplete: "off", "aria-label": "Developer password", style: "font:inherit;padding:6px 8px;border-radius:8px;border:1px solid #9aa;" });
    var msg = h("span", { class: "sub", style: "margin-left:8px;color:#b00020;" });
    var form = h("form", { id: "devForm", class: "devview", style: "margin:12px 0;" },
      h("label", { style: "margin-right:8px;font-weight:700;" }, "Developer password"),
      input,
      h("button", { type: "submit", class: "devbtn" }, "Unlock"),
      msg);
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      checkDevPassword(input.value).then(function (ok) {
        if (ok) {
          devUnlocked = true;
          /* unlock lasts until reload */
          form.remove();
          renderDev();
        } else {
          msg.textContent = "Wrong password.";
          input.select();
        }
      });
    });
    var grid = document.getElementById("grid");
    grid.parentNode.insertBefore(form, grid);
    input.focus();
  }
  var summaryEl = document.getElementById("summary");
  summaryEl.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !/^Owned/.test((t.textContent || "").trim())) return;
    showDevForm();
  });
  renderDev();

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
    if (s.unreleased && !filters.showUnreleased) return false;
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

  function card(s, unv) {
    var rows = rowsOf(s), o = 0, m = 0;
    rows.forEach(function (v) { var st = stat(keyOf(s, v)); if (st >= 1) o++; if (st === 2) m++; });
    var pic = !s.custom && HAS_IMG[s.id];
    var src = baseArtSrc(s.id);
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
      style: (s.rarity === "specialL" || s.rarity === "specialM") ? "--holo-delay:" + holoDelay() : null,
      onpointerleave: function (e) { if (e.pointerType === "mouse") setPv(null); } },
      h("div", { class: "art" },
        pic ? sprEl : h("div", { class: "mono", "aria-hidden": "true" }, initials(s.name)),
        pic ? tagEl : null,
        topCrown(m === rows.length),
        devFlags.showIds ? h("code", { class: "spid spid-art" }, s.id) : null,
        o === rows.length && m < rows.length ? h("span", { class: "ownmark", "aria-hidden": "true" }, "\u2713") : null),
      h("div", { class: "body" },
        h("div", { class: "nameline" },
          h("div", { class: "name" }, s.custom ? s.name : s.name + " Sprite"),
          (function () {
            var p = h("span", { class: "rpill" }, RARITY[s.rarity]);
            if (s.rarity === "specialL" || s.rarity === "specialM") p.style.animationDelay = holoDelay();
            return p;
          })(),
          unv ? h("span", { class: "upill" }, "Unvaulted") : null),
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
    var extra = state.set === "infinity" && filters.unvaulted ? pinnedInfiniteSprites().filter(matches) : [];
    var extraIds = {};
    extra.forEach(function (s) { extraIds[s.id] = true; });
    /* All Sprites already lists these sprites in their normal place, so drop
       them from the main list where they're pinned to the top instead. */
    var list = allSprites().filter(matches).filter(function (s) { return !extraIds[s.id]; });
    if (!extra.length && !list.length) { grid.append(h("p", { class: "empty" }, "No Sprites match these filters.")); return; }
    extra.forEach(function (s) { grid.append(card(s, true)); });
    list.forEach(function (s) { grid.append(card(s)); });
  }

  var chosenSet = null;
  /* Keep the card under the mouse in its hovered pose across re-renders (the grid is rebuilt on every change). */
  var lastMouse = null;
  function setHovered(x, y) {
    var prev = document.querySelectorAll(".card.hov");
    for (var i = 0; i < prev.length; i++) prev[i].classList.remove("hov");
    var el = document.elementFromPoint(x, y);
    var card = el && el.closest ? el.closest(".card") : null;
    if (card) card.classList.add("hov");
  }
  document.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    lastMouse = { x: e.clientX, y: e.clientY };
    setHovered(e.clientX, e.clientY);
  }, { passive: true });
  function restoreHover() {
    if (lastMouse) setHovered(lastMouse.x, lastMouse.y);
  }

  function render(focus) {
    if (chosenSet) state.set = chosenSet; /* the season the viewer picked wins */
    renderSummary();
    renderGrid();
    /* Re-render makes brand-new card elements, so re-applying .hov before the
       browser has painted the un-hovered state keeps it from flashing back to
       rest and animating up again; the no-anim class suppresses that one jump. */
    var gridEl = document.getElementById("grid");
    if (gridEl) gridEl.classList.add("no-anim");
    restoreHover();
    if (gridEl) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { gridEl.classList.remove("no-anim"); });
      });
    }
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
    /* Lives at the far right of the bulk-action row (Missing/Collected/Master All). */
    var oldBtn = document.getElementById("unvaultBtn");
    if (oldBtn) oldBtn.remove();
    if (state.set === "infinity") {
      var bulkbar = document.getElementById("bulkbar");
      if (bulkbar) {
        bulkbar.append(h("button", {
          id: "unvaultBtn", class: "chip unvaultbtn", type: "button", "aria-pressed": filters.unvaulted ? "true" : "false",
          onclick: function () { filters.unvaulted = !filters.unvaulted; buildAll(); buildLegend(); render(); }
        }, "Show Unvaulted?"));
      }
    }
    /* Override only, for now a placeholder until its behavior is decided. */
    var oldHacks = document.getElementById("lobbyHacksBtn");
    if (oldHacks) oldHacks.remove();
    if (state.set === "override") {
      var bulkbar2 = document.getElementById("bulkbar");
      if (bulkbar2) {
        bulkbar2.append(h("a", {
          id: "lobbyHacksBtn", class: "chip", href: "lobby-hacks.html"
        }, "Lobby Hacks"));
      }
    }
    /* Treasure Hunters only. */
    var oldTreasures = document.getElementById("treasuresBtn");
    if (oldTreasures) oldTreasures.remove();
    if (state.set === "treasure") {
      var bulkbar3 = document.getElementById("bulkbar");
      if (bulkbar3) {
        bulkbar3.append(h("a", {
          id: "treasuresBtn", class: "chip", href: "treasures.html"
        }, "Treasures"));
      }
    }
    /* Infinite only, for now a placeholder until its behavior is decided. */
    var oldRoyale = document.getElementById("infiniteRoyaleBtn");
    if (oldRoyale) oldRoyale.remove();
    if (state.set === "infinity") {
      var bulkbar4 = document.getElementById("bulkbar");
      if (bulkbar4) {
        bulkbar4.append(h("a", {
          id: "infiniteRoyaleBtn", class: "chip", href: "infinite-royale.html"
        }, "Infinite Royale"));
      }
    }
  }

  function seasonKeys() {
    var keys = ["all", "runners", "override", "treasure"];
    keys.push("infinity");
    return keys;
  }
  function buildSeason() {
    buildLegend();
    buildAll();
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

  /* Settings menu: a gear button that opens a small dropdown of actions. */
  function closeSettingsMenu() {
    var menu = document.getElementById("settingsMenu");
    menu.hidden = true;
    document.getElementById("settingsBtn").setAttribute("aria-expanded", "false");
  }
  document.getElementById("settingsBtn").addEventListener("click", function (e) {
    var menu = document.getElementById("settingsMenu");
    menu.hidden = !menu.hidden;
    e.currentTarget.setAttribute("aria-expanded", menu.hidden ? "false" : "true");
    e.stopPropagation();
  });
  document.addEventListener("click", function (e) {
    var menu = document.getElementById("settingsMenu");
    if (!menu.hidden && !document.getElementById("settings").contains(e.target)) closeSettingsMenu();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      var menu = document.getElementById("settingsMenu");
      if (!menu.hidden) { closeSettingsMenu(); document.getElementById("settingsBtn").focus(); }
    }
  });

  /* Shown off by default; stays off across reloads, like the Show Unvaulted? toggle. */
  document.getElementById("showUnreleasedBtn").addEventListener("click", function (e) {
    filters.showUnreleased = !filters.showUnreleased;
    e.currentTarget.setAttribute("aria-pressed", filters.showUnreleased ? "true" : "false");
    buildLegend();
    render();
  });

  /* Export/Import your saved progress (owned/mastered status, custom Sprites, and season) as a JSON file. */
  document.getElementById("exportBtn").addEventListener("click", function () {
    var data = JSON.stringify(normalize(state), null, 2);
    var blob = new Blob([data], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "sprite-log-backup.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    closeSettingsMenu();
  });
  document.getElementById("importBtn").addEventListener("click", function () {
    closeSettingsMenu();
    document.getElementById("importFile").click();
  });
  document.getElementById("importFile").addEventListener("change", function (e) {
    var file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(reader.result);
        state = normalize(parsed);
        scheduleSave();
        buildSeason();
        render();
        setSync("Imported backup.");
      } catch (err) {
        setSync("Couldn't import: that file isn't valid Sprite Log JSON.");
      }
    };
    reader.readAsText(file);
  });

  /* Text turns black on light backgrounds and white on dark ones. */
  function buildLegend() {
    var legend = document.getElementById("legend");
    legend.textContent = "";
    var set = state.set || "treasure";
    legend.setAttribute("data-set", set);
    var items = set === "override"
      ? [["gold", "Gold"], ["cheat", "Cheat Master"], ["quack", "Quack"], ["loot", "Loot Hacker"], ["bounty", "Bounty Hunter"], ["trick", "Trick or Treat"]].map(function (x) { return { key: x[0], label: x[1], note: VNOTE[x[0]] }; })
      : set === "runners"
      ? [["gold", "Gold"], ["gummy", "Gummy"], ["galaxy", "Galaxy"], ["gem", "Gem"], ["holo", "Holofoil"], ["cube", "Cube"], ["quack", "Quack"]].map(function (x) { return { key: x[0], label: x[1], note: VNOTE[x[0]] }; })
      : set === "treasure" ? TH_VARIANTS.slice(1)
      : set === "infinity" ? [{ key: "infinite", label: "Infinite", note: "While in Infinite POIs, passively gain Sprite Dust every few seconds." }].concat(filters.showUnreleased ? [{ key: "frozen", label: "Frozen", note: "Unreleased variant." }] : []).concat(filters.unvaulted ? [{ key: "unvaulted", label: "Unvaulted", note: "Gains Sprite XP 10% Faster" }] : [])
      : [];
    items.forEach(function (v) {
      var cls = v.key === "cursed" ? "cursedtxt" : v.key === "fortune" ? "fortunetxt" : v.key === "gold" ? "goldtxt" : "vt vt-" + v.key;
      var bub = h("span", { class: "vbub vb-" + v.key }, h("b", { class: cls }, v.label), v.note ? h("span", { class: "vdesc" }, v.note) : null);
      legend.append(bub);
    });
  }

  /* ---------- boot ---------- */
  buildAll();
  var localHad = false;
  try {
    var raw = localStorage.getItem(LS_KEY);
    if (raw) { state = normalize(JSON.parse(raw)); localHad = true; }
  } catch (e) {}
  buildSeason();
  render();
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
