$ErrorActionPreference = "Stop"

$files = @(
    @{ Dest = "chapter1/linear_regression.ipynb"; Url = "https://raw.githubusercontent.com/gavinkhung/gradient-descent/refs/heads/main/linear_regression.ipynb" }
    @{ Dest = "chapter1/REGRESSION-gradientDescent-data.txt"; Url = "https://raw.githubusercontent.com/gavinkhung/gradient-descent/refs/heads/main/REGRESSION-gradientDescent-data.txt" }
    @{ Dest = "chapter1/optimizers.ipynb"; Url = "https://raw.githubusercontent.com/gavinkhung/optimizers/refs/heads/main/optimizers.ipynb" }
    @{ Dest = "chapter2/pca.ipynb"; Url = "https://raw.githubusercontent.com/gavinkhung/pca/refs/heads/main/pca.ipynb" }
    @{ Dest = "chapter2/k_means.ipynb"; Url = "https://raw.githubusercontent.com/gavinkhung/k-means-clustering/refs/heads/main/k_means.ipynb" }
    @{ Dest = "chapter3/logistic_regression.ipynb"; Url = "https://raw.githubusercontent.com/gavinkhung/logistic-regression/refs/heads/main/logistic-regression.ipynb" }
    @{ Dest = "chapter3/perceptron.ipynb"; Url = "https://raw.githubusercontent.com/gavinkhung/perceptron/refs/heads/main/perceptron.ipynb" }
    @{ Dest = "chapter4/neural_network.ipynb"; Url = "https://raw.githubusercontent.com/gavinkhung/neural-network/refs/heads/main/neural_network.ipynb" }
    @{ Dest = "chapter4/neural_network_weights.ipynb"; Url = "https://raw.githubusercontent.com/gavinkhung/neural-network/refs/heads/main/neural_network_weights.ipynb" }
    @{ Dest = "chapter4/autoencoder.ipynb"; Url = "https://raw.githubusercontent.com/gavinkhung/autoencoder/refs/heads/main/autoencoder.ipynb" }
)

foreach ($item in $files) {
    Write-Host "Downloading $($item.Dest)..."
    curl.exe --fail --location --silent --show-error -o $item.Dest $item.Url
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to download $($item.Url)"
    }
}

Write-Host "All notebooks downloaded successfully."
