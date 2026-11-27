{
const E = SopivaEngine, R = SopivaRender;
const $ = (s, el = document) => el.querySelector(s);
const NOW = () => performance.now();

// ---------- category mapping for Open Food Facts tags (tool-side stand-in for the full mapping still to be built in the Proof phase)
const OFF_EXTRA = {
  "en:cereals-and-their-products": null, "en:breakfast-cereals": "breakfast_cereal", "en:granolas": "breakfast_cereal", "en:mueslis": "breakfast_cereal",
  "en:rolled-oats": "hot_cereal", "en:oat-flakes": "hot_cereal", "en:instant-oatmeals": "hot_cereal", "en:oatmeals": "hot_cereal",
  "en:sliced-breads": "bread", "en:white-breads": "bread", "en:wholemeal-breads": "bread", "en:bagels": "bread", "en:buns": "bread", "en:english-muffins": "bread",
  "en:tortillas": "tortillas_wraps", "en:wraps": "tortillas_wraps", "en:pastas": "pasta_rice_grains", "en:rices": "pasta_rice_grains", "en:noodles": "pasta_rice_grains", "en:quinoa": "pasta_rice_grains",
  "en:frozen-meals": "ready_meals", "en:prepared-meals": "ready_meals", "en:microwave-meals": "ready_meals", "en:pizzas": "frozen_pizza", "en:frozen-pizzas": "frozen_pizza",
  "en:canned-soups": "soups", "en:beans": "beans_legumes", "en:legumes": "beans_legumes", "en:canned-beans": "beans_legumes", "en:lentils": "beans_legumes", "en:chickpeas": "beans_legumes",
  "en:canned-vegetables": "vegetables", "en:frozen-vegetables": "vegetables", "en:vegetables": "vegetables",
  "en:poultries": "meat_poultry_fish", "en:chickens": "meat_poultry_fish", "en:fishes": "meat_poultry_fish", "en:tunas": "meat_poultry_fish", "en:canned-fishes": "meat_poultry_fish", "en:meats": "meat_poultry_fish",
  "en:eggs": "eggs_plant_protein", "en:tofu": "eggs_plant_protein", "en:meat-analogues": "eggs_plant_protein",
  "en:sausages": "processed_meat", "en:hams": "processed_meat", "en:hot-dogs": "processed_meat", "en:salami": "processed_meat", "en:prepared-meats": "processed_meat", "en:jerky": "processed_meat",
  "en:sauces": "sauces_condiments", "en:ketchup": "sauces_condiments", "en:tomato-sauces": "sauces_condiments", "en:barbecue-sauces": "sauces_condiments", "en:mustards": "sauces_condiments", "en:salad-dressings": "sauces_condiments", "en:mayonnaises": "sauces_condiments",
  "en:dips": "dips_spreads", "en:salsas": "dips_spreads", "en:hummus": "dips_spreads", "en:guacamole": "dips_spreads",
  "en:greek-yogurts": "yogurt", "en:fruit-yogurts": "yogurt", "en:plain-yogurts": "yogurt", "en:skyrs": "yogurt",
  "en:milks": "milk_dairy_drinks", "en:flavoured-milks": "milk_dairy_drinks", "en:chocolate-milks": "milk_dairy_drinks", "en:kefir": "milk_dairy_drinks",
  "en:plant-based-milks": "plant_milks", "en:almond-milks": "plant_milks", "en:oat-milks": "plant_milks", "en:soy-milks": "plant_milks", "en:coconut-milks": "plant_milks",
  "en:fruits": "fruit", "en:dried-fruits": "fruit", "en:canned-fruits": "fruit", "en:fruit-cups": "fruit", "en:applesauces": "fruit", "en:fruit-snacks": "candy_chocolate",
  "en:nuts": "nuts_seeds_nut_butter", "en:seeds": "nuts_seeds_nut_butter", "en:nut-butters": "nuts_seeds_nut_butter", "en:peanut-butters": "nuts_seeds_nut_butter", "en:peanuts": "nuts_seeds_nut_butter", "en:almonds": "nuts_seeds_nut_butter", "en:trail-mixes": "nuts_seeds_nut_butter",
  "en:chips-and-fries": "savoury_snacks", "en:potato-crisps": "savoury_snacks", "en:corn-chips": "savoury_snacks", "en:tortilla-chips": "savoury_snacks", "en:crackers": "savoury_snacks", "en:pretzels": "savoury_snacks", "en:popcorn": "savoury_snacks", "en:puffed-salty-snacks": "savoury_snacks", "en:salty-snacks": "savoury_snacks", "en:rice-cakes": "savoury_snacks",
  "en:bars": "bars", "en:cereal-bars": "bars", "en:granola-bars": "bars", "en:protein-bars": "bars", "en:energy-bars": "bars", "en:nut-bars": "bars",
  "en:biscuits": "cookies_cakes_pastries", "en:cookies": "cookies_cakes_pastries", "en:cakes": "cookies_cakes_pastries", "en:pastries": "cookies_cakes_pastries", "en:biscuits-and-cakes": "cookies_cakes_pastries", "en:donuts": "cookies_cakes_pastries", "en:muffins": "cookies_cakes_pastries", "en:pies": "cookies_cakes_pastries",
  "en:chocolates": "candy_chocolate", "en:chocolate-candies": "candy_chocolate", "en:confectioneries": "candy_chocolate", "en:gummies": "candy_chocolate", "en:candy-bars": "candy_chocolate", "en:dark-chocolates": "candy_chocolate", "en:milk-chocolates": "candy_chocolate",
  "en:ice-creams": "ice_cream_frozen_desserts", "en:frozen-desserts": "ice_cream_frozen_desserts", "en:ice-cream-bars": "ice_cream_frozen_desserts", "en:frozen-yogurts": "ice_cream_frozen_desserts",
  "en:jams": "jam_sweet_spreads", "en:jellies": "jam_sweet_spreads", "en:fruit-preserves": "jam_sweet_spreads", "en:sweet-spreads": "jam_sweet_spreads", "en:chocolate-spreads": "jam_sweet_spreads", "en:hazelnut-spreads": "jam_sweet_spreads",
  "en:colas": "soft_drinks", "en:carbonated-soft-drinks": "soft_drinks", "en:lemonades": "soft_drinks", "en:sweetened-beverages": "soft_drinks",
  "en:diet-cola-soft-drinks": "diet_soft_drinks", "en:artificially-sweetened-beverages": "diet_soft_drinks", "en:zero-sugar-sodas": "diet_soft_drinks",
  "en:juices": "juice", "en:orange-juices": "juice", "en:apple-juices": "juice", "en:fruit-based-beverages": "juice", "en:smoothies": "juice", "en:nectars": "juice",
  "en:sports-drinks": "sports_energy_drinks", "en:energy-drinks": "sports_energy_drinks",
  "en:waters": "water_tea_coffee", "en:sparkling-waters": "water_tea_coffee", "en:flavored-waters": "water_tea_coffee", "en:teas": "water_tea_coffee", "en:iced-teas": "water_tea_coffee", "en:tea-based-beverages": "water_tea_coffee", "en:coffees": "water_tea_coffee", "en:coffee-drinks": "water_tea_coffee", "en:iced-coffees": "water_tea_coffee", "en:kombuchas": "water_tea_coffee",
  "en:vegetable-oils": "oils_fats_butter", "en:olive-oils": "oils_fats_butter", "en:butters": "oils_fats_butter", "en:margarines": "oils_fats_butter", "en:cooking-sprays": "oils_fats_butter",
  "en:flours": "flour_baking", "en:baking-mixes": "baking_mixes", "en:cake-mixes": "baking_mixes", "en:pancake-mixes": "baking_mixes",
  "en:sugars": "sugars_syrups_sweeteners", "en:honeys": "sugars_syrups_sweeteners", "en:syrups": "sugars_syrups_sweeteners", "en:maple-syrups": "sugars_syrups_sweeteners", "en:sweeteners": "sugars_syrups_sweeteners",
  "en:spices": "salt_spices_seasonings", "en:salts": "salt_spices_seasonings", "en:seasonings": "salt_spices_seasonings", "en:herbs": "salt_spices_seasonings",
  "en:vinegars": "vinegar_cooking_wine",
  "en:protein-powders": "supplements", "en:vitamins": "supplements", "en:food-supplements": "supplements",
};
for (const k of Object.keys(E.CATEGORIES)) E.SOURCE_CATEGORY_MAP["sopiva:" + k] = k;
const STRICT = { not_food: 3, not_rated: 2, ingredient: 1, rated: 0 };
function categoryFromTags(tags) {
  const mapped = [];
  for (const tg of tags || []) { const k = E.SOURCE_CATEGORY_MAP[String(tg).toLowerCase()] || OFF_EXTRA[String(tg).toLowerCase()]; if (k && !mapped.includes(k)) mapped.push(k); }
  if (!mapped.length) return "";
  const strict = mapped.filter((k) => STRICT[E.CATEGORIES[k].flag] > 0).sort((a, b) => STRICT[E.CATEGORIES[b].flag] - STRICT[E.CATEGORIES[a].flag]);
  return strict[0] || mapped[mapped.length - 1];   // tags run general to specific: the most specific rated one wins
}
const CAT_LABEL = (k) => k.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

// ---------- settings
const DEF = { meal: 45, snack: 20, mealName: "auto", profile: "Type 2 diabetes", art: "photo", sound: true, brand: true, music: "random", guess: true, length: "full", safe: true, musicVol: 0.5, count: 6, rcat: "", proxy: "" };
const KEY = "sopiva-video-2";
let cfg = DEF; try { cfg = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { cfg = Object.assign({}, DEF); }
const saveCfg = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {} };
// random music per video: a shuffle bag, so a batch uses every track before any repeats
const TRACKS = SopivaMusic.STYLES.map((s) => s[0]).filter((k) => k !== "none"); let bag = [];
function nextTrack() { if (!bag.length) { bag = TRACKS.slice(); for (let i = bag.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [bag[i], bag[k]] = [bag[k], bag[i]]; } } return bag.pop(); }
const TRACK_NAME = Object.fromEntries(SopivaMusic.STYLES);
function trackFor(it) { if (it.music && it.music !== "auto") return it.music; if (cfg.music !== "random") return cfg.music; if (!it.pick) it.pick = nextTrack(); return it.pick; }

// ---------- barcodes drawn from the number (EAN-13, UPC-A as EAN-13 with a leading 0, EAN-8)
const EAN_L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
const EAN_R = EAN_L.map((s) => s.replace(/./g, (c) => (c === "0" ? "1" : "0"))), EAN_G = EAN_R.map((s) => [...s].reverse().join(""));
const PARITY = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];
function eanModules(code) {
  let c = String(code).replace(/\D/g, ""); if (c.length === 12) c = "0" + c;
  if (c.length === 8) return { bits: "101" + [...c.slice(0, 4)].map((d) => EAN_L[d]).join("") + "01010" + [...c.slice(4)].map((d) => EAN_R[d]).join("") + "101", guards: [0, 1, 2, 31, 32, 33, 34, 35, 64, 65, 66], c };
  if (c.length !== 13) return null; const par = PARITY[c[0]];
  const bits = "101" + [...c.slice(1, 7)].map((d, i) => (par[i] === "L" ? EAN_L : EAN_G)[d]).join("") + "01010" + [...c.slice(7)].map((d) => EAN_R[d]).join("") + "101";
  return { bits, guards: [0, 1, 2, 45, 46, 47, 48, 49, 92, 93, 94], c };
}
function drawBarcode(x, code, cx, cy, mod) {
  const e = eanModules(code); if (!e) return null; const n = e.bits.length, w = n * mod, h = mod * 52, pad = mod * 11;
  const W0 = w + pad * 2, H0 = h + mod * 24, x0 = cx - W0 / 2, y0 = cy - H0 / 2;
  x.save(); x.shadowColor = "rgba(0,0,0,.28)"; x.shadowBlur = mod * 14; x.shadowOffsetY = mod * 4; x.fillStyle = "#FFFFFF"; x.beginPath(); x.roundRect(x0, y0, W0, H0, mod * 5); x.fill(); x.restore();
  x.fillStyle = "#111"; for (let i = 0; i < n; i++) if (e.bits[i] === "1") x.fillRect(x0 + pad + i * mod, y0 + mod * 6, mod, h + (e.guards.includes(i) ? mod * 7 : 0));
  x.font = `600 ${mod * 9}px system-ui, sans-serif`; x.textAlign = "center"; x.fillText(e.c.length === 13 && e.c[0] === "0" ? e.c.slice(1) : e.c, cx, y0 + mod * 6 + h + mod * 16);
  return { x: x0 + pad, y: y0 + mod * 6, w, h: h + mod * 18 };
}
// a scan photo: the barcode on a sticker over the product's own front photo (or a counter-top colour)
function barcodeShot(it) {
  if (it._bshot && it._bshot.code === it.barcode && it._bshot.front === it.photos.front) return it._bshot;
  const c = document.createElement("canvas"); c.width = 1200; c.height = 1600; const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 0, 1600); g.addColorStop(0, "#CDBFA6"); g.addColorStop(1, "#9E8668"); x.fillStyle = g; x.fillRect(0, 0, 1200, 1600);
  const f = it.photos.front; if (f) { const s = Math.max(1200 / f.width, 1600 / f.height) * 1.08; x.filter = "blur(10px) saturate(1.1)"; x.drawImage(f, (1200 - f.width * s) / 2, (1600 - f.height * s) / 2, f.width * s, f.height * s); x.filter = "none"; x.fillStyle = "rgba(0,0,0,.18)"; x.fillRect(0, 0, 1200, 1600); }
  const b = drawBarcode(x, it.barcode, 600, 860, 6);
  it._bshot = { code: it.barcode, front: it.photos.front, img: c, bbox: b ? { x: b.x / 1200, y: b.y / 1600, w: b.w / 1200, h: b.h / 1600 } : null };
  return it._bshot;
}
function scanShot(it) {
  const p = it.photos, want = it.shot;
  if (want === "label" && p.label) return { img: p.label, bbox: null, mode: "label", off: true };
  if (want === "front" && p.front) return { img: p.front, bbox: null, mode: "barcode", off: it.frontOFF };
  if (want === "mine" && p.mine) return { img: p.mine, bbox: it.bbox, mode: "barcode", off: false };
  if (eanModules(it.barcode)) { const s = barcodeShot(it); return { img: s.img, bbox: s.bbox, mode: "barcode", off: !!p.front && it.frontOFF }; }
  return { img: p.mine || p.front || null, bbox: p.mine ? it.bbox : null, mode: "barcode", off: !p.mine && it.frontOFF };
}
// remote images are loaded in CORS mode so a refused image fails to load instead of blocking the recording
function loadRemote(url) {
  const tryOne = (u) => new Promise((res, rej) => { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => res(im); im.onerror = () => rej(new Error("image refused")); im.src = u; });
  const viaProxy = cfg.proxy ? cfg.proxy + encodeURIComponent(url) : null;
  return tryOne(url).catch(() => (viaProxy ? tryOne(viaProxy) : Promise.reject(new Error("image refused")))).then((im) => {
    const s = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)); const c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
    const x = c.getContext("2d"); x.drawImage(im, 0, 0, c.width, c.height); x.getImageData(0, 0, 1, 1); return c; });
}
const bigger = (u) => (u ? u.replace(/\.(100|200|400)\.jpg$/, ".full.jpg") : u);
function offImageUrls(p) {
  const si = p.selected_images || {}, pick = (k) => { const s = si[k] && (si[k].display || si[k].small); return s ? s.en || s[Object.keys(s)[0]] : null; };
  return { front: bigger(pick("front") || p.image_front_url), label: bigger(pick("nutrition") || p.image_nutrition_url) };
}
let imgFails = 0;
async function loadOffImages(it, p) {
  const u = offImageUrls(p); it.offUrls = u; it.fromOFF = true;
  const [fr, lb] = await Promise.all([u.front ? loadRemote(u.front).catch(() => null) : null, u.label ? loadRemote(u.label).catch(() => null) : null]);
  if (fr && !it.photos.front) { it.photos.front = fr; it.frontOFF = true; } if (lb) it.photos.label = lb;
  if ((u.front && !fr) || (u.label && !lb)) { imgFails++; if (imgFails === 1) $("#status").textContent = "Open Food Facts refused some photos for use in video. Those products use a drawn barcode instead; see the proxy setting."; }
  refreshCard(it, false); if (sel === it) drawPreview();
}

