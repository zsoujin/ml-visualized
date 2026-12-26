# Interactive Perceptron

Drag the sliders for the weights and bias to see how the **linear decision boundary** moves:

$$w_1 x_1 + w_2 x_2 + b = 0$$

> **What to notice:**
> - **Weights $w_1, w_2$** define the **normal vector** — rotating the separating line.
> - **Bias $b$** shifts the line parallel to itself (closer to or farther from the origin).
> - Points on one side of the line receive class $+1$, and on the other side class $-1$. The Perceptron's goal is to rotate and shift the line until both classes sit cleanly on opposite sides.

<iframe
  src="https://marimo.app/l/50ccg0?show-code=false&embed=true"
  width="100%"
  height="800px"
  frameborder="0"
  style="min-height: 800px; height: 100vh;"
></iframe>
