"""Builds pool.json: a few thousand US products with complete nutrition, for the studio's random fetch.
Runs weekly on GitHub Actions. Polite to Open Food Facts: one search request every 7 seconds
(their limit is 10 a minute), a named User-Agent, and only the fields the studio uses."""
import json, sys, time, urllib.parse, urllib.request

UA = "SopivaVideoStudio/1.1 (github.com/anantw/sp-studio)"
CATS = ["breakfast-cereals", "salty-snacks", "crackers", "biscuits", "cereal-bars", "yogurts", "chocolates", "ice-creams", "breads",
        "sodas", "fruit-juices", "iced-teas", "nut-butters", "frozen-foods", "pastas", "candies", "granolas", "popcorn", "chips-and-fries", "plant-based-milks"]
PAGES, SIZE, PAUSE = 2, 100, 7.0
FIELDS = ("code,product_name,product_name_en,brands,categories_tags,serving_size,serving_quantity,serving_quantity_unit,nutriments,"
          "ingredients_text,ingredients_text_en,product_quantity,product_quantity_unit,quantity,last_modified_t,product_type,image_front_url,image_nutrition_url")
KEEP = ["energy-kcal", "energy", "carbohydrates", "fiber", "sugars", "added-sugars", "proteins", "fat", "saturated-fat", "sodium", "salt"]

def get(url, tries=4):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.load(r)
        except Exception as e:
            print("  retry", k + 1, e, flush=True); time.sleep(20 * (k + 1))
    return None

def slim(p, cat):
    n = p.get("nutriments") or {}
    p["nutriments"] = {f"{k}_{s}": n[f"{k}_{s}"] for k in KEEP for s in ("serving", "100g") if f"{k}_{s}" in n}
    for k in ("ingredients_text", "ingredients_text_en"):
        if p.get(k): p[k] = p[k][:700]
    p["categories_tags"] = (p.get("categories_tags") or [])[-12:]
    p["_cat"] = cat
    return p

def usable(p):
    n = p.get("nutriments") or {}
    has_serv = (p.get("serving_quantity") or 0) and float(p.get("serving_quantity") or 0) > 0
    carbs = ("carbohydrates_serving" in n) or (has_serv and "carbohydrates_100g" in n)
    return p.get("code") and (p.get("product_name_en") or p.get("product_name")) and carbs and (p.get("ingredients_text_en") or p.get("ingredients_text")) and p.get("image_front_url")

pool, seen = [], set()
for cat in CATS:
    for page in range(1, PAGES + 1):
        q = urllib.parse.urlencode({"countries_tags_en": "united-states", "categories_tags_en": cat, "states_tags": "en:nutrition-facts-completed,en:front-photo-selected",
                                    "sort_by": "unique_scans_n", "page_size": SIZE, "page": page, "fields": FIELDS})
        j = get("https://world.openfoodfacts.org/api/v2/search?" + q)
        got = 0
        for p in (j or {}).get("products", []):
            if usable(p) and p["code"] not in seen:
                seen.add(p["code"]); pool.append(slim(p, cat)); got += 1
        print(f"{cat} p{page}: +{got} (total {len(pool)})", flush=True)
        time.sleep(PAUSE)
        if not j or len((j or {}).get("products", [])) < SIZE: break

if len(pool) < 200:
    print("Too few products, keeping the previous pool.json"); sys.exit(1)
out = {"built": time.strftime("%Y-%m-%d"), "count": len(pool), "products": pool}
with open("pool.json", "w") as f:
    json.dump(out, f, separators=(",", ":"))
print("wrote pool.json", len(pool))
