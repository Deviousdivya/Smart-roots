# Recommendation model

The course recommendation on the result screen comes from a small machine-learning
model that runs **entirely in the browser**. This folder holds everything needed to
regenerate, retrain and verify it.

```
ml/
├── generate_dataset.py     # builds data/profiles.csv (30,000 child profiles)
├── train.py                # trains, evaluates, exports src/ml/model.json
├── check_parity.mjs        # proves the TypeScript runtime matches scikit-learn
├── requirements.txt
├── data/profiles.csv       # training data (synthetic, see below)
└── reports/                # metrics.json, parity_fixtures.json
```

## Inputs and output

| Input | Range | Source |
| :--- | :--- | :--- |
| Mathematics, Science, Language | 1–5 | parent rating |
| Focus, Curiosity, Social skills | 1–5 | parent rating |
| Grade | 1–10 | parent selection |

Output: a probability for each of the four programs (Elite Scholars, Innovation &
Design Lab, Collaborative Leaders, Foundation Mastery), a ranked list, a confidence
band and the features that pushed the answer the most.

## Is there an existing dataset or model?

Searched before building. Nothing fits, so a model was trained instead.

| Candidate | Why it does not fit |
| :--- | :--- |
| [UCI Student Performance](https://archive.ics.uci.edu/dataset/320/student+performance) | Portuguese secondary students aged 15–22 predicting a final grade. Different population, different target, no program labels. |
| [Student Performance and Learning Behavior (Zenodo)](https://zenodo.org/records/16459132) | Learning-behaviour clusters for older students. No curiosity or social-skill signal, no program labels. |
| [Personalised eLearning Recommendation (IEEE DataPort)](https://ieee-dataport.org/documents/personalised-elearning-recommendation-system-0) | Engineering students and career objectives. Full data is gated. |
| Hugging Face student profiles | Small, and learning-style oriented. |

The deeper problem is the label. Smartroots' four programs are its own catalogue, so no
public dataset can contain "this child was placed in this program".

## How the training data is made (read this)

The data is **synthetic**. That is a deliberate, disclosed choice, not a hidden one.

1. Child profiles are sampled with realistic structure: ratings are correlated through
   latent ability, drive and social orientation, and grades span 1–10.
2. Each program has an *affinity* score, a written rubric over the inputs that encodes
   the product's original recommendation logic.
3. The label is **sampled** from a softmax over those affinities instead of taking the
   top score. Neighbouring programs therefore overlap the way they do in real life, and
   the model learns honest probabilities instead of hard cut-offs.

What this means: the model is a smooth, calibrated, explainable version of the rubric.
It is **not** evidence of what actually helps children learn, and its accuracy is
measured against the rubric, not against real enrolment outcomes.

**When real outcomes exist** (placements, completions, satisfaction), replace
`data/profiles.csv` with them, keep the same columns, and run the two commands below.
Nothing else in the app changes.

## Retrain

```bash
python -m venv .venv && .venv/Scripts/activate      # or: source .venv/bin/activate
pip install -r ml/requirements.txt
python ml/generate_dataset.py
python ml/train.py
node ml/check_parity.mjs
npm test
```

## Results

Held-out test set of 6,000 profiles (see `reports/metrics.json`):

| Metric | Value |
| :--- | :--- |
| Chosen model | multinomial logistic regression |
| Test accuracy | 82.8 % |
| Ceiling (the rubric's own most-likely program) | 82.7 % |
| Gradient boosting reference | 82.2 % |
| Predictions with ≥ 70 % confidence | 74 % of profiles, 92.5 % accurate |

Three candidates (logistic regression, 16-unit neural network, gradient boosting) were
compared with 5-fold cross-validation on log-loss. They are within noise of each other,
so the simplest and most explainable one is shipped. The ceiling row matters: labels are
sampled with deliberate overlap, so no model can beat it. Reaching it means the model
learned the rubric as well as the data allows.

## Runtime

`src/ml/model.json` is 1.3 KB of weights. `src/ml/predict.ts` standardises the inputs,
runs the layers and applies a softmax, with no ML library and no network call.
`check_parity.mjs` replays 50 held-out profiles and asserts the TypeScript output matches
scikit-learn to within 1e-4 (observed difference: under 1e-6).

"Why this match" is computed by resetting each input to the training average, one at a
time, and measuring how much the winning probability drops.
