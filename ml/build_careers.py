"""Build the occupation table the career model learns from, using the real O*NET database.

O*NET (onetcenter.org, US Department of Labor) describes about 900 occupations with measured interest, knowledge and
work-style profiles. This script turns release 31.0 into one row per occupation with the 21 features a student can
express through the quiz, plus the career field and the usual level of education.

    python ml/build_careers.py                      # downloads the O*NET text bundle (13 MB) if needed
    python ml/build_careers.py path/to/db_31_0_text.zip

Output: ml/data/occupations.csv

O*NET data is licensed CC BY 4.0. See the attribution in the README and on the About page.
"""

from __future__ import annotations

import csv
import io
import sys
import urllib.request
import zipfile
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).parent
OUT = ROOT / "data" / "occupations.csv"
CACHE = ROOT / "data" / "cache"
URL = "https://www.onetcenter.org/dl_files/database/db_31_0_text.zip"
PREFIX = "db_31_0_text/"

# Holland-style career interest types (O*NET "Career Interest Types", scale OI, 1 to 7)
INTERESTS = ["realistic", "investigative", "artistic", "social", "enterprising", "conventional"]

# School-subject style knowledge areas: name -> the O*NET knowledge elements averaged into it (scale IM, 1 to 5)
SUBJECTS = {
    "maths": ["Mathematics"],
    "physical_science": ["Physics", "Chemistry"],
    "life_science": ["Biology"],
    "computing": ["Computers and Electronics"],
    "engineering": ["Engineering and Technology", "Mechanical"],
    "language": ["English Language", "Communications and Media"],
    "people": ["Psychology", "Sociology and Anthropology", "Therapy and Counseling", "Education and Training"],
    "business": ["Economics and Accounting", "Sales and Marketing", "Administration and Management"],
    "arts": ["Design", "Fine Arts"],
    "law_public": ["Law and Government", "Public Safety and Security"],
    "health": ["Medicine and Dentistry"],
}

# How a person likes to work (O*NET "Work Styles", scale WI)
STYLES = {
    "innovation": ["Innovation"],
    "leadership": ["Leadership Orientation"],
    "teamwork": ["Cooperation", "Social Orientation"],
    "detail": ["Attention to Detail"],
}

FEATURES = INTERESTS + list(SUBJECTS) + list(STYLES)  # 6 + 11 + 4 = 21


def career_field(code: str) -> str | None:
    """Map an O*NET-SOC code to one of ten career fields students recognise. None = leave the occupation out."""
    soc, major = code[:7], code[:2]
    agri = {"11-9013", "19-1011", "19-1012", "19-1013", "19-1031", "19-1032", "19-2041", "19-2043", "19-4091", "19-4093"}
    if major == "45" or soc in agri:
        return "agri"
    if major == "15" or soc == "11-3021":
        return "tech"
    if soc.startswith(("17-1", "17-2")):
        return "eng"
    if soc.startswith("17-3") or major in ("47", "49", "51", "53"):
        return "trades"
    if soc.startswith(("19-1", "19-2", "19-4")):
        return "sci"
    if soc.startswith("19-3") or major in ("21", "25") or soc in ("11-9031", "11-9032", "11-9033", "11-9151"):
        return "edu"
    if major in ("29", "31"):
        return "health"
    if major == "27":
        return "creative"
    if major in ("23", "33", "55") or soc == "11-1031":
        return "law"
    if major in ("11", "13", "41", "43"):
        return "biz"
    return None


def open_zip(arg: str | None) -> zipfile.ZipFile:
    if arg:
        return zipfile.ZipFile(arg)
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / "db_31_0_text.zip"
    if not path.exists():
        print("downloading O*NET 31.0 ...")
        urllib.request.urlretrieve(URL, path)
    return zipfile.ZipFile(path)


def table(z: zipfile.ZipFile, name: str) -> pd.DataFrame:
    with z.open(PREFIX + name) as f:
        return pd.read_csv(io.TextIOWrapper(f, encoding="utf-8"), sep="\t", quoting=csv.QUOTE_NONE, dtype=str)


def pivot(df: pd.DataFrame, scale: str, names: list[str]) -> pd.DataFrame:
    sub = df[(df["Scale ID"] == scale) & (df["Element Name"].isin(names))].copy()
    sub["v"] = sub["Data Value"].astype(float)
    return sub.pivot_table(index="O*NET-SOC Code", columns="Element Name", values="v", aggfunc="mean")


def first_sentence(text: str, limit: int = 170) -> str:
    text = " ".join(text.split())
    cut = text.find(". ")
    s = text if cut == -1 or cut > limit else text[: cut + 1]
    return s if len(s) <= limit else s[: limit - 1].rsplit(" ", 1)[0] + "…"


def main() -> None:
    z = open_zip(sys.argv[1] if len(sys.argv) > 1 else None)
    occ = table(z, "Occupation Data.txt").rename(columns={"O*NET-SOC Code": "code", "Title": "title", "Description": "description"})
    zones = table(z, "Job Zones.txt").rename(columns={"O*NET-SOC Code": "code", "Job Zone": "job_zone"})[["code", "job_zone"]]

    interest = pivot(table(z, "Career Interest Types.txt"), "OI", [n.capitalize() for n in INTERESTS])
    interest.columns = [c.lower() for c in interest.columns]

    know_df = table(z, "Knowledge.txt")
    subjects = pd.DataFrame({k: pivot(know_df, "IM", v).mean(axis=1) for k, v in SUBJECTS.items()})

    style_df = table(z, "Work Styles.txt")
    styles = pd.DataFrame({k: pivot(style_df, "WI", v).mean(axis=1) for k, v in STYLES.items()})

    feat = interest.join(subjects, how="inner").join(styles, how="inner")
    df = occ.set_index("code").join(feat, how="inner").join(zones.set_index("code"), how="inner").reset_index()
    df["job_zone"] = df["job_zone"].astype(int)
    df["field"] = df["code"].map(career_field)

    before = len(df)
    df = df[(df["job_zone"] >= 3) & df["field"].notna()].dropna(subset=FEATURES).copy()
    df["description"] = df["description"].map(first_sentence)
    df = df[["code", "title", "description", "field", "job_zone"] + FEATURES].sort_values(["field", "title"])
    df.to_csv(OUT, index=False, float_format="%.4f")

    print(f"{before} occupations with complete data -> {len(df)} kept (job zone 3+ and a recognised field)")
    print(df["field"].value_counts().to_string())
    print(f"features: {len(FEATURES)} ->", ", ".join(FEATURES))
    print("wrote", OUT)
    print("ranges:", {c: (round(float(df[c].min()), 2), round(float(df[c].max()), 2)) for c in ("realistic", "maths", "innovation")})


if __name__ == "__main__":
    main()
