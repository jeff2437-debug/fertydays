// Adds a slider beside each ranged number box (box on the left, slider on the right).
(function () {
  var proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  document.querySelectorAll("form input[type=number][min][max]").forEach(function (inp) {
    if (inp.closest(".wd")) return;
    var min = +inp.min, max = +inp.max, step = +inp.step || 1;
    var rest = parseFloat(inp.placeholder.replace(/[^\d.]/g, "")) || Math.round((min + max) / 2);
    var wrap = document.createElement("span");
    wrap.className = "ns";
    inp.replaceWith(wrap);
    var s = document.createElement("input");
    s.type = "range"; s.min = min; s.max = max; s.step = step; s.tabIndex = -1;
    s.setAttribute("aria-hidden", "true");
    wrap.append(inp, s);
    function sync() {
      var v = parseFloat(proto.get.call(inp));
      s.value = isNaN(v) ? rest : Math.min(max, Math.max(min, v));
      wrap.classList.toggle("empty", isNaN(v));
    }
    Object.defineProperty(inp, "value", {
      configurable: true,
      get: function () { return proto.get.call(this); },
      set: function (v) { proto.set.call(this, v); sync(); }
    });
    inp.addEventListener("input", sync);
    s.addEventListener("input", function () {
      proto.set.call(inp, s.value); wrap.classList.remove("empty");
      inp.dispatchEvent(new Event("input", { bubbles: true }));
    });
    sync();
  });
})();

// Checks number boxes when a form is submitted. An out-of-range entry gets a message beside it, never a quiet change.
// fields: [[id, "what to type", optional?], ...]. Returns true when everything is fine; otherwise focuses the first problem.
(function () {
  function mark(inp, msg) {
    var id = inp.id + "-msg", el = document.getElementById(id);
    if (!msg) {
      if (el) el.remove();
      inp.removeAttribute("aria-invalid"); inp.removeAttribute("aria-describedby");
      return;
    }
    if (!el) {
      el = document.createElement("div");
      el.id = id; el.className = "fielderr";
      (inp.closest(".ns") || inp.closest(".wd") || inp).after(el);
    }
    el.textContent = msg;
    inp.setAttribute("aria-invalid", "true"); inp.setAttribute("aria-describedby", id);
  }
  function problem(inp, what, optional) {
    var raw = inp.value.trim(), v = Number(raw), range = " from " + inp.min + " to " + inp.max;
    if (raw === "" && !inp.validity.badInput) return optional ? "" : "Enter " + what + range + ".";
    if (inp.validity.badInput || v % 1 !== 0) return "Enter a whole number" + range + ".";
    if (v < +inp.min || v > +inp.max) return "Enter " + what + range + (optional ? ", or leave this blank." : ".");
    return "";
  }
  window.markNumber = mark;
  window.checkNumbers = function (fields) {
    var first = null;
    fields.forEach(function (f) {
      var inp = document.getElementById(f[0]), msg = problem(inp, f[1], f[2]);
      mark(inp, msg);
      if (msg && !first) first = inp;
    });
    if (first) {
      var d = first.closest("details"); if (d) d.open = true;
      first.focus();
    }
    return !first;
  };
  // the message goes as soon as the entry is changed
  document.addEventListener("input", function (e) {
    if (e.target.getAttribute && e.target.getAttribute("aria-invalid") === "true") mark(e.target, "");
  });
})();
