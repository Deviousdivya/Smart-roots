"""Train and export the Smartroots course-recommendation model.

Compares three candidates with 5-fold cross-validation, keeps the best on a
held-out test set, and exports it as plain JSON so the app can run it in the
browser with no ML runtime (see src/ml/predict.ts).

    python ml/generate_dataset.py
    python ml/train.py
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, log_loss
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
from sklearn.neural_network import MLPClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from generate_dataset import FEATURES, PROGRAMS, affinities

ROOT = Path(__file__).parent
DATA = ROOT / "data" / "profiles.csv"
OUT_MODEL = ROOT.parent / "src" / "ml" / "model.json"
OUT_REPORT = ROOT / "reports" / "metrics.json"
SEED = 7


def export_mlp(pipe, metrics: dict) -> dict:
    scaler: StandardScaler = pipe.named_steps["standardscaler"]
    mlp: MLPClassifier = pipe.named_steps["mlpclassifier"]
    return {
        "type": "mlp",
        "version": 1,
        "features": FEATURES,
        "classes": PROGRAMS,
        "scaler": {"mean": scaler.mean_.tolist(), "scale": scaler.scale_.tolist()},
        "layers": [
            {"weights": w.T.round(6).tolist(), "bias": b.round(6).tolist()}
            for w, b in zip(mlp.coefs_, mlp.intercepts_)
        ],
        "activation": "relu",
        "metrics": metrics,
    }


def export_logreg(pipe, metrics: dict) -> dict:
    scaler: StandardScaler = pipe.named_steps["standardscaler"]
    lr: LogisticRegression = pipe.named_steps["logisticregression"]
    return {
        "type": "mlp",  # a single linear layer + softmax uses the same runtime
        "version": 1,
        "features": FEATURES,
        "classes": PROGRAMS,
        "scaler": {"mean": scaler.mean_.tolist(), "scale": scaler.scale_.tolist()},
        "layers": [{"weights": lr.coef_.round(6).tolist(), "bias": lr.intercept_.round(6).tolist()}],
        "activation": "relu",
        "metrics": metrics,
    }


def main() -> None:
    df = pd.read_csv(DATA)
    X, y = df[FEATURES].to_numpy(float), df["program"].to_numpy(int)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, stratify=y, random_state=SEED
    )

    candidates = {
        "logistic_regression": make_pipeline(
            StandardScaler(), LogisticRegression(max_iter=2000)
        ),
        "gradient_boosting": make_pipeline(
            StandardScaler(),
            HistGradientBoostingClassifier(max_depth=4, learning_rate=0.08, random_state=SEED),
        ),
        "mlp_16": make_pipeline(
            StandardScaler(),
            MLPClassifier(hidden_layer_sizes=(16,), max_iter=600, alpha=1e-3, random_state=SEED),
        ),
    }

    cv = StratifiedKFold(5, shuffle=True, random_state=SEED)
    cv_scores = {}
    for name, pipe in candidates.items():
        scores = cross_val_score(pipe, X_train, y_train, cv=cv, scoring="neg_log_loss")
        cv_scores[name] = float(-scores.mean())
        print(f"{name:<20} cv log-loss {cv_scores[name]:.4f}")

    # The exported runtime only supports linear / ReLU-MLP models, so choose the
    # best of those two. Gradient boosting is kept as a reference upper bound.
    export_pool = {k: v for k, v in cv_scores.items() if k != "gradient_boosting"}
    best_name = min(export_pool, key=export_pool.get)
    best = candidates[best_name].fit(X_train, y_train)
    reference = candidates["gradient_boosting"].fit(X_train, y_train)

    proba = best.predict_proba(X_test)
    pred = proba.argmax(axis=1)

    # The label noise is deliberate, so the best any model can do is the
    # accuracy of the rubric's own most-likely program. Report it as the ceiling.
    test_df = pd.DataFrame(X_test, columns=FEATURES)
    ceiling = accuracy_score(y_test, affinities(test_df).argmax(axis=1))

    confident = proba.max(axis=1) >= 0.7
    metrics = {
        "chosen": best_name,
        "trainRows": int(len(X_train)),
        "testRows": int(len(X_test)),
        "testAccuracy": round(float(accuracy_score(y_test, pred)), 4),
        "testLogLoss": round(float(log_loss(y_test, proba)), 4),
        "rubricCeilingAccuracy": round(float(ceiling), 4),
        "referenceGradientBoostingAccuracy": round(
            float(accuracy_score(y_test, reference.predict(X_test))), 4
        ),
        "shareConfidentAt70": round(float(confident.mean()), 4),
        "accuracyWhenConfidentAt70": round(float(accuracy_score(y_test[confident], pred[confident])), 4),
        "cvLogLoss": {k: round(v, 4) for k, v in cv_scores.items()},
        "dataIsSynthetic": True,
    }

    print()
    print(classification_report(y_test, pred, target_names=PROGRAMS, digits=3))
    print(json.dumps(metrics, indent=2))

    exporter = export_mlp if best_name == "mlp_16" else export_logreg
    OUT_MODEL.parent.mkdir(parents=True, exist_ok=True)
    OUT_MODEL.write_text(json.dumps(exporter(best, metrics)), encoding="utf-8")
    OUT_REPORT.parent.mkdir(parents=True, exist_ok=True)
    OUT_REPORT.write_text(json.dumps(metrics, indent=2), encoding="utf-8")

    # Fixtures used by ml/check_parity.mjs to prove the TypeScript runtime
    # reproduces scikit-learn's probabilities exactly.
    fixtures = [
        {"input": row.tolist(), "proba": p.round(6).tolist()}
        for row, p in zip(X_test[:50], proba[:50])
    ]
    (ROOT / "reports" / "parity_fixtures.json").write_text(json.dumps(fixtures), encoding="utf-8")
    print(f"\nexported {best_name} -> {OUT_MODEL} ({OUT_MODEL.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
