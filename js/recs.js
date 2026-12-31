(function () {
  var root = document.getElementById("recs-slider");
  if (!root) return;
  var track = root.querySelector(".recs-track");
  if (!track) return;
  var slides = [].slice.call(track.children);
  var dots = [].slice.call(root.querySelectorAll("[data-recs-dot]"));
  var prev = root.querySelector("[data-recs-prev]");
  var next = root.querySelector("[data-recs-next]");
  var status = root.querySelector(".recs-status");
  var reduce =
    window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var index = 0;
  var fix = 0;

  function setActive(i) {
    index = i;
    dots.forEach(function (d, k) {
      d.setAttribute("aria-current", k === i ? "true" : "false");
    });
    if (status) status.textContent = i + 1 + " / " + slides.length;
    if (prev) prev.disabled = i === 0;
    if (next) next.disabled = i === slides.length - 1;
  }

  // Smooth scroll, with a fallback that puts the track on the slide even if the
  // browser drops the animation (some engines cancel it on a snap container).
  function scrollToSlide(target) {
    if (reduce) {
      track.scrollLeft = target;
      return;
    }
    track.scrollTo({ left: target, behavior: "smooth" });
    clearTimeout(fix);
    fix = setTimeout(function () {
      if (Math.abs(track.scrollLeft - target) > 4) track.scrollLeft = target;
    }, 600);
  }

  function goTo(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    var t = track.getBoundingClientRect();
    var r = slides[i].getBoundingClientRect();
    scrollToSlide(track.scrollLeft + (r.left - t.left - (t.width - r.width) / 2));
    setActive(i);
  }

  function nearest() {
    var t = track.getBoundingClientRect();
    var c = t.left + t.width / 2;
    var best = 0;
    var bd = Infinity;
    slides.forEach(function (s, i) {
      var r = s.getBoundingClientRect();
      var d = Math.abs(r.left + r.width / 2 - c);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    return best;
  }

  var raf = 0;
  track.addEventListener(
    "scroll",
    function () {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var i = nearest();
        if (i !== index) setActive(i);
      });
    },
    { passive: true },
  );

  if (prev)
    prev.addEventListener("click", function () {
      goTo(index - 1);
    });
  if (next)
    next.addEventListener("click", function () {
      goTo(index + 1);
    });
  dots.forEach(function (d, i) {
    d.addEventListener("click", function () {
      goTo(i);
    });
  });
  track.addEventListener("keydown", function (e) {
    var rtl = getComputedStyle(track).direction === "rtl";
    var back = rtl ? "ArrowRight" : "ArrowLeft";
    var fwd = rtl ? "ArrowLeft" : "ArrowRight";
    if (e.key === back) {
      e.preventDefault();
      goTo(index - 1);
    } else if (e.key === fwd) {
      e.preventDefault();
      goTo(index + 1);
    }
  });

  root.classList.add("is-ready");
  setActive(0);
})();
