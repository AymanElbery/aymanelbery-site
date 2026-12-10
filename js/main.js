(function () {
  var btn = document.getElementById("lang");
  function set(l) {
    document.documentElement.lang = l;
    document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-ar]").forEach(function (e) {
      e.textContent = e.getAttribute("data-" + l);
    });
    btn.textContent = l === "ar" ? "English" : "العربية";
    document.title =
      l === "ar"
        ? "أيمن البري | Ayman Elbery"
        : "Ayman Elbery | Senior Full-Stack Engineer";
    try {
      localStorage.setItem("lang", l);
    } catch (e) {}
  }
  btn.addEventListener("click", function () {
    set(document.documentElement.lang === "ar" ? "en" : "ar");
  });
  var q = (location.search.match(/lang=(ar|en)/) || [])[1],
    s;
  try {
    s = localStorage.getItem("lang");
  } catch (e) {}
  set(q || s || "ar");
})();

(function () {
  var rm =
    window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cards = [].slice.call(document.querySelectorAll(".ach[data-s]"));
  function setS(c, s) {
    c.setAttribute("data-s", s);
    c.querySelectorAll(".seg button").forEach(function (b) {
      b.setAttribute(
        "aria-pressed",
        b.getAttribute("data-set") === s ? "true" : "false",
      );
    });
  }
  cards.forEach(function (c) {
    c.querySelectorAll(".seg button").forEach(function (b) {
      b.addEventListener("click", function () {
        c._u = 1;
        setS(c, b.getAttribute("data-set"));
      });
    });
  });
  if (rm || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("anim");
  cards.forEach(function (c) {
    setS(c, "before");
  });
  var io = new IntersectionObserver(
    function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var c = e.target;
        io.unobserve(c);
        c.classList.add("in");
        setTimeout(
          function () {
            if (!c._u) setS(c, "after");
          },
          1500 + (+c.style.getPropertyValue("--i") || 0) * 150,
        );
      });
    },
    { threshold: 0.35 },
  );
  cards.forEach(function (c) {
    io.observe(c);
  });
})();

(function () {
  const card = document.getElementById('docker-certificate-card');
  const dialog = document.getElementById('docker-certificate-dialog');
  if (!card || !dialog || typeof dialog.showModal !== 'function') return;

  const image = dialog.querySelector('img');
  const error = dialog.querySelector('.cert-image-error');
  let backdropPress = false;

  card.setAttribute('aria-haspopup', 'dialog');
  card.setAttribute('aria-controls', dialog.id);
  card.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (dialog.open) return;
    backdropPress = false;
    dialog.showModal();
    if (!image.hasAttribute('src')) image.src = card.href;
  });
  image.addEventListener('error', function () {
    image.hidden = true;
    error.hidden = false;
  });
  dialog.addEventListener('pointerdown', function (event) {
    backdropPress = event.target === dialog;
  });
  dialog.addEventListener('click', function (event) {
    if (backdropPress && event.target === dialog) dialog.close();
    backdropPress = false;
  });
  dialog.addEventListener('close', function () {
    card.focus({ preventScroll: true });
  });
})();
