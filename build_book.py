#!/usr/bin/env python3
"""Build both Russian (/) and English (/en/) editions of Machine Learning Visualized."""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
EN_SRC_TEMPLATES = ROOT / "en"
EN_NB_I18N_DIR = EN_SRC_TEMPLATES / "notebooks_i18n"
BUILD_DIR = ROOT / "_build"
HTML_DIR = BUILD_DIR / "html"
EN_WORK_SRC = BUILD_DIR / "en_src"
EN_WORK_OUT = BUILD_DIR / "en_out"

NOTEBOOK_PATHS = [
    "chapter1/linear_regression.ipynb",
    "chapter1/optimizers.ipynb",
    "chapter2/pca.ipynb",
    "chapter2/k_means.ipynb",
    "chapter3/perceptron.ipynb",
    "chapter3/logistic_regression.ipynb",
    "chapter4/neural_network.ipynb",
    "chapter4/neural_network_weights.ipynb",
    "chapter4/autoencoder.ipynb",
]


def run_jb_build(source_dir: Path, path_output: Path | None = None) -> None:
    jb_exe = shutil.which("jupyter-book") or "jupyter-book"
    cmd = [jb_exe, "build", str(source_dir)]
    if path_output is not None:
        cmd.extend(["--path-output", str(path_output)])
    print(f"[build_book] Running: {' '.join(cmd)}", flush=True)
    subprocess.run(cmd, cwd=str(ROOT), check=True)


def prepare_english_sources() -> None:
    if EN_WORK_SRC.exists():
        shutil.rmtree(EN_WORK_SRC)
    EN_WORK_SRC.mkdir(parents=True, exist_ok=True)

    # Copy English markdown files, _config.yml, _toc.yml (skip notebooks_i18n/)
    for item in EN_SRC_TEMPLATES.rglob("*"):
        if EN_NB_I18N_DIR in item.parents or item == EN_NB_I18N_DIR:
            continue
        rel = item.relative_to(EN_SRC_TEMPLATES)
        dest = EN_WORK_SRC / rel
        if item.is_dir():
            dest.mkdir(parents=True, exist_ok=True)
        else:
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(item, dest)

    # Copy shared static files and visual assets
    shutil.copytree(ROOT / "_static", EN_WORK_SRC / "_static", dirs_exist_ok=True)
    if (ROOT / "logo.png").exists():
        shutil.copy2(ROOT / "logo.png", EN_WORK_SRC / "logo.png")
    if (ROOT / "chapter4" / "plot").exists():
        shutil.copytree(
            ROOT / "chapter4" / "plot",
            EN_WORK_SRC / "chapter4" / "plot",
            dirs_exist_ok=True,
        )

    # Generate English notebooks by swapping only markdown cells (preserving all code & outputs)
    for rel_nb in NOTEBOOK_PATHS:
        src_nb = ROOT / rel_nb
        i18n_key = rel_nb.replace("/", "_").replace(".ipynb", ".json")
        i18n_file = EN_NB_I18N_DIR / i18n_key
        if not i18n_file.exists():
            raise FileNotFoundError(f"Missing English notebook translation: {i18n_file}")

        nb_data = json.loads(src_nb.read_text(encoding="utf-8"))
        translations: dict[str, str] = json.loads(i18n_file.read_text(encoding="utf-8"))

        md_indices = [
            str(idx)
            for idx, cell in enumerate(nb_data.get("cells", []))
            if cell.get("cell_type") == "markdown"
        ]
        missing = [idx for idx in md_indices if idx not in translations]
        if missing:
            raise ValueError(
                f"Translation {i18n_file.name} is missing markdown cell indices: {missing}"
            )

        for idx, cell in enumerate(nb_data.get("cells", [])):
            if cell.get("cell_type") == "markdown":
                translated_text = translations[str(idx)]
                cell["source"] = translated_text.splitlines(keepends=True)

        dest_nb = EN_WORK_SRC / rel_nb
        dest_nb.parent.mkdir(parents=True, exist_ok=True)
        dest_nb.write_text(
            json.dumps(nb_data, ensure_ascii=False, indent=1),
            encoding="utf-8",
        )


def build_ru() -> None:
    print("[build_book] Building Russian edition -> _build/html/", flush=True)
    run_jb_build(ROOT)
    # Ensure updated CSS/JS assets are always synced even on incremental Sphinx builds
    shutil.copytree(ROOT / "_static", HTML_DIR / "_static", dirs_exist_ok=True)


def build_en() -> None:
    print("[build_book] Preparing English sources -> _build/en_src/", flush=True)
    prepare_english_sources()

    if EN_WORK_OUT.exists():
        shutil.rmtree(EN_WORK_OUT)
    EN_WORK_OUT.mkdir(parents=True, exist_ok=True)

    print("[build_book] Building English edition -> _build/html/en/", flush=True)
    run_jb_build(EN_WORK_SRC, path_output=EN_WORK_OUT)

    built_en_html = EN_WORK_OUT / "_build" / "html"
    if not built_en_html.exists():
        raise RuntimeError(f"Expected English HTML output at {built_en_html}")

    dest_en_html = HTML_DIR / "en"
    if dest_en_html.exists():
        shutil.rmtree(dest_en_html)
    HTML_DIR.mkdir(parents=True, exist_ok=True)
    shutil.copytree(built_en_html, dest_en_html)


def main() -> None:
    parser = argparse.ArgumentParser(description="Build RU + EN Jupyter Book editions.")
    parser.add_argument("--only-ru", action="store_true", help="Build only Russian edition")
    parser.add_argument("--only-en", action="store_true", help="Build only English edition")
    args = parser.parse_args()

    if not args.only_en:
        build_ru()
    if not args.only_ru:
        build_en()

    HTML_DIR.mkdir(parents=True, exist_ok=True)
    (HTML_DIR / ".nojekyll").touch()
    print("[build_book] Done! RU: _build/html/index.html | EN: _build/html/en/index.html")


if __name__ == "__main__":
    main()
