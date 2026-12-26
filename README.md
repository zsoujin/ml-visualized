<div align="center">

# Machine Learning Visualized

**English** · [Русский](README.ru.md)

[![Deploy Book](https://github.com/zsoujin/ml-visualized/actions/workflows/ci.yml/badge.svg)](https://github.com/zsoujin/ml-visualized/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**[Read Online (EN)](https://zsoujin.github.io/ml-visualized/en/)** · **[Читать онлайн (RU)](https://zsoujin.github.io/ml-visualized/)**

</div>

An interactive, visual textbook on machine learning from scratch built with **Jupyter Book** and Jupyter Notebooks: every model is broken down in both code (NumPy / PyTorch) and math — with symbol-by-symbol explanations, intuitive analogies, training animations, and in-browser coding practice.

## Key Features

- **Bilingual editions (EN / RU)** — an in-header language switcher keeps you on the same page and remembers your preferred language.
- **Interactive Code Trainer & Sandbox** — 18 hands-on Python + NumPy coding exercises running directly in the browser (powered by Pyodide) with automated unit tests, step-by-step hints, reference solutions, live plots of your code, progress saved in `localStorage`, and a free-form Matplotlib sandbox.
- **Interactive Labs (Marimo)** — visual playgrounds to explore how weights affect the loss function for Linear Regression, Perceptron, and Logistic Regression.
- **Math Reference & ML Glossary** — cheat sheet for mathematical symbols ($\Sigma, \nabla, \partial, \sigma, \theta, \lambda, \odot$, etc.), 5 core ML ideas explained intuitively, and a terminology glossary mapped to NumPy.
- **Light & Dark Themes** — clean two-state light/dark theme toggle.

## What's Inside

> **Note:** The checked-in `.ipynb` files in `chapter1`–`chapter4` contain Russian Markdown cells; `build_book.py` substitutes English translations from `en/notebooks_i18n/` during the build. The notebook links below open the rendered English edition, alongside links to the Russian source `.ipynb` files.

- **Reference**
  - [`en/reference/math_symbols_and_glossary.md`](en/reference/math_symbols_and_glossary.md) — math symbols cheat sheet, 5 core ML ideas, and terminology glossary.
- **Chapter 1. Optimization**
  - [Linear Regression & Gradient Descent](https://zsoujin.github.io/ml-visualized/en/chapter1/linear_regression.html) ([source `.ipynb`, RU](chapter1/linear_regression.ipynb)) — linear regression, MSE, and gradient descent from scratch.
  - [Optimizers](https://zsoujin.github.io/ml-visualized/en/chapter1/optimizers.html) ([source `.ipynb`, RU](chapter1/optimizers.ipynb)) — comparing SGD, Momentum, RMSprop, and Adam (NumPy & PyTorch).
  - [`en/chapter1/interactive_linear_regression.md`](en/chapter1/interactive_linear_regression.md) — interactive lab (Marimo).
  - [`en/trainer/chapter1_practice.md`](en/trainer/chapter1_practice.md) — Chapter 1 coding practice.
- **Chapter 2. Clustering & Dimensionality Reduction**
  - [Principal Component Analysis (PCA)](https://zsoujin.github.io/ml-visualized/en/chapter2/pca.html) ([source `.ipynb`, RU](chapter2/pca.ipynb)) — PCA, eigenvectors, and Lagrange multipliers.
  - [K-Means Clustering](https://zsoujin.github.io/ml-visualized/en/chapter2/k_means.html) ([source `.ipynb`, RU](chapter2/k_means.ipynb)) — K-Means clustering, distance metrics, and the elbow method.
  - [`en/trainer/chapter2_practice.md`](en/trainer/chapter2_practice.md) — Chapter 2 coding practice.
- **Chapter 3. Linear Models**
  - [Perceptron](https://zsoujin.github.io/ml-visualized/en/chapter3/perceptron.html) ([source `.ipynb`, RU](chapter3/perceptron.ipynb)) — Perceptron, separating hyperplane, and Hinge Loss.
  - [Logistic Regression](https://zsoujin.github.io/ml-visualized/en/chapter3/logistic_regression.html) ([source `.ipynb`, RU](chapter3/logistic_regression.ipynb)) — Sigmoid, Maximum Likelihood Estimation (MLE), Binary Cross-Entropy (BCE), and Autograd.
  - [`en/chapter3/interactive_perceptron.md`](en/chapter3/interactive_perceptron.md) and [`en/chapter3/interactive_logistic_regression.md`](en/chapter3/interactive_logistic_regression.md) — interactive labs (Marimo).
  - [`en/trainer/chapter3_practice.md`](en/trainer/chapter3_practice.md) — Chapter 3 coding practice.
- **Chapter 4. Neural Networks**
  - [Neural Network](https://zsoujin.github.io/ml-visualized/en/chapter4/neural_network.html) ([source `.ipynb`, RU](chapter4/neural_network.ipynb)) — neural network from scratch, chain rule, and Backpropagation (NumPy & PyTorch).
  - [Neural Network Weights](https://zsoujin.github.io/ml-visualized/en/chapter4/neural_network_weights.html) ([source `.ipynb`, RU](chapter4/neural_network_weights.ipynb)) — visualizing layer transformations (XOR problem) and vanishing gradients.
  - [Autoencoder](https://zsoujin.github.io/ml-visualized/en/chapter4/autoencoder.html) ([source `.ipynb`, RU](chapter4/autoencoder.ipynb)) — MNIST autoencoder, bottleneck architecture, and 2D latent space.
  - [`en/trainer/chapter4_practice.md`](en/trainer/chapter4_practice.md) — Chapter 4 coding practice.
- **Code Trainer & Sandbox**
  - [`en/trainer/index.md`](en/trainer/index.md) — overview of all 18 interactive coding exercises.
  - [`en/trainer/sandbox.md`](en/trainer/sandbox.md) — free-form Python + NumPy + Matplotlib sandbox.

## Local Setup & Usage

### 1. Install dependencies

```bash
pip install -r requirements.txt
```

### 2. Read the HTML book and run the Code Trainer

Serving over a local HTTP server is recommended so `localStorage` progress and the language switcher work reliably.

**Windows (PowerShell):**

```powershell
.\start_book.ps1
```

This script builds both editions if `_build/html` is missing, starts a local server on `http://localhost:8080`, and opens the book in your browser.

**macOS / Linux / manual:**

```bash
python build_book.py
python -m http.server 8080 --directory _build/html
```

Then open:
- English edition: `http://localhost:8080/en/`
- Russian edition: `http://localhost:8080/`

To rebuild only a single language edition:

```bash
python build_book.py --only-en
python build_book.py --only-ru
```

### 3. Experiment directly with the notebooks

All 9 source Jupyter notebooks live in `chapter1`–`chapter4` (with Russian Markdown cells; running `python build_book.py --only-en` also generates English copies under `_build/en_src/`). Open them directly in **VS Code** (with the Jupyter extension) or launch:

```bash
jupyter lab
```

## Repository Structure

```text
├── chapter1/ ... chapter4/   # Jupyter notebooks and interactive labs (RU)
├── reference/                # Math symbols cheat sheet & glossary (RU)
├── trainer/                  # Code trainer & sandbox pages (RU)
├── en/                       # English edition sources and notebook translations
│   └── notebooks_i18n/       # JSON translations for notebook markdown cells
├── _static/                  # Styles, Pyodide trainer, theme & language switchers
├── build_book.py             # Builds both editions (RU -> /, EN -> /en/)
├── start_book.ps1            # One-command local launcher on Windows
└── .github/workflows/ci.yml  # Automatic build & GitHub Pages deployment
```

---

*Based on the open-source project [Machine Learning Visualized](https://github.com/gavinkhung/machine-learning-visualized) by Gavin Hung ([MIT License](LICENSE)).*
