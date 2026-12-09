# Career model

The career fields on the result screen come from a small neural network that runs **entirely in the browser**. This folder rebuilds the data, retrains the model and exports everything the app needs.

```
ml/
├── build_careers.py      # O*NET 31.0 -> data/occupations.csv
├── train.py              # simulate students, compare models, export the winner
├── requirements.txt
├── data/occupations.csv  # 532 occupations x 21 features (+ title, field, job zone)
└── reports/              # metrics.json, parity_fixtures.json
```

Outputs written to `src/ml/`: `careerModel.json` (the network, 24 KB) and `careers.json` (the 532 occupation profiles used for matching, 170 KB).

## Inputs and outputs

**Input: 21 ratings between 1 and 5**, produced from the 27 quiz statements (interests are the average of two statements):

| Group | Features |
| :--- | :--- |
| Interests (Holland-style) | realistic, investigative, artistic, social, enterprising, conventional |
| School strengths | maths, physical science, life science, computing, engineering, language, people, business, arts, law and public affairs, health |
| Work style | innovation, leadership, teamwork, attention to detail |

**Output:** a probability for each of ten career fields (`tech`, `eng`, `sci`, `health`, `biz`, `creative`, `edu`, `law`, `trades`, `agri`).

## Where the data comes from

[O*NET 31.0](https://www.onetcenter.org/database.html) measures occupations on interests (`Career Interest Types`), knowledge areas (`Knowledge`) and work styles (`Work Styles`). `build_careers.py`:

1. Keeps occupations with complete data and a job zone of 3 or higher (they usually need vocational training or a degree), 878 → **532**.
2. Combines knowledge areas into the 11 school-style strengths, for example *Physics* and *Chemistry* into `physical_science`.
3. Assigns each occupation to one of ten career fields from its SOC code (see `career_field()`).

### Is there a ready-made dataset of students and careers?

No public dataset records which careers real students *should* choose, and none links school-age self-ratings to later outcomes. The nearest options (UCI Student Performance, Zenodo learning-behaviour clusters, IEEE DataPort e-learning recommendations) predict grades or course choices for other populations. So the model learns from the one thing that is measured and public: **how real occupations are described.**

## How the training examples are made (read this)

A student is not an occupation, so `train.py` simulates students **around real occupation profiles**:

1. Take an occupation's profile (z-scored across the 532 occupations).
2. Students are less extreme than a job profile: multiply by a random factor between 0.45 and 1.0.
3. Add noise (σ = 0.75) for honest self-assessment error, and replace 12% of answers with noise to mimic "this says nothing about me".
4. Add a per-group offset (σ = 0.6) so some students rate everything high and some low.
5. Convert to quiz ratings in half steps (1 to 5) and **centre each group per person**, so only relative strengths remain.

The model learns the genuine relationship between a profile and a career field, but the *students* are simulated. The noise levels are assumptions, so the absolute accuracy below depends on them.

## Evaluation (the honest part)

The split is **by occupation**: 134 of 532 occupations are held out entirely, and test students are simulated around those. The score therefore says how well the model places a *new kind of career*, not how well it memorised.

| Model | Top-1 | Top-3 | Macro-F1 |
| :--- | ---: | ---: | ---: |
| Nearest field average (no learning) | 0.561 | 0.868 | 0.559 |
| Logistic regression | 0.559 | 0.863 | 0.554 |
| **Neural network (48, 24), shipped** | **0.562** | **0.862** | **0.554** |
| Gradient boosting (reference, not shippable to the browser) | 0.556 | 0.866 | |
| Neural network with noise-free answers | 0.769 | 1.000 | |

What this says: every model reaches the same ceiling, and that ceiling is set by the data, not by model capacity. Career fields genuinely overlap (a data scientist and a biologist share traits), and self-ratings are noisy. Because the top-3 accuracy is about 86%, the app presents a **short list of three fields**, plus a match score for individual careers.

The exact numbers are in `reports/metrics.json` and are shown on the app's About page straight from the model file.

## How the app uses it

- `src/ml/runtime.ts` does the forward pass in plain TypeScript.
- `src/ml/career.test.ts` runs the same 24 inputs through the exported network and through scikit-learn and requires them to agree to 1e-4.
- `src/lib/analysis.ts` centres the answers, calls the network, matches the student against the occupation profiles (cosine similarity, blended with the field probability) and implements the **fallback ladder** if the model or the career table fails.

## Retrain

```bash
python -m venv .venv && .venv/Scripts/activate      # or: source .venv/bin/activate
pip install -r ml/requirements.txt
python ml/build_careers.py      # downloads O*NET 31.0 on first run (13 MB), or pass a path to db_31_0_text.zip
python ml/train.py
npm test
```

To use real outcomes in future (for example verified student-to-career data), replace the simulated students in `train.py` with real rows that have the same 21 columns and the same ten labels. Nothing in the app changes.

## Attribution

O*NET 31.0 Database by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), used under the [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) license. O*NET® is a trademark of USDOL/ETA. The data was modified (occupations selected, measures combined and rescaled). USDOL/ETA has not approved, endorsed or tested these modifications.
