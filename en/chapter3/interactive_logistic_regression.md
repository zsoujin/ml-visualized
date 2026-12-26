# Interactive Logistic Regression

Adjust the sliders to watch how the S-shaped probability curve (**Sigmoid**) responds to changes in weight $w$ and bias $b$:

$$\hat{y} = \sigma(w x + b) = \frac{1}{1 + e^{-(w x + b)}}$$

> **What to notice:**
> - **Increasing $|w|$** makes the transition from $0$ to $1$ sharper (more step-like) — the model becomes more "confident" around the boundary.
> - **Negative $w$** mirrors the S-curve horizontally (probability $1$ on the left, $0$ on the right).
> - **Bias $b$** shifts the inflection point (where probability equals $0.5$) left or right along the $X$-axis.

<iframe
  src="https://marimo.app/l/cs19cb?show-code=false&embed=true"
  width="100%"
  height="800px"
  frameborder="0"
  style="min-height: 800px; height: 100vh;"
></iframe>
