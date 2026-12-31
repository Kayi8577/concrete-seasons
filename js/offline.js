/* The title screen reports whether the entire phone install is available.
   The active service worker checks its own versioned asset list. */
(function () {
  const status = document.getElementById('offline-status');
  if (!status) return;
  const keep = document.getElementById('offline-keep');
  const storageNote = document.getElementById('offline-storage');
  const show = (ready, message) => {
    status.dataset.ready = ready ? 'true' : 'false';
    status.textContent = message;
  };
  if (location.protocol === 'file:') {
    show(true, '✓ 本機遊戲檔可離線開啟；存檔留在這台裝置。');
    return;
  }
  async function storageStatus() {
    if (!navigator.storage?.persisted || !navigator.storage?.persist) return;
    try {
      const protectedStorage = await navigator.storage.persisted();
      keep.hidden = protectedStorage;
      storageNote.textContent = protectedStorage
        ? '✓ 已啟用持久儲存；仍建議定期匯出存檔。'
        : '存檔只在這台裝置；可保護儲存並定期匯出。';
    } catch { keep.hidden = true; }
  }
  keep.addEventListener('click', async () => {
    keep.disabled = true;
    try {
      const granted = await navigator.storage.persist();
      storageNote.textContent = granted
        ? '✓ 已啟用持久儲存；仍建議定期匯出存檔。'
        : '暫時無法保護儲存；加入主畫面後再試，並定期匯出備份。';
      keep.hidden = granted;
    } catch {
      storageNote.textContent = '暫時無法保護儲存；請定期匯出備份。';
    }
    keep.disabled = false;
  });
  if (!('serviceWorker' in navigator) || !('caches' in window)) {
    show(false, '此瀏覽器無法確認離線安裝；請用 Safari 開啟並加入主畫面。');
    return;
  }
  let sequence = 0;
  async function check() {
    const attempt = ++sequence;
    const worker = navigator.serviceWorker.controller;
    if (!worker) {
      show(false, '正在下載完整遊戲；請保持網路，等到顯示可離線。');
      return;
    }
    try {
      const result = await new Promise((resolve) => {
        const channel = new MessageChannel();
        const timer = setTimeout(() => resolve(null), 8000);
        channel.port1.onmessage = ({data}) => {
          clearTimeout(timer);
          channel.port1.close();
          resolve(data);
        };
        worker.postMessage({type:'offline-check'}, [channel.port2]);
      });
      if (attempt !== sequence) return;
      show(result?.ready === true, result?.ready
        ? '✓ 完整遊戲已下載；沒訊號也能開啟。出發前可用飛航模式試一次。'
        : '離線資料尚未備妥；請保持網路，稍後重新開啟遊戲。');
    } catch {
      if (attempt === sequence) show(false, '無法確認離線資料；請保持網路，稍後重新開啟遊戲。');
    }
  }
  navigator.serviceWorker.addEventListener('controllerchange', check);
  navigator.serviceWorker.ready.then(check).catch(() => {});
  window.addEventListener('pageshow', () => {check(); storageStatus();});
  window.addEventListener('online', check);
  storageStatus();
  setTimeout(() => {
    if (!navigator.serviceWorker.controller) show(false, '離線下載尚未完成；請保持網路，稍後重新開啟遊戲。');
  }, 15000);
})();
