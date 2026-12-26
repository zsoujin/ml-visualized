<div align="center">

# Машинное обучение в визуализациях

[English](README.md) · **Русский**

[![Deploy Book](https://github.com/zsoujin/ml-visualized/actions/workflows/ci.yml/badge.svg)](https://github.com/zsoujin/ml-visualized/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**[Читать онлайн (RU)](https://zsoujin.github.io/ml-visualized/)** · **[Read Online (EN)](https://zsoujin.github.io/ml-visualized/en/)**

</div>

Интерактивный учебник по машинному обучению с нуля на базе **Jupyter Book** и Jupyter-ноутбуков: каждая модель разобрана и в коде (NumPy / PyTorch), и в математике — с пошаговым разбором формул, простыми аналогиями, анимациями обучения и практикой прямо в браузере.

## Основные возможности

- **Две языковые версии (RU / EN)** — переключатель языка в шапке книги сохраняет текущую страницу и запоминает выбранный язык.
- **Интерактивный тренажёр по коду и песочница** — 18 практических задач на Python + NumPy прямо в браузере (на базе Pyodide) с автотестами, пошаговыми подсказками, эталонными решениями, живыми графиками твоего кода, сохранением прогресса в `localStorage` и свободной песочницей с поддержкой Matplotlib.
- **Интерактивные стенды (Marimo)** — наглядные эксперименты с весами и функцией потерь для линейной регрессии, перцептрона и логистической регрессии.
- **Справочник по математике и глоссарий ML** — расшифровка математических символов ($\Sigma, \nabla, \partial, \sigma, \theta, \lambda, \odot$ и др.), 5 ключевых идей ML «на пальцах» и словарь терминов с привязкой к NumPy.
- **Светлая и тёмная темы** — прямое переключение между светлым и тёмным оформлением.

## Содержание

- **Справочник**
  - [`reference/math_symbols_and_glossary.md`](reference/math_symbols_and_glossary.md) — шпаргалка по математическим символам, 5 главных идей ML и глоссарий терминов.
- **Глава 1. Оптимизация (*Optimization*)**
  - [`chapter1/linear_regression.ipynb`](chapter1/linear_regression.ipynb) — линейная регрессия, MSE и градиентный спуск с нуля.
  - [`chapter1/optimizers.ipynb`](chapter1/optimizers.ipynb) — сравнение SGD, Momentum, RMSprop и Adam (NumPy и PyTorch).
  - [`chapter1/interactive_linear_regression.md`](chapter1/interactive_linear_regression.md) — интерактивный стенд (Marimo).
  - [`trainer/chapter1_practice.md`](trainer/chapter1_practice.md) — практика по главе 1.
- **Глава 2. Кластеризация и снижение размерности (*Clustering & Reduction*)**
  - [`chapter2/pca.ipynb`](chapter2/pca.ipynb) — метод главных компонент (PCA), собственные векторы и множители Лагранжа.
  - [`chapter2/k_means.ipynb`](chapter2/k_means.ipynb) — кластеризация K-Means, метрики расстояний и метод локтя.
  - [`trainer/chapter2_practice.md`](trainer/chapter2_practice.md) — практика по главе 2.
- **Глава 3. Линейные модели (*Linear Models*)**
  - [`chapter3/perceptron.ipynb`](chapter3/perceptron.ipynb) — перцептрон, гиперплоскость и Hinge Loss.
  - [`chapter3/logistic_regression.ipynb`](chapter3/logistic_regression.ipynb) — сигмоида, оценка максимального правдоподобия (MLE), бинарная кросс-энтропия (BCE) и Autograd.
  - [`chapter3/interactive_perceptron.md`](chapter3/interactive_perceptron.md) и [`chapter3/interactive_logistic_regression.md`](chapter3/interactive_logistic_regression.md) — интерактивные стенды (Marimo).
  - [`trainer/chapter3_practice.md`](trainer/chapter3_practice.md) — практика по главе 3.
- **Глава 4. Нейронные сети (*Neural Networks*)**
  - [`chapter4/neural_network.ipynb`](chapter4/neural_network.ipynb) — нейросеть с нуля, цепное правило и Backpropagation (NumPy и PyTorch).
  - [`chapter4/neural_network_weights.ipynb`](chapter4/neural_network_weights.ipynb) — визуализация преобразований слоёв (задача XOR) и проблема затухающих градиентов (*Vanishing Gradients*).
  - [`chapter4/autoencoder.ipynb`](chapter4/autoencoder.ipynb) — автоэнкодер на MNIST, бутылочное горлышко и 2D латентное пространство.
  - [`trainer/chapter4_practice.md`](trainer/chapter4_practice.md) — практика по главе 4.
- **Тренажёр и Песочница**
  - [`trainer/index.md`](trainer/index.md) — обзор всех 18 задач тренажёра.
  - [`trainer/sandbox.md`](trainer/sandbox.md) — свободная песочница Python + NumPy + Matplotlib.

## Локальный запуск и сборка

### 1. Установка зависимостей

```bash
pip install -r requirements.txt
```

### 2. Чтение HTML-книги и запуск тренажёра

Рекомендуется запускать через локальный HTTP-сервер (для стабильного сохранения прогресса в `localStorage` и работы переключателя языков).

**Windows (PowerShell):**

```powershell
.\start_book.ps1
```

Скрипт автоматически соберёт обе версии книги (если `_build/html` ещё не собран), запустит локальный сервер на `http://localhost:8080` и откроет книгу в браузере.

**macOS / Linux / вручную:**

```bash
python build_book.py
python -m http.server 8080 --directory _build/html
```

После запуска откройте:
- Русская версия: `http://localhost:8080/`
- Английская версия: `http://localhost:8080/en/`

Если нужно пересобрать только одну версию книги:

```bash
python build_book.py --only-ru
python build_book.py --only-en
```

### 3. Работа напрямую с ноутбуками

Все 9 ноутбуков находятся в папках `chapter1`–`chapter4`. Их можно открывать в **VS Code** (с расширением Jupyter) или запустить:

```bash
jupyter lab
```

## Структура репозитория

```text
├── chapter1/ ... chapter4/   # Ноутбуки и интерактивные стенды (RU)
├── reference/                # Шпаргалка по символам и глоссарий (RU)
├── trainer/                  # Страницы тренажёра и песочницы (RU)
├── en/                       # Исходники английской версии и переводы ячеек ноутбуков
│   └── notebooks_i18n/       # JSON-переводы markdown-ячеек ноутбуков
├── _static/                  # Стили, тренажёр (Pyodide), переключатели темы и языка
├── build_book.py             # Сборка обеих версий книги (RU -> /, EN -> /en/)
├── start_book.ps1            # Быстрый локальный запуск на Windows
└── .github/workflows/ci.yml  # Автоматическая сборка и публикация на GitHub Pages
```

---

*Основано на открытом проекте [Machine Learning Visualized](https://github.com/gavinkhung/machine-learning-visualized) (Gavin Hung, лицензия [MIT](LICENSE)).*
