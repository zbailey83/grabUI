document.addEventListener('DOMContentLoaded', restoreOptions);

// UI Elements
const formatSelect = document.getElementById('formatSelect');
const includeComputed = document.getElementById('includeComputed');
const stripSvgs = document.getElementById('stripSvgs');
const inspectorBtn = document.getElementById('toggleInspector');
const statusText = document.getElementById('statusText');
const resetBtn = document.getElementById('resetSettings');

// 1. Save Options on Change
formatSelect.addEventListener('change', saveOptions);
includeComputed.addEventListener('change', saveOptions);
stripSvgs.addEventListener('change', saveOptions);

// 2. Activate Inspector
inspectorBtn.addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  if(!tab.id) return;

  // Send settings + toggle command to content script
  chrome.tabs.sendMessage(tab.id, { 
    action: "toggle_inspector",
    settings: {
      format: formatSelect.value,
      includeComputed: includeComputed.checked,
      stripSvgs: stripSvgs.checked
    }
  }, (response) => {
    if (chrome.runtime.lastError) {
      statusText.textContent = "Error: Please refresh the webpage first.";
      statusText.style.color = "#ef4444";
    } else {
      window.close(); // Close popup so user can click immediately
    }
  });
});

// 3. Reset Defaults
resetBtn.addEventListener('click', () => {
  formatSelect.value = 'react_tailwind';
  includeComputed.checked = true;
  stripSvgs.checked = false;
  saveOptions();
});

// --- Helpers ---

function saveOptions() {
  chrome.storage.sync.set({
    targetFormat: formatSelect.value,
    includeComputed: includeComputed.checked,
    stripSvgs: stripSvgs.checked
  });
}

function restoreOptions() {
  chrome.storage.sync.get({
    targetFormat: 'react_tailwind', // Default
    includeComputed: true,
    stripSvgs: false
  }, (items) => {
    formatSelect.value = items.targetFormat;
    includeComputed.checked = items.includeComputed;
    stripSvgs.checked = items.stripSvgs;
  });
}
