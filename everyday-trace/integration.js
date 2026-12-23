// Giảm nhạc website khi chơi waste; trả lại nhạc theo trạng thái food khi rời đi.
const wasteFrame = document.querySelector('#waste iframe');
let viewingWaste = false;
function syncWaste() {
  wasteFrame.contentWindow?.postMessage({ type: 'et-waste-visible', visible: viewingWaste }, location.origin);
  document.body.classList.toggle('viewing-waste', viewingWaste);
  if (viewingWaste) {
    Ambient.setMix(0);
    ChartSound.setActive(false);
  } else {
    updateMix();
  }
}
new IntersectionObserver((entries) => {
  viewingWaste = entries[0].intersectionRatio >= 0.5;
  syncWaste();
}, { threshold: [0, 0.5, 1] }).observe(wasteFrame);
wasteFrame.addEventListener('load', syncWaste);
window.addEventListener('message', (event) => {
  if (event.source !== wasteFrame.contentWindow || event.origin !== location.origin) return;
  if (event.data?.type === 'et-waste-scroll' && Number.isFinite(event.data.dy)) {
    window.scrollBy({ top: event.data.dy, behavior: 'instant' });
  }
});
