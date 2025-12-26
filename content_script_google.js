
(() => {
  const params = new URLSearchParams(window.location.search);
  const query = params.get('q');
  if (!query) return;

  chrome.storage.local.get('searches', (data) => {
    let searches = data.searches || [];

    // Find if query already exists
    const existingIndex = searches.findIndex(item => item.query.toLowerCase() === query.toLowerCase());

    if (existingIndex !== -1) {
      // Increment count
      searches[existingIndex].count++;
    } else {
      // Add new query with count 1
      searches.push({ query, count: 1 });
    }

    // Sort descending by count
    searches.sort((a, b) => b.count - a.count);

    // Keep only top 10
    if (searches.length > 10) {
      searches = searches.slice(0, 10);
    }

    chrome.storage.local.set({ searches });
  });
})();
