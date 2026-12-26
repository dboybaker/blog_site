/**
 * Benchmarks redesign (Dec 2026) - shared UI helpers for benchmarks.js
 * and word500.js.
 *
 * Pure helpers only: formatting, standing-based heat shading, comparison
 * slot colours, and the container-width phone/desktop watcher. State and
 * rendering live in the two tab scripts; this file keeps their semantics
 * (heat curve, slot rules, "–" for missing) from drifting apart.
 */
(function () {
  "use strict";

  function esc(s) {
    const d = document.createElement("div");
    d.textContent = s == null ? "" : String(s);
    return d.innerHTML;
  }

  /** Score as a fraction (0.8233) -> "82.3"; null -> dash. */
  function fmtScore(v) {
    return v == null ? "–" : (v * 100).toFixed(1);
  }

  /** A 0–100 value -> "82.3"; null -> dash. */
  function fmt100(v) {
    return v == null ? "–" : v.toFixed(1);
  }

  /** Seconds per sample: "1.2s" under 10, "136s" above; null -> dash. */
  function fmtSec(v) {
    return v == null ? "–" : v < 10 ? v.toFixed(1) + "s" : Math.round(v) + "s";
  }

  /** Raw token count -> "12.3k" (or a plain integer under 100, e.g. "4"). */
  function fmtTok(v) {
    return v == null ? "–" : v < 100 ? String(Math.round(v)) : (v / 1000).toFixed(1) + "k";
  }

  /**
   * Heat background for a standing in [0, 1] (share of all models beaten).
   * The curve comes from the redesign spec; null (missing) is unshaded.
   */
  function heat(t) {
    if (t == null) return "transparent";
    const c = Math.max(0, Math.min(1, t));
    return "rgba(118,88,246," + (0.05 + 0.79 * Math.pow(c, 1.5)).toFixed(3) + ")";
  }

  /**
   * Standing of x among `values` (every non-null value for the benchmark,
   * across ALL models): 1 when x is the best, otherwise the share of values
   * strictly beaten. Shading by standing keeps one outlier from flattening
   * every other cell the way a min–max scale does.
   */
  function standing(values, x, lowerIsBetter) {
    if (x == null || !values.length) return null;
    const best = lowerIsBetter ? Math.min(...values) : Math.max(...values);
    if (x === best) return 1;
    return values.filter((y) => (lowerIsBetter ? y > x : y < x)).length / values.length;
  }

  function mean(values) {
    const k = values.filter((v) => v != null && Number.isFinite(v));
    return k.length ? k.reduce((a, b) => a + b, 0) / k.length : null;
  }

  function bestOf(values, lowerIsBetter) {
    const k = values.filter((v) => v != null && Number.isFinite(v));
    if (!k.length) return null;
    return lowerIsBetter ? Math.min(...k) : Math.max(...k);
  }

  /* One colour per comparison SLOT, tied to the slot index (not the model
     or its position), so removing a model never recolours the others.
     Passed a colourblind check together on #12121a. */
  const SLOT_COLORS = ["#3987e5", "#c98500", "#d55181"];
  const MAX_PINS = SLOT_COLORS.length;

  /** Toggle a model in a pins array of length MAX_PINS ("" = free slot). */
  function togglePin(pins, name) {
    if (pins.includes(name)) return pins.map((p) => (p === name ? "" : p));
    const free = pins.indexOf("");
    if (free === -1) return pins;
    return pins.map((p, i) => (i === free ? name : p));
  }
  function pinnedModels(pins) {
    return pins.filter(Boolean);
  }
  function slotColor(pins, name) {
    const i = pins.indexOf(name);
    return i === -1 ? null : SLOT_COLORS[i];
  }

  /**
   * Watch a container and call cb(isPhone) whenever its width crosses the
   * 800px layout breakpoint (phone = strictly below 800). Falls back to
   * window.innerWidth when the element has no layout yet (jsdom).
   */
  function watchPhone(el, cb) {
    let last = null;
    const read = () => {
      const w = el && el.clientWidth ? el.clientWidth : window.innerWidth || 1024;
      const phone = w < 800;
      if (phone !== last) {
        last = phone;
        cb(phone);
      }
    };
    if (window.ResizeObserver && el) {
      const ro = new ResizeObserver(read);
      ro.observe(el);
    }
    window.addEventListener("resize", read);
    read();
  }

  window.BenchUI = {
    esc,
    fmtScore,
    fmt100,
    fmtSec,
    fmtTok,
    heat,
    standing,
    mean,
    bestOf,
    SLOT_COLORS,
    MAX_PINS,
    togglePin,
    pinnedModels,
    slotColor,
    watchPhone,
  };
})();
