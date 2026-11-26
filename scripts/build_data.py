"""Fetch NYC 311 request counts for a period from NYC Open Data (Socrata) and write compact JSON for the app.

Aggregation happens server-side, so no individual request records are downloaded.
Usage: python3 scripts/build_data.py --start 2024-01-01 --end 2024-02-01 --out public/data.json
"""
import argparse, json, urllib.parse, urllib.request
from collections import defaultdict

API = "https://data.cityofnewyork.us/resource/erm2-nwe9.json"

def query(params):
    with urllib.request.urlopen(API + "?" + urllib.parse.urlencode(params), timeout=120) as r:
        return json.load(r)

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--start", default="2024-01-01"); p.add_argument("--end", default="2024-02-01")
    p.add_argument("--out", default="public/data.json"); a = p.parse_args()
    where = f"created_date >= '{a.start}T00:00:00' AND created_date < '{a.end}T00:00:00'"
    daily = query({"$select": "date_trunc_ymd(created_date) as day, borough, complaint_type, count(*) as n",
                   "$where": where, "$group": "day, borough, complaint_type", "$limit": 200000})
    hourly = query({"$select": "date_extract_hh(created_date) as hour, borough, count(*) as n",
                    "$where": where, "$group": "hour, borough", "$limit": 5000})
    total = int(query({"$select": "count(*) as n", "$where": where})[0]["n"])

    norm = lambda b: (b or "Unspecified").title() if b and b != "Unspecified" else "Unspecified"
    by_type = defaultdict(int)
    for r in daily: by_type[r.get("complaint_type") or "Unknown"] += int(r["n"])
    types = sorted(by_type, key=lambda t: (-by_type[t], t))
    days = sorted({r["day"][:10] for r in daily})
    boroughs = sorted({norm(r.get("borough")) for r in daily}, key=lambda b: (b == "Unspecified", b))
    ti, di, bi = ({v: i for i, v in enumerate(x)} for x in (types, days, boroughs))
    rows = [[di[r["day"][:10]], bi[norm(r.get("borough"))], ti[r.get("complaint_type") or "Unknown"], int(r["n"])] for r in daily]
    hours = [[bi[norm(r.get("borough"))], int(r["hour"]), int(r["n"])] for r in hourly]
    assert sum(r[3] for r in rows) == total == sum(h[2] for h in hours), "aggregates do not reconcile with the API total"
    out = {"meta": {"source": "NYC Open Data, 311 Service Requests (erm2-nwe9)", "start": a.start, "end": a.end, "total": total},
           "days": days, "boroughs": boroughs, "types": types, "daily": sorted(rows), "hourly": sorted(hours)}
    with open(a.out, "w") as f: json.dump(out, f, separators=(",", ":"))
    print(f"{total:,} requests, {len(types)} complaint types, {len(rows):,} day/borough/type rows -> {a.out}")

if __name__ == "__main__":
    main()
