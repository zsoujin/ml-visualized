# Машинное обучение в визуализациях (персональная версия)

Личный учебник по машинному обучению на базе Jupyter Book и Jupyter-ноутбуков: все формулы и сложные понятия объяснены простым языком на русском (с дублированием ключевых ML-терминов на английском в скобках), с разбором обозначений «по кирпичикам» и аналогиями с кодом.

## Что внутри

- **[`reference/math_symbols_and_glossary.md`](reference/math_symbols_and_glossary.md)** — единая шпаргалка по математическим символам ($\Sigma, \nabla, \partial, \sigma, \theta, \lambda, \odot$ и др.), 5 главных идей ML «на пальцах» и глоссарий терминов.
- **[`trainer/index.md`](trainer/index.md) — Интерактивный тренажёр по коду и Песочница** — 18 практических задач на Python + NumPy прямо в браузере (на базе Pyodide) с автотестами, пошаговыми подсказками, эталонными решениями, живыми графиками твоего кода, сохранением прогресса и свободной песочницей с поддержкой Matplotlib.
- **Глава 1. Оптимизация (*Optimization*)**:
  - `chapter1/linear_regression.ipynb` — линейная регрессия, MSE и градиентный спуск с нуля.
  - `chapter1/optimizers.ipynb` — сравнение SGD, Momentum, RMSprop и Adam (на NumPy и PyTorch).
  - `chapter1/interactive_linear_regression.md` — интерактивный стенд (Marimo).
- **Глава 2. Кластеризация и снижение размерности**:
  - `chapter2/pca.ipynb` — метод главных компонент (PCA), собственные векторы и множители Лагранжа.
  - `chapter2/k_means.ipynb` — кластеризация K-Means, метрики расстояний и метод локтя.
- **Глава 3. Линейные модели (*Linear Models*)**:
  - `chapter3/perceptron.ipynb` — перцептрон, гиперплоскость и Hinge Loss.
  - `chapter3/logistic_regression.ipynb` — сигмоида, оценка максимального правдоподобия (MLE), бинарная кросс-энтропия (BCE) и Autograd.
  - `chapter3/interactive_perceptron.md` и `chapter3/interactive_logistic_regression.md` — интерактивные стенды (Marimo).
- **Глава 4. Нейронные сети (*Neural Networks*)**:
  - `chapter4/neural_network.ipynb` — нейросеть с нуля, цепное правило и Backpropagation (NumPy и PyTorch).
  - `chapter4/neural_network_weights.ipynb` — визуализация преобразований слоёв (задача XOR) и проблема затухающих градиентов (*Vanishing Gradients*).
  - `chapter4/autoencoder.ipynb` — автоэнкодер на MNIST, бутылочное горлышко и 2D латентное пространство.

## Как пользоваться проектом локально (Windows)

### Вариант 1. Читать как красивую HTML-книгу и решать задачи в тренажёре

Открой файл `_build/html/index.html` в браузере **или** запусти локальный сервер одной командой (рекомендуется для стабильного сохранения прогресса в `localStorage`):

```powershell
.\start_book.ps1
```

Если ты отредактируешь любой ноутбук или заметку и захочешь пересобрать обе версии книги (RU + EN):

```powershell
python build_book.py
```

### Вариант 2. Запускать и экспериментировать с ноутбуками

Все 9 ноутбуков уже лежат прямо в папках `chapter1`–`chapter4` и сохраняются в твоём репозитории. Открывай их напрямую в **VS Code** (с расширением Jupyter) или запусти:

```powershell
jupyter lab
```

---

*Основано на открытом проекте [Machine Learning Visualized](https://github.com/gavinkhung/machine-learning-visualized) (Gavin Hung, лицензия MIT).*