// ---------- items
const items = []; let sel = null, uid = 0;
const FIELDS = [["name", "Product name", "text", 2], ["brand", "Brand", "text", 1], ["cat", "Kind of food", "cat", 1], ["servingText", "Serving on label", "text", 1],
  ["size", "Serving size", "num", 1], ["unit", "Unit", "unit", 1], ["pack", "Pack size", "num", 1], ["packUnit", "Pack unit", "unit", 1],
  ["kcal", "Calories", "num", 1], ["carbs", "Total carbs g", "num", 1], ["fiber", "Fiber g", "num", 1], ["sugars", "Total sugars g", "num", 1],
  ["added", "Added sugars g", "num", 1], ["protein", "Protein g", "num", 1], ["fat", "Fat g", "num", 1], ["sat", "Sat. fat g", "num", 1],
  ["sodium", "Sodium mg", "num", 1], ["ingredients", "Ingredients", "area", 4]];

function blankFields() { return { name: "", brand: "", cat: "", servingText: "", size: "", unit: "g", pack: "", packUnit: "g", kcal: "", carbs: "", fiber: "", sugars: "", added: "", protein: "", fat: "", sat: "", sodium: "", ingredients: "", date: "", ptype: "" }; }

async function addFiles(files) {
  for (const f of files) {
    if (!/^image\//.test(f.type) && !/\.(heic|heif|jpe?g|png|webp)$/i.test(f.name)) continue;
    const it = { id: ++uid, file: f, url: URL.createObjectURL(f), photos: { mine: null, front: null, label: null }, shot: "mine", barcode: "", bbox: null, status: "Reading the barcode…", f: blankFields(), hook: "", hookEdited: false, res: null };
    items.push(it); renderCard(it); if (!sel) select(it);
  }
  updateCounts(); for (const it of items.filter((x) => !x.started)) { it.started = true; await process(it); }
}

async function loadImage(file) {
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) throw new Error("This photo format can't be opened here. HEIC photos open in Safari, or export them as JPEG.");
  const m = 1600 / Math.max(bmp.width, bmp.height), s = Math.min(1, m);
  const c = document.createElement("canvas"); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height); return c;
}

async function decode(canvas) {
  if ("BarcodeDetector" in window) {
    try { const d = new BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] }); const r = await d.detect(canvas);
      if (r.length) { const b = r[0].boundingBox; return { code: r[0].rawValue, bbox: { x: b.x / canvas.width, y: b.y / canvas.height, w: b.width / canvas.width, h: b.height / canvas.height } }; } } catch (e) {}
  }
  if (typeof ZXing === "undefined") return null;
  const Z = ZXing, hints = new Map();
  hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E]); hints.set(Z.DecodeHintType.TRY_HARDER, true);
  const reader = new Z.MultiFormatReader(); reader.setHints(hints);
  for (const side of [1200, 1600, 800]) for (const rot of [0, 90]) {
    const s = Math.min(1, side / Math.max(canvas.width, canvas.height)); const c = document.createElement("canvas");
    const w = Math.round(canvas.width * s), h = Math.round(canvas.height * s); c.width = rot ? h : w; c.height = rot ? w : h; const x = c.getContext("2d");
    if (rot) { x.translate(h, 0); x.rotate(Math.PI / 2); } x.drawImage(canvas, 0, 0, w, h);
    try { const r = reader.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(c))));
      const pts = r.getResultPoints().map((p) => ({ x: p.getX(), y: p.getY() })); let bbox = null;
      if (pts.length && !rot) { const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        const hh = Math.max(y1 - y0, (x1 - x0) * 0.45); bbox = { x: x0 / w, y: (y0 + y1 - hh) / 2 / h, w: (x1 - x0) / w, h: hh / h }; }
      return { code: r.getText(), bbox };
    } catch (e) { /* not found at this size */ }
  }
  return null;
}

