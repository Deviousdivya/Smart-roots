"""Train and export the Smartroots career-field model.

Data: 532 real occupations from O*NET (see build_careers.py), each with 21 measured features and a career field.

A student is not an occupation, so training examples are *simulated students* sampled around real occupation profiles:
students rate themselves less extremely than an occupation profile is, and they answer with some noise. Every example
is a quiz-style rating between 1 and 5 in half steps (the same shape the app produces from the answers).

The honest test: the model is evaluated on students simulated around occupations it has NEVER seen (the split is by
occupation, not by student), so the score says how well it places a new kind of career, not how well it memorised.

    python ml/build_careers.py
    python ml/train.py
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score, log_loss
from sklearn.neural_network import MLPClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from build_careers import FEATURES

ROOT = Path(__file__).parent
DATA = ROOT / "data" / "occupations.csv"
OUT_MODEL = ROOT.parent / "src" / "ml" / "careerModel.json"
OUT_CAREERS = ROOT.parent / "src" / "ml" / "careers.json"
OUT_REPORT = ROOT / "reports" / "metrics.json"
OUT_FIXTURES = ROOT / "reports" / "parity_fixtures.json"

FIELDS = ["tech", "eng", "sci", "health", "biz", "creative", "edu", "law", "trades", "agri"]
SEED = 11
CENTER, SPREAD = 3.0, 1.05  # rating = CENTER + SPREAD * z  (the app converts answers back with the inverse)
PER_FIELD_TRAIN, PER_FIELD_TEST = 3000, 800
# The 21 features come in three groups (interests, school strengths, work style). People differ in how generously they rate
# themselves, so each group is centred per person: the model and the career matching both work on RELATIVE strengths.
GROUPS = [(0, 6), (6, 17), (17, 21)]


def ipsatize(r: np.ndarray) -> np.ndarray:
    out = np.array(r, dtype=float, copy=True)
    for a, b in GROUPS:
        out[:, a:b] = r[:, a:b] - r[:, a:b].mean(axis=1, keepdims=True) + CENTER
    return out


def centre_z(z: np.ndarray) -> np.ndarray:
    out = np.array(z, dtype=float, copy=True)
    for a, b in GROUPS:
        out[:, a:b] = z[:, a:b] - z[:, a:b].mean(axis=1, keepdims=True)
    return out


def simulate(z: np.ndarray, rng: np.random.Generator) -> np.ndarray:
    """Quiz-style ratings (1 to 5, half steps) for students who resemble the occupation profiles in z."""
    n, k = z.shape
    shrink = rng.uniform(0.45, 1.0, size=(n, 1))  # students are less extreme than a job profile
    noisy = shrink * z + rng.normal(0.0, 0.75, size=(n, k))  # honest self-assessment is noisy
    unsure = rng.random((n, k)) < 0.12  # sometimes an answer says nothing about the person
    noisy[unsure] = rng.normal(0.0, 1.0, size=unsure.sum())
    rating = CENTER + SPREAD * noisy
    for a, b in GROUPS:  # a generous or harsh rater shifts a whole group up or down
        rating[:, a:b] += rng.normal(0.0, 0.6, size=(n, 1))
    return ipsatize(np.clip(np.round(rating * 2) / 2, 1.0, 5.0))


def sample_students(z: np.ndarray, fields: np.ndarray, per_field: int, rng: np.random.Generator):
    xs, ys = [], []
    for f_index, field in enumerate(FIELDS):
        pool = z[fields == field]
        pick = rng.integers(0, len(pool), size=per_field)
        xs.append(simulate(pool[pick], rng))
        ys.append(np.full(per_field, f_index))
    X, y = np.vstack(xs), np.concatenate(ys)
    order = rng.permutation(len(y))
    return X[order], y[order]


def topk(proba: np.ndarray, y: np.ndarray, k: int) -> float:
    return float(np.mean([y[i] in np.argsort(proba[i])[::-1][:k] for i in range(len(y))]))


def centroid_baseline(z_train, f_train, X_test):
    """No learning: which field's average profile is closest (cosine) to the student?"""
    centroids = np.vstack([centre_z(z_train)[f_train == f].mean(axis=0) for f in FIELDS])
    zs = (X_test - CENTER) / SPREAD
    sim = (zs @ centroids.T) / (np.linalg.norm(zs, axis=1, keepdims=True) * np.linalg.norm(centroids, axis=1) + 1e-9)
    e = np.exp(sim * 6)
    return e / e.sum(axis=1, keepdims=True)


def export_model(pipe, kind: str, metrics: dict) -> dict:
    scaler: StandardScaler = pipe.steps[0][1]
    est = pipe.steps[-1][1]
    if kind == "mlp":
        layers = [{"weights": w.T.round(6).tolist(), "bias": b.round(6).tolist()} for w, b in zip(est.coefs_, est.intercepts_)]
    else:  # a single linear layer + softmax runs on the same runtime
        layers = [{"weights": est.coef_.round(6).tolist(), "bias": est.intercept_.round(6).tolist()}]
    return {
        "version": 2,
        "kind": kind,
        "features": FEATURES,
        "classes": FIELDS,
        "ratingCenter": CENTER,
        "groups": GROUPS,
        "ratingSpread": SPREAD,
        "scaler": {"mean": scaler.mean_.round(6).tolist(), "scale": scaler.scale_.round(6).tolist()},
        "layers": layers,
        "activation": "relu",
        "metrics": metrics,
    }


