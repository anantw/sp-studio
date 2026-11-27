"""Builds pool.json: US products with complete nutrition, for the studio's random fetch.
Runs daily on GitHub Actions and adds to the existing pool, so it grows over a few runs.
Polite to Open Food Facts: one search every 15 seconds (their limit is 10 a minute), long back-off on 503
(their global limit), a named User-Agent, only the fields the studio uses, and a time budget so a run
always saves what it collected."""
import json, os, random, sys, time, urllib.parse, urllib.request

UA = "SopivaVideoStudio/1.1 (github.com/anantw/sp-studio)"
CATS = ["breakfast-cereals", "salty-snacks", "crackers", "biscuits", "cereal-bars", "yogurts", "chocolates", "ice-creams", "breads",
        "sodas", "fruit-juices", "iced-teas", "nut-butters", "frozen-foods", "pastas", "candies", "granolas", "popcorn", "chips-and-fries", "plant-based-milks"]
PAGES, SIZE, PAUSE, BUDGET, CAP, PER_CAT = 3, 100, 15.0, 22 * 60, 6000, 400
START = time.time()
FIELDS = ("code,product_name,product_name_en,brands,categories_tags,serving_size,serving_quantity,serving_quantity_unit,nutriments,"
          "ingredients_text,ingredients_text_en,product_quantity,product_quantity_unit,quantity,last_modified_t,product_type,image_front_url,image_nutrition_url")
KEEP = ["energy-kcal", "energy", "carbohydrates", "fiber", "sugars", "added-sugars", "proteins", "fat", "saturated-fat", "sodium", "salt"]

def left():
    return BUDGET - (time.time() - START)

def get(url, tries=3):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=45) as r:
                return json.load(r)
        except Exception as e:
            wait = 45 * (k + 1)
            print("  retry", k + 1, e, flush=True)
            if left() < wait + 60: return None
            time.sleep(wait)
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

old = []
if os.path.exists("pool.json"):
    try: old = json.load(open("pool.json")).get("products", [])
    except Exception: old = []
pool, seen = [], set()
count = {}
for p in old:
    if p.get("code") not in seen: seen.add(p["code"]); pool.append(p); count[p.get("_cat")] = count.get(p.get("_cat"), 0) + 1
print("existing pool:", len(pool), flush=True)
cats = sorted(CATS, key=lambda c: count.get(c, 0))   # thinnest categories first
for cat in cats:
    if left() < 90: print("time budget reached"); break
    start_page = 1 + count.get(cat, 0) // SIZE      # next unseen page for this category
    for page in range(start_page, min(start_page + PAGES, 1 + PER_CAT // SIZE + 1)):
        if left() < 90: break
        q = urllib.parse.urlencode({"countries_tags_en": "united-states", "categories_tags_en": cat, "states_tags": "en:nutrition-facts-completed,en:front-photo-selected",
                                    "sort_by": "unique_scans_n", "page_size": SIZE, "page": page, "fields": FIELDS})
        j = get("https://world.openfoodfacts.org/api/v2/search?" + q)
        got = 0
        for p in (j or {}).get("products", []):
            if usable(p) and p["code"] not in seen:
                seen.add(p["code"]); pool.append(slim(p, cat)); got += 1; count[cat] = count.get(cat, 0) + 1
        print(f"{cat} p{page}: +{got} (total {len(pool)})", flush=True)
        time.sleep(PAUSE + random.random() * 5)
        if not j: break                                    # busy: move on to the next category
        if len(j.get("products", [])) < SIZE: break

if len(pool) <= len(old) and old:
    print("Nothing new this run; pool unchanged"); sys.exit(0)
if len(pool) < 50:
    print("Too few products; not writing pool.json"); sys.exit(0)
pool = pool[-CAP:]
out = {"built": time.strftime("%Y-%m-%d"), "count": len(pool), "products": pool}
with open("pool.json", "w") as f:
    json.dump(out, f, separators=(",", ":"))
print("wrote pool.json", len(pool))
