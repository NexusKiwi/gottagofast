
/* ================= INIT ================= */
designChanged('type');syncFC();renderRuns();renderRecords();renderStars();renderGoal();route();sync();
new ResizeObserver(()=>{bgC=null;envMark()}).observe($('bay'));
requestAnimationFrame(loop);
