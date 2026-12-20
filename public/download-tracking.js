(() => {
  const base = 'https://dark-thunder-a3be.alhamzadowoanload.workers.dev';
  const send = (path) => {
    const body = new Blob([], { type: 'text/plain' });
    if (navigator.sendBeacon?.(base + path, body)) return;
    fetch(base + path, { method: 'POST', body: '', keepalive: true, credentials: 'omit', mode: 'no-cors' }).catch(() => {});
  };
  send('/api/track-visit');
  const downloadLink = document.getElementById('downloadBtn');
  if (downloadLink) downloadLink.addEventListener('click', () => send('/api/track-download'));
})();
