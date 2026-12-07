"""Export verified v1.1.0 immunization data into compact static JSON for the Next.js Vercel app.

Reads outputs produced by `python -m src.pipeline.run --stage all` in the Python repo
and writes CDN-friendly static JSON into `public/data/`:
  - public/data/meta.json         (entities, antigens, annotations, attainment, metadata)
  - public/data/series/<ID>.json  (per-entity 9-antigen time series with explicit obs_status)
  - public/data/matrix/<ANT>.json (per-antigen 195-country x 46-year matrix with 1-char status codes)
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import pandas as pd
import yaml

STATUS_SHORT = {
    "observed": "o",
    "not_started": "n",
    "never_reported": "r",
    "gap": "g",
    "trailing": "t",
}


def export_static_json(source_repo: Path, out_dir: Path) -> None:
    sys.path.insert(0, str(source_repo))
    from src.core.config import (
        ANTIGEN_ORDER,
        BASELINE_YEAR,
        CORE_ANTIGENS,
        ENTITY_TYPE_DISPLAY_ORDER,
        ENTITY_TYPE_LABELS,
        EXPECTED_TOTAL_COUNTRIES,
        METHOD_NOTE,
        OWID_LAST_UPDATED,
        PRIMARY_TARGET_THRESHOLD,
        SNAPSHOT_DATE,
        SOURCE_CITATION,
        THRESHOLDS,
        WHO_REGIONS,
        WORLD_ENTITY_ID,
        YEAR_MAX,
        YEAR_MIN,
    )

    processed = source_repo / "data" / "processed"
    std_df = pd.read_csv(processed / "standardized_vaccination_coverage.csv")
    ent_df = pd.read_csv(processed / "entity_dim.csv")
    ant_df = pd.read_csv(processed / "antigen_dim.csv")
    att_df = pd.read_parquet(processed / "derived" / "attainment.parquet")
    annotations = yaml.safe_load(
        (source_repo / "src" / "core" / "annotations.yaml").read_text(encoding="utf-8")
    )

    out_dir.mkdir(parents=True, exist_ok=True)
    series_dir = out_dir / "series"
    matrix_dir = out_dir / "matrix"
    series_dir.mkdir(parents=True, exist_ok=True)
    matrix_dir.mkdir(parents=True, exist_ok=True)

    # 1. meta.json
    rank_map = {t: i for i, t in enumerate(ENTITY_TYPE_DISPLAY_ORDER)}
    ent_df["_rank"] = ent_df["entity_type"].map(rank_map).fillna(99)
    ent_df = ent_df.sort_values(["_rank", "entity_name"])

    entities_list = [
        {
            "id": str(r.entity_id),
            "name": str(r.entity_name),
            "type": str(r.entity_type),
            "typeLabel": ENTITY_TYPE_LABELS.get(str(r.entity_type), str(r.entity_type)),
            "whoRegion": None if pd.isna(r.who_region) else str(r.who_region),
        }
        for r in ent_df.itertuples(index=False)
    ]

    antigens_list = [
        {
            "code": str(r.antigen_code),
            "label": str(r.antigen_label),
            "dose": str(r.dose),
            "isCore": bool(r.is_core),
            "seriesStart": int(r.series_start) if pd.notna(r.series_start) else YEAR_MIN,
            "seriesEnd": int(r.series_end) if pd.notna(r.series_end) else YEAR_MAX,
        }
        for r in ant_df.sort_values("display_order").itertuples(index=False)
    ]

    attainment_map: dict[str, dict[str, dict[str, list]]] = {}
    for r in att_df.itertuples(index=False):
        a = str(r.antigen_code)
        y = str(int(r.year))
        t = str(int(r.threshold))
        attainment_map.setdefault(a, {}).setdefault(y, {})[t] = [
            int(r.n_at_or_above),
            int(r.n_observed),
            1 if bool(r.partial_reporting) else 0,
        ]

    meta = {
        "snapshotDate": SNAPSHOT_DATE,
        "owidLastUpdated": OWID_LAST_UPDATED,
        "citation": SOURCE_CITATION,
        "methodNote": METHOD_NOTE,
        "yearMin": YEAR_MIN,
        "yearMax": YEAR_MAX,
        "baselineYear": BASELINE_YEAR,
        "worldEntityId": WORLD_ENTITY_ID,
        "totalCountries": EXPECTED_TOTAL_COUNTRIES,
        "primaryTarget": PRIMARY_TARGET_THRESHOLD,
        "thresholds": list(THRESHOLDS),
        "coreAntigens": list(CORE_ANTIGENS),
        "antigenOrder": list(ANTIGEN_ORDER),
        "whoRegions": list(WHO_REGIONS),
        "entities": entities_list,
        "antigens": antigens_list,
        "annotations": annotations,
        "attainment": attainment_map,
    }
    (out_dir / "meta.json").write_text(
        json.dumps(meta, separators=(",", ":"), ensure_ascii=False), encoding="utf-8"
    )

    # 2. Per-entity series JSON (public/data/series/<entity_id>.json)
    ent_meta_by_id = {e["id"]: e for e in entities_list}
    for eid, grp in std_df.groupby("entity_id", sort=True):
        eid_str = str(eid)
        em = ent_meta_by_id[eid_str]
        ant_payload: dict[str, dict] = {}
        for code in ANTIGEN_ORDER:
            sub = grp.loc[grp["antigen_code"] == code].sort_values("year")
            if sub.empty:
                continue
            f_vals = sub["first_obs_year"].dropna()
            l_vals = sub["last_obs_year"].dropna()
            statuses = [STATUS_SHORT[str(s)] for s in sub["obs_status"].tolist()]
            values = [
                None if pd.isna(v) else (int(v) if float(v).is_integer() else round(float(v), 4))
                for v in sub["coverage_pct"].tolist()
            ]
            ant_payload[code] = {
                "firstObs": int(f_vals.iloc[0]) if not f_vals.empty else None,
                "lastObs": int(l_vals.iloc[0]) if not l_vals.empty else None,
                "neverReported": all(s == "r" for s in statuses),
                "years": [int(y) for y in sub["year"].tolist()],
                "values": values,
                "statuses": "".join(statuses),
            }
        payload = {
            "id": eid_str,
            "name": em["name"],
            "type": em["type"],
            "whoRegion": em["whoRegion"],
            "series": ant_payload,
        }
        (series_dir / f"{eid_str}.json").write_text(
            json.dumps(payload, separators=(",", ":"), ensure_ascii=False), encoding="utf-8"
        )

    # 3. Per-antigen country matrix JSON (public/data/matrix/<antigen_code>.json)
    all_years = list(range(YEAR_MIN, YEAR_MAX + 1))
    year_idx = {y: i for i, y in enumerate(all_years)}
    countries_only = std_df.loc[std_df["entity_type"] == "country"]

    for code in ANTIGEN_ORDER:
        sub = countries_only.loc[countries_only["antigen_code"] == code]
        rows_out = []
        for eid, grp in sub.groupby("entity_id", sort=True):
            eid_str = str(eid)
            em = ent_meta_by_id[eid_str]
            vals: list[float | int | None] = [None] * len(all_years)
            stats: list[str] = ["n"] * len(all_years)
            for r in grp.itertuples(index=False):
                idx = year_idx[int(r.year)]
                v = r.coverage_pct
                vals[idx] = None if pd.isna(v) else (int(v) if float(v).is_integer() else round(float(v), 4))
                stats[idx] = STATUS_SHORT[str(r.obs_status)]
            never_rep = all(s == "r" for s in [STATUS_SHORT[str(s)] for s in grp["obs_status"].tolist()])
            if never_rep:
                stats = ["r"] * len(all_years)
            rows_out.append(
                {
                    "id": eid_str,
                    "name": em["name"],
                    "whoRegion": em["whoRegion"],
                    "neverReported": never_rep,
                    "values": vals,
                    "statuses": "".join(stats),
                }
            )
        mat_payload = {
            "antigen": code,
            "years": all_years,
            "countries": rows_out,
        }
        (matrix_dir / f"{code}.json").write_text(
            json.dumps(mat_payload, separators=(",", ":"), ensure_ascii=False), encoding="utf-8"
        )

    print(
        f"Exported meta.json, {len(entities_list)} series files, and {len(ANTIGEN_ORDER)} matrix files to {out_dir}"
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--source",
        type=Path,
        default=Path("/home/antigravity/znuluf/v-isualization"),
        help="Path to the Python data pipeline repository",
    )
    parser.add_argument(
        "--out",
        type=Path,
        default=Path(__file__).resolve().parents[1] / "public" / "data",
        help="Output public/data directory",
    )
    args = parser.parse_args()
    export_static_json(args.source, args.out)