const OFF_FIELDS = "code,product_name,product_name_en,brands,categories_tags,serving_size,serving_quantity,serving_quantity_unit,nutriments,ingredients_text,ingredients_text_en,product_quantity,product_quantity_unit,quantity,last_modified_t,product_type,countries_tags,selected_images,image_front_url,image_nutrition_url";
const APP = "&app_name=SopivaVideoStudio&app_version=1.1";
// ---------- random US products, one search request per batch (Open Food Facts allows 10 searches a minute)
const RCATS = [["", "Any food or drink"], ["breakfast-cereals", "Breakfast cereals"], ["salty-snacks", "Chips and salty snacks"], ["crackers", "Crackers"], ["biscuits", "Cookies"],
  ["cereal-bars", "Bars"], ["yogurts", "Yogurt"], ["chocolates", "Chocolate and candy"], ["ice-creams", "Ice cream"], ["breads", "Bread"], ["sodas", "Sodas"],
  ["fruit-juices", "Juices"], ["iced-teas", "Iced tea"], ["nut-butters", "Nut butters"], ["frozen-foods", "Frozen foods"], ["pastas", "Pasta"],
  ["granolas", "Granola"], ["popcorn", "Popcorn"], ["chips-and-fries", "Chips and fries"], ["candies", "Candy"], ["plant-based-milks", "Plant milks"]];
const maxPage = {}; let lastSearch = -Infinity;
// fetch with a timeout; a reply with no CORS header (rate limit, timeout page) surfaces as "Failed to fetch", so name that case
async function getJSON(url, ms = 20000) {
  const ac = new AbortController(), timer = setTimeout(() => ac.abort(), ms);
  try { const r = await fetch(url, { signal: ac.signal }); if (!r.ok) throw new Error(`HTTP ${r.status}`); return await r.json(); }
  catch (e) { throw new Error(e.name === "AbortError" ? "timed out" : /HTTP/.test(e.message) ? e.message : "no readable reply (busy, rate-limited or blocked)"); }
  finally { clearTimeout(timer); }
}
const SORTS = ["unique_scans_n", "popularity_key", "last_modified_t", "created_t", "completeness"];
// pool.json is built weekly next to the page by a GitHub Action (scripts/build_pool.py), so random picks need no live search
let poolData;
async function loadPool() { if (poolData !== undefined) return poolData; try { const r = await fetch("pool.json", { cache: "no-cache" }); poolData = r.ok ? await r.json() : null; } catch (e) { poolData = null; } return poolData; }
async function fetchRandom() {
  const btn = $("#rand"), say = (m) => { $("#status").textContent = m; }; btn.disabled = true;
  const pool = await loadPool(), cat = cfg.rcat;
  if (pool && (pool.products || []).length) {
    const list = pool.products.filter((p) => !cat || p._cat === cat || (p.categories_tags || []).includes("en:" + cat));
    if (list.length) { addPicked({ products: list }, `from the weekly pool (${pool.count} US products, built ${pool.built})`); btn.disabled = false; return; }
  }
  const wait = 7000 - (NOW() - lastSearch); if (wait > 0) { say(`Open Food Facts allows 10 searches a minute. Try again in ${Math.ceil(wait / 1000)} s.`); btn.disabled = false; return; }
  lastSearch = NOW();
  const tries = [];
  const base = "https://world.openfoodfacts.org", F = `&fields=${OFF_FIELDS}${APP}`;
  // 1: structured search, shallow random page, random sort  2: lighter search  3: legacy category pages (cached by OFF)
  const page = 1 + Math.floor(Math.random() * Math.min(maxPage[cat] || 5, 8)), sort = SORTS[Math.floor(Math.random() * SORTS.length)];
  const plans = [
    [`search (page ${page})`, `${base}/api/v2/search?countries_tags_en=united-states&states_tags=en:nutrition-facts-completed,en:front-photo-selected${cat ? "&categories_tags_en=" + cat : ""}&sort_by=${sort}&page_size=40&page=${page}${F}`],
    ["light search", `${base}/api/v2/search?countries_tags_en=united-states${cat ? "&categories_tags_en=" + cat : ""}&page_size=24&page=1${F}`],
    ["category page", `${base}${cat ? "/category/" + cat : ""}/country/united-states/${1 + Math.floor(Math.random() * 3)}.json?page_size=40${F}`],
  ];
  let j = null;
  for (const [name, url] of plans) {
    say(`Picking random US products… (${name})`);
    try { j = await getJSON(url); if ((j.products || []).length) break; tries.push(`${name}: no products`); }
    catch (e) { tries.push(`${name}: ${e.message}`); console.warn("Open Food Facts", name, e.message, url); }
    j = null; await new Promise((r) => setTimeout(r, 2500));
  }
  try {
    if (!j) throw new Error(`No product pool yet, and Open Food Facts didn't answer (${tries.join("; ")}). Their search is limited to 10 requests a minute and can be busy: wait a minute and try again. Typing a barcode on a card uses a different, faster endpoint.`);
    if (j.count) maxPage[cat] = Math.max(1, Math.min(8, Math.ceil(j.count / 40)));
    addPicked(j, "from a live search");
  } catch (e) { say(e.message || "Search failed."); }
  updateCounts(); setTimeout(() => { btn.disabled = false; }, 7000);
}
function addPicked(j, from) {
  const n = Math.max(5, Math.min(10, +cfg.count || 6)), say = (m) => { $("#status").textContent = m; };
  {
    const have = new Set(items.map((i) => i.barcode));
    const pool = (j.products || []).filter((p) => p.code && (p.product_name_en || p.product_name) && !have.has(p.code));
    for (let i = pool.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [pool[i], pool[k]] = [pool[k], pool[i]]; }
    const graded = [], rest = [];
    let looked = 0; for (const p of pool) { const it = newOffItem(p); (GRADED(it.res) ? graded : rest).push(it); if (graded.length >= n || ++looked >= 250) break; }
    const pick = graded.concat(rest).slice(0, n);
    for (const it of pick) { items.push(it); renderCard(it); loadOffImages(it, it._p); }
    if (pick.length && (!sel || !GRADED(sel.res))) select(pick[0]);
    say(pick.length ? `Added ${pick.length} products ${from} (${pick.filter((i) => GRADED(i.res)).length} graded). Check the numbers against the pack photos.` : "No new products left in that group. Try another category.");
  }
  updateCounts();
}
function newOffItem(p) {
  const u = offImageUrls(p);
  const it = { id: ++uid, url: u.front ? u.front.replace(/\.full\.jpg$/, ".200.jpg") : "", photos: { mine: null, front: null, label: null }, shot: "barcode", barcode: String(p.code), bbox: null,
    status: "From Open Food Facts. Check the numbers against the pack.", started: true, f: offToFields(p), hook: "", hookEdited: false, res: null, fromOFF: true, _p: p };
  evaluate(it); return it;
}
function codeVariants(c) { c = String(c).replace(/\D/g, ""); const v = [c]; if (c.length === 12) v.push("0" + c); if (c.length === 13 && c[0] === "0") v.push(c.slice(1)); return [...new Set(v)]; }
async function lookup(code) {
  for (const c of codeVariants(code)) {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${c}.json?fields=${OFF_FIELDS}${APP}`).catch(() => null);
    if (!r) throw new Error("Can't reach Open Food Facts. Check the internet connection.");
    if (!r.ok && r.status !== 404) continue; const j = await r.json().catch(() => null);
    if (j && j.status === 1 && j.product) return j.product;
  }
  return null;
}
async function searchByName(q) {
  const r = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&json=1&page_size=8&tagtype_0=countries&tag_contains_0=contains&tag_0=united-states&fields=code,product_name,brands${APP}`).catch(() => null);
  if (!r || !r.ok) return []; const j = await r.json().catch(() => ({})); return (j.products || []).filter((p) => p.code && p.product_name);
}

const r1 = (x) => (x == null || x === "" || !Number.isFinite(+x) ? "" : String(Math.round(+x * 10) / 10));
function offToFields(p) {
  const n = p.nutriments || {}; const f = blankFields();
  f.name = (p.product_name_en || p.product_name || "").trim(); f.brand = String(p.brands || "").split(",")[0].trim();
  f.cat = categoryFromTags(p.categories_tags); f.servingText = String(p.serving_size || "").trim();
  let sq = +p.serving_quantity; let unit = String(p.serving_quantity_unit || "").toLowerCase();
  if (!unit) unit = /ml\b|fl\.? ?oz/i.test(f.servingText) ? "ml" : "g";
  const per = (k) => { const s = n[k + "_serving"], h = n[k + "_100g"]; if (s !== undefined && s !== "" && Number.isFinite(+s)) return +s; if (sq > 0 && h !== undefined && h !== "" && Number.isFinite(+h)) return +h * sq / 100; return null; };
  let assumed = false;
  if (!(sq > 0)) { const ref = f.cat && E.CATEGORIES[f.cat] ? E.CATEGORIES[f.cat].ref : null; sq = ref || 100; assumed = true; }
  f.size = r1(sq); f.unit = unit === "ml" ? "ml" : "g";
  let kcal = per("energy-kcal"); if (kcal == null) { const kj = per("energy"); if (kj != null) kcal = kj / 4.184; }
  f.kcal = r1(kcal); f.carbs = r1(per("carbohydrates")); f.fiber = r1(per("fiber")); f.sugars = r1(per("sugars")); f.added = r1(per("added-sugars"));
  f.protein = r1(per("proteins")); f.fat = r1(per("fat")); f.sat = r1(per("saturated-fat"));
  let na = per("sodium"); if (na == null) { const salt = per("salt"); if (salt != null) na = salt / 2.5; } f.sodium = na == null ? "" : String(Math.round(na * 1000));
  if (f.fiber === "" && f.carbs !== "") f.fiber = "0";
  f.ingredients = (p.ingredients_text_en || p.ingredients_text || "").trim();
  const pq = +p.product_quantity; if (pq > 0) { f.pack = r1(pq); f.packUnit = String(p.product_quantity_unit || "").toLowerCase() === "ml" || /ml|fl/i.test(p.quantity || "") ? "ml" : "g"; }
  f.date = p.last_modified_t ? new Date(p.last_modified_t * 1000).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
  f.ptype = p.product_type || ""; if (assumed && !f.servingText) f.servingText = `${f.size} ${f.unit} (assumed, check the label)`;
  return f;
}

