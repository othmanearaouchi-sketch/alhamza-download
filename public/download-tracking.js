(() => {
  const downloadLink = document.getElementById('downloadBtn');
  if (!downloadLink) return;

  downloadLink.addEventListener('click', () => {
    const endpoint = '/api/track-download';
    const beaconBody = new Blob([], { type: 'text/plain' });

    if (navigator.sendBeacon?.(endpoint, beaconBody)) return;

    fetch(endpoint, {
      method: 'POST',
      body: '',
      keepalive: true,
      credentials: 'omit',
    }).catch(() => {});
  });
})();
