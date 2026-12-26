document.querySelectorAll('[data-rank-chart]').forEach((chart) => {
  const title = chart.querySelector('[data-rank-title]');
  const buttons = [...chart.querySelectorAll('button[data-size]')];
  const rows = [...chart.querySelectorAll('.rank-row')];

  function show(size) {
    let count = 0;
    rows.forEach((row) => {
      const match = size === 'all' || row.dataset.size === size;
      row.hidden = !match;
      if (match) count += 1;
    });
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.size === size)));
    title.textContent = size === 'all'
      ? `Overall score, all ${count} models`
      : `Overall score, ${count} ${size} models`;
  }

  buttons.forEach((b) => {
    b.disabled = false;
    b.addEventListener('click', () => show(b.dataset.size));
  });
});
