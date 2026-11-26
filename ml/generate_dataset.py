"""Generate the training dataset for the Smartroots course-recommendation model.

WHY SYNTHETIC
-------------
No public dataset exists for this task. Smartroots' four programs are the
company's own catalogue and the inputs are parent-rated 1-5 scores, so there
are no real (child profile -> program) records anywhere on the web. See
ml/README.md for the datasets that were reviewed and why they do not fit.

HOW THE LABELS ARE MADE
-----------------------
Each program has an "affinity" score, a documented rubric over the six
parent ratings plus the grade. The label is *sampled* from a softmax over
those affinities rather than taken as an argmax. That gives realistic
overlap between programs, so the trained model learns calibrated
probabilities instead of hard cut-offs.

The rubric encodes the product's original intent:
  * Elite Scholars        - strong maths, science, focus and curiosity together
  * Innovation & Design   - high curiosity with a STEM lean
  * Collaborative Leaders - strong social and language skills
  * Foundation Mastery    - needs support in core subjects or focus

Replace this file with real enrolment outcomes as soon as they exist.
"""

from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
import pandas as pd

PROGRAMS = [
    "Elite Scholars Program",
    "Innovation & Design Lab",
    "Collaborative Leaders Track",
    "Foundation Mastery Course",
]

FEATURES = [
    "mathLevel",
    "scienceLevel",
    "languageLevel",
    "focusAbility",
    "curiosity",
    "socialSkills",
    "gradeNumber",
]


def sample_profiles(n: int, rng: np.random.Generator) -> pd.DataFrame:
    """Draw child profiles. Ratings are correlated through a latent ability."""
    grade = rng.integers(1, 11, size=n)

    ability = rng.normal(0.0, 0.9, size=n)      # general academic ability
    drive = rng.normal(0.0, 0.9, size=n)        # curiosity / engagement
    people = rng.normal(0.0, 0.9, size=n)       # social orientation

    def rate(latent: np.ndarray, noise: float) -> np.ndarray:
        raw = 3.0 + latent + rng.normal(0.0, noise, size=n)
        return np.clip(np.rint(raw), 1, 5).astype(int)

    return pd.DataFrame(
        {
            "mathLevel": rate(ability + 0.25 * drive, 0.75),
            "scienceLevel": rate(ability + 0.35 * drive, 0.75),
            "languageLevel": rate(0.7 * ability + 0.4 * people, 0.8),
            "focusAbility": rate(0.5 * ability + 0.3 * drive - 0.1 * people, 0.9),
            "curiosity": rate(drive + 0.15 * ability, 0.7),
            "socialSkills": rate(people, 0.7),
            "gradeNumber": grade,
        }
    )


def affinities(df: pd.DataFrame) -> np.ndarray:
    """Rubric score for each program, shape (n, 4)."""
    m, s, l = df["mathLevel"], df["scienceLevel"], df["languageLevel"]
    f, c, so = df["focusAbility"], df["curiosity"], df["socialSkills"]
    g = df["gradeNumber"]

    stem = (m + s) / 2
    core = (m + s + l) / 3
    elite_mean = (m + s + f + c) / 4

    elite = 3.2 * (elite_mean - 3.5) + 0.5 * (g - 5.5) / 4.5
    innovation = 1.9 * (c - 3.2) + 0.7 * (stem - 3.0) - 0.3 * (elite_mean - 4.4).clip(lower=0)
    leaders = 1.7 * (so - 3.2) + 0.6 * (l - 3.0) + 0.2 * (c - 3.0)
    foundation = 1.9 * (3.2 - core) + 0.9 * (3.0 - f) - 0.3 * (g - 5.5) / 4.5 - 0.55

    return np.column_stack([elite, innovation, leaders, foundation]).astype(float)


def label(df: pd.DataFrame, rng: np.random.Generator, temperature: float) -> np.ndarray:
    scores = affinities(df) / temperature
    scores -= scores.max(axis=1, keepdims=True)
    probs = np.exp(scores)
    probs /= probs.sum(axis=1, keepdims=True)
    cumulative = probs.cumsum(axis=1)
    draw = rng.random(len(df))[:, None]
    return (draw > cumulative).sum(axis=1).clip(0, len(PROGRAMS) - 1)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--rows", type=int, default=30000)
    parser.add_argument("--seed", type=int, default=7)
    parser.add_argument("--temperature", type=float, default=0.55)
    parser.add_argument("--out", type=Path, default=Path(__file__).parent / "data" / "profiles.csv")
    args = parser.parse_args()

    rng = np.random.default_rng(args.seed)
    df = sample_profiles(args.rows, rng)
    df["program"] = label(df, rng, args.temperature)

    args.out.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(args.out, index=False)

    shares = df["program"].map(dict(enumerate(PROGRAMS))).value_counts(normalize=True)
    print(f"wrote {len(df):,} rows to {args.out}")
    print(shares.round(3).to_string())


if __name__ == "__main__":
    main()
