/* Sopiva rules engine: JavaScript port of claude/rules-engine/rules_engine.py (draft v0.1, 25 Nov 2026).
   Same gates, same numbers, same order. Parity-tested against the Python file. Change the Python first. */
const SopivaEngine = (() => {
  const RULES_VERSION = "0.1.0-draft";
  const DV_ADDED_SUGARS_G = 50.0, DV_SAT_FAT_G = 20.0, DV_SODIUM_MG = 2300.0, HIGH_SHARE = 0.20;
  const GOOD_SHARE_OF_TARGET = 0.60, BETTER_CHOICE_MARGIN = 0.30;
  const TARGET_BOUNDS = { meal: [20.0, 90.0], snack: [10.0, 45.0] };
  const SOURCE_DISAGREE_REL = 0.20, SOURCE_DISAGREE_ABS = 3.0;
  const REQUIRED = ["energy_kcal", "carbs_g", "fiber_g", "sugars_g", "protein_g", "fat_g", "sat_fat_g", "sodium_mg"];

  const _c = (flag, occasion = null, liquid = false, ref = null, cap = null, why = null) => ({ flag, occasion, liquid, ref, cap, why });
  const CATEGORIES = {
    breakfast_cereal: _c("rated", "meal", false, 40), hot_cereal: _c("rated", "meal", false, 40),
    bread: _c("rated", "meal", false, 50), tortillas_wraps: _c("rated", "meal", false, 45),
    pasta_rice_grains: _c("rated", "meal", false, 56), ready_meals: _c("rated", "meal", false, 255),
    frozen_pizza: _c("rated", "meal", false, 140), soups: _c("rated", "meal", false, 245),
    beans_legumes: _c("rated", "meal", false, 130), vegetables: _c("rated", "meal", false, 85),
    meat_poultry_fish: _c("rated", "meal", false, 85), eggs_plant_protein: _c("rated", "meal", false, 50),
    processed_meat: _c("rated", "meal", false, 15, "SMALL"),
    sauces_condiments: _c("rated", "meal", false, 15), dips_spreads: _c("rated", "snack", false, 30),
    yogurt: _c("rated", "snack", false, 170), cheese: _c("rated", "snack", false, 30),
    milk_dairy_drinks: _c("rated", "snack", true, 240), plant_milks: _c("rated", "snack", true, 240),
    fruit: _c("rated", "snack", false, 140), nuts_seeds_nut_butter: _c("rated", "snack", false, 30),
    savoury_snacks: _c("rated", "snack", false, 30), bars: _c("rated", "snack", false, 40),
    cookies_cakes_pastries: _c("rated", "snack", false, 30), candy_chocolate: _c("rated", "snack", false, 30),
    ice_cream_frozen_desserts: _c("rated", "snack", false, 90), jam_sweet_spreads: _c("rated", "snack", false, 20),
    soft_drinks: _c("rated", "snack", true, 360), diet_soft_drinks: _c("rated", "snack", true, 360, "SMALL"),
    juice: _c("rated", "snack", true, 240), sports_energy_drinks: _c("rated", "snack", true, 360),
    water_tea_coffee: _c("rated", "snack", true, 360),
    oils_fats_butter: _c("ingredient"), flour_baking: _c("ingredient"), baking_mixes: _c("ingredient"),
    sugars_syrups_sweeteners: _c("ingredient"), salt_spices_seasonings: _c("ingredient"), vinegar_cooking_wine: _c("ingredient"),
    pet_food: _c("not_rated", null, false, null, null, "pet food"), supplements: _c("not_rated", null, false, null, null, "supplement"),
    medicines: _c("not_rated", null, false, null, null, "medicine"), infant_baby: _c("not_rated", null, false, null, null, "infant or baby food"),
    alcohol: _c("not_rated", null, false, null, null, "alcohol"), hypo_treatment: _c("not_rated", null, false, null, null, "low blood sugar product"),
    medical_nutrition: _c("not_rated", null, false, null, null, "medical nutrition"),
    cannabis_nicotine: _c("not_rated", null, false, null, null, "cannabis or nicotine"),
    detox_laxative: _c("not_rated", null, false, null, null, "detox or laxative product"),
    non_food: _c("not_food", null, false, null, null, "not a food or drink"),
  };

  const SOURCE_CATEGORY_MAP = {
    "cereal": "breakfast_cereal", "en:breakfast-cereals": "breakfast_cereal", "oatmeal": "hot_cereal",
    "en:porridge": "hot_cereal", "breads & buns": "bread", "en:breads": "bread", "tortillas": "tortillas_wraps",
    "pasta": "pasta_rice_grains", "rice": "pasta_rice_grains", "frozen dinners & entrees": "ready_meals",
    "en:meals": "ready_meals", "pizza": "frozen_pizza", "canned soup": "soups", "en:soups": "soups",
    "canned & bottled beans": "beans_legumes", "frozen vegetables": "vegetables", "canned vegetables": "vegetables",
    "poultry, chicken & turkey": "meat_poultry_fish", "canned tuna": "meat_poultry_fish", "tofu": "eggs_plant_protein",
    "bacon, sausages & ribs": "processed_meat", "en:bacon": "processed_meat", "pepperoni, salami & cold cuts": "processed_meat",
    "ketchup, mustard, bbq & cheese sauce": "sauces_condiments", "prepared pasta & pizza sauces": "sauces_condiments",
    "dips & salsa": "dips_spreads", "yogurt": "yogurt", "en:yogurts": "yogurt", "cheese": "cheese", "en:cheeses": "cheese",
    "milk": "milk_dairy_drinks", "plant based milk": "plant_milks", "canned fruit": "fruit", "dried fruit": "fruit",
    "nut & seed butters": "nuts_seeds_nut_butter", "popcorn, peanuts, seeds & related snacks": "nuts_seeds_nut_butter",
    "chips, pretzels & snacks": "savoury_snacks", "en:crisps": "savoury_snacks", "crackers": "savoury_snacks",
    "snack, energy & granola bars": "bars", "cookies & biscuits": "cookies_cakes_pastries",
    "cakes, cupcakes, snack cakes": "cookies_cakes_pastries", "candy": "candy_chocolate", "chocolate": "candy_chocolate",
    "en:candies": "candy_chocolate", "ice cream & frozen yogurt": "ice_cream_frozen_desserts",
    "jam, jelly & fruit spreads": "jam_sweet_spreads", "soda": "soft_drinks", "en:sodas": "soft_drinks",
    "diet soda": "diet_soft_drinks", "en:diet-sodas": "diet_soft_drinks", "fruit & vegetable juice, nectars & fruit drinks": "juice",
    "en:fruit-juices": "juice", "sport drinks": "sports_energy_drinks", "energy drinks": "sports_energy_drinks",
    "water": "water_tea_coffee", "tea bags": "water_tea_coffee", "coffee": "water_tea_coffee",
    "vegetable & cooking oils": "oils_fats_butter", "butter & spread": "oils_fats_butter", "flours & corn meal": "flour_baking",
    "baking/cooking mixes": "baking_mixes", "granulated, brown & powdered sugar": "sugars_syrups_sweeteners",
    "honey": "sugars_syrups_sweeteners", "syrups & molasses": "sugars_syrups_sweeteners",
    "herbs & spices": "salt_spices_seasonings", "seasoning mixes, salts, marinades & tenderizers": "salt_spices_seasonings",
    "vinegar": "vinegar_cooking_wine",
    "pet food": "pet_food", "en:pet-food": "pet_food", "en:dog-food": "pet_food", "en:cat-food": "pet_food",
    "vitamins": "supplements", "en:dietary-supplements": "supplements", "specialty formula supplements": "supplements",
    "weight control": "medical_nutrition", "en:meal-replacements": "medical_nutrition",
    "baby/infant foods/beverages": "infant_baby", "en:baby-foods": "infant_baby", "en:infant-formulas": "infant_baby",
    "alcohol": "alcohol", "en:alcoholic-beverages": "alcohol", "en:beers": "alcohol", "en:wines": "alcohol",
    "en:spirits": "alcohol", "health care": "medicines", "en:medicines": "medicines",
    "en:non-food-products": "non_food", "household": "non_food", "personal care": "non_food",
  };
  const STRICTNESS = { not_food: 3, not_rated: 2, ingredient: 1, rated: 0 };

  const isNum = (v) => typeof v === "number" && Number.isFinite(v);
  function norm(text) {
    let t = String(text == null ? "" : text).normalize("NFKD").replace(/[̀-ͯ᪰-᫿᷀-᷿⃐-⃿︠-︯]/g, "").toLowerCase();
    return t.replace(/[^a-z0-9%.]+/g, " ").replace(/\s+/g, " ").trim();
  }
  const rx = (...ps) => ps.map((p) => new RegExp(p));

  const NAME_GATES = [
    ["NOT_FOOD", "not a food or drink", rx(
      String.raw`\b(shampoo|hair conditioner|detergent|dish soap|hand soap|body wash|bleach|toothpaste|mouthwash|deodorant|lotion|sunscreen|fabric softener|air freshener|insect repellent|motor oil|cat litter)\b`,
      String.raw`\bnot for human consumption\b`, String.raw`\bfor external use\b`)],
    ["NOT_RATED", "pet food", rx(
      String.raw`\b(dog|cat|puppy|kitten|pet|bird|fish|hamster|rabbit|horse) (food|treats?|chews?|biscuits?|snacks?|kibble|formula|feed|seed|flakes)\b`,
      String.raw`\bfor (dogs|cats|puppies|kittens|pets)\b`, String.raw`\b(kibble|rawhide|canine|feline|birdseed|livestock|animal feed)\b`,
      String.raw`\bguaranteed analysis\b`, String.raw`\bcrude (protein|fat|fiber|fibre)\b`)],
    ["NOT_RATED", "low blood sugar product", rx(
      String.raw`\b(glucose|dextrose) (tablets?|tabs?|gel|shot|chews?|liquid)\b`, String.raw`\bfast acting glucose\b`)],
    ["NOT_RATED", "supplement", rx(
      String.raw`\bdietary supplement\b`, String.raw`\bsupplement facts\b`, String.raw`\bmultivitamins?\b`, String.raw`\b(softgels?|caplets?)\b`,
      String.raw`(?<!coffee )(?<!espresso )(?<!tea )\bcapsules?\b`,
      String.raw`\b(vitamin|melatonin|probiotic|collagen|biotin|elderberry|ashwagandha|fiber|omega)\b[a-z0-9 ]{0,30}\bgumm(y|ies)\b`,
      String.raw`\bgumm(y|ies)\b[a-z0-9 ]{0,30}\b(vitamins?|melatonin|probiotic|collagen|biotin)\b`,
      String.raw`\b(protein powder|whey protein|pre ?workout|creatine|bcaa|fat burner|mass gainer)\b`)],
    ["NOT_RATED", "medicine", rx(
      String.raw`\bdrug facts\b`, String.raw`\bactive ingredients?\b`,
      String.raw`\b(cough syrup|cough drops?|antacid|pain reliever|ibuprofen|acetaminophen|lozenges?|electrolyte solution)\b`)],
    ["NOT_RATED", "infant or baby food", rx(
      String.raw`\b(infant|baby|toddler) (formula|food|cereal|puffs|snacks?|drink|milk)\b`, String.raw`\bfor infants\b`,
      String.raw`\bfollow on formula\b`, String.raw`\bstage [1-4]\b`)],
    ["NOT_RATED", "alcohol", rx(
      String.raw`\balc(ohol)?\.? ?(by )?vol(ume)?\b`, String.raw`\d ?% ?(abv|alc|alcohol|by vol)`, String.raw`\balc\.? ?\d`, String.raw`\bhard (seltzer|cider|lemonade|tea|kombucha)\b`,
      String.raw`\bmalt (liquor|beverage)\b`, String.raw`\bcontains alcohol\b`)],
    ["NOT_RATED", "cannabis or nicotine", rx(String.raw`\b(thc|cbd|cannabis|marijuana|hemp extract|nicotine|delta ?[89])\b`)],
    ["NOT_RATED", "detox or laxative product", rx(String.raw`\b(detox|laxative|senna|slimming tea|cleanse)\b`)],
    ["NOT_RATED", "medical nutrition", rx(String.raw`\b(tube feeding|enteral|medical food|under medical supervision|meal replacement)\b`)],
  ];
  const ALCOHOL_NAMES = rx(String.raw`\b(beer|lager|pilsner|ipa|ale|wine|vodka|whiskey|whisky|tequila|gin|rum|bourbon|brandy|liqueur|champagne|prosecco|sake|merlot|chardonnay|cabernet|pinot)\b`);
  const ALCOHOL_NAME_EXCEPTIONS = rx(String.raw`\b(root|ginger|birch|butter) (beer|ale)\b`, String.raw`\bnon ?alcoholic\b`, String.raw`\bwine vinegar\b`);
  const PET_INGREDIENTS = rx(String.raw`\b(by product meal|animal digest|meat and bone meal|menadione|brewers rice|poultry meal|chicken meal|fish meal|lamb meal|beef meal|corn gluten meal)\b`);
  const REFUSAL_PANELS = { supplement_facts: "supplement", drug_facts: "medicine", guaranteed_analysis: "pet food" };
  const NONFOOD_PRODUCT_TYPES = { petfood: ["NOT_RATED", "pet food"], beauty: ["NOT_FOOD", "not a food or drink"], product: ["NOT_FOOD", "not a food or drink"] };

  const REFINED = rx(
    String.raw`^(cane |brown |invert |powdered )?sugar\b`, String.raw`\b(corn syrup|high fructose corn syrup|glucose syrup|rice syrup|dextrose|maltodextrin|fructose|honey|agave)\b`,
    String.raw`^(enriched |bleached |unbleached )*(wheat )?flour\b`, String.raw`\b(white rice|rice flour|corn starch|cornstarch|potato starch|tapioca starch|degermed)\b`);
  const WHOLE = /\bwhole (grain|wheat)\b/;
  const CARB_FIRST = rx(String.raw`^(cane |brown )?sugar\b`, String.raw`\b(corn syrup|glucose syrup|dextrose|maltodextrin|honey)\b`,
    String.raw`\b(flour|oats|rice|corn meal|cornmeal|potato(es)?|pasta|semolina)\b`, String.raw`\bsorbitol\b`);
  const UPF_MARKERS = rx(
    String.raw`\b(aspartame|sucralose|acesulfame|saccharin|neotame)\b`, String.raw`\b(red|yellow|blue) \d+\b`, String.raw`\bcaramel colou?r\b`,
    String.raw`\bartificial flavou?rs?\b`, String.raw`\bhigh fructose corn syrup\b`, String.raw`\b(hydrogenated|interesterified)\b`,
    String.raw`\b(sodium nitrite|sodium erythorbate|sodium benzoate|potassium benzoate|bht|bha|tbhq)\b`,
    String.raw`\b(polysorbate|carboxymethylcellulose|mono and diglycerides|modified (corn |food )?starch|maltodextrin)\b`,
    String.raw`\b(phosphoric acid|sodium phosphates?)\b`);
  const INGREDIENT_NAMES = rx(String.raw`\b(cooking spray|seasoning|spice blend|dry rub|bouillon|stock cubes?|baking soda|baking powder|food colou?ring|extract)\b`);
  const SINGLE_INGREDIENT = rx(
    String.raw`\b(oil|shortening|lard|ghee|tallow)$`, String.raw`^(pure |organic |raw |cane |brown |granulated |powdered |coconut |turbinado )*sugar$`,
    String.raw`\b(honey|molasses|agave|agave nectar|syrup)$`, String.raw`\b(flour|starch|cornstarch|corn meal|cornmeal|yeast|gelatin|cocoa|cocoa powder)$`,
    String.raw`^(sea |kosher |iodized |table |himalayan pink )*salt$`, String.raw`\bvinegar$`,
    String.raw`^(ground |dried |black |white )*(pepper|cinnamon|paprika|cumin|turmeric|oregano|basil|nutmeg|ginger|garlic powder|onion powder|chili powder)$`,
    String.raw`\b(stevia|erythritol|sucralose|monk fruit)\b`);
  const FILLERS = new Set(["salt", "sea salt", "water"]);
  const any = (ps, s) => ps.some((p) => p.test(s));

  function splitIngredients(text) {
    const out = []; let depth = 0, cur = "";
    for (const ch of String(text == null ? "" : text)) {
      if ("([{".includes(ch)) depth += 1; else if (")]}".includes(ch)) depth = Math.max(0, depth - 1);
      if (",;".includes(ch) && depth === 0) { out.push(cur); cur = ""; } else cur += ch;
    }
    out.push(cur);
    return out.filter((x) => norm(x)).map((x) => norm(x.replace(/[\(\[\{][\s\S]*/, "")));
  }

  function looksLikeIngredient(rec, n, size) {
    if (any(INGREDIENT_NAMES, norm(rec.name))) return "name of a cooking ingredient";
    const items = splitIngredients(rec.ingredients);
    let core = items.filter((i) => !FILLERS.has(i)); if (!core.length) core = items;
    if (core.length === 1 && any(SINGLE_INGREDIENT, core[0])) return "a single cooking ingredient";
    const kcal = n.energy_kcal;
    if (kcal >= 20 && 9 * n.fat_g >= 0.95 * kcal && n.carbs_g < 0.5 && n.protein_g < 0.5) return "almost pure fat";
    if (n.sodium_mg * 100.0 / size >= 20000) return "mostly salt";
    return null;
  }

  const result = (outcome, reasons, extra = {}) => Object.assign({ outcome, reasons: [...reasons], rules_version: RULES_VERSION }, extra);

  function classifyCategory(sc) {
    const mapped = [];
    for (const s of Array.isArray(sc) ? sc : []) {
      const key = SOURCE_CATEGORY_MAP[String(s).trim().toLowerCase()];
      if (key && !mapped.includes(key)) mapped.push(key);
    }
    if (!mapped.length) return [null, null];
    const sorted = mapped.map((k, i) => [k, i]).sort((a, b) => (STRICTNESS[CATEGORIES[b[0]].flag] - STRICTNESS[CATEGORIES[a[0]].flag]) || a[1] - b[1]).map((x) => x[0]);
    return [sorted[0], sorted];
  }

  function gateIdentity(rec, catKey) {
    const seen = rec.also_seen_as;
    const types = [rec.product_type].concat(Array.isArray(seen) ? seen : []);
    for (const t of types) if (Object.prototype.hasOwnProperty.call(NONFOOD_PRODUCT_TYPES, t)) return NONFOOD_PRODUCT_TYPES[t];
    if (Object.prototype.hasOwnProperty.call(REFUSAL_PANELS, rec.panel)) return ["NOT_RATED", REFUSAL_PANELS[rec.panel]];
    if (isNum(rec.alcohol_pct) && rec.alcohol_pct > 0.5) return ["NOT_RATED", "alcohol"];
    const s = (v) => (v == null ? "" : String(v));
    const nameText = norm([s(rec.name), s(rec.brand), (Array.isArray(rec.source_categories) ? rec.source_categories : []).map(String).join(" "), s(rec.label_text)].join(" | "));
    for (const [outcome, why, ps] of NAME_GATES) if (any(ps, nameText)) return [outcome, why];
    if (any(PET_INGREDIENTS, norm(rec.ingredients))) return ["NOT_RATED", "pet food"];
    const liquidOrUnmapped = catKey == null || CATEGORIES[catKey].liquid;
    const drinkName = norm(s(rec.name));
    if (liquidOrUnmapped && any(ALCOHOL_NAMES, drinkName) && !any(ALCOHOL_NAME_EXCEPTIONS, drinkName)) return ["NOT_RATED", "alcohol"];
    return null;
  }

  function checkData(rec) {
    const fails = [];
    const sv = rec.serving && typeof rec.serving === "object" ? rec.serving : {};
    const size = sv.size, unit = sv.unit;
    if (!(isNum(size) && size > 0 && size <= 1000 && (unit === "g" || unit === "ml"))) return ["serving size missing or not in g or ml"];
    const n = rec.nutrients && typeof rec.nutrients === "object" ? rec.nutrients : {};
    const missing = REQUIRED.filter((k) => !isNum(n[k]));
    if (missing.length) return ["missing or not a number: " + missing.join(", ")];
    for (const k of ["added_sugars_g", "polyols_g"]) if (n[k] != null && !isNum(n[k])) return [k + " is not a number"];
    if (REQUIRED.some((k) => n[k] < 0) || (n.added_sugars_g || 0) < 0 || (n.polyols_g || 0) < 0) return ["negative value"];
    if (!norm(rec.ingredients)) fails.push("ingredient list missing");
    if (!rec.data_date) fails.push("data date missing");
    const c = n.carbs_g, f = n.fiber_g, s = n.sugars_g, p = n.protein_g, fat = n.fat_g;
    const added = n.added_sugars_g, pol = n.polyols_g || 0.0;
    const room = size * (unit === "ml" ? 1.45 : 1.05) + 2;
    if (c > room || c + p + fat > room) fails.push("nutrients weigh more than the serving");
    if (f > c + 1 || s > c + 1 || pol > c + 1 || f + s + pol > c + 2) fails.push("fibre, sugars or sugar alcohols exceed total carbohydrate");
    if (added != null && added > s + 1) fails.push("added sugars exceed total sugars");
    if (n.sat_fat_g > fat + 0.5) fails.push("saturated fat exceeds total fat");
    const hi = 4 * c + 4 * p + 9 * fat;
    const lo = 4 * Math.max(0.0, c - f - pol) + 2 * f + 2.4 * pol + 4 * p + 9 * fat;
    if (!(lo * 0.8 - 10 <= n.energy_kcal && n.energy_kcal <= hi * 1.2 + 10)) fails.push("calories do not match carbohydrate, protein and fat");
    const per100 = 100.0 / size;
    if (n.energy_kcal * per100 > 920 || n.sodium_mg * per100 > 40000) fails.push("implausible energy or sodium density");
    const first = (splitIngredients(rec.ingredients)[0]) || "";
    if (c < 0.5 && any(CARB_FIRST, first)) fails.push("label shows no carbohydrate but the first ingredient is a carbohydrate");
    for (const other of Array.isArray(rec.other_sources) ? rec.other_sources : []) {
      if (!other || typeof other !== "object") continue;
      const on = other.nutrients && typeof other.nutrients === "object" ? other.nutrients : {};
      const osz = (other.serving && typeof other.serving === "object" ? other.serving : {}).size;
      if (isNum(on.carbs_g) && isNum(on.fiber_g) && isNum(osz) && osz > 0) {
        const mine = Math.max(0.0, c - f) * per100, theirs = Math.max(0.0, on.carbs_g - on.fiber_g) * 100.0 / osz;
        if (Math.abs(mine - theirs) > SOURCE_DISAGREE_ABS && Math.abs(mine - theirs) > SOURCE_DISAGREE_REL * Math.max(mine, theirs)) fails.push("sources disagree on carbohydrate");
      }
    }
    return fails;
  }

  function validTarget(profile, occasion) {
    const targets = profile && typeof profile === "object" ? profile.targets : null;
    const t = targets && typeof targets === "object" ? targets[occasion] : null;
    const [lo, hi] = TARGET_BOUNDS[occasion];
    return isNum(t) && lo <= t && t <= hi ? t : null;
  }

  function scoreQuality(n, ingNorm) {
    const added = n.added_sugars_g != null ? n.added_sugars_g : n.sugars_g;
    const flags = [];
    if (added >= HIGH_SHARE * DV_ADDED_SUGARS_G) flags.push("high added sugars");
    if (n.sat_fat_g >= HIGH_SHARE * DV_SAT_FAT_G) flags.push("high saturated fat");
    if (n.sodium_mg >= HIGH_SHARE * DV_SODIUM_MG) flags.push("high sodium");
    if (UPF_MARKERS.filter((p) => p.test(ingNorm)).length >= 2) flags.push("two or more listed additives");
    return [["No flags", "1 flag", "2 or more flags"][Math.min(flags.length, 2)], flags];
  }

  function scoreImpact(n, net, liquid, top3) {
    const added = n.added_sugars_g != null ? n.added_sugars_g : n.sugars_g;
    let pts = net < 15 ? 0 : net <= 30 ? 1 : 2; const why = [];
    if (added >= 10) { pts += 1; why.push("added sugars"); }
    if (liquid && n.sugars_g >= 10) { pts += 1; why.push("sugary drink"); }
    if (top3.some((i) => !WHOLE.test(i) && any(REFINED, i))) { pts += 1; why.push("refined starch or sugar in first three ingredients"); }
    if (n.fiber_g >= 3) { pts -= 1; why.push("fibre"); }
    if (n.protein_g >= 7) { pts -= 1; why.push("protein"); }
    return [pts <= 1 ? "Low" : pts === 2 ? "Moderate" : "High", pts, why];
  }

  // Python's round(x, 1): round half to even on the exact binary value
  function round1(x) {
    // an exact tie at one decimal is only possible for x = j/4 with j odd (x*4 is exact in binary)
    if (Number.isInteger(x * 4) && !Number.isInteger(x * 2)) { const f = Math.floor(x * 10); return (f % 2 === 0 ? f : f + 1) / 10; }
    return Number(x.toFixed(1));
  }

  function evaluate(rec, profile, killList = [], recallList = []) {
    if (!rec || typeof rec !== "object" || Array.isArray(rec)) return result("UNKNOWN", ["no product record"]);
    const barcode = rec.barcode;
    if (killList.includes(barcode)) return result("SWITCHED_OFF", ["switched off by us"]);
    if (recallList.includes(barcode)) return result("RECALL", ["under an FDA recall"]);
    const userSource = rec.source === "user_label" || rec.source === "user_typed";
    let catKey, mapped;
    if (userSource) {
      const uc = rec.user_category;
      catKey = typeof uc === "string" && Object.prototype.hasOwnProperty.call(CATEGORIES, uc) ? uc : null;
      mapped = catKey ? [catKey] : null;
    } else[catKey, mapped] = classifyCategory(rec.source_categories);

    const hit = gateIdentity(rec, catKey);
    if (hit) return result(hit[0], [hit[1]]);
    if (catKey == null) return userSource ? result("UNKNOWN", ["choose what kind of food this is"]) : result("NOT_RATED", ["category not on our list"]);
    const cat = CATEGORIES[catKey];
    if (cat.flag === "not_food") return result("NOT_FOOD", [cat.why]);
    if (cat.flag === "not_rated") return result("NOT_RATED", [cat.why]);
    const fails = checkData(rec);
    if (fails.length) return result("UNKNOWN", fails);
    if (cat.flag === "ingredient") return result("INGREDIENT", ["cooking ingredient: facts only"], { category: catKey });
    const asIng = looksLikeIngredient(rec, rec.nutrients, rec.serving.size);
    if (asIng) return result("INGREDIENT", ["cooking ingredient: facts only", asIng], { category: catKey });

    const size = rec.serving.size, unit = rec.serving.unit;
    let factor = 1.0, converted = false;
    if (cat.ref && size < 0.5 * cat.ref) { factor = cat.ref / size; converted = true; }
    const n = {};
    for (const [k, v] of Object.entries(rec.nutrients)) n[k] = isNum(v) ? v * factor : v;
    const evalSize = size * factor;
    const net = Math.max(0.0, n.carbs_g - n.fiber_g);
    let usualFactor = 1.0;
    const cont = rec.container && typeof rec.container === "object" ? rec.container : {};
    if (isNum(cont.size) && cont.unit === unit && cont.size > evalSize) {
      if (cont.size <= 2.5 * evalSize && cont.size <= (cat.liquid ? 710 : 150)) usualFactor = cont.size / evalSize;
    }
    const usualNet = net * usualFactor;
    const ingNorm = norm(rec.ingredients);
    const [quality, qflags] = scoreQuality(n, ingNorm);
    const [impact, pts, iwhy] = scoreImpact(n, net, cat.liquid, splitIngredients(rec.ingredients).slice(0, 3));
    const facts = {
      category: catKey, occasion: cat.occasion, net_carbs_g: round1(net), usual_portion_net_carbs_g: round1(usualNet),
      serving_used: round1(evalSize), converted_serving: converted, quality, label_check: quality, quality_flags: qflags,
      impact, impact_points: pts, impact_reasons: iwhy, unverified: userSource, shareable: !userSource, mapped_categories: mapped,
      // extra for the video tool (not in the Python result): the scaled numbers and the usual-portion factor
      _n: n, _usual_factor: usualFactor, _liquid: cat.liquid,
    };
    const target = validTarget(profile, cat.occasion);
    if (target == null) return result("NO_TARGET", ["no valid carb target set: facts only"], facts);
    const reasons = []; let outcome;
    if (usualNet > target) { outcome = "NOT_BEST"; reasons.push("usual portion is over the target"); }
    else {
      if (net > GOOD_SHARE_OF_TARGET * target) reasons.push("uses more than 60% of the target");
      if (impact === "High") reasons.push("blood sugar impact is High");
      if (quality === "2 or more flags") reasons.push("two or more label flags");
      if (qflags.includes("high added sugars")) reasons.push("high in added sugars");
      if (cat.cap === "SMALL") reasons.push("category is never shown as a Good choice");
      outcome = reasons.length ? "SMALL" : "GOOD";
      if (!reasons.length) reasons.push("fits the target");
    }
    const fits = net > 0 ? Math.floor((target / net) * 4) / 4 : null;
    return result(outcome, reasons, Object.assign({ target_g: target, servings_that_fit: fits }, facts));
  }

  return { evaluate, CATEGORIES, SOURCE_CATEGORY_MAP, RULES_VERSION, norm, splitIngredients };
})();
if (typeof module !== "undefined") module.exports = SopivaEngine;