def main() -> None:
    rng = np.random.default_rng(SEED)
    df = pd.read_csv(DATA)
    mean, std = df[FEATURES].mean(), df[FEATURES].std(ddof=0)
    z = ((df[FEATURES] - mean) / std).to_numpy(float)
    fields = df["field"].to_numpy()

    # split by occupation, inside every field, so held-out students come from careers the model never saw
    test_mask = np.zeros(len(df), bool)
    for field in FIELDS:
        idx = np.flatnonzero(fields == field)
        test_mask[rng.choice(idx, size=max(2, round(len(idx) * 0.25)), replace=False)] = True
    X_train, y_train = sample_students(z[~test_mask], fields[~test_mask], PER_FIELD_TRAIN, rng)
    X_test, y_test = sample_students(z[test_mask], fields[test_mask], PER_FIELD_TEST, rng)
    print(f"occupations: {int((~test_mask).sum())} to learn from, {int(test_mask.sum())} held out | students: {len(y_train)} train, {len(y_test)} test")

    candidates = {
        "logistic_regression": ("linear", lambda: make_pipeline(StandardScaler(), LogisticRegression(max_iter=3000, C=1.0))),
        "neural_network": (
            "mlp",
            lambda: make_pipeline(StandardScaler(), MLPClassifier(hidden_layer_sizes=(48, 24), max_iter=600, early_stopping=True, random_state=SEED)),
        ),
    }

    base = centroid_baseline(z[~test_mask], fields[~test_mask], X_test)
    results = {"nearest_field_average (no learning)": {"top1": topk(base, y_test, 1), "top3": topk(base, y_test, 3), "macro_f1": float(f1_score(y_test, base.argmax(1), average="macro"))}}
    fitted = {}
    for name, (kind, make) in candidates.items():
        pipe = make().fit(X_train, y_train)
        p = pipe.predict_proba(X_test)
        fitted[name] = (kind, pipe)
        results[name] = {"top1": topk(p, y_test, 1), "top3": topk(p, y_test, 3), "macro_f1": float(f1_score(y_test, p.argmax(1), average="macro")), "log_loss": float(log_loss(y_test, p, labels=range(len(FIELDS))))}
    for name, r in results.items():
        print(f"  {name:38s} top-1 {r['top1']:.3f}  top-3 {r['top3']:.3f}  macro-F1 {r['macro_f1']:.3f}")

    best = max(candidates, key=lambda n: (round(results[n]["top1"], 3), -results[n]["log_loss"]))
    kind, pipe = fitted[best]
    p = pipe.predict_proba(X_test)
    per_field = {f: float(np.mean(p[y_test == i].argmax(1) == i)) for i, f in enumerate(FIELDS)}
    print("chosen:", best, "| top-1 per held-out field:", {k: round(v, 2) for k, v in per_field.items()})

    # refit the winning recipe on every occupation before shipping (more careers to learn from)
    X_all, y_all = sample_students(z, fields, PER_FIELD_TRAIN, np.random.default_rng(SEED + 1))
    final = candidates[best][1]().fit(X_all, y_all)

    # reference points that explain the ceiling (neither is shipped)
    gb = HistGradientBoostingClassifier(max_iter=200, learning_rate=0.08, random_state=SEED).fit(X_train, y_train)
    gbp = gb.predict_proba(X_test)
    clean = ipsatize(np.clip(np.round((CENTER + SPREAD * z[test_mask]) * 2) / 2, 1.0, 5.0))  # precise, noise-free answers
    clean_y = np.array([FIELDS.index(f) for f in fields[test_mask]])
    cp = pipe.predict_proba(clean)
    reference = {
        "gradient_boosting_top1": round(topk(gbp, y_test, 1), 4),
        "gradient_boosting_top3": round(topk(gbp, y_test, 3), 4),
        "noise_free_answers_top1": round(topk(cp, clean_y, 1), 4),
        "noise_free_answers_top3": round(topk(cp, clean_y, 3), 4),
    }
    print("reference:", reference)

    metrics = {
        "chosen": best,
        "reference": reference,
        "occupations": int(len(df)),
        "heldOutOccupations": int(test_mask.sum()),
        "trainStudents": int(len(y_all)),
        "evaluation": {k: {m: round(v, 4) for m, v in r.items()} for k, r in results.items()},
        "chosenPerFieldTop1": {k: round(v, 3) for k, v in per_field.items()},
        "dataSource": "O*NET 31.0 occupational data (CC BY 4.0); students are simulated around real occupation profiles",
        "dataIsSynthetic": True,
    }
    OUT_MODEL.write_text(json.dumps(export_model(final, kind, metrics), separators=(",", ":")), encoding="utf-8")
    OUT_REPORT.write_text(json.dumps(metrics, indent=2), encoding="utf-8")

    careers = [
        {"c": r.code, "t": r.title, "d": r.description, "f": r.field, "z": int(r.job_zone), "v": [round(float(x), 2) for x in zr]}
        for r, zr in zip(df.itertuples(), centre_z(z))
    ]
    OUT_CAREERS.write_text(json.dumps({"features": FEATURES, "careers": careers}, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")

    # fixtures so the TypeScript runtime can be checked against scikit-learn
    fx = np.random.default_rng(99).uniform(1, 5, size=(24, len(FEATURES))).round(1)
    OUT_FIXTURES.write_text(json.dumps({"inputs": fx.tolist(), "probabilities": final.predict_proba(fx).round(6).tolist()}), encoding="utf-8")
    print("wrote", OUT_MODEL.name, f"({OUT_MODEL.stat().st_size // 1024} KB),", OUT_CAREERS.name, f"({OUT_CAREERS.stat().st_size // 1024} KB), reports")


if __name__ == "__main__":
    main()
