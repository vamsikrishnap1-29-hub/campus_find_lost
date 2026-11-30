/* Optional: define window.CAMPUSFIND_API_URL before this script when the API
   is hosted separately, for example: https://api.example.com/api */
(() => {
  const grid = document.querySelector('#listingGrid');
  const note = document.querySelector('#boardFootnote');
  const apiBase = (window.CAMPUSFIND_API_URL || '/api').replace(/\/$/, '');
  const icons = { Electronics: '🎧', 'ID Cards': '🪪', 'Books & Notes': '📚', Clothing: '🧥', Bags: '🎒', Keys: '🔑', Accessories: '⌚', Other: '📦' };
  const palettes = ['','orange','blue'];
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);

  function renderItems(items) {
    if (!items.length) {
      grid.innerHTML = '<div class="board-message"><p>No reports yet. Be the first to share with your campus community.</p></div>';
      note.textContent = 'New lost and found reports will show up here.';
      return;
    }
    grid.innerHTML = items.slice(0, 3).map((item, index) => {
      const image = item.image
        ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" style="width:100%;height:100%;object-fit:cover">`
        : escapeHtml(icons[item.category] || '📦');
      const type = escapeHtml(item.type || 'Reported');
      const category = escapeHtml(item.category || 'Other');
      return `<article class="listing-card"><div class="listing-image ${palettes[index % palettes.length]}">${image}</div><div class="listing-content"><div class="listing-meta"><span>${type}</span><span>${category}</span></div><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.location || 'Campus')}</p></div></article>`;
    }).join('');
    note.textContent = 'A few of the latest reports from your community.';
  }

  fetch(`${apiBase}/items`)
    .then((response) => { if (!response.ok) throw new Error('Community board unavailable'); return response.json(); })
    .then((data) => renderItems(Array.isArray(data.items) ? data.items : []))
    .catch(() => {
      grid.innerHTML = '<div class="board-message"><p>The community board will appear here once the CampusFind service is connected.</p></div>';
      note.textContent = 'You can still explore the portal and learn how CampusFind works.';
    });
})();
