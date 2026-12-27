/**
 * Benchmarks Page — Traditional tab (redesign, Dec 2026)
 *
 * Ranking-first matrix on desktop (one figure per cell, standing-based
 * heat), ranked cards on phones (< 800px container), a Score/Seconds
 * toggle, benchmark presets, a By-size scatter, and an inline compare
 * panel (up to 3 models, plain-DIV charts — no chart library).
 *
 * Data: assets/data/benchmarks.json. Overall is the plain average of the
 * selected benchmarks that have a score; missing scores are skipped, never
 * counted as zero. Standing/heat is computed once over ALL models so
 * searching and presets never recolour cells.
 */
(async function () {
  "use strict";
  const { esc, fmtScore, fmt100, fmtSec, heat, standing, mean, bestOf, togglePin, pinnedModels, slotColor, watchPhone } = window.BenchUI;

  // ─── Tabs ────────────────────────────────────────────────────────────
  const tabButtons = Array.from(document.querySelectorAll("[data-bench-tab]"));
  const tabPanels = new Map(
    tabButtons.map((b) => [b.dataset.benchTab, document.getElementById(`benchPanel-${b.dataset.benchTab}`)])
  );
  const DEFAULT_TAB = "traditional";
  function activateTab(id, syncHash) {
    if (!tabPanels.has(id) || !tabPanels.get(id)) id = DEFAULT_TAB;
    window.BenchState.write("bench-tab.v3", id);
    tabButtons.forEach((btn) => {
      const isActive = btn.dataset.benchTab === id;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
    });
    tabPanels.forEach((panel, tabId) => {
      if (panel) panel.classList.toggle("hidden", tabId !== id);
    });
    // Pin bars belong to their own tab; the active script re-shows its own
    // via updatePinBar() when a pin changes or the tab is clicked.
    ["tradPinBar", "w500PinBar"].forEach((barId) => document.getElementById(barId)?.classList.add("hidden"));
    if (syncHash && location.hash !== `#${id}`) history.replaceState(null, "", `#${id}`);
  }
  tabButtons.forEach((btn) => btn.addEventListener("click", () => activateTab(btn.dataset.benchTab, true)));
  window.addEventListener("hashchange", () => {
    const hash = location.hash.replace("#", "");
    if (hash) activateTab(hash, false);
  });
  const initialTab = location.hash.replace("#", "");
  const savedTab = window.BenchState.read("bench-tab.v3");
  activateTab(tabPanels.has(initialTab) ? initialTab : tabPanels.has(savedTab) ? savedTab : DEFAULT_TAB, false);

  // ─── Data ────────────────────────────────────────────────────────────
  const scriptTag = document.currentScript;
  const benchUrl = scriptTag.dataset.benchUrl || "/data/benchmarks.json";
  let rawData;
  try {
    rawData = await fetch(benchUrl).then((r) => r.json());
  } catch (e) {
    document.getElementById("tradRanking").innerHTML = '<p class="bm-empty">Could not load benchmark data.</p>';
    return;
  }
  const pivot = {};
  rawData.forEach((r) => {
    if (!pivot[r.model]) pivot[r.model] = {};
    pivot[r.model][r.benchmark] = r;
  });
  const modelNames = Object.keys(pivot).sort();

  // Column order: grouped by what each benchmark tests.
  const BENCHES = [
    { id: "BFCL-v4", short: "BFCL v4", about: "Function/tool calling: pick the right API and fill in its arguments." },
    { id: "IFEval", short: "IFEval", about: "Instruction following: obey strict, verifiable constraints." },
    { id: "Arena-Hard", short: "Arena Hard", about: "Hard open-ended prompts, judged against a reference model (reasoning on)." },
    { id: "MMLU-Pro", short: "MMLU Pro", about: "Knowledge and reasoning across 14 subjects, with harder distractors than MMLU." },
    { id: "GPQA-Diamond", short: "GPQA", about: "Graduate-level science multiple choice — physics, chemistry, biology." },
    { id: "SimpleQA", short: "Simple QA", about: "Short factual questions with a single verifiable answer." },
    { id: "HumanEval+", short: "Human Eval+", about: "Python coding: short function specs checked against hidden unit tests." },
    { id: "MBPP+", short: "MBPP+", about: "Python coding: solve short, elementary programming problems." },
    { id: "LiveCodeBench v6", short: "Live Code", about: "Contamination-resistant coding: recent problems with hidden tests." },
    { id: "AIME 2025", short: "AIME ’25", about: "American Invitational Mathematics Examination, 2025 problems." },
    { id: "AIME 2026", short: "AIME ’26", about: "American Invitational Mathematics Examination, 2026 problems." },
    { id: "AA-LCR", short: "AA LCR", about: "Long-context reasoning: extract and combine facts from very long documents." },
  ].filter((b) => modelNames.some((m) => pivot[m][b.id]));
  const BY_ID = Object.fromEntries(BENCHES.map((b) => [b.id, b]));
  const PRESETS = [
    { label: "All 12", ids: BENCHES.map((b) => b.id) },
    { label: "Assistant", ids: ["BFCL-v4", "IFEval", "Arena-Hard"] },
    { label: "Knowledge", ids: ["MMLU-Pro", "GPQA-Diamond", "SimpleQA"] },
    { label: "Coding", ids: ["HumanEval+", "MBPP+", "LiveCodeBench v6"] },
    { label: "Math", ids: ["AIME 2025", "AIME 2026"] },
    { label: "Long context", ids: ["AA-LCR"] },
  ].map((p) => ({ ...p, ids: p.ids.filter((id) => BY_ID[id]) }));

  // Standing and best, computed once over ALL models (never filtered).
  const STAND = { s: {}, t: {} };
  const TOP = {};
  BENCHES.forEach((b) => {
    const scores = modelNames.map((m) => pivot[m][b.id]?.score).filter((v) => v != null);
    const times = modelNames.map((m) => pivot[m][b.id]?.latency).filter((v) => v != null);
    STAND.s[b.id] = (x) => standing(scores, x, false);
    STAND.t[b.id] = (x) => standing(times, x, true);
    TOP[b.id] = scores.length ? Math.max(...scores) : null;
  });

  const $ = (s) => document.querySelector(s);
  const panel = $("#benchPanel-traditional");
  const searchInput = $("#tradSearch");
  const sortSelect = $("#tradSort");
  const presetsEl = $("#tradPresets");
  const customEl = $("#tradCustom");
  const viewSeg = $("#tradViewSeg");
  const metricSeg = $("#tradMetricSeg");
  const scaleEl = $("#tradScale");
  const rankingEl = $("#tradRanking");
  const sizeEl = $("#tradSize");
  const compareEl = $("#tradCompare");
  const compareKeys = $("#tradCompareKeys");
  const hotEl = $("#tradHot");
  const cmpTabsEl = $("#tradCmpTabs");
  const colChartEl = $("#tradColChart");
  const rowChartEl = $("#tradRowChart");
  const cmpHead = $("#tradCmpHead");
  const cmpBody = $("#tradCmpBody");
  const cmpNote = $("#tradCmpNote");
  const pinBar = $("#tradPinBar");
  const pinBarText = $("#tradPinBarText");


  // ─── State (v3 keys; validated on restore) ───────────────────────────
  let isPhone = false;
  let on = new Set(BENCHES.map((b) => b.id));
  let metric = "score"; // score | speed
  let view = "list"; // list | size
  let sort = "overall";
  let modelAsc = true; // alphabetical direction when sort === "model"
  let q = "";
  let showAll = false;
  let open = ""; // expanded card model (phones)
  let pins = ["", "", ""];
  let hot = null;
  let cmpView = "chart";
  const savedOn = window.BenchState.read("traditional.on.v3");
  if (Array.isArray(savedOn) && savedOn.length && savedOn.every((id) => BY_ID[id])) on = new Set(savedOn);
  if (window.BenchState.read("traditional.metric.v3") === "speed") metric = "speed";
  if (window.BenchState.read("traditional.view.v3") === "size") view = "size";
  const savedSort = window.BenchState.read("traditional.sort.v3");
  if (typeof savedSort === "string" && (savedSort === "overall" || savedSort === "model" || BY_ID[savedSort])) sort = savedSort;
  if (window.BenchState.read("traditional.model-dir.v3") === "desc") modelAsc = false;
  if (typeof window.BenchState.read("traditional.q.v3") === "string") {
    q = window.BenchState.read("traditional.q.v3");
    searchInput.value = q;
  }
  const shown = () => BENCHES.filter((b) => on.has(b.id));
  const speed = () => metric === "speed";
  function scoreOf(m, id) { const r = pivot[m]?.[id]; return r && !r.skipped ? r.score ?? null : null; }
  function latOf(m, id) { const r = pivot[m]?.[id]; return r ? r.latency ?? null : null; }
  function overallOf(m) {
    const vals = shown().map((b) => scoreOf(m, b.id)).filter((v) => v != null);
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  }
  function effectiveSort() { return sort === "model" || sort === "overall" || on.has(sort) ? sort : "overall"; }
  function paramsOf(m) { return typeof ModelSize !== "undefined" ? ModelSize.sizeOf(m) : null; }
  function paramsLabel(m) {
    const p = paramsOf(m);
    return p == null ? "" : `<span class="bm-params">${esc(ModelSize.format(p))}</span>`;
  }
  function persist() {
    window.BenchState.write("traditional.on.v3", BENCHES.filter((b) => on.has(b.id)).map((b) => b.id));
    window.BenchState.write("traditional.metric.v3", metric);
    window.BenchState.write("traditional.view.v3", view);
    window.BenchState.write("traditional.sort.v3", sort);
    window.BenchState.write("traditional.model-dir.v3", modelAsc ? "asc" : "desc");
    window.BenchState.write("traditional.q.v3", q);
  }
  function sortValue(m, col) {
    if (col === "overall") return overallOf(m);
    return speed() ? latOf(m, col) : scoreOf(m, col);
  }
  function sortAscending(col) {
    // Scores rank high-first; a benchmark in Seconds mode ranks fast-first.
    // Overall is a score average, so it stays high-first even in Seconds.
    if (col === "model") return modelAsc;
    return speed() && col !== "overall";
  }
  function sortedModels() {
    const col = effectiveSort();
    if (col === "model") {
      return modelNames
        .slice()
        .sort((a, b) => (modelAsc ? a.localeCompare(b) : b.localeCompare(a)))
        .map((m, i) => ({ m, rank: i + 1, v: null }));
    }
    const asc = sortAscending(col);
    return modelNames
      .map((m) => ({ m, rank: 0, v: sortValue(m, col) }))
      .sort((a, b) => {
        if (a.v == null && b.v == null) return a.m.localeCompare(b.m);
        if (a.v == null) return 1; // missing always last, both directions
        if (b.v == null) return -1;
        if (a.v !== b.v) return asc ? a.v - b.v : b.v - a.v;
        return a.m.localeCompare(b.m);
      })
      .map((x, i) => ({ ...x, rank: i + 1 }));
  }
  function pinInfo(m) {
    const pinned = pins.includes(m);
    const full = !pinned && !pins.includes("");
    return {
      pinned,
      disabled: full,
      label: full ? `Three models picked. Remove one to add ${m}` : pinned ? `Remove ${m}` : `Compare ${m}`,
      text: full ? "Three picked already" : pinned ? "Remove from comparison" : "Add to comparison",
    };
  }
  function doPin(m) { pins = togglePin(pins, m); renderCompare(); renderRanking(); updatePinBar(); }


  // ─── Controls ────────────────────────────────────────────────────────
  function syncSeg(segEl, value) {
    segEl.querySelectorAll("button").forEach((b) => {
      const active = b.dataset.value === value;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
  }
  function renderSortSelect() {
    const col = effectiveSort();
    const opts = [{ id: "overall", label: "Overall" }, { id: "model", label: "Model" }]
      .concat(shown().map((b) => ({ id: b.id, label: b.id })))
      .map((o) => `<option value="${esc(o.id)}"${o.id === col ? " selected" : ""}>${esc(o.label)}</option>`)
      .join("");
    if (sortSelect.innerHTML !== opts) sortSelect.innerHTML = opts;
    sortSelect.value = col;
  }
  function renderPresets() {
    const chip = (label, active, value) =>
      `<button type="button" data-preset="${esc(value)}" aria-pressed="${active}" class="bm-chip${active ? " is-active" : ""}">${esc(label)}</button>`;
    presetsEl.innerHTML =
      PRESETS.map((p) => {
        const active = p.ids.length === on.size && p.ids.every((id) => on.has(id));
        return chip(p.label, active, p.label);
      }).join("") + chip("Pick your own", !customEl.classList.contains("hidden"), "__custom__");
  }
  function renderCustom() {
    if (customEl.classList.contains("hidden")) return;
    customEl.innerHTML = BENCHES.map((b) => {
      const active = on.has(b.id);
      return `<button type="button" data-bench="${esc(b.id)}" aria-pressed="${active}" title="${esc(b.about)}" class="bm-chip${active ? " is-active" : ""}"${active && on.size === 1 ? " disabled" : ""}>${esc(b.id)}</button>`;
    }).join("");
  }
  function renderScale() {
    scaleEl.innerHTML = speed()
      ? `Slowest <span class="bm-scale-bar" aria-hidden="true"></span> fastest of all models`
      : `Weakest <span class="bm-scale-bar" aria-hidden="true"></span> best of all models`;
  }
  function renderControls() {
    panel.classList.toggle("bm-view-size", view === "size");
    syncSeg(viewSeg, view);
    syncSeg(metricSeg, metric);
    renderSortSelect();
    renderPresets();
    renderCustom();
    renderScale();
    sizeEl.classList.toggle("hidden", view !== "size");
    rankingEl.classList.toggle("hidden", view === "size");
    scaleEl.classList.toggle("hidden", view === "size");
  }
  function setOn(ids) {
    const next = new Set(ids.filter((id) => BY_ID[id]));
    if (!next.size) return; // never allow zero benchmarks
    on = next;
    if (sort !== "overall" && !on.has(sort)) sort = "overall";
    persist();
    renderControls();
    renderRanking();
    renderCompare();
  }


  // ─── Ranking: desktop table ──────────────────────────────────────────
  function cellHtml(m, b) {
    const s = scoreOf(m, b.id);
    const t = latOf(m, b.id);
    const val = speed() ? t : s;
    if (val == null) return `<td class="bm-cell bm-cell-missing">–</td>`;
    const st = speed() ? STAND.t[b.id](t) : STAND.s[b.id](s);
    const isBest = !speed() && st === 1;
    return `<td class="bm-cell"><div class="bm-heat${isBest ? " is-best" : ""}" style="background:${heat(st)}">${speed() ? fmtSec(t) : fmtScore(s)}</div></td>`;
  }
  function renderTable(rows) {
    const col = effectiveSort();
    const asc = sortAscending(col);
    const th = (id, label, about, extraClass) => {
      const active = col === id;
      return `<th scope="col" class="bm-sort-th${extraClass ? " " + extraClass : ""}"${active ? ` aria-sort="${asc ? "ascending" : "descending"}"` : ` aria-sort="none"`}>
        <button type="button" data-sort="${esc(id)}" title="${esc(about)}" class="${active ? "is-sorted" : ""}">${esc(label)}${active ? (asc ? " ↑" : " ↓") : ""}</button></th>`;
    };
    const head =
      `<tr><th scope="col" class="bm-rank-th">#</th>${th("model", "Model", "Sort alphabetically by model name", "bm-model-th")}` +
      th("overall", "Overall", "Average of the benchmarks shown") +
      shown().map((b) => th(b.id, b.short, b.about)).join("") +
      `<th scope="col" class="bm-pin-th"><span class="bm-sr">Compare</span></th></tr>`;
    const body = rows
      .map(({ m, rank }) => {
        const info = pinInfo(m);
        return `<tr data-model="${esc(m)}">
          <td class="bm-rank">${rank}</td>
          <th scope="row" class="bm-model"><button type="button" class="bm-model-btn" data-action="details" data-model="${esc(m)}">${esc(m)}</button> ${paramsLabel(m)}</th>
          <td class="bm-cell"><div class="bm-heat bm-heat-overall">${fmtScore(overallOf(m))}</div></td>
          ${shown().map((b) => cellHtml(m, b)).join("")}
          <td class="bm-pin"><button type="button" data-action="pin" data-model="${esc(m)}" aria-pressed="${info.pinned}"${info.disabled ? " disabled" : ""} aria-label="${esc(info.label)}" title="${esc(info.label)}">${info.pinned ? "✓" : "+"}</button></td>
        </tr>`;
      })
      .join("");
    return `<table class="bm-table"><thead>${head}</thead><tbody>${body}</tbody></table>`;
  }

  // ─── Ranking: phone cards ────────────────────────────────────────────
  function cardMain(m) {
    const col = effectiveSort();
    if (col === "overall") return fmtScore(overallOf(m));
    return speed() ? fmtSec(latOf(m, col)) : fmtScore(scoreOf(m, col));
  }
  function renderCards(rows) {
    return rows
      .map(({ m, rank }) => {
        const expanded = open === m;
        const info = pinInfo(m);
        const strip = shown()
          .map((b) => {
            const val = speed() ? latOf(m, b.id) : scoreOf(m, b.id);
            const st = val == null ? null : speed() ? STAND.t[b.id](val) : STAND.s[b.id](val);
            return `<span class="bm-strip-block" style="background:${st == null ? "#17171f" : heat(st)}"></span>`;
          })
          .join("");
        const detail = shown()
          .map((b) => {
            const s = scoreOf(m, b.id);
            const best = TOP[b.id];
            return `<div class="bm-detail-row">
              <span class="bm-detail-label">${esc(b.id)}</span>
              <span class="bm-detail-bar"><span class="bm-detail-fill" style="width:${s == null ? 0 : s * 100}%"></span>${
                best != null ? `<span class="bm-detail-tick" style="left:calc(${best * 100}% - 1px)"></span>` : ""
              }</span>
              <span class="bm-detail-val">${fmtScore(s)}</span>
              <span class="bm-detail-sec">${fmtSec(latOf(m, b.id))}</span>
            </div>`;
          })
          .join("");
        return `<article class="bm-card" data-model="${esc(m)}">
          <button type="button" class="bm-card-head" data-action="toggle" data-model="${esc(m)}" aria-expanded="${expanded}">
            <span class="bm-card-rank">${rank}</span>
            <span class="bm-card-name">${esc(m)} ${paramsLabel(m)}</span>
            <span class="bm-card-main">${cardMain(m)}</span>
          </button>
          <span class="bm-strip" aria-hidden="true">${strip}</span>
          ${expanded ? `<div class="bm-card-detail">${detail}
            <p class="bm-card-note">White tick: best score of any model. Right column: seconds per sample.</p>
            <div class="bm-card-actions">
              <button type="button" class="bm-card-btn" data-action="details" data-model="${esc(m)}">Run details</button>
              <button type="button" class="bm-card-btn" data-action="pin" data-model="${esc(m)}" aria-pressed="${info.pinned}"${info.disabled ? " disabled" : ""}>${info.text}</button>
            </div>
          </div>` : ""}
        </article>`;
      })
      .join("");
  }

  function renderRanking() {
    if (view === "size") { renderSize(); return; }
    const sorted = sortedModels();
    const needle = q.trim().toLowerCase();
    const filtered = needle ? sorted.filter((r) => r.m.toLowerCase().includes(needle)) : sorted;
    if (!filtered.length) {
      rankingEl.innerHTML = `<p class="bm-empty">No model matches &ldquo;${esc(q.trim())}&rdquo;.</p>`;
      return;
    }
    const cap = isPhone ? 12 : 20;
    const visible = showAll || needle ? filtered : filtered.slice(0, cap);
    rankingEl.innerHTML =
      (isPhone ? renderCards(visible) : renderTable(visible)) +
      (showAll || needle || filtered.length <= cap
        ? ""
        : `<button type="button" class="bm-show-all" data-action="show-all">Show all ${filtered.length} models</button>`);
  }


  // ─── By size ─────────────────────────────────────────────────────────
  let dotSel = null;
  function renderSize() {
    const lx = (v) => ((Math.log(v) - Math.log(0.8)) / (Math.log(420) - Math.log(0.8))) * 100;
    const scored = modelNames
      .map((m) => {
        const o = overallOf(m);
        return { m, p: paramsOf(m), v: o == null ? null : o * 100 };
      })
      .filter((x) => x.p != null && x.v != null)
      .sort((a, b) => a.p - b.p || a.m.localeCompare(b.m));
    // Frontier: nothing of the same size or smaller scores higher.
    const frontier = scored.filter(
      (x) => !scored.some((y) => y !== x && y.p <= x.p && (y.v > x.v || (y.v === x.v && y.p < x.p)))
    );
    const isFront = (x) => frontier.includes(x);
    const dotOn = scored.find((x) => x.m === dotSel) || frontier[frontier.length - 1] || null;
    $("#tradYAxis").innerHTML = [20, 40, 60, 80]
      .map((v) => `<span style="top:${100 - v}%">${v}</span>`)
      .join("");
    $("#tradXAxis").innerHTML = [1, 3, 10, 30, 100, 300]
      .map((v) => `<span style="left:${lx(v)}%">${v}B</span>`)
      .join("");
    $("#tradPlot").innerHTML =
      [20, 40, 60, 80].map((v) => `<div class="bm-gridline" style="top:${100 - v}%"></div>`).join("") +
      scored
        .map(
          (x) =>
            `<button type="button" class="bm-dot${isFront(x) ? " is-front" : ""}${dotOn === x ? " is-on" : ""}" data-dot="${esc(x.m)}" aria-label="${esc(x.m)}, ${esc(ModelSize.format(x.p))}, ${fmt100(x.v)}" style="left:${lx(x.p)}%;top:${100 - x.v}%" title="${esc(x.m)}: ${fmt100(x.v)} at ${esc(ModelSize.format(x.p))}"><span style="width:${isFront(x) ? 13 : 9}px;height:${isFront(x) ? 13 : 9}px"></span></button>`
        )
        .join("");
    $("#tradDotNote").textContent = dotOn ? `${dotOn.m}: ${fmt100(dotOn.v)} at ${ModelSize.format(dotOn.p)}` : "";
    $("#tradFront").innerHTML = frontier
      .map(
        (x) =>
          `<div class="bm-front-row"><span class="bm-front-size">${esc(ModelSize.format(x.p))}</span><span class="bm-front-name">${esc(x.m)}</span><span class="bm-front-score">${fmt100(x.v)}</span></div>`
      )
      .join("");
  }


  // ─── Compare ─────────────────────────────────────────────────────────
  function compareSeries() {
    return [{ name: "Overall", short: "Overall", v: (m) => { const o = overallOf(m); return o == null ? null : o * 100; }, f: fmt100, sub: () => "" }]
      .concat(
        shown().map((b) => ({
          name: b.id,
          short: b.short,
          v: (m) => { const s = scoreOf(m, b.id); return s == null ? null : s * 100; },
          f: fmt100,
          sub: (m) => { const t = latOf(m, b.id); return t == null ? "" : fmtSec(t); },
        }))
      );
  }
  function compareGroups(pm, series) {
    const many = pm.length > 1;
    return series.map((x) => {
      const vals = pm.map((q) => x.v(q.m));
      const top = bestOf(vals, false);
      const firstTop = top == null ? -1 : vals.indexOf(top);
      return {
        x,
        vals,
        text: vals.map((v) => (v == null ? "–" : x.f(v))),
        bars: vals.map((v, i) => ({
          size: v == null ? "0%" : `calc(${v}% * 0.92)`,
          color: slotColor(pins, pm[i].m),
          text: v == null ? "–" : x.f(v),
          tip: i === firstTop,
          weight: v === top ? 700 : 500,
          ink: !many || v === top ? "#ffffff" : "#a9a8b8",
        })),
      };
    });
  }
  function cmpTableCells(vals, f, low, sub, pm) {
    const top = bestOf(vals, low);
    const many = pm.length > 1;
    return vals.map((v, i) => ({
      text: v == null ? "–" : f(v),
      sub: sub ? sub(pm[i].m) : "",
      weight: many && v === top ? 700 : 500,
      ink: !many || v === top ? "#ffffff" : "#a9a8b8",
    }));
  }


  function renderCompare() {
    const pm = pinnedModels(pins).map((m) => ({ m }));
    if (!pm.length) {
      compareEl.classList.add("hidden");
      updatePinBar();
      return;
    }
    compareEl.classList.remove("hidden");
    const series = compareSeries();
    if (!series.some((x) => x.name === hot)) hot = series[0].name;
    const groups = compareGroups(pm, series);
    compareKeys.innerHTML = pm
      .map((q) => {
        const info = pinInfo(q.m);
        return `<div class="bm-key"><span class="bm-swatch" style="background:${slotColor(pins, q.m)}"></span>
          <span class="bm-key-name">${esc(q.m)} ${paramsLabel(q.m)}</span>
          <button type="button" class="bm-key-remove" data-remove="${esc(q.m)}" aria-label="${esc(info.label)}">&times;</button></div>`;
      })
      .join("");
    // Hot readout + desktop column chart.
    const hotGroup = groups.find((g) => g.x.name === hot) || groups[0];
    hotEl.classList.toggle("hidden", isPhone);
    hotEl.innerHTML =
      `<strong>${esc(hotGroup.x.name)}</strong>` +
      hotGroup.bars
        .map((b) => `<span class="bm-hot-val"><span class="bm-hot-swatch" style="background:${b.color}"></span><span>${esc(b.text)}</span></span>`)
        .join("");
    colChartEl.innerHTML = isPhone
      ? ""
      : `<div class="bm-col-yaxis" aria-hidden="true">${[0, 25, 50, 75, 100].map((v) => `<span style="top:${100 - v * 0.92}%">${v}</span>`).join("")}</div>
        <div class="bm-col-plot">${[0, 25, 50, 75, 100].map((v) => `<div class="bm-col-gridline" style="top:${240 - v * 2.4 * 0.92}px"></div>`).join("")}
        <div class="bm-col-groups">${groups
          .map((g, gi) => `<button type="button" class="bm-col-group${g.x.name === hot ? " is-hot" : ""}" data-hot="${esc(g.x.name)}" aria-label="${esc(g.x.name + ": " + pm.map((q, i) => q.m + " " + (g.vals[i] == null ? "not run" : g.text[i])).join(", "))}">
            <span class="bm-col-bars">${g.bars.map((b) => `<span class="bm-col-bar" style="height:${b.size};background:${b.color}">${b.tip ? `<span class="bm-col-tip">${esc(b.text)}</span>` : ""}</span>`).join("")}</span>
            <span class="bm-col-label">${esc(g.x.short)}</span></button>`)
          .join("")}</div></div>`;
    // Phone: Chart/Table switch, horizontal bars.
    cmpTabsEl.classList.toggle("hidden", !isPhone);
    cmpTabsEl.querySelectorAll("button").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.value === cmpView);
      b.setAttribute("aria-pressed", String(b.dataset.value === cmpView));
    });
    rowChartEl.innerHTML =
      isPhone && cmpView === "chart"
        ? groups
            .map(
              (g) =>
                `<div class="bm-row-group"><span class="bm-row-label">${esc(g.x.name)}</span>
                 <span class="bm-row-bars">${g.bars.map((b) => `<span class="bm-row-barline"><span class="bm-row-bar" style="width:${b.size};background:${b.color}"></span></span>`).join("")}</span>
                 <span class="bm-row-vals">${g.bars.map((b) => `<span style="font-weight:${b.weight};color:${b.ink}">${esc(b.text)}</span>`).join("")}</span></div>`
            )
            .join("")
        : "";
    // Table (always on desktop, toggleable on phones).
    const tableRows = series.map((x) => ({
      label: x.name,
      cells: cmpTableCells(pm.map((q) => x.v(q.m)), x.f, false, x.sub, pm),
    })).concat([{
      label: "Avg seconds",
      cells: cmpTableCells(pm.map((q) => mean(shown().map((b) => latOf(q.m, b.id)))), fmtSec, true, null, pm),
    }]);
    cmpHead.innerHTML =
      `<tr><th scope="col"><span class="bm-sr">Benchmark</span></th>${pm.map((q) => `<th scope="col"><span class="bm-swatch" style="background:${slotColor(pins, q.m)}"></span>${esc(q.m)}</th>`).join("")}</tr>`;
    cmpBody.innerHTML = tableRows
      .map(
        (r) =>
          `<tr><th scope="row">${esc(r.label)}</th>${r.cells.map((c) => `<td style="font-weight:${c.weight};color:${c.ink}">${esc(c.text)}${c.sub ? `<span class="bm-cmp-sub">${esc(c.sub)}</span>` : ""}</td>`).join("")}</tr>`
      )
      .join("");
    $("#tradCmpTable").classList.toggle("hidden", isPhone && cmpView !== "table");
    cmpNote.textContent = "White is the best of the models compared. Smaller figures are seconds per sample.";
    updatePinBar();
  }


  // ─── Mobile pin bar (hidden while the compare panel is on screen) ────
  let compareInView = false;
  function updatePinBar() {
    const n = pinnedModels(pins).length;
    pinBarText.textContent = `${n} of 3 picked`;
    const panelHidden = document.getElementById("benchPanel-traditional")?.classList.contains("hidden");
    pinBar.classList.toggle("hidden", !(isPhone && n > 0 && !compareInView && !panelHidden));
  }
  tabButtons.forEach((btn) => btn.addEventListener("click", () => {
    if (btn.dataset.benchTab === "traditional") updatePinBar();
  }));
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      compareInView = entries.some((e) => e.isIntersecting);
      updatePinBar();
    }).observe(compareEl);
  }

  // ─── Model detail modal (run parameters + per-benchmark subsets) ─────
  const modal = $("#benchModelModal");
  const modalTitle = $("#benchModalTitle");
  const modalBody = $("#benchModalBody");
  function fmtDate(d) {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
  // ─── Modal bar chart ──────────────────────────────────────────────────
  // One bar per benchmark against the fleet best (white tick), with this
  // model's score and its competition rank ("1224": ties share a rank).
  // Overall/ranks use ALL benches, not the table's shown() filter, so the
  // chart is stable whatever presets the reader has on.
  function ordinal(n) {
    const tens = n % 100;
    if (tens >= 11 && tens <= 13) return `${n}th`;
    return n + (["th", "st", "nd", "rd"][n % 10] || "th");
  }
  function rankOf(value, values) {
    return values.filter((v) => v > value).length + 1;
  }
  function chartOverall(m) {
    const vals = BENCHES.map((b) => scoreOf(m, b.id)).filter((v) => v != null);
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  }
  function chartHtml(model) {
    const mine = chartOverall(model);
    let head = "";
    if (mine != null) {
      const all = modelNames.map(chartOverall).filter((v) => v != null);
      head = `<p class="mc-head"><strong>${fmt100(mine * 100)}</strong> overall, ${ordinal(rankOf(mine, all))} of ${all.length} models</p>`;
    }
    const rows = BENCHES.map((b) => {
      const v = scoreOf(model, b.id);
      const all = modelNames.map((m) => scoreOf(m, b.id)).filter((x) => x != null);
      const best = all.length ? Math.max(...all) : null;
      const rank = v == null ? null : rankOf(v, all);
      const holders = best == null ? [] : modelNames.filter((m) => scoreOf(m, b.id) === best);
      const bar = v == null ? "" : `<span class="mc-bar" style="width: ${v * 100}%"></span>`;
      const tick = best == null ? "" : `<span class="mc-best" style="left: max(2px, ${best * 100}%)"></span>`;
      return `<li class="mc-row"${best == null ? "" : ` title="Best: ${fmtScore(best)}, ${esc(holders.join(", "))}"`}>` +
        `<span class="mc-label">${esc(b.id)}</span>` +
        `<span class="mc-track" aria-hidden="true">${bar}${tick}</span>` +
        `<span class="mc-score">${fmtScore(v)}</span>` +
        `<span class="mc-rank${rank === 1 ? " is-first" : ""}">${rank ? ordinal(rank) : ""}</span>` +
        (best == null ? "" : `<span class="mc-sr">${v == null ? "Not run. " : ""}Best of any model: ${fmtScore(best)}</span>`) +
        `</li>`;
    }).join("");
    return `<section class="model-chart" aria-label="${esc(model)} benchmark scores">${head}` +
      `<ol class="mc-list" role="list">${rows}</ol>` +
      `<p class="mc-key"><span><i></i>This model</span><span><i class="tick"></i>Best of any model</span><span>Right column: rank</span></p></section>`;
  }

  function showModelDetail(model) {
    const row = pivot[model];
    if (!row) return;
    const entries = BENCHES.filter((b) => row[b.id]).map((b) => row[b.id]);
    if (!entries.length) return;
    const first = entries.find((e) => e.model_notes) || entries[0];
    const batchEntry = entries.find((e) => e.batch_size != null);
    const kvEntry = entries.find((e) => e.kv_cache != null);
    const batchHtml = batchEntry || kvEntry
      ? `<p class="bench-batch-note">${batchEntry ? `Batch size ${batchEntry.batch_size}` +
        `${batchEntry.reasoning_batch_size != null ? ` (reasoning benches ${batchEntry.reasoning_batch_size})` : ""}` : ""}` +
        `${batchEntry && kvEntry ? " " : ""}${kvEntry ? `KV cache ${kvEntry.kv_cache}` : ""}.</p>`
      : "";
    modalTitle.textContent = model;
    const rowsHtml = entries
      .map((r) => {
        const scoreHtml = r.skipped ? '<span class="bench-skipped">Skipped (context gate)</span>' : r.score == null ? "–" : fmtScore(r.score) + "%";
        let html =
          `<tr class="bench-detail-row" data-bench="${esc(r.benchmark)}">` +
          `<td><button type="button" class="bench-subset-toggle" aria-expanded="false">▸</button> ${esc(r.benchmark)}</td>` +
          `<td>${scoreHtml}</td><td>${r.samples ?? "—"}</td>` +
          `<td>${r.latency != null ? fmtSec(r.latency) : "—"}</td>` +
          `<td>${fmtDate(r.date)}</td><td>${esc(r.notes || "")}</td></tr>`;
        if (Array.isArray(r.subsets) && r.subsets.length) {
          html +=
            `<tr class="bench-subset-row hidden" data-parent="${esc(r.benchmark)}"><td colspan="6">` +
            `<table class="bench-subset-table"><thead><tr><th>Subset</th><th>Score</th><th>Samples</th></tr></thead><tbody>` +
            r.subsets.map((s) => `<tr><td>${esc(s.name)}</td><td>${fmtScore(s.score)}%</td><td>${s.samples}</td></tr>`).join("") +
            `</tbody></table></td></tr>`;
        }
        return html;
      })
      .join("");
    modalBody.innerHTML =
      (first.model_notes ? `<div class="bench-model-notes-box"><strong>Model Notes</strong><p>${esc(first.model_notes)}</p></div>` : "") +
      chartHtml(model) +
      `<details class="bench-detail-details"><summary class="bench-detail-summary"><span class="bench-detail-chevron" aria-hidden="true">▸</span> Details: (samples, avg time, dates, subsets, etc.)</summary>` +
      batchHtml +
      `<div class="bm-modal-scroll"><table class="bench-detail-table"><thead><tr><th>Benchmark</th><th>Score</th><th>Samples</th><th>Avg time</th><th>Date</th><th>Notes</th></tr></thead><tbody>${rowsHtml}</tbody></table></div></details>`;
    modal.classList.remove("hidden");
    modalBody.querySelectorAll(".bench-subset-toggle").forEach((btn) => {
      btn.addEventListener("click", () => {
        const detailRow = modalBody.querySelector(`.bench-subset-row[data-parent="${CSS.escape(btn.closest(".bench-detail-row").dataset.bench)}"]`);
        if (!detailRow) return;
        const nowHidden = detailRow.classList.toggle("hidden");
        btn.textContent = nowHidden ? "▸" : "▾";
        btn.setAttribute("aria-expanded", String(!nowHidden));
      });
    });
  }
  function closeModal() { modal.classList.add("hidden"); }
  $("#benchModalClose").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });


  // ─── Events ──────────────────────────────────────────────────────────
  searchInput.addEventListener("input", (e) => {
    q = e.target.value;
    persist();
    renderRanking();
  });
  sortSelect.addEventListener("change", (e) => {
    sort = e.target.value;
    persist();
    renderRanking();
  });
  viewSeg.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-value]");
    if (!btn || btn.dataset.value === view) return;
    view = btn.dataset.value;
    persist();
    renderControls();
    renderRanking();
  });
  metricSeg.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-value]");
    if (!btn || btn.dataset.value === metric) return;
    metric = btn.dataset.value;
    persist();
    renderControls();
    renderRanking();
  });
  presetsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-preset]");
    if (!btn) return;
    if (btn.dataset.preset === "__custom__") {
      customEl.classList.toggle("hidden");
      renderPresets();
      renderCustom();
      return;
    }
    const preset = PRESETS.find((p) => p.label === btn.dataset.preset);
    if (preset) {
      customEl.classList.add("hidden");
      setOn(preset.ids);
    }
  });
  customEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-bench]");
    if (!btn || btn.disabled) return;
    const next = on.has(btn.dataset.bench)
      ? BENCHES.filter((b) => on.has(b.id) && b.id !== btn.dataset.bench).map((b) => b.id)
      : BENCHES.filter((b) => on.has(b.id) || b.id === btn.dataset.bench).map((b) => b.id);
    setOn(next);
  });
  rankingEl.addEventListener("click", (e) => {
    const th = e.target.closest("th.bm-sort-th button[data-sort]");
    if (th) {
      if (th.dataset.sort === "model") {
        if (sort === "model") modelAsc = !modelAsc;
        else { sort = "model"; modelAsc = true; }
      } else {
        sort = th.dataset.sort;
      }
      persist();
      renderSortSelect();
      renderRanking();
      return;
    }
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    if (btn.dataset.action === "pin") doPin(btn.dataset.model);
    else if (btn.dataset.action === "details") showModelDetail(btn.dataset.model);
    else if (btn.dataset.action === "toggle") {
      open = open === btn.dataset.model ? "" : btn.dataset.model;
      renderRanking();
    } else if (btn.dataset.action === "show-all") {
      showAll = true;
      renderRanking();
    }
  });
  sizeEl.addEventListener("click", (e) => {
    const dot = e.target.closest("button[data-dot]");
    if (dot) { dotSel = dot.dataset.dot; renderSize(); }
  });
  compareEl.addEventListener("click", (e) => {
    const remove = e.target.closest("[data-remove]");
    if (remove) { doPin(remove.dataset.remove); return; }
    const group = e.target.closest("[data-hot]");
    if (group) { hot = group.dataset.hot; renderCompare(); return; }
    const tab = e.target.closest("#tradCmpTabs button[data-value]");
    if (tab) { cmpView = tab.dataset.value; renderCompare(); }
  });
  compareEl.addEventListener("mouseover", (e) => {
    const group = e.target.closest("[data-hot]");
    if (group && hot !== group.dataset.hot) { hot = group.dataset.hot; renderCompare(); }
  });
  compareEl.addEventListener("focusin", (e) => {
    const group = e.target.closest("[data-hot]");
    if (group && hot !== group.dataset.hot) { hot = group.dataset.hot; renderCompare(); }
  });
  $("#tradClear").addEventListener("click", () => { pins = ["", "", ""]; renderCompare(); renderRanking(); updatePinBar(); });
  $("#tradPinBarBtn").addEventListener("click", () => compareEl.scrollIntoView({ block: "start" }));

  // ─── Init ────────────────────────────────────────────────────────────
  watchPhone($("#bmWrap"), (phone) => {
    const changed = phone !== isPhone;
    isPhone = phone;
    if (changed) {
      renderRanking();
      renderCompare();
      updatePinBar();
    }
  });
  renderControls();
  renderRanking();
  renderCompare();
})();

