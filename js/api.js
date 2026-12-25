async function api(action, data = {}) {
  let json;
  try {
    const res = await fetch(CONFIG.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, ...data })
    });
    json = await res.json();
  } catch (e) {
    throw new Error('Tidak dapat terhubung ke server. Periksa internet dan URL di config.js.');
  }
  if (!json.ok) throw new Error(json.pesan);
  return json.data;
}