async function process(it) {
  try {
    it.photos.mine = await loadImage(it.file); refreshCard(it);
    const d = await decode(it.photos.mine);
    if (!d) { it.status = "No barcode found. Type it in, or find the product by name."; refreshCard(it); return; }
    it.barcode = d.code; it.bbox = d.bbox; await fetchProduct(it);
  } catch (e) { it.status = e.message || String(e); refreshCard(it); }
}
async function fetchProduct(it) {
  it.status = "Looking up " + it.barcode + "…"; refreshCard(it);
  try { const p = await lookup(it.barcode);
    if (!p) { it.status = "Not in Open Food Facts. Type the label numbers below."; it.f.date = it.f.date || new Date().toISOString().slice(0, 10); }
    else { it.f = offToFields(p); it.status = "Found in Open Food Facts. Check the numbers against the pack."; loadOffImages(it, p); }
  } catch (e) { it.status = e.message; }
  evaluate(it); refreshCard(it, true); if (sel === it) drawPreview();
}

// ---------- engine and story
function toRec(it) {
  const f = it.f, num = (v) => (v === "" || v == null || !Number.isFinite(+v) ? null : +v);
  const nutrients = { energy_kcal: num(f.kcal), carbs_g: num(f.carbs), fiber_g: num(f.fiber), sugars_g: num(f.sugars), protein_g: num(f.protein), fat_g: num(f.fat), sat_fat_g: num(f.sat), sodium_mg: num(f.sodium) };
  if (num(f.added) != null) nutrients.added_sugars_g = num(f.added);
  const rec = { barcode: it.barcode, name: f.name, brand: f.brand, source_categories: f.cat ? ["sopiva:" + f.cat] : [], ingredients: f.ingredients,
    serving: { size: num(f.size), unit: f.unit }, nutrients, data_date: f.date || null };
  if (num(f.pack)) rec.container = { size: num(f.pack), unit: f.packUnit };
  if (f.ptype) rec.product_type = f.ptype;
  return rec;
}
function evaluate(it) {
  it.res = E.evaluate(toRec(it), { targets: { meal: +cfg.meal, snack: +cfg.snack } });
  if (!it.hookEdited) it.hook = autoHook(it);
  return it.res;
}
const GRADED = (r) => r && ["GOOD", "SMALL", "NOT_BEST"].includes(r.outcome);

