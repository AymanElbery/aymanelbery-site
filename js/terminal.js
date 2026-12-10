/*
 * Interactive terminal mode.
 * Optional panel opened by the ">_" button (or the ` key). Every answer is read
 * from the page itself (the same data-ar / data-en text the visitor sees), so
 * the terminal cannot drift from the site. Only UI strings live in this file.
 */
(function () {
  var doc = document;
  var root = doc.documentElement;

  function lang() {
    return root.lang === "en" ? "en" : "ar";
  }
  function pick(ar, en) {
    return lang() === "ar" ? ar : en;
  }

  // ---- reading the page ---------------------------------------------------

  // Text of an element that carries data-ar / data-en (or its own text).
  function txt(el, l) {
    if (!el) return "";
    var s = el.querySelector("[data-ar]") || (el.hasAttribute("data-ar") ? el : null);
    return (s ? s.getAttribute("data-" + (l || lang())) : el.textContent).trim();
  }
  function all(sel, from) {
    return [].slice.call((from || doc).querySelectorAll(sel));
  }
  function plain(el) {
    return el.textContent.trim();
  }

  function readProjects() {
    return all("#achievements .ach").map(function (a) {
      return {
        num: plain(a.querySelector(".num")),
        title: function (l) { return txt(a.querySelector("h3"), l); },
        before: function (l) { return txt(a.querySelector(".cb"), l); },
        after: function (l) { return txt(a.querySelector(".ca"), l); },
        summary: function (l) { return txt(a.querySelector(".sl-work"), l); },
      };
    });
  }
  function readSkills() {
    return all("#skills .card").map(function (c) {
      return {
        name: function (l) { return txt(c.querySelector("h3"), l); },
        tags: all(".tag", c).map(plain),
      };
    });
  }
  function readJobs() {
    return all("#experience .job").map(function (j) {
      return {
        dates: function (l) { return txt(j.querySelector(".dt"), l); },
        place: function (l) { return txt(j.querySelector(".ct"), l); },
        role: function (l) { return txt(j.querySelector("h3"), l); },
        org: function (l) { return txt(j.querySelector(".org"), l); },
        points: function (l) {
          return all(".pts li", j).map(function (li) { return txt(li, l); });
        },
      };
    });
  }

  // ---- filtering ----------------------------------------------------------

  function esc(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  function has(haystack, word) {
    return new RegExp("(^|[^a-z0-9])" + esc(word) + "([^a-z0-9]|$)", "i").test(haystack);
  }
  // A filter is either a skills category (backend, frontend, ...) or a free
  // keyword (keycloak, rag, ...). A category expands to its skill tags.
  function keywords(filter) {
    var f = filter.toLowerCase();
    var kws = [f];
    readSkills().forEach(function (c) {
      var en = c.name("en").toLowerCase();
      if (en === f || en.split(/\s+/)[0] === f || c.name("ar") === filter) {
        kws = c.tags.map(function (t) { return t.toLowerCase(); });
      }
    });
    return kws;
  }
  function filterProjects(filter) {
    var kws = keywords(filter);
    return readProjects().filter(function (p) {
      var hay = [p.title("en"), p.before("en"), p.after("en"), p.summary("en"),
        p.title("ar"), p.after("ar"), p.summary("ar")]
        .join(" \n ").toLowerCase();
      return kws.some(function (k) { return has(hay, k) || hay.indexOf(k) !== -1 && k.length > 4; });
    });
  }

  // ---- commands -----------------------------------------------------------
  // A command returns an array of lines. A line is a string, or
  // {t: text, cls: "tm-h"|"tm-err"|"tm-dim", href: url}.

  var commands = {};

  commands.help = {
    d: ["قائمة الأوامر", "list the commands"],
    run: function () {
      var rows = [
        ["whoami", "من أنا", "who I am"],
        ["projects", "الإنجازات (أضف --filter backend لتصفيتها)", "achievements (add --filter backend to narrow them)"],
        ["experience", "الخبرة العملية", "work experience"],
        ["skills", "المهارات", "skills"],
        ["education", "التعليم والشهادات", "education and certificates"],
        ["contact", "بيانات التواصل", "contact details"],
        ["clear", "مسح الشاشة", "clear the screen"],
        ["exit", "إغلاق الطرفية", "close the terminal"],
      ];
      return [{ t: pick("الأوامر المتاحة:", "Available commands:"), cls: "tm-h" }].concat(
        rows.map(function (r) {
          return "  " + (r[0] + "              ").slice(0, 14) + pick(r[1], r[2]);
        }),
        [{ t: pick("↑ ↓ للأوامر السابقة، Tab للإكمال.", "Up/Down for history, Tab to complete."), cls: "tm-dim" }]
      );
    },
  };

  commands.whoami = {
    run: function () {
      var h1 = txt(doc.querySelector("h1"));
      var lead = txt(doc.querySelector(".lead"));
      var title = doc.title.split("|").map(function (s) { return s.trim(); });
      var out = [{ t: title.join("  |  "), cls: "tm-h" }, h1, lead];
      var locs = all(".locs .loc").map(function (e) { return txt(e); });
      if (locs.length) out.push({ t: locs.join("  |  "), cls: "tm-dim" });
      var stats = all(".stats .stat").map(function (s) {
        return plain(s.querySelector("b")) + " " + txt(s.querySelector("small"));
      });
      if (stats.length) out.push(stats.join("  |  "));
      return out;
    },
  };

  commands.projects = {
    run: function (args) {
      var filter = null;
      for (var i = 0; i < args.length; i++) {
        var m = /^--filter(?:=(.*))?$/.exec(args[i]);
        if (m) {
          filter = m[1] !== undefined ? m[1] : args.slice(i + 1).join(" ");
          break;
        }
        return [{ t: pick("خيار غير معروف: ", "unknown option: ") + args[i] + "  (projects --filter <tag>)", cls: "tm-err" }];
      }
      var list = readProjects();
      var head = pick("الإنجازات", "Projects");
      if (filter !== null) {
        filter = filter.trim();
        if (!filter) return [{ t: pick("الاستخدام: projects --filter <tag>", "usage: projects --filter <tag>"), cls: "tm-err" }];
        list = filterProjects(filter);
        head += " (--filter " + filter + ")";
        if (!list.length) {
          return [
            { t: pick("لا توجد إنجازات تطابق: ", "No projects match: ") + filter, cls: "tm-err" },
            { t: pick("جرّب: ", "Try: ") + readSkills().map(function (c) { return c.name("en").split(/\s+/)[0].toLowerCase(); }).join(", ") + pick(" أو اسم تقنية مثل keycloak.", " or a technology such as keycloak."), cls: "tm-dim" },
          ];
        }
      }
      var out = [{ t: head + ": " + list.length, cls: "tm-h" }];
      list.forEach(function (p) {
        out.push("");
        out.push({ t: p.num + "  " + p.title(), cls: "tm-h" });
        if (p.summary()) {
          out.push("    " + p.summary());
        } else {
          out.push("    " + pick("قبل: ", "before: ") + p.before());
          out.push("    " + pick("بعد: ", "after:  ") + p.after());
        }
      });
      return out;
    },
  };

  commands.experience = {
    run: function () {
      var out = [];
      readJobs().forEach(function (j, i) {
        if (i) out.push("");
        out.push({ t: j.role() + "  @  " + j.org(), cls: "tm-h" });
        out.push({ t: j.dates() + "  |  " + j.place(), cls: "tm-dim" });
        j.points().forEach(function (p) { out.push("  - " + p); });
      });
      return out;
    },
  };

  commands.skills = {
    run: function () {
      return readSkills().map(function (c) {
        return c.name() + ": " + c.tags.join(", ");
      });
    },
  };

  commands.education = {
    run: function () {
      var out = [];
      all("#education .card").forEach(function (c, i) {
        if (i) out.push("");
        out.push({ t: txt(c.querySelector("h3")) || plain(c.querySelector("h3")), cls: "tm-h" });
        var d = c.querySelector(":scope > span");
        if (d) out.push("  " + txt(d));
      });
      return out;
    },
  };

  commands.contact = {
    run: function () {
      return all("#contact .cta a").map(function (a) {
        var href = a.getAttribute("href");
        var label = plain(a);
        if (/^https?:/.test(href)) label += ": " + href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
        return { t: label, href: href };
      });
    },
  };


  var names = ["help", "whoami", "projects", "experience", "skills", "education", "contact", "clear", "exit"];

  // ---- UI -----------------------------------------------------------------

  var btn, panel, log, input, built = false, history = [], hpos = 0;

  function el(tag, attrs, text) {
    var e = doc.createElement(tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text) e.textContent = text;
    return e;
  }

  function print(lines) {
    lines.forEach(function (l) {
      if (typeof l === "string") l = { t: l };
      var row = el(l.href ? "a" : "div", { class: "tm-l " + (l.cls || ""), dir: "auto" }, l.t === "" ? "\u00a0" : l.t);
      if (l.href) {
        row.setAttribute("href", l.href);
        if (/^https?:/.test(l.href)) {
          row.setAttribute("target", "_blank");
          row.setAttribute("rel", "noopener");
        }
      }
      log.appendChild(row);
    });
    log.scrollTop = log.scrollHeight;
  }

  function run(line) {
    var raw = line.trim();
    print([{ t: "$ " + raw, cls: "tm-cmd" }]);
    if (!raw) return;
    var parts = raw.split(/\s+/);
    var name = parts[0].toLowerCase();
    if (name === "clear") { log.textContent = ""; return; }
    if (name === "exit") { close(true); return; }
    var c = commands[name];
    if (!c) {
      print([
        { t: pick("الأمر غير موجود: ", "command not found: ") + parts[0], cls: "tm-err" },
        { t: pick("اكتب help لعرض الأوامر.", "Type help to see the commands."), cls: "tm-dim" },
      ]);
      return;
    }
    print(c.run(parts.slice(1)));
  }

  function build() {
    if (built) return;
    built = true;
    panel = el("div", { id: "tm-panel", role: "dialog", "aria-label": "Terminal", dir: "ltr" });
    var head = el("div", { id: "tm-head" });
    // Red dot closes the window, like the macOS Terminal title bar.
    var x = el("button", { type: "button", id: "tm-x", "aria-label": "Close" });
    x.addEventListener("click", function () { close(true); });
    head.appendChild(x);
    head.appendChild(el("span", { id: "tm-title" }, "ayman \u2014 bash"));
    log = el("div", { id: "tm-log", role: "log", "aria-live": "polite", tabindex: "-1" });
    var form = el("form", { id: "tm-form", autocomplete: "off" });
    form.appendChild(el("span", { "aria-hidden": "true" }, "$"));
    input = el("input", {
      id: "tm-in", type: "text", "aria-label": "Command", spellcheck: "false",
      autocapitalize: "off", autocomplete: "off", autocorrect: "off", dir: "ltr",
    });
    form.appendChild(input);
    panel.appendChild(head);
    panel.appendChild(log);
    panel.appendChild(form);
    doc.body.appendChild(panel);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = input.value;
      if (v.trim()) { history.push(v); }
      hpos = history.length;
      input.value = "";
      run(v);
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (hpos > 0) input.value = history[--hpos];
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        hpos = Math.min(hpos + 1, history.length);
        input.value = history[hpos] || "";
      } else if (e.key === "Tab") {
        e.preventDefault();
        var v = input.value.trim().toLowerCase();
        if (v && v.indexOf(" ") === -1) {
          var m = names.filter(function (n) { return n.indexOf(v) === 0; });
          if (m.length === 1) input.value = m[0] + (m[0] === "projects" ? " " : "");
        }
      } else if (e.key === "l" && e.ctrlKey) {
        e.preventDefault();
        log.textContent = "";
      }
    });
    panel.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.stopPropagation(); close(true); }
    });
    log.addEventListener("click", function (e) {
      if (!e.target.closest("a") && !String(window.getSelection())) input.focus();
    });

    print([
      { t: (doc.title.split("|")[0] || "").trim() + " - " + pick("طرفية تفاعلية", "interactive terminal"), cls: "tm-h" },
      { t: pick("اكتب help لعرض الأوامر.", "Type help to see the commands."), cls: "tm-dim" },
    ]);
  }

  function open() {
    build();
    panel.classList.add("open");
    btn.setAttribute("aria-expanded", "true");
    input.focus();
  }
  function close(refocus) {
    if (!panel) return;
    panel.classList.remove("open");
    btn.setAttribute("aria-expanded", "false");
    if (refocus) btn.focus();
  }
  function isOpen() {
    return panel && panel.classList.contains("open");
  }

  function labels() {
    var t = pick("الطرفية التفاعلية", "Interactive terminal");
    btn.setAttribute("aria-label", t);
    btn.title = t;
  }

  btn = el("button", { type: "button", id: "tm-btn", "aria-haspopup": "dialog", "aria-expanded": "false", "aria-controls": "tm-panel" }, ">_");
  btn.addEventListener("click", function () { isOpen() ? close(true) : open(); });
  doc.body.appendChild(btn);
  labels();
  new MutationObserver(labels).observe(root, { attributes: true, attributeFilter: ["lang"] });

  // Easter egg: the ` key toggles the terminal when not typing in a field.
  doc.addEventListener("keydown", function (e) {
    if (e.key !== "`" || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target;
    if (t && (/^(input|textarea|select)$/i.test(t.tagName) || t.isContentEditable)) return;
    e.preventDefault();
    isOpen() ? close(true) : open();
  });
})();
