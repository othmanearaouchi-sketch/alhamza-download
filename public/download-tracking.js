(() => {
  const base = 'https://dark-thunder-a3be.alhamzadowoanload.workers.dev';
  const allowed = new Set(['whatsapp', 'facebook', 'fbpage', 'instagram']);
  let src = new URLSearchParams(location.search).get('src')?.toLowerCase();
  try {
    if (allowed.has(src)) sessionStorage.setItem('alhamza_src', src);
    else if (src) src = 'other';
    else src = sessionStorage.getItem('alhamza_src') || 'direct';
  } catch {
    if (!allowed.has(src)) src = src ? 'other' : 'direct';
  }
  const send = (path) => {
    const url = `${base}${path}?src=${encodeURIComponent(src)}`;
    const body = new Blob([], { type: 'text/plain' });
    if (navigator.sendBeacon?.(url, body)) return;
    fetch(url, { method: 'POST', body: '', keepalive: true, credentials: 'omit', mode: 'no-cors' }).catch(() => {});
  };
  send('/api/track-visit');
  const downloadLink = document.getElementById('downloadBtn');
  if (downloadLink) downloadLink.addEventListener('click', () => send('/api/track-download'));
})();
