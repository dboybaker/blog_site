/* Article slideshows.
 *
 * The slides live in a scroll-snap viewport, so touch swipe and trackpad scroll
 * work with no script; this adds the prev/next buttons, live counter, arrow-key
 * navigation, and keeps the current slide aligned across resizes. Deck markup
 * comes from themes/demitheme/layouts/shortcodes/slideshow.html.
 */
(function () {
  function motionReduced() {
    return window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function init(root) {
    var view = root.querySelector('.slideshow-viewport');
    var slides = root.querySelectorAll('.slideshow-slide');
    var prev = root.querySelector('.slideshow-prev');
    var next = root.querySelector('.slideshow-next');
    var counter = root.querySelector('.slideshow-counter');
    if (!view || slides.length === 0) return;

    var index = 0;

    function stepWidth() {
      return view.clientWidth || 1;
    }

    function paint() {
      if (counter) counter.textContent = (index + 1) + ' / ' + slides.length;
      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index === slides.length - 1;
    }

    function go(i) {
      index = Math.max(0, Math.min(slides.length - 1, i));
      view.scrollTo({
        left: index * stepWidth(),
        behavior: motionReduced() ? 'auto' : 'smooth'
      });
      paint();
    }

    var raf = 0;
    view.addEventListener('scroll', function () {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var i = Math.round(view.scrollLeft / stepWidth());
        i = Math.max(0, Math.min(slides.length - 1, i));
        if (i !== index) {
          index = i;
          paint();
        }
      });
    }, { passive: true });

    view.addEventListener('keydown', function (evt) {
      if (evt.key === 'ArrowLeft') {
        evt.preventDefault();
        go(index - 1);
      } else if (evt.key === 'ArrowRight') {
        evt.preventDefault();
        go(index + 1);
      }
    });

    if (prev) prev.addEventListener('click', function () { go(index - 1); });
    if (next) next.addEventListener('click', function () { go(index + 1); });

    window.addEventListener('resize', function () {
      view.scrollLeft = index * stepWidth();
    });

    paint();
  }

  function boot() {
    Array.prototype.forEach.call(
      document.querySelectorAll('[data-slideshow]'),
      init
    );
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
