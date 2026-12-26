# Машинное обучение в визуализациях

Персональный интерактивный учебник по машинному обучению с нуля: каждая модель разобрана и в коде (NumPy / PyTorch), и в математике — с расшифровкой каждого символа, простыми аналогиями и анимациями процесса обучения.

> **Как удобно учиться по этой книге:**
> 1. Начни со **[Шпаргалки по символам и глоссария ML](reference/math_symbols_and_glossary)** — держи её под рукой, если встретится незнакомый знак ($\nabla$, $\partial$, $\Sigma$, $\sigma$) или термин.
> 2. Проходи главы по порядку — от **Главы 1** к **Главе 4**: каждая следующая тема опирается на предыдущую.
> 3. Закрепляй каждую тему руками в **[Тренажёре по коду](trainer/index)** — пиши Python + NumPy прямо в браузере с автотестами, подсказками и живыми графиками, или экспериментируй в **[Песочнице](trainer/sandbox)**.

:::::{grid} 1 1 3 3
:gutter: 3

::::{grid-item-card}
:link: reference/math_symbols_and_glossary
:link-type: doc
:class-header: bg-light

:::{card-header}
**Шпаргалка по символам и глоссарий ML**
:::

Все математические обозначения ($\Sigma, \nabla, \partial, \sigma, \theta$), 5 главных идей ML «на пальцах» и словарь терминов с привязкой к NumPy.

