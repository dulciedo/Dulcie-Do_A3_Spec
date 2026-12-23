// Chỉ kết nối với trang chủ khi bài waste nằm trong iframe.
if (window.parent !== window) {
  window.addEventListener('wheel', (event) => {
    window.parent.postMessage({ type: 'et-waste-scroll', dy: event.deltaY }, location.origin);
  }, { passive: true });
  window.addEventListener('message', (event) => {
    if (event.source !== window.parent || event.origin !== location.origin || event.data?.type !== 'et-waste-visible') return;
    if (typeof music === 'undefined' || !music) return;
    if (!event.data.visible) music.pause();
    else if (soundOn) startMusic();
  });
}
