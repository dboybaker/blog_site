/**
 * Benchmarks Page — Word500 tab (Dec 2026 redesign)
 *
 * Word500 is a 6-board puzzle benchmark (10 samples/board). Each model
 * contributes its NEWEST run only (merged at load time, one row per model).
 * Vision boards are image-based; the three NoVision boards are text-only
 * variants, so a NoVision-only model shows dashes for the vision boards.
 *
 * Data: assets/data/word500.json (tools/ingest_benchmark_rerun.py;
 * schema word500-run/1). "Correct" is a word-level score, NOT derived
 * from per-sample correctness.
 */
(async function () {
  "use strict";

  const scriptTag = document.currentScript;
  const w500Url = scriptTag.dataset.word500Url || "/benchmarks/word500.json";
  const rawData = await fetch(w500Url).then((r) => r.json());

  // Newest run per model (runs sorted newest-first by run_id).
  const sortedRuns = [...rawData.runs].sort((a, b) => (a.run_id < b.run_id ? 1 : -1));
  const models = {};
  sortedRuns.forEach((run) => {
    run.models.forEach((model) => {
      if (!models[model]) models[model] = { run, results: run.results[model] };
    });
  });
  const modelNames = Object.keys(models).sort();
  const MAX_COMPARE = 4;
  const TEST_STATE_KEY = "word500.active-tests.v2";

  const testDefs = sortedRuns[0].tests.map((t) => {
    // Short display names: Smoke / Poker / Hoard, NoVision as -NV.
    const base = t.name.replace(/-NoVision$/, "").replace(/Word500$/, "");
    return { name: t.name, vision: t.vision, label: t.vision ? base : base + "-NV" };
  });
  const TEST_GROUPS = [
    { id: "vision", label: "Vision", tests: testDefs.filter((t) => t.vision) },
    { id: "novision", label: "No Vision", tests: testDefs.filter((t) => !t.vision) },
  ];

  const $ = (s) => document.querySelector(s);
  const thead = $("#w500TableHead");
  const tbody = $("#w500TableBody");
  const filterBox = $("#w500TestFilter");
  const modelInput = $("#w500ModelFilter");
  const completeOnlyInput = $("#w500CompleteOnly");
  const sortMetricSel = $("#w500SortMetric");
  const compareBtn = $("#w500CompareBtn");
  const backBtn = $("#w500BackBtn");
  const tableView = $("#w500TableView");
  const compareView = $("#w500CompareView");
  const noResults = $("#w500NoResults");
  const runMetaEl = $("#w500RunMeta");
  const modal = $("#benchModelModal");
  const modalTitle = $("#benchModalTitle");
  const modalBody = $("#benchModalBody");
  const compareHead = $("#w500CompareHead");
  const compareBody = $("#w500CompareBody");
  const compareModelsDiv = $("#w500CompareModels");

  let activeTests = new Set();
  let selected = new Set();
  let compareMode = false;
  let modelFilter = "";
  let completeOnly = false;
  let charts = {};
  // Sort state: header clicks sort by a column ("__model__", a test name,
  // or "__overall__"); the Priority dropdown sorts the Overall aggregate
  // by a metric instead. Column sorts persist across reloads.
  const SORT_KEY = "word500.sort.v2";
  let sortState = { kind: "column", col: "__overall__", dir: "desc" };
  const COLLAPSED_KEY = "word500.collapsed.v2";
  const savedCollapsed = window.BenchState.read(COLLAPSED_KEY);
  const collapsedGroups = new Set(Array.isArray(savedCollapsed) ? savedCollapsed : []);

  function esc(s) {
    const d = document.createElement("div");
    d.textContent = s == null ? "" : String(s);
    return d.innerHTML;
  }
  function shownTests() {
    return testDefs.filter((t) => activeTests.has(t.name));
  }
  function testAgg(model, testName) {
    return models[model]?.results?.tests?.[testName] || null;
  }
  // Overall over the currently checked tests the model actually ran
  // (same semantics as the traditional tab's Overall: checked columns only,
  // never the run's all-tests aggregate when the selection is filtered).
  function overallAgg(model) {
    const parts = shownTests()
      .map((t) => testAgg(model, t.name))
      .filter(Boolean);
    if (!parts.length) return null;
    const n = parts.reduce((s, a) => s + a.n, 0);
    const weighted = (f) => {
      const vals = parts.filter((a) => f(a) != null);
      if (!vals.length) return null;
      return vals.reduce((s, a) => s + f(a) * a.n, 0) / vals.reduce((s, a) => s + a.n, 0);
    };
    return {
      n,
      word_correct: parts.reduce((s, a) => s + a.word_correct, 0),
      tokens: {
        avg: weighted((a) => a.tokens?.avg),
        estimated: parts.reduce((s, a) => s + (a.tokens?.estimated || 0), 0),
      },
      loop_aborts: parts.reduce((s, a) => s + (a.loop_aborts || 0), 0),
      truncated: parts.reduce((s, a) => s + (a.truncated || 0), 0),
      latency_avg: weighted((a) => a.latency_avg),
    };
  }
  function flagsFor(agg) {
    if (!agg) return "";
    let out = "";
    if (agg.loop_aborts > 0) out += `<span class="w500-flag w500-flag-loop" title="${agg.loop_aborts} doom-loop abort${agg.loop_aborts === 1 ? "" : "s"}">⛔ ${agg.loop_aborts}</span>`;
    if (agg.truncated > 0) out += `<span class="w500-flag w500-flag-trunc" title="${agg.truncated} truncated at the token limit">⚠ ${agg.truncated}</span>`;
    return out;
  }
  // Compact cells: raw counts + percentage, abbreviated tokens (exact
  // values stay in the cell tooltip). Estimated counts prefix the token
  // line with ≈, loop/truncation badges carry their counts.
  const fmtScore = (a) => `${a.word_correct}/${a.n} (${((a.word_correct / a.n) * 100).toFixed(1)}%)`;
  const fmtTok = (v) => (v == null ? "—" : Number(v).toFixed(1));
  const fmtTokShort = (v) =>
    v == null ? "—" : Number(v) >= 1000 ? `${(Number(v) / 1000).toFixed(1)}k` : `${Math.round(Number(v))}`;
  function cellHtml(agg, isWinner, isOverall) {
    // isOverall cells carry bench-overall-cell so the sticky right-pinned
    // CSS (which pins the header too) also pins the body values.
    if (!agg) return `<td class="bench-no-data${isOverall ? " bench-overall-cell" : ""}">—</td>`;
    return (
      `<td class="bench-score${isWinner ? " bench-winner" : ""}${isOverall ? " bench-overall-cell" : ""}" title="${esc(`${agg.word_correct}/${agg.n} words correct · avg ${fmtTok(agg.tokens.avg)} tokens` + (agg.latency_avg != null ? ` · ${agg.latency_avg.toFixed(2)}s/sample` : ""))}">` +
      `<div class="bench-score-val">${fmtScore(agg)}</div>` +
      `<div class="bench-score-lat">${agg.tokens?.estimated > 0 ? "≈ " : ""}${fmtTokShort(agg.tokens.avg)} tok${flagsFor(agg) ? " " + flagsFor(agg) : ""}</div>` +
      `</td>`
    );
  }

  // ─── Test Filter Checkboxes (grouped by vision) ──────────────────────
  let filtersBound = false;
  function renderTestFilters() {
    const allNames = testDefs.map((t) => t.name);
    const restored = window.BenchState.restoreSelection(TEST_STATE_KEY, allNames);
    activeTests.clear();
    (restored || allNames).forEach((t) => activeTests.add(t));

    const preset = (id, label) =>
      `<button type="button" class="bench-preset" data-preset="${id}">${label}</button>`;
    const fieldsets = TEST_GROUPS.map((g) => {
      const checked = g.tests.filter((t) => activeTests.has(t.name)).length;
      return (
        `<fieldset class="bench-group-fieldset" data-group="${esc(g.label)}">` +
        `<legend class="bench-group-legend" tabindex="0" role="button" aria-expanded="true"><span class="bench-collapse-chevron">▾</span>${esc(g.label)} <span class="bench-group-count">${checked}/${g.tests.length}</span></legend>` +
        g.tests
          .map(
            (t) =>
              `<label class="bench-bench-label"><input type="checkbox" value="${esc(t.name)}" ${activeTests.has(t.name) ? "checked" : ""}> ${esc(t.label)}</label>`
          )
          .join("") +
        `</fieldset>`
      );
    }).join("");

    filterBox.innerHTML =
      `<div class="bench-presets">${preset("all", "All")} ${preset("vision", "Vision")} ${preset("novision", "No Vision")}</div>` +
      fieldsets;

    // Restore collapsed groups (preset clicks re-render; state is in-memory).
    filterBox.querySelectorAll(".bench-group-fieldset").forEach((fs) => {
      if (collapsedGroups.has(fs.dataset.group)) {
        fs.classList.add("collapsed");
        fs.querySelector("legend").setAttribute("aria-expanded", "false");
      }
    });

    filterBox.querySelectorAll(".bench-preset").forEach((btn) => {
      btn.addEventListener("click", () => {
        // "All" toggles between every test and none.
        const pick =
          btn.dataset.preset === "all"
            ? activeTests.size === allNames.length
              ? []
              : allNames
            : TEST_GROUPS.find((g) => g.id === btn.dataset.preset)?.tests.map((t) => t.name) || [];
        activeTests = new Set(pick);
        window.BenchState.saveSelection(TEST_STATE_KEY, activeTests);
        renderTestFilters();
        renderTable();
        if (compareMode) {
          renderCompare();
          renderCharts();
        }
      });
    });
    if (filtersBound) return;
    filtersBound = true;
    // Clicking a group legend (or Enter/Space on it) collapses its checkboxes.
    const toggleCollapse = (fieldset) => {
      const name = fieldset.dataset.group;
      const collapsed = fieldset.classList.toggle("collapsed");
      fieldset.querySelector("legend").setAttribute("aria-expanded", String(!collapsed));
      if (collapsed) collapsedGroups.add(name);
      else collapsedGroups.delete(name);
      window.BenchState.write(COLLAPSED_KEY, [...collapsedGroups]);
    };
    filterBox.addEventListener("click", (e) => {
      const legend = e.target.closest("legend");
      if (legend) toggleCollapse(legend.closest(".bench-group-fieldset"));
    });
    filterBox.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const legend = e.target.closest("legend");
      if (legend) {
        e.preventDefault();
        toggleCollapse(legend.closest(".bench-group-fieldset"));
      }
    });
    filterBox.addEventListener("change", (e) => {
      if (e.target.type !== "checkbox") return;
      if (e.target.checked) activeTests.add(e.target.value);
      else activeTests.delete(e.target.value);
      window.BenchState.saveSelection(TEST_STATE_KEY, activeTests);
      const fs = e.target.closest(".bench-group-fieldset");
      if (fs) {
        const boxes = [...fs.querySelectorAll('input[type="checkbox"]')];
        fs.querySelector(".bench-group-count").textContent =
          `${boxes.filter((b) => b.checked).length}/${boxes.length}`;
      }
      renderTable();
      if (compareMode) {
        renderCompare();
        renderCharts();
      }
    });
  }

  // ─── Render Pivot Table ──────────────────────────────────────────────
  function sortValue(model, col) {
    if (col === "__model__") return model;
    if (col === "__overall__") {
      const o = overallAgg(model);
      return o ? o.word_correct / o.n : null;
    }
    const a = testAgg(model, col);
    return a ? a.word_correct / a.n : null;
  }
  function metricValue(model, metric) {
    const o = overallAgg(model);
    if (!o) return null;
    if (metric === "accuracy") return o.word_correct / o.n;
    if (metric === "tokens") return o.tokens.avg;
    return o[metric] ?? null;
  }
  function renderTable() {
    const tests = shownTests();
    let names = modelNames.filter((m) => !modelFilter.trim() || m.toLowerCase().includes(modelFilter.trim().toLowerCase()));
    // Complete rows only: ran every checked test and scored above zero on
    // at least one checked test (drops NoVision-only rows when vision
    // boards are checked, and genuine all-zero models).
    if (completeOnly && tests.length) {
      names = names.filter((m) => {
        const aggs = tests.map((t) => testAgg(m, t.name));
        return aggs.every(Boolean) && aggs.some((a) => a.word_correct > 0);
      });
    }
    // A column sort on a test that is no longer checked falls back to Overall.
    if (sortState.kind === "column" && sortState.col !== "__model__" && sortState.col !== "__overall__" && !tests.some((t) => t.name === sortState.col)) {
      sortState = { kind: "column", col: "__overall__", dir: "desc" };
    }
    names.sort((a, b) => {
      let va, vb;
      if (sortState.kind === "metric") {
        const metric = sortMetricSel ? sortMetricSel.value : "accuracy";
        va = metricValue(a, metric);
        vb = metricValue(b, metric);
        // Fewest tokens first; most of the others first. Missing always last.
        if (va == null && vb == null) return a.localeCompare(b);
        if (va == null) return 1;
        if (vb == null) return -1;
        return metric === "tokens" ? va - vb : vb - va;
      }
      va = sortValue(a, sortState.col);
      vb = sortValue(b, sortState.col);
      if (va == null && vb == null) return a.localeCompare(b);
      if (va == null) return 1;
      if (vb == null) return -1;
      const cmp = typeof va === "string" ? va.localeCompare(vb) : va - vb;
      if (cmp !== 0) return sortState.dir === "desc" ? -cmp : cmp;
      return a.localeCompare(b);
    });
    if (names.length === 0 || tests.length === 0) {
      thead.innerHTML = "";
      tbody.innerHTML = "";
      noResults.classList.remove("hidden");
      noResults.textContent = tests.length === 0 ? "Check at least one test." : "No matching results found.";
      updateCompareBtn();
      return;
    }
    noResults.classList.add("hidden");

    const arrow = (col) =>
      sortState.kind === "column" && sortState.col === col ? ` <span class="sort-arrow">${sortState.dir === "desc" ? "↓" : "↑"}</span>` : "";
    const header = (t) =>
      `<th class="sortable" data-sort="${esc(t.name)}" tabindex="0" role="button" aria-label="Sort by ${esc(t.label)}">${esc(t.label)}${arrow(t.name)}</th>`;
    thead.innerHTML =
      `<tr><th class="bench-check-col"><input type="checkbox" id="w500SelectAll" aria-label="Select first models for comparison"></th>` +
      `<th class="bench-model-th sortable" data-sort="__model__" tabindex="0" role="button" aria-label="Sort by model"><span class="bench-th-inner"><span>Model${arrow("__model__")}</span></span></th>` +
      tests.map(header).join("") +
      `<th class="bench-overall-th sortable" data-sort="__overall__" tabindex="0" role="button" aria-label="Sort by Overall"><span>Overall${arrow("__overall__")}</span></th></tr>`;

    const bestFor = (get) => {
      const values = names.map(get).filter((v) => v != null);
      return values.length > 1 ? Math.max(...values) : null;
    };
    const bestOverall = bestFor((m) => {
      const o = overallAgg(m);
      return o ? o.word_correct / o.n : null;
    });
    const bestByTest = {};
    tests.forEach((t) => {
      bestByTest[t.name] = bestFor((m) => {
        const a = testAgg(m, t.name);
        return a ? a.word_correct / a.n : null;
      });
    });

    tbody.innerHTML = names
      .map((model) => {
        const o = overallAgg(model);
        const overallWinner = bestOverall !== null && o && o.word_correct / o.n === bestOverall;
        return (
          `<tr data-model="${esc(model)}">` +
          `<td class="bench-check-col"><input type="checkbox" class="w500-row-cb" data-model="${esc(model)}" ${selected.has(model) ? "checked" : ""} aria-label="Select ${esc(model)} for comparison"></td>` +
          `<td class="bench-model-name"><a href="#" class="bench-model-link" data-model="${esc(model)}">${esc(model)}</a>${ModelSize.chipHtml(model, false)}</td>` +
          tests
            .map((t) => {
              const a = testAgg(model, t.name);
              const isWin = bestByTest[t.name] !== null && a && a.word_correct / a.n === bestByTest[t.name];
              return cellHtml(a, isWin);
            })
            .join("") +
          cellHtml(o, overallWinner, true) +
          `</tr>`
        );
      })
      .join("");
    updateCompareBtn();
    updateSelectAllState();
  }

  function updateSelectAllState() {
    const cb = document.getElementById("w500SelectAll");
    if (!cb) return;
    const tableModels = [...tbody.querySelectorAll(".bench-model-link")].map((a) => a.dataset.model);
    if (!tableModels.length) {
      cb.checked = false;
      cb.indeterminate = false;
      return;
    }
    const firstN = tableModels.slice(0, MAX_COMPARE);
    const n = firstN.filter((m) => selected.has(m)).length;
    cb.checked = n === firstN.length && n > 0;
    cb.indeterminate = n > 0 && n < firstN.length;
  }

  tbody.addEventListener("change", (e) => {
    if (!e.target.classList.contains("w500-row-cb")) return;
    const model = e.target.dataset.model;
    if (e.target.checked) {
      if (selected.size >= MAX_COMPARE) {
        e.target.checked = false;
        return;
      }
      selected.add(model);
    } else {
      selected.delete(model);
    }
    updateCompareBtn();
    updateSelectAllState();
  });
  document.addEventListener("change", (e) => {
    if (e.target.id !== "w500SelectAll") return;
    const tableModels = [...tbody.querySelectorAll(".bench-model-link")].map((a) => a.dataset.model);
    const firstN = tableModels.slice(0, MAX_COMPARE);
    const allSelected = firstN.length > 0 && firstN.every((m) => selected.has(m));
    if (allSelected) {
      firstN.forEach((m) => selected.delete(m));
    } else {
      selected.clear();
      firstN.forEach((m) => selected.add(m));
    }
    renderTable();
    updateCompareBtn();
  });

  // ─── Model Detail Modal ──────────────────────────────────────────────
  function statusTag(s) {
    switch (s) {
      case "token-limit":
        return `<span class="w500-flag w500-flag-trunc" title="Truncated at the token limit">⚠</span>`;
      case "loop-abort":
        return `<span class="w500-flag w500-flag-loop" title="Doom-loop aborted">⛔</span>`;
      case "error":
        return `<span class="w500-flag w500-flag-loop" title="Request error">✕</span>`;
      default:
        return "";
    }
  }
  function showModelDetail(model) {
    const entry = models[model];
    if (!entry) return;
    const { run, results } = entry;
    const cfg = run.config;
    modalTitle.textContent = model;

    const sampleRow = (s) => {
      const flag = s.est ? "≈" : "";
      const bad = s.correct ? "" : ' class="w500-sample-bad"';
      return (
        `<tr${bad}><td>${s.sample}</td><td>${esc(s.guess ?? "—")}</td><td>${esc(s.answer ?? "—")}</td>` +
        `<td>${s.correct ? "✓" : "✗"}</td><td>${s.tokens}${flag}</td>` +
        `<td>${s.thinking ?? 0}</td><td>${s.latency ?? "—"}</td>` +
        `<td>${statusTag(s.status)}${esc(s.error ?? "")}</td></tr>`
      );
    };
    const perTestRows = testDefs
      .map((t) => {
        const agg = results.tests?.[t.name];
        if (!agg) return `<tr class="w500-test-row"><td colspan="8">${esc(t.label)}: no run</td></tr>`;
        const avgPct = `${((agg.word_correct / agg.n) * 100).toFixed(1)}%`;
        const samples = (agg.samples || []).map(sampleRow).join("");
        return (
          `<tr class="w500-test-row"><td colspan="8">${esc(t.label)} — ${agg.word_correct}/${agg.n} words (${avgPct}), avg ${fmtTok(agg.tokens.avg)} tokens, ${agg.format_ok} format-ok, ${agg.loop_aborts} loop abort(s), ${agg.truncated} truncated${agg.latency_avg != null ? `, ${agg.latency_avg.toFixed(2)}s/sample` : ""}</td></tr>` +
          samples
        );
      })
      .join("");
    modalBody.innerHTML =
      `<div class="bench-model-notes-box"><strong>Run</strong><p>` +
      `${esc(run.run_id)} · ${esc(run.created_at || "")} → ${esc(run.finished_at || "")} · ` +
      `max_tokens ${cfg.max_tokens}, temp ${cfg.temperature}, top_p ${cfg.top_p}, concurrency ${cfg.concurrency}` +
      `</p></div>` +
      `<table class="bench-detail-table w500-detail-table">
         <thead><tr><th>#</th><th>Guess</th><th>Answer</th><th>Correct</th><th>Tokens</th><th>Thinking chars</th><th>Latency (s)</th><th>Status</th></tr></thead>
         <tbody>${perTestRows}</tbody>
       </table>`;
    modal.classList.remove("hidden");
  }
  tbody.addEventListener("click", (e) => {
    const link = e.target.closest(".bench-model-link");
    if (link) {
      e.preventDefault();
      showModelDetail(link.dataset.model);
    }
  });
  document.getElementById("benchModalClose").addEventListener("click", () => modal.classList.add("hidden"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") modal.classList.add("hidden");
  });

  // ─── Comparison View ─────────────────────────────────────────────────
  function updateCompareBtn() {
    compareBtn.textContent = `Compare Selected (${selected.size})`;
    compareBtn.disabled = selected.size < 2;
  }
  function openCompare() {
    if (selected.size < 2) return;
    compareMode = true;
    tableView.classList.add("hidden");
    compareView.classList.remove("hidden");
    backBtn.classList.remove("hidden");
    renderCompare();
    renderCharts();
  }
  function closeCompare() {
    compareMode = false;
    compareView.classList.add("hidden");
    tableView.classList.remove("hidden");
    backBtn.classList.add("hidden");
    Object.values(charts).forEach((c) => c.destroy());
    charts = {};
  }
  function renderCompare() {
    const tests = shownTests();
    const names = [...selected];
    compareModelsDiv.innerHTML = names
      .map(
        (m) =>
          `<span class="bench-model-chip">${esc(m)}${ModelSize.chipHtml(m)}<button type="button" class="bench-chip-remove" data-model="${esc(m)}" aria-label="Remove ${esc(m)}">&times;</button></span>`
      )
      .join("");
    compareHead.innerHTML =
      `<tr><th>Test</th>${names.map((m) => `<th>${esc(m)}</th>`).join("")}</tr>`;
    const rowFor = (label, getAgg) => {
      const best = names
        .map((m) => {
          const a = getAgg(m);
          return a ? a.word_correct / a.n : null;
        })
        .filter((v) => v != null);
      const winner = best.length > 1 ? Math.max(...best) : null;
      return (
        `<tr><td>${esc(label)}</td>` +
        names
          .map((m) => {
            const a = getAgg(m);
            const isWin = winner !== null && a && a.word_correct / a.n === winner;
            return cellHtml(a, isWin);
          })
          .join("") +
        `</tr>`
      );
    };
    compareBody.innerHTML =
      rowFor("Overall", (m) => overallAgg(m)) +
      tests.map((t) => rowFor(t.label, (m) => testAgg(m, t.name))).join("");
  }
  // Bar-chart y-axis: keep the honest 0–cap scale when values spread
  // widely, but when the compared models are bunched, floor/ceil to a
  // padded, step-rounded window so the differences are visible.
  function smartAxis(values, cap, step) {
    const vals = values.filter((v) => v != null && Number.isFinite(v));
    if (!vals.length) return { min: 0, max: cap };
    const lo = Math.min(...vals), hi = Math.max(...vals);
    if (hi - lo >= cap * 0.25) return { min: 0, max: cap };
    const pad = Math.max(step, (hi - lo) / 2);
    return {
      min: Math.max(0, Math.floor((lo - pad) / step) * step),
      max: Math.min(cap, Math.ceil((hi + pad) / step) * step),
    };
  }

  function renderCharts() {
    if (typeof Chart === "undefined") return;
    const tests = shownTests();
    const names = [...selected];
    const mk = (canvasId, metric, max) => {
      if (charts[canvasId]) charts[canvasId].destroy();
      const valueFor = (m, t) => {
        const a = testAgg(m, t.name);
        if (!a) return null;
        return metric === "accuracy" ? +(a.word_correct / a.n).toFixed(4) : a.tokens.avg;
      };
      const allVals = names.flatMap((m) => tests.map((t) => valueFor(m, t)));
      let axis;
      if (metric === "accuracy") {
        axis = smartAxis(allVals, 1, 0.05);
      } else {
        const finite = allVals.filter((v) => v != null && Number.isFinite(v));
        const cap = finite.length ? Math.ceil(Math.max(...finite) / 1000) * 1000 || 1000 : 1000;
        axis = smartAxis(allVals, cap, cap >= 10000 ? 1000 : 500);
      }
      charts[canvasId] = new Chart(document.getElementById(canvasId), {
        type: "bar",
        data: {
          labels: tests.map((t) => t.label),
          datasets: names.map((m) => ({
            label: m,
            data: tests.map((t) => valueFor(m, t)),
          })),
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: "bottom", labels: { boxWidth: 12, padding: 12 } },
            tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${c.parsed.y == null ? "no data" : c.parsed.y}` } },
          },
          scales: {
            y: { min: axis.min, max: axis.max, grace: 0 },
            x: { ticks: { autoSkip: false, maxRotation: 45, minRotation: 45 } },
          },
        },
      });
    };
    mk("w500ChartAccuracy", "accuracy", 1);
    mk("w500ChartTokens", "tokens", null);
  }

  compareBtn.addEventListener("click", openCompare);
  backBtn.addEventListener("click", closeCompare);
  compareModelsDiv.addEventListener("click", (e) => {
    const btn = e.target.closest(".bench-chip-remove");
    if (!btn) return;
    selected.delete(btn.dataset.model);
    if (selected.size < 2) {
      closeCompare();
    } else {
      renderCompare();
      renderCharts();
    }
    updateCompareBtn();
    renderTable();
  });

  modelInput.addEventListener("input", (e) => {
    modelFilter = e.target.value;
    window.BenchState.write("word500.model-filter.v2", modelFilter);
    renderTable();
  });
  completeOnlyInput.addEventListener("change", (e) => {
    completeOnly = e.target.checked;
    window.BenchState.write("word500.complete-only.v2", completeOnly);
    renderTable();
  });
  sortMetricSel.addEventListener("change", () => {
    sortState = { kind: "metric" };
    window.BenchState.write("word500.priority.v2", sortMetricSel.value);
    renderTable();
  });

  // Clicking (or Enter/Space on) a column title sorts by that column:
  // first click best-first (desc, asc for Model), second click flips.
  function onHeaderSort(th) {
    const col = th.dataset.sort;
    if (!col) return;
    if (sortState.kind === "column" && sortState.col === col) {
      sortState = { kind: "column", col, dir: sortState.dir === "desc" ? "asc" : "desc" };
    } else {
      sortState = { kind: "column", col, dir: col === "__model__" ? "asc" : "desc" };
    }
    window.BenchState.saveSort(SORT_KEY, sortState.col, sortState.dir);
    renderTable();
  }
  thead.addEventListener("click", (e) => {
    const th = e.target.closest("th.sortable");
    if (th) onHeaderSort(th);
  });
  thead.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const th = e.target.closest("th.sortable");
    if (th) {
      e.preventDefault();
      onHeaderSort(th);
    }
  });

  // ─── Init ────────────────────────────────────────────────────────────
  const nvCount = Object.values(models).filter((m) => m.run.planned_samples === 30).length;
  runMetaEl.textContent = `60 samples (10 per board), ${nvCount} models NoVision-only (30 samples)`;
  const savedSort = window.BenchState.restoreSort(SORT_KEY, ["__model__", "__overall__", ...testDefs.map((t) => t.name)]);
  if (savedSort) sortState = { kind: "column", col: savedSort.col, dir: savedSort.dir };
  const savedMetric = window.BenchState.read("word500.priority.v2");
  if (["accuracy", "tokens", "loop_aborts", "truncated"].includes(savedMetric)) {
    sortMetricSel.value = savedMetric;
    if (savedMetric !== "accuracy") sortState = { kind: "metric" };
  }
  const savedFilter = window.BenchState.read("word500.model-filter.v2");
  if (typeof savedFilter === "string") {
    modelFilter = savedFilter;
    modelInput.value = savedFilter;
  }
  if (window.BenchState.read("word500.complete-only.v2") === true) {
    completeOnly = true;
    completeOnlyInput.checked = true;
  }
  renderTestFilters();
  renderTable();
})();