function fmtQty(q) {
  const w = Math.floor(q + 1e-9), fr = q - w; const F = [[0, ""], [0.25, "¼"], [1 / 3, "⅓"], [0.5, "½"], [2 / 3, "⅔"], [0.75, "¾"], [1, ""]];
  for (const [v, s] of F) if (Math.abs(fr - v) < 0.03) { const ww = v === 1 ? w + 1 : w; return ww ? ww + (s ? " " + s : "") : s || "0"; }
  return String(Math.round(q * 10) / 10);
}
const plural = (n, q) => (q <= 1 || /^(tbsp|tsp)$/.test(n) ? n : /(ch|sh)$/.test(n) ? n + "es" : n + "s");
function parseServing(s) {
  const m = String(s || "").match(/(\d+\s+\d\/\d|\d+\/\d|\d*\.?\d+|[½¼¾⅓⅔])\s*(cups?|tbsp|tablespoons?|tsp|teaspoons?|pieces?|crackers?|cookies?|bars?|slices?|chips?|pretzels?|pouch(?:es)?|cans?|bottles?|packets?|containers?|cakes?|squares?)\b/i);
  if (!m) return null;
  const uni = { "½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3 }; let q;
  const t = m[1].trim(); if (uni[t]) q = uni[t]; else if (/\s/.test(t)) { const [a, b] = t.split(/\s+/); const [x, y] = b.split("/"); q = +a + x / y; } else if (t.includes("/")) { const [x, y] = t.split("/"); q = x / y; } else q = +t;
  let u = m[2].toLowerCase().replace(/^tablespoons?$/, "tbsp").replace(/^teaspoons?$/, "tsp").replace(/es$/, (s) => (/(pouches)$/.test(m[2].toLowerCase()) ? "" : s)).replace(/s$/, "");
  if (u === "pouche") u = "pouch";
  return q > 0 ? { q, u } : null;
}

function buildStory(it) {
  const res = it.res, f = it.f, V = R.VERDICT[res.outcome]; const n = res._n, cat = E.CATEGORIES[res.category];
  const occ = occName(res);
  const evalSize = res.serving_used, unit = f.unit, net1 = res.net_carbs_g, target = res.target_g;
  const pack = +f.pack, packOk = pack > 0 && f.packUnit === unit && pack >= evalSize - 0.01 && pack <= 2.5 * evalSize && pack <= (cat.liquid ? 710 : 150);
  let portions, defIdx, mode, noun = "";
  if (packOk) {
    mode = "pack"; noun = cat.liquid ? (/\bcan\b/i.test(f.servingText + " " + f.name) ? "can" : "bottle") : "pack"; const base = net1 * pack / evalSize;
    portions = [0.25, 0.5, 1].map((m) => ({ m, label: (m === 1 ? "1" : m === 0.5 ? "½" : "¼") + " " + noun, net: Math.round(base * m),
      note: m === 1 ? `The whole ${r1(pack)} ${unit} ${noun}.` : `About ${Math.round(pack * m)} ${unit}.` }));
    defIdx = 2;
  } else {
    mode = "serving"; const ps = res.converted_serving ? null : parseServing(f.servingText);
    const notes = ["That is half a serving.", "That is one serving.", "That is two servings."];
    portions = [0.5, 1, 2].map((m, i) => ({ m, net: Math.round(net1 * m), note: notes[i],
      label: res.converted_serving ? `${Math.round(evalSize * m)} ${unit}` : ps ? `${fmtQty(ps.q * m)} ${plural(ps.u, ps.q * m)}` : ["½ serving", "1 serving", "2 servings"][i] }));
    defIdx = 1;
  }
  const fitIdx = portions.map((p) => p.net <= target).lastIndexOf(true);
  const tapIdx = res.outcome !== "GOOD" && fitIdx >= 0 && fitIdx !== defIdx ? fitIdx : null;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const def = portions[defIdx], show = portions[tapIdx != null ? tapIdx : defIdx];
  const pct = Math.round(def.net / target * 100);
  let sentence;
  if (res.outcome === "GOOD") sentence = `This fits your ${occ} carb target.`;
  else if (res.outcome === "SMALL") {
    if (tapIdx != null) sentence = `${cap(show.label)} fits your ${occ} target.`;
    else if (res.reasons.includes("uses more than 60% of the target")) sentence = `${cap(def.label)} uses ${pct}% of your ${occ} target.`;
    else if (res.reasons.includes("blood sugar impact is High")) sentence = `Fits your target, with a high estimated glycemic load.`;
    else if (res.reasons.includes("high in added sugars")) sentence = `Fits your target, with high added sugars.`;
    else sentence = `Fits your ${occ} target. Kept to Fair for this kind of food.`;
  } else sentence = fitIdx >= 0 ? (mode === "pack" ? `${["A quarter of the", "Half the", "The whole"][fitIdx]} ${noun} fits your ${occ} target.` : `${cap(portions[fitIdx].label)} fits your ${occ} target.`)
    : `Even ${portions[0].label} is over your ${occ} target.`;
  const maxM = portions[2].m, artP = fitIdx >= 0 ? portions[tapIdx != null ? tapIdx : (res.outcome === "GOOD" || res.outcome === "SMALL" ? defIdx : fitIdx)] : null;
  const cupFood = mode === "serving" && !res.converted_serving && /^cup/.test((parseServing(f.servingText) || {}).u || "");
  const art = { kind: mode === "pack" && cat.liquid ? "bottle" : cupFood || cat.liquid ? "cup" : "bag", frac: artP ? artP.m / maxM : 0.06,
    label: artP ? (mode === "pack" ? artP.label.split(" ")[0] : artP.label.length <= 7 ? artP.label : (artP.m === 0.5 ? "½" : artP.m === 1 ? "1" : "2×")) : "",
    glyph: cat.liquid ? "drop" : res.category === "fruit" ? "fruit" : /cereal|pasta|soup|yogurt|ready|beans/.test(res.category) ? "bowl" : "meal" };
  const pm = def.m * (mode === "pack" ? pack / evalSize : 1);
  const G = { Low: ["Low", "#1E7A3C", 1], Moderate: ["Medium", "#8A4B00", 2], High: ["High", "#A3241C", 3] }[res.impact];
  const Q = { "No flags": ["No flags", "#1E7A3C", 0], "1 flag": ["1 flag", "#8A4B00", 1], "2 or more flags": ["2+ flags", "#A3241C", 2] }[res.quality];
  const addedKnown = n.added_sugars_g != null;
  const tiles = [{ num: def.net, unit: " g", label: "Net carbs" }, { num: (addedKnown ? n.added_sugars_g : n.sugars_g) * pm, unit: " g", label: addedKnown ? "Added sugar" : "Sugars" },
    { num: n.fiber_g * pm, unit: " g", label: "Fiber" }, { num: n.protein_g * pm, unit: " g", label: "Protein" }];
  const meta = [cfg.brand && f.brand ? f.brand : "", pack > 0 ? `${r1(pack)} ${f.packUnit} ${mode === "pack" ? noun : cat.liquid ? "bottle" : "pack"}` : "",
    mode === "pack" ? `graded as the whole ${noun}` : `1 serving is ${f.servingText && !/assumed/.test(f.servingText) ? f.servingText : r1(f.size) + " " + unit}`].filter(Boolean).join(" · ");
  const ing = (f.ingredients || "").replace(/\s+/g, " ").trim(); const ingS = ing ? ing.charAt(0).toUpperCase() + ing.slice(1).toLowerCase() : "Ingredients not listed";
  const up = res.impact_reasons.filter((r) => !/fibre|protein/.test(r)), down = res.impact_reasons.filter((r) => /fibre|protein/.test(r)).map((r) => (r === "fibre" ? "fiber" : r));
  const glBody = (up.length ? `Raised by ${up.join(" and ")}. ` : "") + (down.length ? `Lowered by ${down.join(" and ")}. ` : "") + "It is an estimate from the label, not a lab test.";
  const flagText = { "high added sugars": () => `High in added sugars: ${Math.round(addedKnown ? n.added_sugars_g : n.sugars_g)} g a serving, ${Math.round((addedKnown ? n.added_sugars_g : n.sugars_g) / 50 * 100)}% of the daily value.`,
    "high saturated fat": () => `High in saturated fat: ${Math.round(n.sat_fat_g)} g, ${Math.round(n.sat_fat_g / 20 * 100)}% of the daily value.`,
    "high sodium": () => `High in sodium: ${Math.round(n.sodium_mg)} mg, ${Math.round(n.sodium_mg / 2300 * 100)}% of the daily value.`, "two or more listed additives": () => "Two or more listed additives." };
  const qBody = res.quality_flags.length ? res.quality_flags.map((q) => flagText[q]()).join(" ") : "No flags for added sugars, saturated fat, sodium or additives.";
  const capNote = res.reasons.includes("category is never shown as a Good choice") ? " This kind of food is shown as Fair at best." : "";
  const tone = (lvl) => ["#E7F3E4", "#FFF1D6", "#FDE7E4"][lvl];
  const why = { sub: `${shortName(f.name)}, ${def.label}, for ${occ}`, cards: [
    { t: "Net carbs against your target", b: `${cap(def.label)} has ${def.net} g of net carbs. That is ${pct}% of your ${target} g ${occ} target.${capNote}`, tone: tone(def.net > target ? 2 : pct > 60 ? 1 : 0) },
    { t: `Estimated glycemic load: ${G[0]}`, b: glBody, tone: tone(G[2] - 1) }, { t: `Label check: ${res.quality}`, b: qBody, tone: tone(Q[2]) }] };
  const shot = scanShot(it); const usesOffPhoto = shot.off || (cfg.art === "photo" && !!it.photos.front && it.frontOFF);
  const credit = it.fromOFF ? (usesOffPhoto ? "Product data and photos: Open Food Facts contributors · ODbL / CC BY-SA" : "Product data: Open Food Facts contributors · ODbL") : (usesOffPhoto ? "Photos: Open Food Facts contributors · CC BY-SA" : "");
  const brandName = cfg.brand && f.brand ? f.brand : "";
  return { verdict: res.outcome, hook: it.hook || autoHook(it), barcode: it.barcode, bbox: shot.bbox, scanMode: shot.mode, credit,
    foundName: shortName((brandName && !f.name.toLowerCase().startsWith(brandName.toLowerCase()) ? brandName + " " : "") + f.name),
    shortName: shortName(f.name) || "Product", name: f.name || "Product",
    servingText: f.servingText && !/assumed/.test(f.servingText) ? f.servingText : `${r1(f.size)} ${unit} a serving`, occName: occ, target,
    chip: (addedKnown ? n.added_sugars_g : 0) > 0, meta, scores: [{ label: "Glycemic load", value: G[0], color: G[1], n: G[2], basis: "Estimated" }, { label: "Label check", value: Q[0], color: Q[1], n: Q[2], basis: "From the label" }],
    tiles, portions, defIdx, tapIdx, fitIdx, brandLine: cfg.brand ? f.brand : "", art, sentence, inside: `${Math.round(n.energy_kcal * pm)} kcal per ${def.label} · ${ingS}`, why };
}
function occName(res) { return res.occasion === "snack" ? "snack" : cfg.mealName !== "auto" ? cfg.mealName : (/cereal/.test(res.category) ? "breakfast" : "meal"); }
function shortName(s) { s = String(s || "").trim(); return s.length > 34 ? s.slice(0, 32).replace(/\s+\S*$/, "") + "…" : s; }

// ---------- sounds (recipe of claude/sounds/sounds.py, approved 25 Nov 2026)
let actx = null; const BUF = {};
function audio() {
  if (!actx) { actx = new (window.AudioContext || window.webkitAudioContext)(); const rate = actx.sampleRate;
    const note = (freq, len, tau, level = 0.32, bright = 1) => { const n = Math.floor(rate * len), o = new Float32Array(n);
      for (let i = 0; i < n; i++) { const t = i / rate, a = Math.min(1, t / 0.008);
        o[i] = level * a * (Math.sin(2 * Math.PI * freq * t) * Math.exp(-t / tau) + 0.22 * bright * Math.sin(4 * Math.PI * freq * t) * Math.exp(-t / (tau * 0.55)) + 0.07 * bright * Math.sin(8 * Math.PI * freq * t) * Math.exp(-t / (tau * 0.3))); } return o; };
    const mix = (parts, total) => { const b = new Float32Array(Math.floor(rate * total)); for (const [st, s] of parts) { const o = Math.floor(rate * st); for (let i = 0; i < s.length && o + i < b.length; i++) b[o + i] += s[i]; }
      const fd = Math.floor(rate * 0.02); for (let i = 0; i < fd; i++) b[b.length - 1 - i] *= i / fd; return b; };
    const C5 = 523.25, E5 = 659.25, G5 = 783.99, B4 = 493.88, G4 = 392.0;
    const S = { good_choice: mix([[0, note(C5, 0.3, 0.1)], [0.11, note(G5, 0.36, 0.12)]], 0.48), small_portion: mix([[0, note(E5, 0.4, 0.13, 0.28)]], 0.42),
      not_best_choice: mix([[0, note(B4, 0.32, 0.12, 0.26, 0.6)], [0.13, note(G4, 0.34, 0.14, 0.26, 0.6)]], 0.48), neutral_tick: mix([[0, note(1200, 0.05, 0.012, 0.4, 0.3)]], 0.06) };
    for (const [k, v] of Object.entries(S)) { const b = actx.createBuffer(1, v.length, rate); b.copyToChannel(v, 0); BUF[k] = b; } }
  return actx;
}
// loudness for social video: makeup gain into a limiter, so clips sit near other short videos without clipping
function bus(dest) { const a = audio(), g = a.createGain(), c = a.createDynamicsCompressor(); g.gain.value = 2.2;
  c.threshold.value = -9; c.knee.value = 4; c.ratio.value = 12; c.attack.value = 0.003; c.release.value = 0.15; g.connect(c).connect(dest); return g; }
function scheduleSounds(st, dest, from) {
  const a = audio(), nodes = [], base = a.currentTime + 0.05;
  for (const c of R.soundCues(st)) { if (c.t < from) continue; const s = a.createBufferSource(); s.buffer = BUF[c.s]; const g = a.createGain(); g.gain.value = c.g; s.connect(g).connect(dest); s.start(base + (c.t - from)); nodes.push(s); }
  return { nodes, base };
}

// ---------- hooks: a different opening line per video, drawn from a shuffle bag per grade
const HOOK_POOL = {
  GOOD: ["Type 2? Here's one that fits your carb target", "Scanning this for a type 2 carb target", "Type 2 grocery check: does this fit?", "Carb check before it goes in the cart", "Type 2? Scan before you buy", "Would you have guessed this one?", "Guess the grade before it shows", "Good, Fair or Poor for type 2? Guess first"],
  SMALL: ["Type 2? This one fits, if you watch the portion", "Portion check for a type 2 carb target", "Type 2 grocery check: how much fits?", "Fits or not? Watch the portion", "Would you have guessed this one?", "Guess the grade before it shows", "Good, Fair or Poor for type 2? Guess first"],
  NOT_BEST: ["Type 2? Scan this before it goes in the cart", "How much of this fits a type 2 carb target?", "Before you grab this, scan it", "Type 2? Here's the portion that fits", "Would you have guessed this one?", "Guess the grade before it shows", "Good, Fair or Poor for type 2? Guess first"],
  COMPARE: ["Type 2? Which one fits better?", "A or B for a type 2 carb target?", "Same aisle, different fit. Guess which", "Which would you pick with type 2?", "Two snacks, one carb target. Guess first"],
};
const hookBags = {};
const guessy = (h) => /guess/i.test(h);
function nextHook(kind) {
  const pool = HOOK_POOL[kind].filter((h) => cfg.guess || !guessy(h)); let bag = hookBags[kind] || [];
  bag = bag.filter((h) => pool.includes(h)); if (!bag.length) { bag = pool.slice(); for (let i = bag.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [bag[i], bag[k]] = [bag[k], bag[i]]; } }
  const h = bag.pop(); hookBags[kind] = bag; return h;
}
function autoHook(it) {
  const v = it.res && it.res.outcome; if (!HOOK_POOL[v]) return "";
  if (it._hookV !== v || !it._hook || (!cfg.guess && guessy(it._hook))) { it._hookV = v; it._hook = nextHook(v); }
  return it._hook;
}

// ---------- captions: a ready-to-post text per video
const TAG_POOL = ["#carbcounting", "#bloodsugar", "#prediabetes", "#groceryhaul", "#foodlabel", "#nutritionfacts", "#healthyswaps", "#t2d", "#diabeteslife", "#foodtok", "#snackcheck", "#glycemicload", "#portioncontrol", "#lowcarb", "#diabetesawareness", "#mealprep"];
function tags() { const p = TAG_POOL.slice(); for (let i = p.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [p[i], p[k]] = [p[k], p[i]]; } return ["#type2diabetes", "#diabetes", "#sopiva"].concat(p.slice(0, 6)).join(" "); }
const capFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const ABOUT = "Scanned with Sopiva, the diabetes food scanner. Grades are for one person's carb target, not a verdict on the product. General nutrition information, not medical advice.";
function captionSingle(st) {
  const d = st.portions[st.defIdx], fit = st.fitIdx >= 0 ? st.portions[st.fitIdx] : null, pct = Math.round(d.net / st.target * 100), name = (st.brandLine ? st.brandLine + " " : "") + st.name;
  const line = st.verdict === "GOOD" ? `Good for a ${st.target} g ${st.occName} carb target: ${d.net} g net carbs in ${d.label}.`
    : st.verdict === "SMALL" ? `Fair for a ${st.target} g ${st.occName} carb target: ${d.net} g net carbs in ${d.label}, ${pct}% of the target.`
    : `Poor fit for a ${st.target} g ${st.occName} carb target at ${d.label} (${d.net} g net carbs).${fit ? ` ${capFirst(fit.label)} fits.` : ""}`;
  return [st.hook, "", name, line, "", ABOUT, "", tags(), "", st.credit].filter((x, i, a) => x !== undefined && !(x === "" && a[i - 1] === "")).join("\n").trim();
}
function captionCompare(cs) {
  const n = (st) => (st.brandLine ? st.brandLine + " " : "") + st.name, a = cs.a.portions[cs.a.defIdx], b = cs.b.portions[cs.b.defIdx];
  return [cs.hook, "", `A: ${n(cs.a)} (${a.net} g net carbs in ${a.label})`, `B: ${n(cs.b)} (${b.net} g net carbs in ${b.label})`, cs.winText, "", ABOUT, "", tags(), "", cs.credit].join("\n").trim();
}

// ---------- jobs: one thing to preview or record (a single product or an A vs B comparison)
function jobSingle(it) {
  const st = buildStory(it), o = opts(it);
  return { kind: "single", key: "s" + it.id, draw: (c, t) => R.draw(c, st, t, o), duration: R.DURATION, coverT: R.T.result + 1.75, cues: R.soundCues(st), duck: [R.T.badge], track: trackFor(it),
    title: it.f.name || it.barcode, grade: `${R.VERDICT[st.verdict].t1} ${R.VERDICT[st.verdict].t2}`, caption: captionSingle(st),
    file: `sopiva_${slug(it.f.name)}_${it.res.outcome.toLowerCase()}` };
}
const RANK = { GOOD: 0, SMALL: 1, NOT_BEST: 2 };
function jobCompare(pair) {
  const [ia, ib] = pair, a = buildStory(ia), b = buildStory(ib);
  if (!pair.hook) pair.hook = nextHook("COMPARE"); if (!pair.track) pair.track = cfg.music === "random" ? nextTrack() : cfg.music;
  const na = a.portions[a.defIdx].net, nb = b.portions[b.defIdx].net, qa = a.scores[1].n, qb = b.scores[1].n;
  let w = RANK[a.verdict] - RANK[b.verdict] || Math.sign(na - nb) || Math.sign(qa - qb); w = w < 0 ? "a" : w > 0 ? "b" : null;
  const W = w === "a" ? ["A", a, na, nb] : ["B", b, nb, na];
  const winText = w ? `${W[0]} fits a ${a.target} g ${a.occName} target better: ${W[2]} g vs ${W[3]} g net carbs.` : `Both grade the same for a ${a.target} g ${a.occName} carb target.`;
  const credit = ia.fromOFF || ib.fromOFF ? "Product data and photos: Open Food Facts contributors · ODbL / CC BY-SA" : "";
  const winShort = w ? `${W[0]} fits your ${a.target} g ${a.occName} target better` : "Both grade the same for your target";
  const cs = { winShort, a, b, imgA: ia.photos.front || scanShot(ia).img, imgB: ib.photos.front || scanShot(ib).img, hook: pair.hook, winner: w, winText, credit };
  return { kind: "compare", key: "c" + ia.id + "-" + ib.id, draw: (c, t) => R.drawCompare(c, cs, t), duration: R.CT.total, coverT: R.CT.win + 1.0, cues: R.compareCues(cs), duck: [R.CT.revA, R.CT.win], track: pair.track,
    title: `${a.shortName} vs ${b.shortName}`, grade: w ? `${W[0]} fits better` : "Same grade", caption: captionCompare(cs), file: `sopiva_compare_${slug(ia.f.name).slice(0, 20)}_vs_${slug(ib.f.name).slice(0, 20)}` };
}
const slug = (s) => (s || "product").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

// ---------- preview, playback and recording
const cv = $("#stage"), ctx = cv.getContext("2d"); let playing = null, scrubT = 8.0, pv = null;   // pv: null = selected product, or a pair
function opts(it) { const sh = scanShot(it); return { photo: sh.img, front: it.photos.front || it.photos.mine, headerArt: cfg.art, profileLabel: cfg.profile || "Type 2 diabetes" }; }
function currentJob() { if (pv && pv.every((i) => items.includes(i) && GRADED(i.res))) return jobCompare(pv); pv = null; return sel && GRADED(sel.res) ? jobSingle(sel) : null; }
function drawPreview(t = scrubT) {
  ctx.fillStyle = "#0F3A24"; ctx.fillRect(0, 0, cv.width, cv.height); const job = currentJob();
  if (!job) { ctx.fillStyle = "#FBF6EC"; ctx.font = "600 40px Outfit, system-ui"; ctx.textAlign = "center";
    ctx.fillText(sel ? "No grade yet for this product" : "Add product photos to begin", 540, 920); ctx.font = "400 30px system-ui"; ctx.fillStyle = "#CFE5CB";
    ctx.fillText(sel ? "Fix the numbers on its card" : "Barcode photos work best", 540, 980); return; }
  $("#scrub").max = job.duration; job.draw(ctx, Math.min(t, job.duration)); if (cfg.safe) R.safeZones(ctx);
}
function stopPlay() { if (playing) { playing.stop = true; (playing.nodes || []).forEach((n) => { try { n.stop(); } catch (e) {} }); playing = null; } $("#play").textContent = "Play"; }
function scheduleCues(cues, dest, from) {
  const a = audio(), nodes = [], base = a.currentTime + 0.05;
  for (const c of cues) { if (c.t < from) continue; const s = a.createBufferSource(); s.buffer = BUF[c.s]; const g = a.createGain(); g.gain.value = c.g; s.connect(g).connect(dest); s.start(base + (c.t - from)); nodes.push(s); }
  return nodes;
}
function startAudio(job, dest, from) {
  const a = audio(), b = bus(dest); let nodes = cfg.sound ? scheduleCues(job.cues, b, from) : [];
  return nodes.concat(SopivaMusic.scheduleMusic(a, b, job.track, a.currentTime + 0.05, from, job.duration, +cfg.musicVol, job.duck));
}
function play() {
  if (playing) return stopPlay(); const job = currentJob(); if (!job) return;
  const from = scrubT >= job.duration - 0.1 ? 0 : scrubT; const a = audio(); a.resume();
  const p = { stop: false, nodes: startAudio(job, a.destination, from) }; playing = p; $("#play").textContent = "Pause"; const t0 = NOW() + 50;
  const loop = () => { if (p.stop) return; const t = Math.max(0, from + (NOW() - t0) / 1000); scrubT = Math.min(t, job.duration); job.draw(ctx, scrubT); if (cfg.safe) R.safeZones(ctx); $("#scrub").value = scrubT;
    if (t < job.duration) requestAnimationFrame(loop); else stopPlay(); };
  requestAnimationFrame(loop);
}
function pickMime(withAudio) {
  const list = withAudio ? ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"] : ["video/mp4;codecs=avc1.640028", "video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"];
  return list.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || "";
}
async function recordJob(job) {
  stopPlay(); await document.fonts.ready;
  const stream = cv.captureStream(30); let snd = null;
  if (cfg.sound || job.track !== "none") { const a = audio(); await a.resume(); snd = a.createMediaStreamDestination(); stream.addTrack(snd.stream.getAudioTracks()[0]); }
  const mime = pickMime(!!snd); if (!mime) throw new Error("This browser can't record video. Use Chrome or Safari on the Mac.");
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 12e6, audioBitsPerSecond: 160000 }); const chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data); const done = new Promise((r) => (rec.onstop = r));
  job.draw(ctx, 0); rec.start(500); const nodes = snd ? startAudio(job, snd, 0) : [];
  const t0 = NOW() + 50, bar = $("#progress"), D = job.duration;
  await new Promise((resolve) => { const loop = () => { const t = Math.max(0, (NOW() - t0) / 1000); job.draw(ctx, Math.min(t, D)); bar.value = Math.min(1, t / D);
    if (t < D + 0.15) requestAnimationFrame(loop); else resolve(); }; requestAnimationFrame(loop); });
  rec.stop(); await done; stream.getTracks().forEach((t) => t.stop()); nodes.forEach((n) => { try { n.stop(); } catch (e) {} }); bar.value = 0;
  const ext = mime.includes("mp4") ? "mp4" : "webm";
  job.draw(ctx, job.coverT); const cover = await new Promise((r) => cv.toBlob(r, "image/png"));
  addOutput(job, new Blob(chunks, { type: mime.split(";")[0] }), ext, cover);
}
async function record(it) { pv = null; select(it); return recordJob(jobSingle(it)); }
let busy = false;
const applyMode = (short) => R.setMode({ guess: cfg.guess, short });
const previewMode = () => applyMode(cfg.length === "short");
async function renderJobs(make, n, label) {
  if (busy) return; busy = true; document.body.classList.add("busy");
  const lengths = cfg.length === "both" ? ["full", "short"] : [cfg.length]; let made = 0;
  try { for (let i = 0; i < n; i++) for (const L of lengths) {
      applyMode(L === "short"); const job = make(i); if (L === "short") { job.file += "_7s"; job.grade += " · 7 s"; }
      $("#status").textContent = `Recording ${i + 1} of ${n}${lengths.length > 1 ? (L === "short" ? " (7 s cut)" : " (full)") : ""}: ${job.title}. Keep this tab in front.`; await recordJob(job); made++; }
    $("#status").textContent = `Done: ${made} ${label}${made > 1 ? "s" : ""} ready below, each with a caption and a cover image.`; }
  catch (e) { $("#status").textContent = e.message || String(e); }
  previewMode(); busy = false; document.body.classList.remove("busy"); updateCounts(); drawPreview();
}
function renderMany(list) { return renderJobs((i) => { pv = null; select(list[i]); return jobSingle(list[i]); }, list.length, "video"); }
function download(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 1000); }
const outputs = [];
async function saveOutput(o) { download(o.blob, o.name); await new Promise((r) => setTimeout(r, 350)); download(new Blob([o.caption + "\n"], { type: "text/plain" }), o.name.replace(/\.\w+$/, ".txt"));
  if (o.cover) { await new Promise((r) => setTimeout(r, 350)); download(o.cover, o.name.replace(/\.\w+$/, "_cover.png")); } }
