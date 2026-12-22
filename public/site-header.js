(() => {
  const scroller = document.scrollingElement;
  const header = document.querySelector('.site-header');
  if (!scroller || !header) return;

  let updatePending = false;
  const update = () => {
    const max = scroller.scrollHeight - scroller.clientHeight;
    header.style.setProperty(
      '--scroll-progress',
      max > 0 ? (scroller.scrollTop / max).toFixed(4) : '0',
    );
  };
  const scheduleUpdate = () => {
    if (updatePending) return;
    updatePending = true;
    requestAnimationFrame(() => {
      updatePending = false;
      update();
    });
  };
  update();
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
})();