:::{card-footer}
Открыть справочник {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: trainer/index
:link-type: doc
:class-header: bg-light

:::{card-header}
**Тренажёр по коду (18 задач)**
:::

Пиши градиентный спуск, Adam, PCA, K-Means, перцептрон и Backprop с нуля прямо в браузере — с автотестами, подсказками и визуализацией твоего кода.

:::{card-footer}
Перейти в тренажёр {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: trainer/sandbox
:link-type: doc
:class-header: bg-light

:::{card-header}
**Песочница Python + NumPy**
:::

Свободный редактор кода с поддержкой графиков Matplotlib и готовыми шаблонами (линейная регрессия, SGD vs Adam, K-Means, XOR-нейросеть).

:::{card-footer}
Открыть песочницу {fas}`arrow-right`
:::
::::

:::::

---

## Глава 1. Оптимизация (*Optimization*)

Оптимизация — это поиск таких параметров модели, при которых её ошибка (*loss function*) становится минимальной. Здесь мы разберём основу всего машинного обучения — **градиентный спуск (*Gradient Descent*)** на примере линейной регрессии, а затем сравним умные оптимизаторы (**SGD, Momentum, RMSprop, Adam**) на сложном рельефе узкой долины.

:::::{grid} 1 1 2 2
:class-container: text-center
:gutter: 3

::::{grid-item-card}
:link: chapter1/linear_regression
:link-type: doc
:class-header: bg-light

:::{card-header}
**Линейная регрессия и градиентный спуск**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/gradient-descent/refs/heads/main/gradient_descent.gif
:width: 100%
```

:::{card-footer}
Открыть ноутбук {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: chapter1/optimizers
:link-type: doc
:class-header: bg-light

:::{card-header}
**Оптимизаторы: SGD, Momentum, RMSprop, Adam**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/optimizers/refs/heads/main/optimizers_pytorch.gif
:width: 100%
```

:::{card-footer}
Открыть ноутбук {fas}`arrow-right`
:::
::::

:::::

---

## Глава 2. Кластеризация и снижение размерности (*Clustering & Reduction*)

Прежде чем обучать сложные модели, важно понимать структуру самих данных — даже если у них нет правильных ответов (*unsupervised learning*). **PCA** находит главные направления разброса данных и сжимает их без потери сути, а **K-Means** автоматически разбивает точки на похожие группы (кластеры).

:::::{grid} 1 1 2 2
:class-container: text-center
:gutter: 3

::::{grid-item-card}
:link: chapter2/pca
:link-type: doc
:class-header: bg-light

:::{card-header}
**Метод главных компонент (PCA)**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/pca/main/pca.gif
:width: 100%
```

:::{card-footer}
Открыть ноутбук {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: chapter2/k_means
:link-type: doc
:class-header: bg-light

:::{card-header}
**Кластеризация K-Means и метод локтя**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/k-means-clustering/main/k_means.gif
:width: 100%
```

:::{card-footer}
Открыть ноутбук {fas}`arrow-right`
:::
::::

:::::

---

## Глава 3. Линейные модели и функции активации (*Linear Models*)

Линейные модели — это «строительные кирпичики» нейросетей. **Перцептрон (*Perceptron*)** проводит плоскую границу между двумя классами, а **логистическая регрессия (*Logistic Regression*)** добавляет функцию активации **сигмоиду (*Sigmoid*)** и функцию потерь **бинарную кросс-энтропию (*Binary Cross-Entropy*)**, чтобы предсказывать плавные вероятности от 0 до 1.

:::::{grid} 1 1 2 2
:class-container: text-center
:gutter: 3

::::{grid-item-card}
:link: chapter3/perceptron
:link-type: doc
:class-header: bg-light

:::{card-header}
**Перцептрон (Perceptron)**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/perceptron/main/perceptron.gif
:width: 100%
```

:::{card-footer}
Открыть ноутбук {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: chapter3/logistic_regression
:link-type: doc
:class-header: bg-light

:::{card-header}
**Логистическая регрессия (Logistic Regression)**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/logistic-regression/main/logistic_regression.gif
:width: 100%
```

:::{card-footer}
Открыть ноутбук {fas}`arrow-right`
:::
::::

:::::

---

## Глава 4. Нейронные сети и автоэнкодеры (*Neural Networks*)

Если сложить несколько линейных слоёв друг за другом и вставить между ними нелинейные функции активации (`Tanh`, `ReLU`), модель сможет аппроксимировать сколь угодно сложные зависимости. Здесь ты разберёшь **обратное распространение ошибки (*Backpropagation*)** с нуля, увидишь, как каждый слой искривляет пространство (и почему глубокие сети страдают от **затухающих градиентов**), и соберёшь **автоэнкодер (*Autoencoder*)**, который сжимает рукописные цифры в 2 числа.

:::::{grid} 1 1 2 2
:class-container: text-center
:gutter: 3

::::{grid-item-card}
:link: chapter4/neural_network
:link-type: doc
:class-header: bg-light

:::{card-header}
**Нейронная сеть: аппроксимация функции**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/neural-network/main/neural_network.gif
:width: 100%
```

:::{card-footer}
Открыть ноутбук {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: chapter4/neural_network
:link-type: doc
:class-header: bg-light

:::{card-header}
**Ландшафт потерь и Backpropagation**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/neural-network/refs/heads/main/neural_network_loss_landscape.gif
:width: 100%
```

:::{card-footer}
Открыть ноутбук {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: chapter4/neural_network_weights
:link-type: doc
:class-header: bg-light

:::{card-header}
**Как слои нейросети «выпрямляют» данные (XOR)**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/neural-network/main/neural_network_weights.gif
:width: 100%
```

:::{card-footer}
Открыть ноутбук {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: chapter4/neural_network_weights
:link-type: doc
:class-header: bg-light

:::{card-header}
**Ландшафт потерь по слоям и затухающие градиенты**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/neural-network/refs/heads/main/neural_network_weights_loss_landscape.gif
:width: 100%
```

:::{card-footer}
Открыть ноутбук {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: chapter4/autoencoder
:link-type: doc
:class-header: bg-light

:::{card-header}
**Автоэнкодер: восстановление цифр MNIST**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/autoencoder/refs/heads/main/autoencoder.gif
:width: 100%
```

:::{card-footer}
Открыть ноутбук {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: chapter4/autoencoder
:link-type: doc
:class-header: bg-light

:::{card-header}
**Латентное пространство (Latent Space) автоэнкодера**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/autoencoder/refs/heads/main/autoencoder_latent_space.gif
:width: 100%
```

:::{card-footer}
Открыть ноутбук {fas}`arrow-right`
:::
::::

:::::

---

## Об источнике

Эта персональная версия адаптирована и дополнена подробными объяснениями формул и терминов на русском языке на основе открытого проекта [Machine Learning Visualized](https://github.com/gavinkhung/machine-learning-visualized) (автор: Gavin Hung, лицензия MIT).
