/**
 * Benchmarks Page — Word500 tab (redesign, Dec 2026)
 *
 * Six-board puzzle benchmark (10 attempts/board). Desktop: matrix of
 * 10-block attempt strips; phones: ranked cards. Ranking only ever
 * compares like with like: in the All-boards view, text-only models are
 * hidden behind "Ran both image and text" and, when shown, listed below
 * the ranked models without a rank. Compare totals use only the boards
 * every compared model ran.
 *
 * Data: assets/data/word500.json. Each model contributes its NEWEST run
 * only. "Solved" is word_correct; "wrong" is worked out as 10 minus
 * solved, loop aborts and truncations.
 */
(async function () {
  "use strict";
  const { esc, fmtTok, fmt100, heat, mean, bestOf, togglePin, pinnedModels, slotColor, watchPhone } = window.BenchUI;

  const scriptTag = document.currentScript;
  const w500Url = scriptTag.dataset.word500Url || "/data/word500.json";
  let rawData;
  try {
    rawData = await fetch(w500Url).then((r) => r.json());
  } catch (e) {
    document.getElementById("w500Ranking").innerHTML = '<p class="bm-empty">Could not load Word500 data.</p>';
    return;
  }
  // Newest run per model (run_ids sort lexicographically).
  const sortedRuns = [...rawData.runs].sort((a, b) => b.run_id.localeCompare(a.run_id));
  const models = {};
  sortedRuns.forEach((run) => run.models.forEach((m) => { if (!models[m]) models[m] = { run, res: run.results[m] }; }));
  const modelNames = Object.keys(models).sort();
  // Board list is the union across all runs, not the newest run's list:
  // the newest run may be a text-only (-NoVision) run, which would
  // otherwise hide every image board (and mark every model partial).
  const seenTests = new Map();
  rawData.runs.forEach((run) => run.tests.forEach((t) => {
    if (!seenTests.has(t.name)) seenTests.set(t.name, t);
  }));
  const testDefs = [...seenTests.values()]
    .sort((a, b) => Number(b.vision) - Number(a.vision)) // image boards first
    .map((t) => ({
      name: t.name,
      kind: t.vision ? "image" : "text",
      word: t.name.replace(/-NoVision$/, "").replace(/Word500$/, ""),
    }));
  const testsOfKind = (kind) => testDefs.filter((t) => t.kind === kind);

  const $ = (s) => document.querySelector(s);
  const panel = $("#benchPanel-word500");
  const searchInput = $("#w500Search");
  const sortSelect = $("#w500Sort");
  const boardsSeg = $("#w500BoardsSeg");
  const bothWrap = $("#w500BothWrap");
  const bothInput = $("#w500Both");
  const rankingEl = $("#w500Ranking");
  const compareEl = $("#w500Compare");
  const compareKeys = $("#w500CompareKeys");
  const hotEl = $("#w500Hot");
  const cmpTabsEl = $("#w500CmpTabs");
  const colChartEl = $("#w500ColChart");
  const rowChartEl = $("#w500RowChart");
  const cmpHead = $("#w500CmpHead");
  const cmpBody = $("#w500CmpBody");
  const cmpNote = $("#w500CmpNote");
  const pinBar = $("#w500PinBar");
  const pinBarText = $("#w500PinBarText");

  // ─── State (v3 keys; validated on restore) ───────────────────────────
  let isPhone = false;
  let boards = "all"; // all | image | text
  let both = true;
  let wsort = "ok"; // ok | tok | loop | cut
  let q = "";
  let showAll = false;
  let open = "";
  let pins = ["", "", ""];
  let hot = null;
  let cmpView = "chart";
  if (["all", "image", "text"].includes(window.BenchState.read("word500.boards.v3"))) boards = window.BenchState.read("word500.boards.v3");
  if (typeof window.BenchState.read("word500.both.v3") === "boolean") both = window.BenchState.read("word500.both.v3");
  if (["ok", "tok", "loop", "cut"].includes(window.BenchState.read("word500.sort.v3"))) wsort = window.BenchState.read("word500.sort.v3");
  if (typeof window.BenchState.read("word500.q.v3") === "string") {
    q = window.BenchState.read("word500.q.v3");
    searchInput.value = q;
  }
  const kinds = () => (boards === "all" ? ["image", "text"] : [boards]);
  const shownTests = () => kinds().flatMap((k) => testsOfKind(k));
  const testAgg = (m, name) => models[m]?.res?.tests?.[name] || null;
  const hasImage = (m) => testsOfKind("image").some((t) => testAgg(m, t.name));
  function aggFor(m, ks) {
    const parts = (ks || kinds()).flatMap((k) => testsOfKind(k).map((t) => testAgg(m, t.name)).filter(Boolean));
    const n = parts.reduce((s, a) => s + a.n, 0);
    if (!n) return { n: 0, ok: 0, loop: 0, cut: 0, tok: null, est: false };
    return {
      n,
      ok: parts.reduce((s, a) => s + a.word_correct, 0),
      loop: parts.reduce((s, a) => s + (a.loop_aborts || 0), 0),
      cut: parts.reduce((s, a) => s + (a.truncated || 0), 0),
      tok: parts.reduce((s, a) => s + a.tokens.avg * a.n, 0) / n,
      est: parts.some((a) => (a.tokens.estimated || 0) > 0),
    };
  }
  const tokLabel = (avg, est) => (avg == null ? "–" : (est ? "≈" : "") + fmtTok(avg));
  function persist() {
    window.BenchState.write("word500.boards.v3", boards);
    window.BenchState.write("word500.both.v3", both);
    window.BenchState.write("word500.sort.v3", wsort);
    window.BenchState.write("word500.q.v3", q);
  }
  function paramsOf(m) { return typeof ModelSize !== "undefined" ? ModelSize.sizeOf(m) : null; }
  function paramsLabel(m) {
    const p = paramsOf(m);
    return p == null ? "" : `<span class="bm-params">${esc(ModelSize.format(p))}</span>`;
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
  function renderControls() {
    syncSeg(boardsSeg, boards);
    bothWrap.classList.toggle("hidden", boards !== "all");
    bothInput.checked = both;
    sortSelect.value = wsort;
  }
  function setBoards(next) {
    boards = next;
    persist();
    renderControls();
    renderRanking();
    renderCompare();
  }

  // ─── Ranking data ────────────────────────────────────────────────────
  const partial = (m) => boards === "all" && !hasImage(m);
  const sortKey = {
    ok: (a) => -a.ok / a.n,
    tok: (a) => a.tok,
    loop: (a) => a.loop / a.n,
    cut: (a) => a.cut / a.n,
  };
  function rankedList() {
    const list = modelNames
      .filter((m) => aggFor(m).n > 0 && !(both && partial(m)))
      .sort((a, b) => {
        if (partial(a) !== partial(b)) return partial(a) ? 1 : -1;
        const x = aggFor(a);
        const y = aggFor(b);
        return (
          sortKey[wsort](x) - sortKey[wsort](y) ||
          y.ok / y.n - x.ok / x.n || // tie-break: solved share, then fewer tokens
          x.tok - y.tok ||
          a.localeCompare(b)
        );
      })
      .map((m, i) => ({ m, rank: partial(m) ? "–" : i + 1 }));
    return list;
  }
  // 10 blocks per board, grouped by result: solved, looped, cut off, wrong.
  function boardSquares(a) {
    const out = [];
    const push = (n, bg, line) => { for (let i = 0; i < n; i++) out.push({ bg, line }); };
    push(a.word_correct, "#a48cff", "#a48cff");
    push(a.loop_aborts || 0, "#f0762b", "#f0762b");
    push(a.truncated || 0, "#ffd45c", "#ffd45c");
    push(Math.max(0, a.n - a.word_correct - (a.loop_aborts || 0) - (a.truncated || 0)), "transparent", "#5d5c70");
    return out;
  }
  function boardLabel(t, a) {
    const name = `${t.word}, ${t.kind}`;
    return a
      ? `${name}: ${a.word_correct} of ${a.n} solved, ${a.loop_aborts || 0} looped, ${a.truncated || 0} ran out of tokens`
      : `${name}: not run`;
  }
  function stackHtml(a) {
    const seg = (n, color) =>
      n ? `<span style="width:${(n / a.n) * 100}%;background:${color}"></span>` : "";
    return `<div class="bm-stack" aria-hidden="true">${seg(a.ok, "#a48cff")}${seg(a.loop, "#f0762b")}${seg(a.cut, "#ffd45c")}</div>`;
  }


  // ─── Ranking: desktop table ──────────────────────────────────────────
  function renderTable(rows) {
    const tests = shownTests();
    const head =
      `<tr><th scope="col" class="bm-rank-th">#</th><th scope="col" class="bm-model-th">Model</th>` +
      `<th scope="col">Solved</th><th scope="col" class="bm-tok-th">Avg tokens</th>` +
      tests.map((t) => `<th scope="col">${esc(t.word)}<span class="bm-board-kind">as ${t.kind}</span></th>`).join("") +
      `<th scope="col" class="bm-pin-th"><span class="bm-sr">Compare</span></th></tr>`;
    const body = rows
      .map(({ m, rank }) => {
        const a = aggFor(m);
        const info = pinInfo(m);
        const boardCells = tests
          .map((t) => {
            const agg = testAgg(m, t.name);
            if (!agg) return `<td class="bm-board"><span class="bm-board-note">no vision</span></td>`;
            const sq = boardSquares(agg)
              .map((s) => `<span class="bm-sq" style="background:${s.bg};border-color:${s.line}"></span>`)
              .join("");
            return `<td class="bm-board"><span class="bm-sq-row" role="img" aria-label="${esc(boardLabel(t, agg))}" title="${esc(boardLabel(t, agg))}">${sq}</span>
              <span class="bm-board-note">${tokLabel(agg.tokens.avg, (agg.tokens.estimated || 0) > 0)}</span></td>`;
          })
          .join("");
        return `<tr data-model="${esc(m)}">
          <td class="bm-rank">${rank}</td>
          <th scope="row" class="bm-model"><button type="button" class="bm-model-btn" data-action="details" data-model="${esc(m)}">${esc(m)}</button> ${paramsLabel(m)}</th>
          <td class="bm-solved"><span class="bm-solved-top"><span class="bm-solved-pct">${Math.round((a.ok / a.n) * 100)}%</span><span class="bm-solved-of">${a.ok} of ${a.n}</span></span>${stackHtml(a)}</td>
          <td class="bm-tok">${tokLabel(a.tok, a.est)}</td>
          ${boardCells}
          <td class="bm-pin"><button type="button" data-action="pin" data-model="${esc(m)}" aria-pressed="${info.pinned}"${info.disabled ? " disabled" : ""} aria-label="${esc(info.label)}" title="${esc(info.label)}">${info.pinned ? "✓" : "+"}</button></td>
        </tr>`;
      })
      .join("");
    return `<table class="bm-table bm-table-word"><thead>${head}</thead><tbody>${body}</tbody></table>`;
  }

  // ─── Ranking: phone cards ────────────────────────────────────────────
  function renderCards(rows) {
    return rows
      .map(({ m, rank }) => {
        const a = aggFor(m);
        const expanded = open === m;
        const info = pinInfo(m);
        const boardsHtml = shownTests()
          .map((t) => {
            const agg = testAgg(m, t.name);
            if (!agg) return `<div class="bm-card-board"><span>${esc(t.word)}, ${t.kind}</span><span class="bm-board-note">not run</span><span></span></div>`;
            const sq = boardSquares(agg)
              .map((s) => `<span class="bm-sq" style="background:${s.bg};border-color:${s.line}"></span>`)
              .join("");
            return `<div class="bm-card-board"><span>${esc(t.word)}, ${t.kind}</span>
              <span class="bm-sq-row" role="img" aria-label="${esc(boardLabel(t, agg))}">${sq}</span>
              <span class="bm-board-note">${tokLabel(agg.tokens.avg, (agg.tokens.estimated || 0) > 0)}</span></div>`;
          })
          .join("");
        return `<article class="bm-card" data-model="${esc(m)}">
          <button type="button" class="bm-card-head" data-action="toggle" data-model="${esc(m)}" aria-expanded="${expanded}">
            <span class="bm-card-rank">${rank}</span>
            <span class="bm-card-name">${esc(m)} ${paramsLabel(m)}</span>
            <span class="bm-card-main">${Math.round((a.ok / a.n) * 100)}%</span>
          </button>
          <div class="bm-card-summary">${stackHtml(a)}
            <span class="bm-card-meta"><span>${a.ok} of ${a.n} solved</span><span>${tokLabel(a.tok, a.est)} tokens avg</span></span>
          </div>
          ${expanded ? `<div class="bm-card-detail">${boardsHtml}
            <p class="bm-card-note">One block per attempt. Right column: average tokens.</p>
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
    const sorted = rankedList();
    const needle = q.trim().toLowerCase();
    const filtered = needle ? sorted.filter((r) => r.m.toLowerCase().includes(needle)) : sorted;
    if (!filtered.length) {
      const hiddenHit = both && needle && modelNames.some((m) => partial(m) && m.toLowerCase().includes(needle));
      rankingEl.innerHTML = hiddenHit
        ? `<p class="bm-empty">That model only ran the text boards. Untick &ldquo;Ran both image and text&rdquo; to see it.</p>`
        : `<p class="bm-empty">No model matches &ldquo;${esc(q.trim())}&rdquo;.</p>`;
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


  // ─── Compare ─────────────────────────────────────────────────────────
  function compareSeries(shared, only) {
    const tests = shared.flatMap((k) => testsOfKind(k));
    return [
      {
        name: `Solved${only}`,
        short: `Solved${only}`,
        v: (m) => { const a = aggFor(m, shared); return a.n ? (a.ok / a.n) * 100 : null; },
        f: fmt100,
        sub: (m) => { const a = aggFor(m, shared); return a.n ? `${a.ok} of ${a.n}` : ""; },
      },
    ].concat(
      tests.map((t) => ({
        name: `${t.word}, ${t.kind}`,
        short: `${t.word} ${t.kind}`,
        v: (m) => { const a = testAgg(m, t.name); return a ? a.word_correct * 10 : null; },
        f: fmt100,
        sub: (m) => { const a = testAgg(m, t.name); return a ? tokLabel(a.tokens.avg, (a.tokens.estimated || 0) > 0) : ""; },
      }))
    );
  }
  function renderCompare() {
    const pm = pinnedModels(pins).map((m) => ({ m }));
    if (!pm.length) {
      compareEl.classList.add("hidden");
      updatePinBar();
      return;
    }
    compareEl.classList.remove("hidden");
    // Totals only over boards every compared model ran.
    const shared = kinds().filter((k) => pm.every((q) => testsOfKind(k).some((t) => testAgg(q.m, t.name))));
    const useShared = shared.length ? shared : kinds();
    const only = shared.length && shared.length < kinds().length ? `, ${shared[0]}` : "";
    const series = compareSeries(useShared, only);
    if (!series.some((x) => x.name === hot)) hot = series[0].name;
    const groups = series.map((x) => {
      const vals = pm.map((q) => x.v(q.m));
      const top = bestOf(vals, false);
      return {
        x,
        vals,
        text: vals.map((v) => (v == null ? "–" : x.f(v))),
        bars: vals.map((v, i) => ({
          size: v == null ? "0%" : `calc(${v}% * 0.92)`,
          color: slotColor(pins, pm[i].m),
          text: v == null ? "–" : x.f(v),
          tip: v != null && v === top && vals.indexOf(top) === i,
          weight: v === top ? 700 : 500,
          ink: pm.length === 1 || v === top ? "#ffffff" : "#a9a8b8",
        })),
      };
    });
    compareKeys.innerHTML = pm
      .map((q) => {
        const info = pinInfo(q.m);
        return `<div class="bm-key"><span class="bm-swatch" style="background:${slotColor(pins, q.m)}"></span>
          <span class="bm-key-name">${esc(q.m)} ${paramsLabel(q.m)}</span>
          <button type="button" class="bm-key-remove" data-remove="${esc(q.m)}" aria-label="${esc(info.label)}">&times;</button></div>`;
      })
      .join("");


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
          .map((g) => `<button type="button" class="bm-col-group${g.x.name === hot ? " is-hot" : ""}" data-hot="${esc(g.x.name)}" aria-label="${esc(g.x.name + ": " + pm.map((q, i) => q.m + " " + (g.vals[i] == null ? "not run" : g.text[i])).join(", "))}">
            <span class="bm-col-bars">${g.bars.map((b) => `<span class="bm-col-bar" style="height:${b.size};background:${b.color}">${b.tip ? `<span class="bm-col-tip">${esc(b.text)}</span>` : ""}</span>`).join("")}</span>
            <span class="bm-col-label">${esc(g.x.short)}</span></button>`)
          .join("")}</div></div>`;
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
    const cellsOf = (vals, f, low, sub) => {
      const top = bestOf(vals, low);
      return vals.map((v, i) => ({
        text: v == null ? "–" : f(v),
        sub: sub ? sub(pm[i].m) : "",
        weight: pm.length > 1 && v === top ? 700 : 500,
        ink: pm.length === 1 || v === top ? "#ffffff" : "#a9a8b8",
      }));
    };
    const tableRows = series.map((x) => ({ label: x.name, cells: cellsOf(pm.map((q) => x.v(q.m)), x.f, false, x.sub) })).concat([
      { label: `Avg tokens${only}`, cells: cellsOf(pm.map((q) => { const a = aggFor(q.m, useShared); return a.n ? a.tok : null; }), fmtTok, true, null) },
      { label: `Loops${only}`, cells: cellsOf(pm.map((q) => { const a = aggFor(q.m, useShared); return a.n ? a.loop : null; }), String, true, null) },
    ]);
    cmpHead.innerHTML =
      `<tr><th scope="col"><span class="bm-sr">Board</span></th>${pm.map((q) => `<th scope="col"><span class="bm-swatch" style="background:${slotColor(pins, q.m)}"></span>${esc(q.m)}</th>`).join("")}</tr>`;
    cmpBody.innerHTML = tableRows
      .map((r) => `<tr><th scope="row">${esc(r.label)}</th>${r.cells.map((c) => `<td style="font-weight:${c.weight};color:${c.ink}">${esc(c.text)}${c.sub ? `<span class="bm-cmp-sub">${esc(c.sub)}</span>` : ""}</td>`).join("")}</tr>`)
      .join("");
    $("#w500CmpTable").classList.toggle("hidden", isPhone && cmpView !== "table");
    cmpNote.textContent =
      "White is the best of the models compared. Smaller figures are average tokens." +
      (shared.length && shared.length < kinds().length ? ` Totals use the ${shared[0]} boards only, because not every model here ran the image boards.` : "");
    updatePinBar();
  }


  // ─── Mobile pin bar ──────────────────────────────────────────────────
  let compareInView = false;
  function updatePinBar() {
    const n = pinnedModels(pins).length;
    pinBarText.textContent = `${n} of 3 picked`;
    const panelHidden = document.getElementById("benchPanel-word500")?.classList.contains("hidden");
    pinBar.classList.toggle("hidden", !(isPhone && n > 0 && !compareInView && !panelHidden));
  }
  document.querySelectorAll("[data-bench-tab]").forEach((btn) => btn.addEventListener("click", () => {
    if (btn.dataset.benchTab === "word500") updatePinBar();
  }));
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      compareInView = entries.some((e) => e.isIntersecting);
      updatePinBar();
    }).observe(compareEl);
  }

  // ─── Model detail modal: board chart + collapsible per-attempt table ──
  const modal = $("#benchModelModal");
  const modalTitle = $("#benchModalTitle");
  const modalBody = $("#benchModalBody");
  function statusTag(s) {
    switch (s) {
      case "token-limit": return `<span class="w500-flag w500-flag-trunc" title="Truncated at the token limit">⚠</span>`;
      case "loop-abort": return `<span class="w500-flag w500-flag-loop" title="Doom-loop aborted">⛔</span>`;
      case "error": return `<span class="w500-flag w500-flag-loop" title="Request error">✕</span>`;
      default: return "";
    }
  }
  // ─── Modal bar chart ──────────────────────────────────────────────────
  // One bar per board against the fleet best (white tick, by share
  // solved), with this model's words solved and its competition rank
  // ("1224": ties share a rank). Each bar is segmented by outcome in the
  // main page's colours — solved, stuck in a loop, ran out of tokens,
  // wrong answer — so a low score shows how it was lost, not just that
  // it was. Overall/ranks use ALL boards, not the Boards filter, so the
  // chart is stable whatever the reader has selected. Mirrors the
  // traditional tab's chartHtml(); the score column shows "solved of n"
  // rather than a percentage, which is Word500's natural unit.
  function outcomeSegments(agg) {
    if (!agg || !agg.n) return "";
    const wrong = Math.max(0, agg.n - agg.word_correct - (agg.loop_aborts || 0) - (agg.truncated || 0));
    const seg = (n, cls, style) =>
      n ? `<span class="mc-seg mc-seg-${cls}" style="width:${(n / agg.n) * 100}%;${style}"></span>` : "";
    return (
      `<span class="mc-segs">` +
      seg(agg.word_correct, "solved", "background:#a48cff") +
      seg(agg.loop_aborts || 0, "loop", "background:#f0762b") +
      seg(agg.truncated || 0, "trunc", "background:#ffd45c") +
      seg(wrong, "wrong", "background:transparent;border:1px solid #5d5c70") +
      `</span>`
    );
  }
  function outcomeBreakdown(agg) {
    const wrong = Math.max(0, agg.n - agg.word_correct - (agg.loop_aborts || 0) - (agg.truncated || 0));
    return `${agg.word_correct} solved, ${agg.loop_aborts || 0} stuck in a loop, ${agg.truncated || 0} ran out of tokens, ${wrong} wrong`;
  }
  function ordinal(n) {
    const tens = n % 100;
    if (tens >= 11 && tens <= 13) return `${n}th`;
    return n + (["th", "st", "nd", "rd"][n % 10] || "th");
  }
  function rankOf(value, values) {
    return values.filter((v) => v > value).length + 1;
  }
  function boardPct(agg) {
    return agg && agg.n ? (agg.word_correct / agg.n) * 100 : null;
  }
  function chartOverall(m) {
    const a = aggFor(m, ["image", "text"]);
    return a.n ? (a.ok / a.n) * 100 : null;
  }
  function chartHtml(model) {
    const mine = chartOverall(model);
    let head = "";
    if (mine != null) {
      const all = modelNames.map(chartOverall).filter((v) => v != null);
      head = `<p class="mc-head"><strong>${fmt100(mine)}</strong> overall, ${ordinal(rankOf(mine, all))} of ${all.length} models</p>`;
    }
    const rows = testDefs
      .map((t) => {
        const agg = testAgg(model, t.name);
        const pct = boardPct(agg);
        const fractions = modelNames
          .map((m) => {
            const a = testAgg(m, t.name);
            return a && a.n ? a.word_correct / a.n : null;
          })
          .filter((v) => v != null);
        const bestFrac = fractions.length ? Math.max(...fractions) : null;
        const best = bestFrac == null ? null : bestFrac * 100;
        const all = fractions.map((f) => f * 100);
        const rank = pct == null ? null : rankOf(pct, all);
        const holders =
          bestFrac == null
            ? []
            : modelNames.filter((m) => {
                const a = testAgg(m, t.name);
                return a && a.n && a.word_correct / a.n === bestFrac;
              });
        const tick = best == null ? "" : `<span class="mc-best" style="left: max(2px, ${best}%)"></span>`;
        const breakdown = agg ? outcomeBreakdown(agg) : "not run";
        return (
          `<li class="mc-row"${best == null ? "" : ` title="Best: ${fmt100(best)}%, ${esc(holders.join(", "))} · ${esc(breakdown)}"`}>` +
          `<span class="mc-label">${esc(t.word)}, ${t.kind}</span>` +
          `<span class="mc-track"${agg ? ` role="img" aria-label="${esc(`${t.word}, ${t.kind}: ${breakdown}`)}"` : ` aria-hidden="true"`}>${outcomeSegments(agg)}${tick}</span>` +
          `<span class="mc-score">${agg ? `${agg.word_correct}/${agg.n}` : "–"}</span>` +
          `<span class="mc-rank${rank === 1 ? " is-first" : ""}">${rank ? ordinal(rank) : ""}</span>` +
          (best == null ? "" : `<span class="mc-sr">${pct == null ? "Not run. " : ""}Best of any model: ${fmt100(best)}%</span>`) +
          `</li>`
        );
      })
      .join("");
    return (
      `<section class="model-chart" aria-label="${esc(model)} Word500 board results">${head}` +
      `<ol class="mc-list" role="list">${rows}</ol>` +
      `<p class="mc-key"><span><i style="background:#a48cff"></i>Solved</span><span><i style="background:#f0762b"></i>Stuck in a loop</span><span><i style="background:#ffd45c"></i>Ran out of tokens</span><span><i style="background:transparent;border:1px solid #5d5c70"></i>Wrong answer</span><span><i class="tick"></i>Best of any model</span><span>Score: words solved</span><span>Right column: rank</span></p></section>`
    );
  }
  // KV cache is not recorded in word500.json; the only model whose
  // traditional run recorded one (benchmarks.json, BFCL-v4) is named
  // here so its Word500 popup matches the traditional popup.
  const W500_KV_CACHE = { "DeepSeek-V4.1-Flash-STQ-2.25bpw-Basalt": "FP8" };
  function showModelDetail(model) {
    const entry = models[model];
    if (!entry) return;
    const { run, res } = entry;
    const cfg = run.config;
    modalTitle.textContent = model;
    const sampleRow = (s) =>
      `<tr${s.correct ? "" : ' class="w500-sample-bad"'}><td>${s.sample}</td><td>${esc(s.guess ?? "—")}</td><td>${esc(s.answer ?? "—")}</td>` +
      `<td>${s.correct ? "✓" : "✗"}</td><td>${s.tokens}${s.est ? "≈" : ""}</td>` +
      `<td>${s.thinking ?? 0}</td><td>${s.latency ?? "—"}</td><td>${statusTag(s.status)}${esc(s.error ?? "")}</td></tr>`;
    const perTestRows = testDefs
      .map((t) => {
        const agg = res.tests?.[t.name];
        if (!agg) return `<tr class="w500-test-row"><td colspan="8">${esc(t.word)}, ${t.kind}: no run</td></tr>`;
        const header =
          `<tr class="w500-test-row"><td colspan="8">${esc(t.word)}, ${t.kind} — ${agg.word_correct}/${agg.n} words (${((agg.word_correct / agg.n) * 100).toFixed(1)}%), avg ${fmtTok(agg.tokens.avg)} tokens, ${agg.format_ok} format-ok, ${agg.loop_aborts} loop abort(s), ${agg.truncated} truncated${agg.latency_avg != null ? `, ${agg.latency_avg.toFixed(2)}s/sample` : ""}</td></tr>`;
        return header + (agg.samples || []).map(sampleRow).join("");
      })
      .join("");
    // Batch note, kept inside the collapsed Details like the traditional
    // popup's batch/KV note: concurrency is Word500's batch-like serving
    // knob (word500.json has no batch_size/kv_cache), and it only matters
    // when comparing latencies. temp (1.0), top_p (0.95), loop_abort (10)
    // and stop_reason (complete) are identical on every published run.
    // A lower max_tokens is called out only when it actually bound
    // (overall.truncated > 0); a cap that was never reached (e.g.
    // Gemma3-1B at 24,576, answering in ~4 tokens) says nothing.
    const capBound = cfg.max_tokens !== 64000 && (res.overall?.truncated || 0) > 0;
    const batchParts = [`Batch size ${cfg.concurrency ?? "—"}`];
    if (capBound) batchParts.push(`max_tokens ${cfg.max_tokens}`);
    if (W500_KV_CACHE[model]) batchParts.push(`KV cache ${W500_KV_CACHE[model]}`);
    const batchHtml = `<p class="bench-batch-note">${batchParts.join(" ")}.</p>`;
    modalBody.innerHTML =
      chartHtml(model) +
      `<details class="bench-detail-details"><summary class="bench-detail-summary"><span class="bench-detail-chevron" aria-hidden="true">▸</span> Details: (every attempt, tokens, thinking chars, latency, status)</summary>` +
      batchHtml +
      `<div class="bm-modal-scroll"><table class="bench-detail-table w500-detail-table">
         <thead><tr><th>#</th><th>Guess</th><th>Answer</th><th>Correct</th><th>Tokens</th><th>Thinking chars</th><th>Latency (s)</th><th>Status</th></tr></thead>
         <tbody>${perTestRows}</tbody></table></div></details>`;
    modal.classList.remove("hidden");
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
    wsort = e.target.value;
    persist();
    renderRanking();
  });
  boardsSeg.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-value]");
    if (btn && btn.dataset.value !== boards) setBoards(btn.dataset.value);
  });
  bothInput.addEventListener("change", () => {
    both = bothInput.checked;
    persist();
    renderRanking();
  });
  rankingEl.addEventListener("click", (e) => {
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
  compareEl.addEventListener("click", (e) => {
    const remove = e.target.closest("[data-remove]");
    if (remove) { doPin(remove.dataset.remove); return; }
    const group = e.target.closest("[data-hot]");
    if (group) { hot = group.dataset.hot; renderCompare(); return; }
    const tab = e.target.closest("#w500CmpTabs button[data-value]");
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
  $("#w500Clear").addEventListener("click", () => { pins = ["", "", ""]; renderCompare(); renderRanking(); updatePinBar(); });
  $("#w500PinBarBtn").addEventListener("click", () => compareEl.scrollIntoView({ block: "start" }));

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

