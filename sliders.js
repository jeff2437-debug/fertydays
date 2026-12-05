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
