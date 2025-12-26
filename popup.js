const toggle = document.getElementById('toggle');
const dashboardBtn = document.getElementById('dashboardBtn');

// Load toggle state from storage
chrome.storage.sync.get(['enabled'], (result) => {
  toggle.checked = result.enabled || false;
});

// Save toggle state on change
toggle.addEventListener('change', () => {
  chrome.storage.sync.set({ enabled: toggle.checked });
  // Notify background script about toggle change
  chrome.runtime.sendMessage({ type: 'toggle', enabled: toggle.checked });
});

// Open dashboard page on button click
dashboardBtn.addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') });
});