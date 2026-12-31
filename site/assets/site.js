(function () {
  "use strict";

  // Copy buttons: copy the text of the named code block, confirm in place.
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = document.getElementById(btn.getAttribute("data-copy"));
      var note = document.getElementById(btn.getAttribute("data-copy") + "-note");
      if (!target) { return; }
      var text = target.textContent.replace(/\n+$/, "");
      function done() {
        btn.textContent = "Copied";
        if (note) { note.textContent = "Copied. Replace the placeholder values with your own."; }
        window.setTimeout(function () { btn.textContent = "Copy commands"; }, 2400);
      }
      function fallback() {
        var area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "absolute";
        area.style.left = "-9999px";
        document.body.appendChild(area);
        area.select();
        try { document.execCommand("copy"); done(); }
        catch (err) { if (note) { note.textContent = "Copy failed. Select the commands and copy them by hand."; } }
        document.body.removeChild(area);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        var settled = false;
        var timer = window.setTimeout(function () { if (!settled) { settled = true; fallback(); } }, 600);
        navigator.clipboard.writeText(text).then(
          function () { if (!settled) { settled = true; window.clearTimeout(timer); done(); } },
          function () { if (!settled) { settled = true; window.clearTimeout(timer); fallback(); } });
      } else { fallback(); }
    });
  });

  // Knot demo: sample data only, nothing leaves this page.
  var net = document.querySelector("[data-demo]");
  if (!net) { return; }
  var states = ["SENT", "ACCEPTED", "IN PROGRESS", "IN REVIEW", "DONE"];
  var i = -1;
  var target = "laptop node";
  var stateEl = net.querySelector("[data-state]");
  var log = net.querySelector("[data-log]");
  var empty = net.querySelector("[data-empty]");
  var routeBtn = net.querySelector("[data-route]");
  var resetBtn = net.querySelector("[data-reset]");
  var targetEl = net.querySelector("[data-target]");

  net.querySelectorAll(".knot").forEach(function (b) {
    b.addEventListener("click", function () {
      net.querySelectorAll(".knot").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
      b.setAttribute("aria-pressed", "true");
      target = b.getAttribute("data-node");
      targetEl.textContent = target;
    });
  });

  routeBtn.addEventListener("click", function () {
    if (i >= states.length - 1) { return; }
    i += 1;
    stateEl.textContent = states[i];
    empty.textContent = i === states.length - 1
      ? "Success state: sample task done on the " + target + ". In a real mesh the result and comment thread travel back over the same cords."
      : "Sample task is moving. Route again to advance its state.";
    var li = document.createElement("li");
    li.textContent = "Sample: task " + states[i].toLowerCase() + " on " + target + ".";
    log.appendChild(li);
    routeBtn.textContent = i >= states.length - 1 ? "Sample task done" : "Advance sample task";
  });

  resetBtn.addEventListener("click", function () {
    i = -1;
    stateEl.textContent = "not routed yet";
    log.innerHTML = "";
    empty.textContent = "Empty state: pick a knot, then route the slip to watch the state change.";
    routeBtn.textContent = "Route sample task";
  });
})();
