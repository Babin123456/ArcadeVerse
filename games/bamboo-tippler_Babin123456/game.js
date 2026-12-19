(function () {
  "use strict";
  const TARGETS = [[34,62],[72,28],[48,78],[65,40],[25,55],[80,68],[42,30],[58,82],[30,70],[74,46]];
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const hudStage = document.getElementById("hudStage");
  const hudPrec = document.getElementById("hudPrec");
  const hudScore = document.getElementById("hudScore");
  const statusBar = document.getElementById("statusBar");
  const ctrlA = document.getElementById("ctrlA");
  const ctrlB = document.getElementById("ctrlB");
  const valA = document.getElementById("valA");
  const valB = document.getElementById("valB");
  const btnVerify = document.getElementById("btnVerify");
  const btnNext = document.getElementById("btnNext");
  const btnHelp = document.getElementById("btnHelp");
  const btnCloseHelp = document.getElementById("btnCloseHelp");
  const helpModal = document.getElementById("helpModal");
  let stage = 0, score = 0;

  function precision() {
    const t = TARGETS[stage];
    const err = Math.abs(Number(ctrlA.value) - t[0]) + Math.abs(Number(ctrlB.value) - t[1]);
    return Math.max(0, Math.min(100, Math.round(100 - err * 1.1)));
  }

  function drawCurve(a, b, color, dashed) {
    ctx.strokeStyle = color;
    ctx.lineWidth = dashed ? 2.5 : 3.5;
    if (dashed) ctx.setLineDash([7, 5]);
    ctx.beginPath();
    for (let x = 30; x <= 790; x += 10) {
      const u = (x - 30) / 760;
      const y = 200 + Math.sin(u * Math.PI * (1.5 + a / 35) + b / 16) * (60 + a * 0.7);
      if (x === 30) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = TARGETS[stage];
    drawCurve(t[0], t[1], "#10b981", true);
    drawCurve(Number(ctrlA.value), Number(ctrlB.value), "#f59e0b", false);
    hudStage.textContent = (stage + 1) + " / 10";
    hudPrec.textContent = precision() + "%";
    hudScore.textContent = String(score);
  }

  function sync() {
    valA.textContent = ctrlA.value + "%";
    valB.textContent = ctrlB.value + "%";
    render();
  }

  ctrlA.addEventListener("input", sync);
  ctrlB.addEventListener("input", sync);
  btnVerify.addEventListener("click", function () {
    const p = precision();
    if (p >= 85) {
      score += 120 + p;
      btnNext.disabled = stage >= 9;
      statusBar.textContent = "Calibrated cleanly! Precision: " + p + "%.";
    } else {
      statusBar.textContent = "Precision " + p + "% (need 85%+). Adjust sliders to match target.";
    }
    render();
  });
  btnNext.addEventListener("click", function () {
    if (stage < 9) { stage++; btnNext.disabled = true; render(); }
  });
  btnHelp.addEventListener("click", function () { helpModal.classList.remove("hidden"); });
  btnCloseHelp.addEventListener("click", function () { helpModal.classList.add("hidden"); });
  window.addEventListener("keydown", function (e) { if (e.key === "Escape") helpModal.classList.add("hidden"); });
  window.addEventListener("message", function () {});
  sync();
})();
