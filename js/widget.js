(function () {
  var btn = document.getElementById("rc-btn"),
    panel = document.getElementById("rc-panel"),
    log = document.getElementById("rc-log"),
    form = document.getElementById("rc-form"),
    inp = document.getElementById("rc-in"),
    send = document.getElementById("rc-send"),
    x = document.getElementById("rc-x");
  var d = document.documentElement,
    busy = false,
    started = false;
  function L() {
    return d.lang === "en" ? "en" : "ar";
  }
  var T = {
    en: {
      ph: "Ask a question about Ayman",
      hi: "Hi, I answer questions about Ayman's career, skills and projects, using only this site and his CV. Try one:",
      q: [
        "What is his current role?",
        "Does he have Keycloak and SSO experience?",
        "Which technologies does he use?",
        "Has he built AI or RAG solutions?",
      ],
      src: "Sources",
      err: "Something went wrong. Please try again in a moment.",
      open: "Open chat",
    },
    ar: {
      ph: "اكتب سؤالك عن أيمن",
      hi: "أهلاً، أجيب عن أسئلة حول مسيرة أيمن ومهاراته ومشاريعه، من محتوى هذا الموقع وسيرته الذاتية فقط. جرّب سؤالاً:",
      q: [
        "ما هو دوره الحالي؟",
        "هل لديه خبرة في Keycloak والدخول الموحد؟",
        "ما التقنيات التي يستخدمها؟",
        "هل بنى حلول ذكاء اصطناعي أو RAG؟",
      ],
      src: "المصادر",
      err: "حدث خطأ. حاول مرة أخرى بعد قليل.",
      open: "فتح المحادثة",
    },
  };
  function tr() {
    [btn, panel].forEach(function (r) {
      r.querySelectorAll("[data-ar]").forEach(function (e) {
        e.textContent = e.getAttribute("data-" + L());
      });
    });
  }
  function ph() {
    inp.placeholder = T[L()].ph;
    tr();
  }
  new MutationObserver(ph).observe(d, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  ph();
  function add(cls, txt) {
    var e = document.createElement("div");
    e.className = "rc-m " + cls;
    e.textContent = txt;
    log.appendChild(e);
    log.scrollTop = log.scrollHeight;
    return e;
  }
  function intro() {
    var m = add("rc-b", T[L()].hi);
    var c = document.createElement("div");
    c.className = "rc-chips";
    c.style.marginTop = "8px";
    T[L()].q.forEach(function (q) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = q;
      b.addEventListener("click", function () {
        ask(q);
      });
      c.appendChild(b);
    });
    m.appendChild(c);
  }
  function open() {
    panel.classList.add("open");
    btn.style.display = "none";
    if (!started) {
      started = true;
      intro();
    }
    setTimeout(function () {
      inp.focus();
    }, 0);
  }
  function close() {
    panel.classList.remove("open");
    btn.style.display = "flex";
  }
  btn.addEventListener("click", open);
  document.querySelectorAll("[data-open-chat]").forEach(function (b) {
    b.addEventListener("click", open);
  });
  x.addEventListener("click", close);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && panel.classList.contains("open")) close();
  });
  function ask(q) {
    if (busy) return;
    q = (q || "").trim();
    if (!q) return;
    busy = true;
    send.disabled = true;
    add("rc-u", q);
    inp.value = "";
    var lang = /[\u0600-\u06FF]/.test(q)
      ? "ar"
      : /[A-Za-z]/.test(q)
        ? "en"
        : L();
    var wait = add("rc-b", "...");
    fetch("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ q: q, lang: lang }),
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (j) {
        if (!j || typeof j.answer !== "string") throw 0;
        wait.textContent = j.answer;
        if (j.sources && j.sources.length) {
          var s = document.createElement("div");
          s.className = "rc-src";
          var t = document.createElement("div");
          t.textContent = T[lang].src;
          s.appendChild(t);
          j.sources.forEach(function (o) {
            var a = document.createElement("a");
            a.href = o.href;
            a.textContent = "[" + o.n + "] " + o.label;
            if (o.href.charAt(0) === "#") {
              a.addEventListener("click", function () {
                if (window.innerWidth <= 700) close();
              });
            } else {
              a.target = "_blank";
              a.rel = "noopener";
            }
            s.appendChild(a);
          });
          wait.appendChild(s);
        }
      })
      .catch(function () {
        wait.textContent = T[L()].err;
      })
      .then(function () {
        busy = false;
        send.disabled = false;
        log.scrollTop = log.scrollHeight;
      });
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    ask(inp.value);
  });
})();
