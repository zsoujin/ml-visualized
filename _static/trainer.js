/* ==========================================================================
   ML Visualized — Interactive In-Browser Python + NumPy Code Trainer
   Powered by Pyodide (WebAssembly Python) + CodeMirror 5 (with textarea fallback).
   Works both on http://localhost and directly via file:// HTML open.
   ========================================================================== */
(function () {
  "use strict";

  const PYODIDE_VERSION = "0.26.4";
  const PYODIDE_CDN = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
  const CM_CDN = "https://cdn.jsdelivr.net/npm/codemirror@5.65.16";
  const STORAGE_PREFIX = "ml_vis_trainer_v1_";

  let pyodidePromise = null;
  let pyodideInstance = null;
  let matplotlibLoaded = false;
  let cmLoadedPromise = null;
  const runtimeListeners = new Set();
  let runtimeState = { status: "idle", message: "Python (Pyodide + NumPy) запустится при первом запуске кода" };

  // ---------- Safe localStorage helpers ----------
  function storageGet(key, fallback) {
    try {
      const val = window.localStorage.getItem(STORAGE_PREFIX + key);
      return val !== null ? val : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(STORAGE_PREFIX + key, value);
    } catch (_) {
      /* ignore quota / privacy mode errors */
    }
  }

  function storageRemove(key) {
    try {
      window.localStorage.removeItem(STORAGE_PREFIX + key);
    } catch (_) {}
  }

  function getSolvedSet() {
    try {
      const raw = storageGet("solved_ids", "[]");
      const arr = JSON.parse(raw);
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) {
      return new Set();
    }
  }

  function markSolved(taskId, solved) {
    const set = getSolvedSet();
    if (solved) set.add(taskId);
    else set.delete(taskId);
    storageSet("solved_ids", JSON.stringify(Array.from(set)));
    document.dispatchEvent(new CustomEvent("mlt:progress-changed", { detail: { solvedIds: Array.from(set) } }));
  }

  function resetAllProgress() {
    const data = window.ML_TRAINER_DATA;
    if (data && Array.isArray(data.tasks)) {
      data.tasks.forEach((t) => storageRemove("code_" + t.id));
    }
    storageRemove("solved_ids");
    storageRemove("sandbox_code");
    document.dispatchEvent(new CustomEvent("mlt:progress-changed", { detail: { solvedIds: [] } }));
  }

  // ---------- Runtime status broadcast ----------
  function setRuntimeState(status, message) {
    runtimeState = { status, message };
    runtimeListeners.forEach((fn) => {
      try {
        fn(runtimeState);
      } catch (_) {}
    });
  }

  function onRuntimeState(fn) {
    runtimeListeners.add(fn);
    fn(runtimeState);
  }

  // ---------- Dynamic script / CSS loaders ----------
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        if (existing.dataset.loaded === "1") return resolve();
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(new Error("Не удалось загрузить " + src)), { once: true });
        return;
      }
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = () => {
        s.dataset.loaded = "1";
        resolve();
      };
      s.onerror = () => reject(new Error("Не удалось загрузить " + src));
      document.head.appendChild(s);
    });
  }

  function loadStylesheet(href) {
    if (document.querySelector(`link[href="${href}"]`)) return;
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = href;
    document.head.appendChild(l);
  }

  function ensureCodeMirror() {
    if (cmLoadedPromise) return cmLoadedPromise;
    cmLoadedPromise = (async () => {
      try {
        loadStylesheet(`${CM_CDN}/lib/codemirror.min.css`);
        loadStylesheet(`${CM_CDN}/theme/material-darker.min.css`);
        await loadScript(`${CM_CDN}/lib/codemirror.min.js`);
        await loadScript(`${CM_CDN}/mode/python/python.min.js`);
        await loadScript(`${CM_CDN}/addon/edit/matchbrackets.min.js`);
        await loadScript(`${CM_CDN}/addon/edit/closebrackets.min.js`);
        return typeof window.CodeMirror === "function";
      } catch (_) {
        return false;
      }
    })();
    return cmLoadedPromise;
  }

  // ---------- Pyodide Engine ----------
  async function ensurePyodide() {
    if (pyodideInstance) return pyodideInstance;
    if (pyodidePromise) return pyodidePromise;

    pyodidePromise = (async () => {
      try {
        setRuntimeState("loading", "Загрузка Python (WebAssembly)...");
        if (typeof window.loadPyodide !== "function") {
          await loadScript(PYODIDE_CDN + "pyodide.js");
        }
        setRuntimeState("loading", "Инициализация интерпретатора Python...");
        const py = await window.loadPyodide({ indexURL: PYODIDE_CDN });
        setRuntimeState("loading", "Загрузка NumPy...");
        await py.loadPackage(["numpy"]);

        // Install helper harness inside Python once
        await py.runPythonAsync(`
import sys, io, json, traceback, base64
import numpy as np

def _mlt_run_sandbox(user_code):
    stdout_buf = io.StringIO()
    stderr_buf = io.StringIO()
    old_out, old_err = sys.stdout, sys.stderr
    sys.stdout, sys.stderr = stdout_buf, stderr_buf
    images = []
    error_text = ""
    ns = {"__name__": "__main__", "np": np, "numpy": np}
    try:
        if "matplotlib" in sys.modules:
            import matplotlib.pyplot as plt
            plt.close("all")
        exec(compile(user_code, "<ваш_код.py>", "exec"), ns, ns)
        if "matplotlib.pyplot" in sys.modules:
            import matplotlib.pyplot as plt
            for fignum in plt.get_fignums():
                fig = plt.figure(fignum)
                buf = io.BytesIO()
                fig.savefig(buf, format="png", dpi=120, bbox_inches="tight")
                buf.seek(0)
                images.append(base64.b64encode(buf.read()).decode("ascii"))
            plt.close("all")
    except Exception:
        error_text = traceback.format_exc()
    finally:
        sys.stdout, sys.stderr = old_out, old_err
    return json.dumps({
        "stdout": stdout_buf.getvalue(),
        "stderr": stderr_buf.getvalue(),
        "error": error_text,
        "images": images,
    }, ensure_ascii=False)

def _mlt_run_exercise(user_code, test_code):
    stdout_buf = io.StringIO()
    stderr_buf = io.StringIO()
    old_out, old_err = sys.stdout, sys.stderr
    sys.stdout, sys.stderr = stdout_buf, stderr_buf
    results = []
    svg_visual = {"svg": "", "caption": ""}
    images = []
    error_text = ""

    def check(name, condition, detail=""):
        results.append({
            "name": str(name),
            "passed": bool(condition),
            "detail": "" if condition else str(detail),
        })

    def set_visual(svg_str, caption=""):
        svg_visual["svg"] = str(svg_str or "")
        svg_visual["caption"] = str(caption or "")

    ns = {"__name__": "__main__", "np": np, "numpy": np}
    try:
        if "matplotlib.pyplot" in sys.modules:
            import matplotlib.pyplot as plt
            plt.close("all")
        exec(compile(user_code, "<ваш_код.py>", "exec"), ns, ns)
        if "matplotlib.pyplot" in sys.modules:
            import matplotlib.pyplot as plt
            for fignum in plt.get_fignums():
                fig = plt.figure(fignum)
                buf = io.BytesIO()
                fig.savefig(buf, format="png", dpi=115, bbox_inches="tight")
                buf.seek(0)
                images.append(base64.b64encode(buf.read()).decode("ascii"))
            plt.close("all")
    except Exception:
        error_text = traceback.format_exc()
        sys.stdout, sys.stderr = old_out, old_err
        return json.dumps({
            "stdout": stdout_buf.getvalue(),
            "stderr": stderr_buf.getvalue(),
            "error": error_text,
            "tests": [],
            "all_passed": False,
            "svg": "",
            "svg_caption": "",
            "images": images,
        }, ensure_ascii=False)

    # Now execute tests in a separate namespace referencing user's namespace
    test_ns = dict(ns)
    test_ns["check"] = check
    test_ns["set_visual"] = set_visual
    test_ns["np"] = np
    try:
        exec(compile(test_code, "<автотесты.py>", "exec"), test_ns, test_ns)
    except Exception:
        error_text = traceback.format_exc()
    finally:
        sys.stdout, sys.stderr = old_out, old_err

    all_passed = (not error_text) and len(results) > 0 and all(r["passed"] for r in results)
    return json.dumps({
        "stdout": stdout_buf.getvalue(),
        "stderr": stderr_buf.getvalue(),
        "error": error_text,
        "tests": results,
        "all_passed": all_passed,
        "svg": svg_visual["svg"],
        "svg_caption": svg_visual["caption"],
        "images": images,
    }, ensure_ascii=False)
`);

        pyodideInstance = py;
        setRuntimeState("ready", "Python 3.12 + NumPy готов к работе ✓");
        return py;
      } catch (err) {
        pyodidePromise = null;
        setRuntimeState(
          "error",
          "Не удалось загрузить Pyodide (нужен интернет для первой загрузки с jsDelivr CDN): " + (err && err.message ? err.message : err)
        );
        throw err;
      }
    })();

    return pyodidePromise;
  }

  async function maybeLoadMatplotlib(code) {
    if (matplotlibLoaded) return;
    if (/\b(matplotlib|pyplot|plt\.)\b/.test(code)) {
      const py = await ensurePyodide();
      setRuntimeState("loading", "Загрузка Matplotlib для графиков...");
      await py.loadPackage(["matplotlib"]);
      await py.runPythonAsync(`
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
plt.show = lambda *args, **kwargs: None
`);
      matplotlibLoaded = true;
      setRuntimeState("ready", "Python 3.12 + NumPy + Matplotlib готов ✓");
    }
  }

  // ---------- Editor Factory (CodeMirror 5 + Textarea Fallback) ----------
  function createEditor(container, initialCode, onChange, onCheckShortcut, onRunShortcut) {
    const textarea = document.createElement("textarea");
    textarea.className = "mlt-editor-textarea";
    textarea.spellcheck = false;
    textarea.value = initialCode;
    container.appendChild(textarea);

    let cm = null;

    // Keyboard fallback for plain textarea
    textarea.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const val = textarea.value;
        textarea.value = val.substring(0, start) + "    " + val.substring(end);
        textarea.selectionStart = textarea.selectionEnd = start + 4;
        if (onChange) onChange(textarea.value);
      } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        if (onCheckShortcut) onCheckShortcut();
      } else if (e.key === "Enter" && e.shiftKey) {
        e.preventDefault();
        if (onRunShortcut) onRunShortcut();
      }
    });
    textarea.addEventListener("input", () => {
      if (onChange) onChange(textarea.value);
    });

    const isDark = () => document.documentElement.getAttribute("data-theme") === "dark";

    ensureCodeMirror().then((ok) => {
      if (!ok || !window.CodeMirror) return;
      const currentVal = textarea.value;
      cm = window.CodeMirror.fromTextArea(textarea, {
        mode: "python",
        theme: isDark() ? "material-darker" : "default",
        lineNumbers: true,
        indentUnit: 4,
        tabSize: 4,
        indentWithTabs: false,
        matchBrackets: true,
        autoCloseBrackets: true,
        viewportMargin: Infinity,
        extraKeys: {
          Tab: (editor) => {
            if (editor.somethingSelected()) {
              editor.indentSelection("add");
            } else {
              editor.replaceSelection("    ", "end");
            }
          },
          "Shift-Tab": (editor) => editor.indentSelection("subtract"),
          "Ctrl-Enter": () => onCheckShortcut && onCheckShortcut(),
          "Cmd-Enter": () => onCheckShortcut && onCheckShortcut(),
          "Shift-Enter": () => onRunShortcut && onRunShortcut(),
        },
      });
      cm.setValue(currentVal);
      cm.on("change", () => {
        if (onChange) onChange(cm.getValue());
      });

      // Keep theme synced when user toggles PyData light/dark theme
      const obs = new MutationObserver(() => {
        if (cm) cm.setOption("theme", isDark() ? "material-darker" : "default");
      });
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    });

    return {
      getValue() {
        return cm ? cm.getValue() : textarea.value;
      },
      setValue(val) {
        if (cm) cm.setValue(val);
        else textarea.value = val;
      },
    };
  }

  // ---------- HTML Escaping ----------
  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ---------- Runtime Status Bar ----------
  function renderRuntimeBar(el) {
    el.className = "mlt-runtime-bar";
    el.innerHTML = `
      <div class="mlt-runtime-status">
        <span class="mlt-dot" data-role="dot"></span>
        <span data-role="msg"></span>
      </div>
      <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
        <span class="mlt-shortcuts-hint"><kbd>Ctrl</kbd>+<kbd>Enter</kbd> проверить &nbsp;·&nbsp; <kbd>Shift</kbd>+<kbd>Enter</kbd> запустить</span>
        <button type="button" class="mlt-btn" data-role="warmup" style="padding:0.28rem 0.65rem;font-size:0.8rem;">⚡ Прогреть Python</button>
      </div>
    `;
    const dot = el.querySelector('[data-role="dot"]');
    const msg = el.querySelector('[data-role="msg"]');
    const warmupBtn = el.querySelector('[data-role="warmup"]');

    onRuntimeState((st) => {
      dot.className = "mlt-dot " + (st.status === "idle" ? "" : st.status);
      msg.textContent = st.message;
      if (st.status === "ready") {
        warmupBtn.style.display = "none";
      } else if (st.status === "loading") {
        warmupBtn.disabled = true;
        warmupBtn.textContent = "Загрузка...";
      } else {
        warmupBtn.disabled = false;
        warmupBtn.textContent = "⚡ Прогреть Python";
      }
    });

    warmupBtn.addEventListener("click", () => {
      ensurePyodide().catch(() => {});
    });
  }

  // ---------- Render Single Exercise Widget ----------
  function renderExerciseWidget(el, task) {
    const solved = getSolvedSet().has(task.id);
    const savedCode = storageGet("code_" + task.id, null);
    const initialCode = savedCode !== null ? savedCode : task.starterCode;

    const diffClass =
      task.difficulty === "Базовый"
        ? "mlt-badge-easy"
        : task.difficulty === "Средний"
        ? "mlt-badge-medium"
        : "mlt-badge-hard";

    el.className = "mlt-card" + (solved ? " mlt-solved" : "");
    el.id = "task-" + task.id;
    el.innerHTML = `
      <div class="mlt-card-header">
        <div class="mlt-card-title-wrap">
          <h3 class="mlt-card-title">${esc(task.title)}</h3>
          <span class="mlt-badge ${diffClass}">${esc(task.difficulty)}</span>
          ${task.hasVisual ? '<span class="mlt-badge mlt-badge-visual">📊 с графиком</span>' : ""}
          <span class="mlt-badge mlt-badge-solved">✓ Решено</span>
        </div>
      </div>
      <div class="mlt-card-body">
        <div class="mlt-desc">${task.descriptionHtml}</div>
        <div class="mlt-editor-wrap">
          <div class="mlt-editor-topbar">
            <span>Python 3 + NumPy (<code>np</code> уже импортирован)</span>
            <span data-role="saved-indicator"></span>
          </div>
          <div data-role="editor-mount"></div>
        </div>
        <div class="mlt-toolbar">
          <button type="button" class="mlt-btn mlt-btn-primary" data-action="check">▶ Проверить решение</button>
          <button type="button" class="mlt-btn mlt-btn-run" data-action="run">⚙ Запустить код</button>
          <button type="button" class="mlt-btn" data-action="hint">💡 Подсказка <span data-role="hint-count">(0/${task.hints.length})</span></button>
          <button type="button" class="mlt-btn" data-action="solution">👁 Решение</button>
          <span class="mlt-spacer"></span>
          <button type="button" class="mlt-btn mlt-btn-ghost" data-action="reset">↺ Сбросить</button>
        </div>
        <div class="mlt-panel mlt-hint-panel" data-role="hint-panel">
          <div class="mlt-hint-header">
            <span>💡 Подсказки</span>
            <button type="button" class="mlt-btn" data-action="more-hint" style="padding:0.2rem 0.55rem;font-size:0.78rem;">Ещё подсказку</button>
          </div>
          <div data-role="hint-list"></div>
        </div>
        <div class="mlt-panel mlt-solution-panel" data-role="solution-panel">
          <div class="mlt-solution-header">
            <span>Эталонное решение</span>
            <button type="button" class="mlt-btn" data-action="insert-solution" style="padding:0.22rem 0.65rem;font-size:0.8rem;">Вставить в редактор</button>
          </div>
          <pre class="mlt-solution-pre"><code>${esc(task.solutionCode)}</code></pre>
        </div>
        <div class="mlt-output-area" data-role="output"></div>
      </div>
    `;

    const editorMount = el.querySelector('[data-role="editor-mount"]');
    const savedIndicator = el.querySelector('[data-role="saved-indicator"]');
    const checkBtn = el.querySelector('[data-action="check"]');
    const runBtn = el.querySelector('[data-action="run"]');
    const hintBtn = el.querySelector('[data-action="hint"]');
    const hintCountEl = el.querySelector('[data-role="hint-count"]');
    const moreHintBtn = el.querySelector('[data-action="more-hint"]');
    const hintPanel = el.querySelector('[data-role="hint-panel"]');
    const hintList = el.querySelector('[data-role="hint-list"]');
    const solutionBtn = el.querySelector('[data-action="solution"]');
    const solutionPanel = el.querySelector('[data-role="solution-panel"]');
    const insertSolutionBtn = el.querySelector('[data-action="insert-solution"]');
    const resetBtn = el.querySelector('[data-action="reset"]');
    const outputEl = el.querySelector('[data-role="output"]');

    let saveTimer = null;
    const editor = createEditor(
      editorMount,
      initialCode,
      (val) => {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
          storageSet("code_" + task.id, val);
          savedIndicator.textContent = "Черновик сохранён";
          setTimeout(() => {
            if (savedIndicator.textContent === "Черновик сохранён") savedIndicator.textContent = "";
          }, 1800);
        }, 350);
      },
      () => executeTask(true),
      () => executeTask(false)
    );

    // Progressive hints
    let revealedHints = 0;
    function updateHintsUI() {
      hintCountEl.textContent = `(${revealedHints}/${task.hints.length})`;
      hintList.innerHTML = task.hints
        .slice(0, revealedHints)
        .map((h, i) => `<div class="mlt-hint-item"><strong>Шаг ${i + 1}:</strong> ${h}</div>`)
        .join("");
      moreHintBtn.style.display = revealedHints < task.hints.length ? "inline-flex" : "none";
    }

    hintBtn.addEventListener("click", () => {
      if (!hintPanel.classList.contains("open")) {
        if (revealedHints === 0 && task.hints.length > 0) revealedHints = 1;
        updateHintsUI();
        hintPanel.classList.add("open");
      } else {
        hintPanel.classList.remove("open");
      }
    });

    moreHintBtn.addEventListener("click", () => {
      if (revealedHints < task.hints.length) {
        revealedHints++;
        updateHintsUI();
      }
    });

    solutionBtn.addEventListener("click", () => {
      solutionPanel.classList.toggle("open");
    });

    insertSolutionBtn.addEventListener("click", () => {
      editor.setValue(task.solutionCode);
      storageSet("code_" + task.id, task.solutionCode);
      solutionPanel.classList.remove("open");
    });

    resetBtn.addEventListener("click", () => {
      editor.setValue(task.starterCode);
      storageRemove("code_" + task.id);
      outputEl.classList.remove("visible");
      outputEl.innerHTML = "";
    });

    async function executeTask(withTests) {
      const code = editor.getValue();
      checkBtn.disabled = true;
      runBtn.disabled = true;
      outputEl.classList.add("visible");
      outputEl.innerHTML = `<div class="mlt-verdict info">⏳ Выполняем код в Python...</div>`;

      try {
        const py = await ensurePyodide();
        await maybeLoadMatplotlib(code);

        py.globals.set("_mlt_user_code", code);
        let rawJson;
        if (withTests) {
          py.globals.set("_mlt_test_code", task.testCode);
          rawJson = await py.runPythonAsync("_mlt_run_exercise(_mlt_user_code, _mlt_test_code)");
        } else {
          rawJson = await py.runPythonAsync("_mlt_run_sandbox(_mlt_user_code)");
        }
        const res = JSON.parse(rawJson);

        let html = "";
        if (withTests) {
          const passedCount = (res.tests || []).filter((t) => t.passed).length;
          const totalCount = (res.tests || []).length;
          if (res.all_passed) {
            markSolved(task.id, true);
            el.classList.add("mlt-solved");
            html += `<div class="mlt-verdict pass"><span>🎉 Отлично! Все тесты пройдены (${passedCount}/${totalCount})</span></div>`;
          } else if (res.error && totalCount === 0) {
            html += `<div class="mlt-verdict fail"><span>❌ Ошибка выполнения Python</span></div>`;
          } else {
            html += `<div class="mlt-verdict fail"><span>❌ Пройдено тестов: ${passedCount} из ${totalCount}. Проверь детали ниже</span></div>`;
          }

          if (res.tests && res.tests.length > 0) {
            html += `<ul class="mlt-tests-list">`;
            res.tests.forEach((t) => {
              html += `<li class="mlt-test-item ${t.passed ? "pass" : "fail"}">
                <div><strong>${t.passed ? "✅" : "❌"} ${esc(t.name)}</strong></div>
                ${t.detail ? `<div class="mlt-test-detail">${esc(t.detail)}</div>` : ""}
              </li>`;
            });
            html += `</ul>`;
          }
        } else {
          if (res.error) {
            html += `<div class="mlt-verdict fail"><span>❌ Ошибка выполнения</span></div>`;
          } else {
            html += `<div class="mlt-verdict info"><span>✓ Код выполнен (режим свободного запуска — без проверки автотестов)</span></div>`;
          }
        }

        if (res.stdout && res.stdout.trim()) {
          html += `<div class="mlt-console-label">Вывод (stdout)</div><pre class="mlt-console">${esc(res.stdout)}</pre>`;
        }
        if (res.stderr && res.stderr.trim()) {
          html += `<div class="mlt-console-label">Предупреждения (stderr)</div><pre class="mlt-console stderr">${esc(res.stderr)}</pre>`;
        }
        if (res.error && res.error.trim()) {
          if (/NoneType/.test(res.error)) {
            html += `<div class="mlt-verdict info"><span>💡 Подсказка: похоже, твоя функция пока возвращает <code>None</code> — замени <code>pass</code> на <code>return ...</code></span></div>`;
          }
          html += `<div class="mlt-console-label">Трассировка ошибки (Traceback)</div><pre class="mlt-console stderr">${esc(res.error)}</pre>`;
        }
        if (res.svg && res.svg.trim()) {
          html += `<div class="mlt-visual-box">
            ${res.svg_caption ? `<div class="mlt-visual-caption">${esc(res.svg_caption)}</div>` : ""}
            ${res.svg}
          </div>`;
        }
        if (res.images && res.images.length > 0) {
          html += `<div class="mlt-visual-box"><div class="mlt-visual-caption">Графики Matplotlib</div>`;
          res.images.forEach((b64) => {
            html += `<img src="data:image/png;base64,${b64}" alt="Matplotlib figure" />`;
          });
          html += `</div>`;
        }

        outputEl.innerHTML = html;
      } catch (err) {
        outputEl.innerHTML = `<div class="mlt-verdict fail"><span>❌ ${esc(err && err.message ? err.message : String(err))}</span></div>`;
      } finally {
        checkBtn.disabled = false;
        runBtn.disabled = false;
      }
    }

    checkBtn.addEventListener("click", () => executeTask(true));
    runBtn.addEventListener("click", () => executeTask(false));

    // Sync solved visual if changed elsewhere
    document.addEventListener("mlt:progress-changed", () => {
      el.classList.toggle("mlt-solved", getSolvedSet().has(task.id));
    });
  }

  // ---------- Render Free Sandbox Widget ----------
  function renderSandboxWidget(el) {
    const presets = (window.ML_TRAINER_DATA && window.ML_TRAINER_DATA.sandboxPresets) || [];
    const saved = storageGet("sandbox_code", null);
    const defaultCode = saved !== null ? saved : presets[0] ? presets[0].code : "import numpy as np\nprint('Hello ML!')\n";

    el.className = "mlt-card";
    el.innerHTML = `
      <div class="mlt-card-header">
        <div class="mlt-card-title-wrap">
          <h3 class="mlt-card-title">🧪 Свободная песочница Python + NumPy + Matplotlib</h3>
          <span class="mlt-badge mlt-badge-visual">любой код и графики</span>
        </div>
      </div>
      <div class="mlt-card-body">
        <div class="mlt-presets-bar">
          <span class="mlt-presets-label">Готовые шаблоны:</span>
          ${presets
            .map(
              (p, idx) =>
                `<button type="button" class="mlt-preset-chip ${idx === 0 && saved === null ? "active" : ""}" data-preset-idx="${idx}">${esc(p.name)}</button>`
            )
            .join("")}
        </div>
        <div class="mlt-editor-wrap">
          <div class="mlt-editor-topbar">
            <span>sandbox.py — можно использовать <code>numpy</code> и <code>matplotlib.pyplot as plt</code></span>
            <span data-role="saved-indicator"></span>
          </div>
          <div data-role="editor-mount"></div>
        </div>
        <div class="mlt-toolbar">
          <button type="button" class="mlt-btn mlt-btn-primary" data-action="run">▶ Запустить код (Ctrl+Enter)</button>
          <span class="mlt-spacer"></span>
          <button type="button" class="mlt-btn mlt-btn-ghost" data-action="clear">Очистить вывод</button>
        </div>
        <div class="mlt-output-area" data-role="output"></div>
      </div>
    `;

    const editorMount = el.querySelector('[data-role="editor-mount"]');
    const runBtn = el.querySelector('[data-action="run"]');
    const clearBtn = el.querySelector('[data-action="clear"]');
    const outputEl = el.querySelector('[data-role="output"]');
    const presetChips = el.querySelectorAll(".mlt-preset-chip");

    const editor = createEditor(
      editorMount,
      defaultCode,
      (val) => storageSet("sandbox_code", val),
      () => runSandbox(),
      () => runSandbox()
    );

    presetChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const idx = Number(chip.getAttribute("data-preset-idx"));
        if (presets[idx]) {
          presetChips.forEach((c) => c.classList.remove("active"));
          chip.classList.add("active");
          editor.setValue(presets[idx].code);
          storageSet("sandbox_code", presets[idx].code);
        }
      });
    });

    clearBtn.addEventListener("click", () => {
      outputEl.classList.remove("visible");
      outputEl.innerHTML = "";
    });

    async function runSandbox() {
      const code = editor.getValue();
      runBtn.disabled = true;
      outputEl.classList.add("visible");
      outputEl.innerHTML = `<div class="mlt-verdict info">⏳ Выполняем Python-код...</div>`;
      try {
        const py = await ensurePyodide();
        await maybeLoadMatplotlib(code);
        py.globals.set("_mlt_user_code", code);
        const raw = await py.runPythonAsync("_mlt_run_sandbox(_mlt_user_code)");
        const res = JSON.parse(raw);

        let html = "";
        if (res.error) {
          html += `<div class="mlt-verdict fail"><span>❌ Ошибка выполнения</span></div>`;
        } else {
          html += `<div class="mlt-verdict pass"><span>✓ Код выполнен успешно</span></div>`;
        }
        if (res.stdout && res.stdout.trim()) {
          html += `<div class="mlt-console-label">Вывод (stdout)</div><pre class="mlt-console">${esc(res.stdout)}</pre>`;
        } else if (!res.error && (!res.images || res.images.length === 0)) {
          html += `<div class="mlt-console-label">Вывод</div><pre class="mlt-console">(нет вывода — добавь print(...) или plt.plot(...))</pre>`;
        }
        if (res.stderr && res.stderr.trim()) {
          html += `<div class="mlt-console-label">stderr</div><pre class="mlt-console stderr">${esc(res.stderr)}</pre>`;
        }
        if (res.error && res.error.trim()) {
          html += `<div class="mlt-console-label">Traceback</div><pre class="mlt-console stderr">${esc(res.error)}</pre>`;
        }
        if (res.images && res.images.length > 0) {
          html += `<div class="mlt-visual-box"><div class="mlt-visual-caption">Графики Matplotlib</div>`;
          res.images.forEach((b64) => {
            html += `<img src="data:image/png;base64,${b64}" alt="Matplotlib figure" />`;
          });
          html += `</div>`;
        }
        outputEl.innerHTML = html;
      } catch (err) {
        outputEl.innerHTML = `<div class="mlt-verdict fail"><span>❌ ${esc(err && err.message ? err.message : String(err))}</span></div>`;
      } finally {
        runBtn.disabled = false;
      }
    }

    runBtn.addEventListener("click", runSandbox);
  }

  // ---------- Render Progress Dashboard (on trainer/index.html) ----------
  function renderDashboard(el) {
    const data = window.ML_TRAINER_DATA;
    if (!data || !Array.isArray(data.tasks)) return;

    let currentFilter = "all";

    function draw() {
      const solvedSet = getSolvedSet();
      const total = data.tasks.length;
      const solvedCount = data.tasks.filter((t) => solvedSet.has(t.id)).length;
      const pct = total ? Math.round((solvedCount / total) * 100) : 0;

      const chapters = [
        { num: 1, title: "Глава 1. Оптимизация", page: "chapter1_practice.html" },
        { num: 2, title: "Глава 2. Кластеризация и PCA", page: "chapter2_practice.html" },
        { num: 3, title: "Глава 3. Линейные модели", page: "chapter3_practice.html" },
        { num: 4, title: "Глава 4. Нейросети и автоэнкодер", page: "chapter4_practice.html" },
      ];

      const filteredTasks = data.tasks.filter((t) => {
        if (currentFilter === "all") return true;
        if (currentFilter === "todo") return !solvedSet.has(t.id);
        if (currentFilter === "done") return solvedSet.has(t.id);
        return String(t.chapter) === currentFilter;
      });

      el.className = "mlt-dashboard";
      el.innerHTML = `
        <div class="mlt-dashboard-top">
          <h3 class="mlt-dashboard-title">📈 Твой прогресс в тренажёре</h3>
          <div style="display:flex;align-items:center;gap:0.75rem;">
            <span class="mlt-dashboard-stats">Решено: ${solvedCount} из ${total} (${pct}%)</span>
            <button type="button" class="mlt-btn mlt-btn-ghost" data-action="reset-all" style="font-size:0.78rem;padding:0.22rem 0.55rem;">Сбросить прогресс</button>
          </div>
        </div>
        <div class="mlt-progress-track">
          <div class="mlt-progress-fill" style="width:${pct}%"></div>
        </div>
        <div class="mlt-chapter-grid">
          ${chapters
            .map((ch) => {
              const chTasks = data.tasks.filter((t) => t.chapter === ch.num);
              const chSolved = chTasks.filter((t) => solvedSet.has(t.id)).length;
              const isComplete = chTasks.length > 0 && chSolved === chTasks.length;
              return `<a class="mlt-chapter-card" href="${ch.page}">
                <div class="mlt-chapter-card-title">${esc(ch.title)}</div>
                <div class="mlt-chapter-card-meta">
                  <span>Открыть практику →</span>
                  <span class="mlt-chapter-pill ${isComplete ? "complete" : ""}">${chSolved} / ${chTasks.length}</span>
                </div>
              </a>`;
            })
            .join("")}
        </div>
        <div class="mlt-filter-row">
          <button type="button" class="mlt-filter-btn ${currentFilter === "all" ? "active" : ""}" data-filter="all">Все (${total})</button>
          <button type="button" class="mlt-filter-btn ${currentFilter === "todo" ? "active" : ""}" data-filter="todo">Нерешённые (${total - solvedCount})</button>
          <button type="button" class="mlt-filter-btn ${currentFilter === "done" ? "active" : ""}" data-filter="done">Решённые (${solvedCount})</button>
          <button type="button" class="mlt-filter-btn ${currentFilter === "1" ? "active" : ""}" data-filter="1">Глава 1</button>
          <button type="button" class="mlt-filter-btn ${currentFilter === "2" ? "active" : ""}" data-filter="2">Глава 2</button>
          <button type="button" class="mlt-filter-btn ${currentFilter === "3" ? "active" : ""}" data-filter="3">Глава 3</button>
          <button type="button" class="mlt-filter-btn ${currentFilter === "4" ? "active" : ""}" data-filter="4">Глава 4</button>
        </div>
        <div class="mlt-dashboard-tasks-list">
          ${
            filteredTasks.length === 0
              ? `<div style="padding:0.8rem;color:var(--mlt-text-muted);font-size:0.9rem;">В этом фильтре пока нет задач.</div>`
              : filteredTasks
                  .map((t) => {
                    const isSolved = solvedSet.has(t.id);
                    const diffClass =
                      t.difficulty === "Базовый"
                        ? "mlt-badge-easy"
                        : t.difficulty === "Средний"
                        ? "mlt-badge-medium"
                        : "mlt-badge-hard";
                    return `<a class="mlt-task-row" href="chapter${t.chapter}_practice.html#task-${t.id}">
                      <span class="mlt-task-row-left">
                        <span class="mlt-task-check ${isSolved ? "solved" : ""}">✓</span>
                        <span><strong>${esc(t.title)}</strong></span>
                      </span>
                      <span style="display:flex;align-items:center;gap:0.45rem;">
                        <span class="mlt-badge ${diffClass}">${esc(t.difficulty)}</span>
                      </span>
                    </a>`;
                  })
                  .join("")
          }
        </div>
      `;

      el.querySelectorAll("[data-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          currentFilter = btn.getAttribute("data-filter");
          draw();
        });
      });

      const resetAllBtn = el.querySelector('[data-action="reset-all"]');
      if (resetAllBtn) {
        resetAllBtn.addEventListener("click", () => {
          if (window.confirm("Сбросить прогресс и сохранённый код во всех задачах тренажёра?")) {
            resetAllProgress();
            draw();
          }
        });
      }
    }

    draw();
    document.addEventListener("mlt:progress-changed", draw);
  }

  // ---------- Bootstrap on DOMContentLoaded ----------
  function initTrainer() {
    const data = window.ML_TRAINER_DATA;
    const taskMap = new Map();
    if (data && Array.isArray(data.tasks)) {
      data.tasks.forEach((t) => taskMap.set(t.id, t));
    }

    document.querySelectorAll(".mlt-runtime-mount").forEach(renderRuntimeBar);
    document.querySelectorAll(".mlt-dashboard-mount").forEach(renderDashboard);
    document.querySelectorAll(".mlt-sandbox-mount").forEach(renderSandboxWidget);

    document.querySelectorAll(".mlt-exercise-mount[data-task-id]").forEach((el) => {
      const id = el.getAttribute("data-task-id");
      const task = taskMap.get(id);
      if (task) {
        renderExerciseWidget(el, task);
      } else {
        el.innerHTML = `<div class="mlt-verdict fail">Задача "${esc(id)}" не найдена.</div>`;
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTrainer);
  } else {
    initTrainer();
  }
})();
