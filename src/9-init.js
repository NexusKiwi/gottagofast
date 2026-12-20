
/* ================= INIT ================= */
designChanged('type');syncFC();renderRuns();renderRecords();renderStars();renderGoal();route();sync();renderMaint();
new ResizeObserver(()=>{bgC=null;envMark()}).observe($('bay'));
requestAnimationFrame(loop);