function addOutput(job, blob, ext, cover) {
  const o = { blob, name: `${job.file}.${ext}`, caption: job.caption, cover }; outputs.push(o);
  const li = document.createElement("li"); const v = document.createElement("video"); v.src = URL.createObjectURL(blob); v.muted = true; v.playsInline = true; v.loop = true;
  v.addEventListener("mouseenter", () => v.play()); v.addEventListener("mouseleave", () => v.pause());
  const m = document.createElement("div"); const t = document.createElement("strong"); t.textContent = job.title;
  const s = document.createElement("span"); s.textContent = `${job.grade} · ${TRACK_NAME[job.track] || "No music"} · ${(blob.size / 1e6).toFixed(1)} MB · ${ext.toUpperCase()}`;
  const row = document.createElement("p"); row.className = "orow";
  const b = document.createElement("button"); b.textContent = "Download"; b.className = "ghost"; b.title = "Video, caption file and cover image"; b.onclick = () => saveOutput(o);
  const cp = document.createElement("button"); cp.textContent = "Copy caption"; cp.className = "ghost";
  cp.onclick = async () => { try { await navigator.clipboard.writeText(o.caption); cp.textContent = "Copied"; } catch (e) { cp.textContent = "Copy failed"; } setTimeout(() => (cp.textContent = "Copy caption"), 1500); };
  const cb = document.createElement("button"); cb.textContent = "Cover"; cb.className = "ghost"; cb.title = "Cover image for TikTok or an Instagram post"; cb.onclick = () => o.cover && download(o.cover, o.name.replace(/\.\w+$/, "_cover.png"));
  if (cover) v.poster = URL.createObjectURL(cover);
  row.append(b, cp, cb); m.append(t, s, row); li.append(v, m); $("#outs").prepend(li); $("#outwrap").hidden = false;
  $("#fmt").textContent = ext === "mp4" ? "" : "This browser recorded WebM. Instagram needs MP4: use Chrome 126 or later, or Safari.";
}

