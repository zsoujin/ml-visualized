# Machine Learning Visualized

An interactive, visual textbook on machine learning from scratch: every model is broken down in both code (NumPy / PyTorch) and math — with symbol-by-symbol explanations, intuitive analogies, and training animations.

> **How to get the most out of this book:**
> 1. Start with the **[Math Symbols Cheat Sheet & ML Glossary](reference/math_symbols_and_glossary)** — keep it handy whenever you run into an unfamiliar symbol ($\nabla$, $\partial$, $\Sigma$, $\sigma$) or term.
> 2. Read the chapters in order — from **Chapter 1** to **Chapter 4**: each topic builds directly on the previous one.
> 3. Reinforce every topic by writing code in the **[Code Trainer](trainer/index)** — write Python + NumPy directly in your browser with automated tests, hints, and live visualizations, or experiment freely in the **[Sandbox](trainer/sandbox)**.

:::::{grid} 1 1 3 3
:gutter: 3

::::{grid-item-card}
:link: reference/math_symbols_and_glossary
:link-type: doc
:class-header: bg-light

:::{card-header}
**Math Symbols & ML Glossary**
:::

Every mathematical symbol ($\Sigma, \nabla, \partial, \sigma, \theta$), 5 core ML ideas explained intuitively, and a terminology glossary mapped to NumPy.

:::{card-footer}
Open reference {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: trainer/index
:link-type: doc
:class-header: bg-light

:::{card-header}
**Code Trainer (18 Exercises)**
:::

Implement Gradient Descent, Adam, PCA, K-Means, Perceptron, and Backpropagation from scratch in your browser — with unit tests, hints, and live plots of your code.

:::{card-footer}
Open trainer {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: trainer/sandbox
:link-type: doc
:class-header: bg-light

:::{card-header}
**Python + NumPy Sandbox**
:::

A free-form code editor with Matplotlib plotting and ready-made templates (Linear Regression, SGD vs Adam, K-Means, XOR Neural Network).

:::{card-footer}
Open sandbox {fas}`arrow-right`
:::
::::

:::::

---

## Chapter 1. Optimization

Optimization is the process of finding model parameters that minimize its error (*loss function*). Here we explore the foundation of all machine learning — **Gradient Descent** on linear regression — and then compare modern optimizers (**SGD, Momentum, RMSprop, Adam**) navigating a narrow valley.

:::::{grid} 1 1 2 2
:class-container: text-center
:gutter: 3

::::{grid-item-card}
:link: chapter1/linear_regression
:link-type: doc
:class-header: bg-light

:::{card-header}
**Linear Regression & Gradient Descent**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/gradient-descent/refs/heads/main/gradient_descent.gif
:width: 100%
```

:::{card-footer}
Open notebook {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: chapter1/optimizers
:link-type: doc
:class-header: bg-light

:::{card-header}
**Optimizers: SGD, Momentum, RMSprop, Adam**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/optimizers/refs/heads/main/optimizers_pytorch.gif
:width: 100%
```

:::{card-footer}
Open notebook {fas}`arrow-right`
:::
::::

:::::

---

## Chapter 2. Clustering & Dimensionality Reduction

Before training complex models, it helps to understand the structure of the data itself — even without labels (*unsupervised learning*). **PCA** discovers the main directions of variance and compresses data without losing its essence, while **K-Means** automatically groups similar points into clusters.

:::::{grid} 1 1 2 2
:class-container: text-center
:gutter: 3

::::{grid-item-card}
:link: chapter2/pca
:link-type: doc
:class-header: bg-light

:::{card-header}
**Principal Component Analysis (PCA)**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/pca/main/pca.gif
:width: 100%
```

:::{card-footer}
Open notebook {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: chapter2/k_means
:link-type: doc
:class-header: bg-light

:::{card-header}
**K-Means Clustering & the Elbow Method**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/k-means-clustering/main/k_means.gif
:width: 100%
```

:::{card-footer}
Open notebook {fas}`arrow-right`
:::
::::

:::::

---

## Chapter 3. Linear Models & Activation Functions

Linear models are the building blocks of neural networks. The **Perceptron** draws a flat separating boundary between two classes, while **Logistic Regression** adds the **Sigmoid** activation function and **Binary Cross-Entropy** loss to predict smooth probabilities between 0 and 1.

:::::{grid} 1 1 2 2
:class-container: text-center
:gutter: 3

::::{grid-item-card}
:link: chapter3/perceptron
:link-type: doc
:class-header: bg-light

:::{card-header}
**Perceptron**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/perceptron/main/perceptron.gif
:width: 100%
```

:::{card-footer}
Open notebook {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: chapter3/logistic_regression
:link-type: doc
:class-header: bg-light

:::{card-header}
**Logistic Regression**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/logistic-regression/main/logistic_regression.gif
:width: 100%
```

:::{card-footer}
Open notebook {fas}`arrow-right`
:::
::::

:::::

---

## Chapter 4. Neural Networks & Autoencoders

Stacking linear layers with non-linear activation functions (`Tanh`, `ReLU`) in between lets a model approximate arbitrarily complex functions. Here you will implement **Backpropagation** from scratch, see how each layer warps space (and why deep networks suffer from **vanishing gradients**), and build an **Autoencoder** that compresses handwritten digits down to just 2 numbers.

:::::{grid} 1 1 2 2
:class-container: text-center
:gutter: 3

::::{grid-item-card}
:link: chapter4/neural_network
:link-type: doc
:class-header: bg-light

:::{card-header}
**Neural Network: Function Approximation**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/neural-network/main/neural_network.gif
:width: 100%
```

:::{card-footer}
Open notebook {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: chapter4/neural_network
:link-type: doc
:class-header: bg-light

:::{card-header}
**Loss Landscape & Backpropagation**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/neural-network/refs/heads/main/neural_network_loss_landscape.gif
:width: 100%
```

:::{card-footer}
Open notebook {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: chapter4/neural_network_weights
:link-type: doc
:class-header: bg-light

:::{card-header}
**How Network Layers Unfold Data (XOR)**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/neural-network/main/neural_network_weights.gif
:width: 100%
```

:::{card-footer}
Open notebook {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: chapter4/neural_network_weights
:link-type: doc
:class-header: bg-light

:::{card-header}
**Per-Layer Loss Landscapes & Vanishing Gradients**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/neural-network/refs/heads/main/neural_network_weights_loss_landscape.gif
:width: 100%
```

:::{card-footer}
Open notebook {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: chapter4/autoencoder
:link-type: doc
:class-header: bg-light

:::{card-header}
**Autoencoder: Reconstructing MNIST Digits**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/autoencoder/refs/heads/main/autoencoder.gif
:width: 100%
```

:::{card-footer}
Open notebook {fas}`arrow-right`
:::
::::

::::{grid-item-card}
:link: chapter4/autoencoder
:link-type: doc
:class-header: bg-light

:::{card-header}
**Autoencoder Latent Space**
:::

```{image} https://raw.githubusercontent.com/gavinkhung/autoencoder/refs/heads/main/autoencoder_latent_space.gif
:width: 100%
```

:::{card-footer}
Open notebook {fas}`arrow-right`
:::
::::

:::::

---

## Credits

This personalized edition is adapted and expanded with detailed formula breakdowns, a glossary, and an in-browser code trainer based on the open-source project [Machine Learning Visualized](https://github.com/gavinkhung/machine-learning-visualized) (by Gavin Hung, MIT License).