// ---------- comparisons: pick two, or pair automatically within the same kind of food
function graded() { return items.filter((i) => GRADED(i.res)); }
function checked() { return graded().filter((i) => i.cmp); }
function autoPairs(list) {
  const pairs = [], left = new Set(list), groupBy = (f) => { const g = {}; for (const it of left) (g[f(it)] = g[f(it)] || []).push(it); return Object.values(g); };
  const take = (group) => { group.sort((x, y) => RANK[x.res.outcome] - RANK[y.res.outcome] || x.res.usual_portion_net_carbs_g - y.res.usual_portion_net_carbs_g);
    while (group.length >= 2) { const a = group.shift(), b = group.pop(); pairs.push([a, b]); left.delete(a); left.delete(b); } };
  groupBy((it) => it.res.category).forEach(take);
  groupBy((it) => it.res.occasion + "|" + it.res.target_g).forEach(take);
  return pairs;
}
function comparePairs() {
  const c = checked();
  if (c.length === 2) { if (c[0].res.occasion !== c[1].res.occasion) return { err: "These two use different targets (one is a meal, one a snack). Pick two snacks or two meal foods." }; return { pairs: [c] }; }
  const pairs = autoPairs(c.length > 2 ? c : graded());
  return pairs.length ? { pairs } : { err: "Need two graded products of the same kind (both snacks or both meal foods). Fetch a category, or tick Compare on two cards." };
}
function previewCompare() { const r = comparePairs(); if (r.err) { $("#status").textContent = r.err; return; } stopPlay(); pv = r.pairs[0]; scrubT = 0; drawPreview(); play(); }
function makeCompares() { const r = comparePairs(); if (r.err) { $("#status").textContent = r.err; return; }
  renderJobs((i) => { pv = r.pairs[i]; return jobCompare(r.pairs[i]); }, r.pairs.length, "comparison"); }

// ---------- cards
function select(it) { pv = null; sel = it; document.querySelectorAll(".card").forEach((c) => c.classList.toggle("on", +c.dataset.id === it.id)); stopPlay(); drawPreview(); }
function verdictLine(it) {
  const r = it.res; if (!r) return ["wait", "Waiting for product data"];
  if (GRADED(r)) { const V = R.VERDICT[r.outcome]; return [r.outcome.toLowerCase(), `${V.t1} ${V.t2} · ${Math.round(r.usual_portion_net_carbs_g)} g net carbs vs ${r.target_g} g ${occName(r)} target`]; }
  const map = { UNKNOWN: "Needs data: ", NOT_RATED: "Not rated: ", NOT_FOOD: "Not a food: ", INGREDIENT: "Facts only: ", NO_TARGET: "No target: " };
  return ["ref", (map[r.outcome] || r.outcome + ": ") + r.reasons.join("; ")];
}
function renderCard(it) {
  const c = document.createElement("article"); c.className = "card"; c.dataset.id = it.id;
  c.innerHTML = `<div class="top"><img alt=""><div class="hd"><div class="row"><input class="bc" inputmode="numeric" placeholder="Barcode" aria-label="Barcode"><button class="ghost look">Look up</button></div>
  <div class="row"><input class="q" placeholder="Or find by name" aria-label="Find by name"><button class="ghost find">Find</button></div><ul class="hits"></ul>
  <p class="st"></p><p class="vd"><i></i><span></span></p></div></div>
  <label class="hook">Hook text on the video<span class="hkrow"><input class="hk" maxlength="70"><button class="ghost nh" type="button" title="Pick another hook">New hook</button></span></label>
  <details><summary>Label numbers, per serving</summary><div class="grid"></div></details>
  <div class="two"><label class="hook">Music<select class="mus"></select></label><label class="hook">Scan shot<select class="shot"><option value="barcode">Barcode on the pack</option><option value="front">Front photo</option><option value="label">Nutrition label photo</option><option value="mine">My photo</option></select></label></div>
  <div class="acts"><button class="pv">Preview</button><button class="rd">Make video</button><label class="ghost cmp"><input type="checkbox"> Compare</label><label class="ghost fr">Front photo<input type="file" accept="image/*" hidden></label><button class="ghost rm">Remove</button></div>`;
  if (it.url) $("img", c).src = it.url; const g = $(".grid", c);
  for (const [k, lab, type, span] of FIELDS) {
    const l = document.createElement("label"); l.style.gridColumn = `span ${span}`; l.append(document.createTextNode(lab)); let el;
    if (type === "cat") { el = document.createElement("select"); const o0 = document.createElement("option"); o0.value = ""; o0.textContent = "Choose…"; el.append(o0);
      for (const key of Object.keys(E.CATEGORIES)) { const o = document.createElement("option"); o.value = key; o.textContent = CAT_LABEL(key); el.append(o); } }
    else if (type === "unit") { el = document.createElement("select"); ["g", "ml"].forEach((u) => { const o = document.createElement("option"); o.value = u; o.textContent = u; el.append(o); }); }
    else if (type === "area") el = document.createElement("textarea"); else { el = document.createElement("input"); if (type === "num") { el.inputMode = "decimal"; } }
    el.dataset.k = k; el.addEventListener("input", () => { it.f[k] = el.value; evaluate(it); refreshCard(it); if (sel === it) drawPreview(); }); l.append(el); g.append(l);
  }
  c.addEventListener("click", (e) => { if (!e.target.closest("button,input,select,textarea,summary,label")) select(it); });
  $(".pv", c).onclick = () => { select(it); scrubT = 0; play(); };
  $(".rd", c).onclick = () => renderMany([it]);
  $(".rm", c).onclick = () => { items.splice(items.indexOf(it), 1); c.remove(); if (sel === it) { sel = items[0] || null; if (sel) select(sel); else drawPreview(); } updateCounts(); };
  $(".look", c).onclick = () => { const v = $(".bc", c).value.replace(/\D/g, ""); if (v.length >= 8) { it.barcode = v; it.bbox = null; fetchProduct(it); } };
  $(".find", c).onclick = async () => { const q = $(".q", c).value.trim(); if (!q) return; const ul = $(".hits", c); ul.textContent = "Searching…"; const hits = await searchByName(q); ul.textContent = hits.length ? "" : "No US products found.";
    hits.forEach((h) => { const li = document.createElement("li"); const b = document.createElement("button"); b.className = "ghost"; b.textContent = `${h.product_name}${h.brands ? " · " + h.brands.split(",")[0] : ""}`;
      b.onclick = () => { ul.textContent = ""; it.barcode = h.code; it.bbox = null; fetchProduct(it); }; li.append(b); ul.append(li); }); };
  { const ms = $(".mus", c); for (const [v, l] of [["auto", "Studio setting"]].concat(SopivaMusic.STYLES)) { const o = document.createElement("option"); o.value = v; o.textContent = l; ms.append(o); }
    ms.addEventListener("change", (e) => { it.music = e.target.value; stopPlay(); refreshCard(it); }); }
  $(".shot", c).addEventListener("change", (e) => { it.shot = e.target.value; refreshCard(it); if (sel === it) drawPreview(); });
  $(".nh", c).onclick = () => { it.hookEdited = false; it._hook = null; evaluate(it); refreshCard(it); if (sel === it) drawPreview(); };
  $(".cmp input", c).addEventListener("change", (e) => { it.cmp = e.target.checked; updateCounts(); });
  $(".hk", c).addEventListener("input", (e) => { it.hook = e.target.value; it.hookEdited = true; if (sel === it) drawPreview(); });
  $(".fr input", c).addEventListener("change", async (e) => { const file = e.target.files[0]; if (!file) return; try { it.photos.front = await loadImage(file); it.frontOFF = false; if (sel === it) drawPreview(); } catch (er) { it.status = er.message; refreshCard(it); } });
  $("#cards").append(c); refreshCard(it, true);
}
function refreshCard(it, fields) {
  const c = document.querySelector(`.card[data-id="${it.id}"]`); if (!c) return;
  $(".st", c).textContent = it.status; if (document.activeElement !== $(".bc", c)) $(".bc", c).value = it.barcode;
  if (document.activeElement !== $(".hk", c)) $(".hk", c).value = it.hook;
  const sh = $(".shot", c), have = { barcode: !!eanModules(it.barcode), front: !!it.photos.front, label: !!it.photos.label, mine: !!it.photos.mine };
  [...sh.options].forEach((o) => { o.disabled = !have[o.value]; o.textContent = o.textContent.replace(/ \(none\)$/, "") + (have[o.value] ? "" : " (none)"); });
  if (!have[it.shot]) it.shot = ["mine", "barcode", "front", "label"].find((k) => have[k]) || it.shot; sh.value = it.shot;
  if (!$("img", c).getAttribute("src") && it.url) $("img", c).src = it.url;
  const ms = $(".mus", c); ms.value = it.music || "auto"; ms.options[0].textContent = "Studio setting: " + TRACK_NAME[trackFor(it)];
  const [cls, txt] = verdictLine(it); $(".vd", c).className = "vd " + cls; $(".vd span", c).textContent = txt;
  $(".rd", c).disabled = !GRADED(it.res); $(".pv", c).disabled = !GRADED(it.res);
  if (fields) c.querySelectorAll("[data-k]").forEach((el) => { el.value = it.f[el.dataset.k] ?? ""; });
  updateCounts();
}
function updateCounts() { const n = items.filter((i) => GRADED(i.res)).length;
  { const c = items.filter((i) => GRADED(i.res) && i.cmp).length, cb = $("#cmp"); if (cb) { cb.textContent = c === 2 ? "Compare the 2 ticked" : c > 2 ? `Pair ${c} ticked` : "Make comparisons"; cb.disabled = n < 2 || busy; $("#cmpPrev").disabled = n < 2; } } $("#all").textContent = n ? `Make all ${n} videos` : "Make all videos"; $("#all").disabled = !n || busy; $("#empty").hidden = items.length > 0; }

// ---------- wiring
const dz = $("#drop"), fi = $("#files");
fi.addEventListener("change", () => { addFiles([...fi.files]); fi.value = ""; });
["dragenter", "dragover"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add("over"); }));
["dragleave", "drop"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove("over"); }));
dz.addEventListener("drop", (e) => addFiles([...e.dataTransfer.files]));
$("#play").onclick = play;
R.setMode({ guess: cfg.guess, short: cfg.length === "short" }); $("#scrub").max = R.DURATION; $("#scrub").addEventListener("input", (e) => { stopPlay(); scrubT = +e.target.value; drawPreview(); });
$("#png").onclick = () => { if (!sel || !GRADED(sel.res)) return; cv.toBlob((b) => download(b, `sopiva_${(sel.f.name || "frame").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}_${scrubT.toFixed(1)}s.png`), "image/png"); };
$("#all").onclick = () => renderMany(items.filter((i) => GRADED(i.res)));
$("#cmp").onclick = makeCompares; $("#cmpPrev").onclick = previewCompare;
$("#dlall").onclick = async () => { for (const o of outputs) { await saveOutput(o); await new Promise((r) => setTimeout(r, 450)); } };
for (const [v, l] of [["random", "Random, different per video"]].concat(SopivaMusic.STYLES)) { const o = document.createElement("option"); o.value = v; o.textContent = l; $("#music").append(o); }
for (const [v, l] of RCATS) { const o = document.createElement("option"); o.value = v; o.textContent = l; $("#rcat").append(o); }
for (let k = 5; k <= 10; k++) { const o = document.createElement("option"); o.value = k; o.textContent = k + " products"; $("#count").append(o); }
const bind = (id, key, cast = (v) => v) => { const el = $(id); if (el.type === "checkbox") el.checked = !!cfg[key]; else el.value = cfg[key];
  el.addEventListener(el.type === "checkbox" ? "change" : "input", () => { cfg[key] = el.type === "checkbox" ? el.checked : cast(el.value); saveCfg(); if (key === "guess" || key === "length") { previewMode(); stopPlay(); } items.forEach((it) => { if (it.res) { evaluate(it); refreshCard(it); } }); drawPreview(); }); };
bind("#tMeal", "meal", Number); bind("#tSnack", "snack", Number); bind("#mealName", "mealName"); bind("#profile", "profile"); bind("#art", "art"); bind("#sound", "sound"); bind("#brand", "brand"); bind("#music", "music"); bind("#mvol", "musicVol", Number); bind("#count", "count", Number); bind("#rcat", "rcat"); bind("#proxy", "proxy"); bind("#guess", "guess"); bind("#length", "length"); bind("#safe", "safe");
$("#rand").onclick = fetchRandom;
const mp4 = pickMime(true); $("#fmt").textContent = !window.MediaRecorder ? "This browser can't record video. Use Chrome or Safari." : mp4.includes("mp4") ? "" : "This browser records WebM only. Instagram needs MP4: use Chrome 126 or later, or Safari.";
Promise.all([document.fonts.load('600 150px Outfit', '\u0131'), document.fonts.load('800 30px Outfit'), document.fonts.load('700 20px Outfit')]).catch(() => {}).then(() => document.fonts.ready).then(() => drawPreview());
// sample product so the tool opens mid-use (made-up numbers, marked on the card)
function demoImage() {
  const c = document.createElement("canvas"); c.width = 1200; c.height = 1600; const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 0, 1600); g.addColorStop(0, "#D8CBB4"); g.addColorStop(1, "#A99173"); x.fillStyle = g; x.fillRect(0, 0, 1200, 1600);
  x.save(); x.translate(600, 820); x.rotate(-0.06); x.shadowColor = "rgba(0,0,0,.35)"; x.shadowBlur = 60; x.shadowOffsetY = 30;
  x.fillStyle = "#E9B44C"; x.beginPath(); x.roundRect(-430, -620, 860, 1240, 30); x.fill(); x.shadowColor = "transparent";
  x.fillStyle = "#7A4A12"; x.font = "800 120px Outfit, system-ui"; x.textAlign = "center"; x.fillText("OAT", 0, -390); x.fillText("CRUNCH", 0, -260);
  x.fillStyle = "rgba(255,255,255,.55)"; x.beginPath(); x.arc(0, -40, 150, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#FFFFFF"; x.fillRect(-250, 170, 500, 300); let px = -220, i = 0; x.fillStyle = "#111";
  while (px < 210) { const w = [4, 4, 8, 12][(i * 7 + 3) % 4]; if (i % 2 === 0) x.fillRect(px, 190, w, 220); px += w + [4, 6, 4, 8][(i * 5) % 4]; i++; }
  x.font = "600 34px system-ui"; x.fillText("0 00000 00000 0", 0, 455); x.restore();
  return c;
}
const demoImg = demoImage();
const demo = { id: ++uid, url: demoImg.toDataURL("image/jpeg", 0.8), photos: { mine: demoImg, front: null, label: null }, shot: "mine", bbox: { x: 0.34, y: 0.6, w: 0.36, h: 0.16 }, barcode: "000000000000", status: "Sample product with made-up numbers. Add your photos to replace it.", started: true, hook: "", hookEdited: false,
  f: Object.assign(blankFields(), { name: "Honey Oat Granola", brand: "Sample", cat: "breakfast_cereal", servingText: "1/2 cup (50 g)", size: "50", unit: "g", pack: "340", packUnit: "g", kcal: "230", carbs: "38", fiber: "4", sugars: "12", added: "10", protein: "5", fat: "7", sat: "1", sodium: "95", ingredients: "Whole grain oats, honey, cane sugar, almonds, canola oil, salt", date: "2026-11-27" }) };
evaluate(demo); items.push(demo); renderCard(demo); select(demo);
window.__sopiva = { items, jobSingle, jobCompare, autoPairs, recordJob, previewCompare, R, buildStory, record, select, drawPreview, decode, barcodeShot, scanShot, fetchRandom, cfg, trackFor, setT: (t) => { scrubT = t; drawPreview(); } };
}
