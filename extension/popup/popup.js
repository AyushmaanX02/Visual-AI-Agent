const statusEl = document.getElementById("status");
const enableBtn = document.getElementById("enableBtn");
const disableBtn = document.getElementById("disableBtn");

function renderStatus(isEnabled) {
  statusEl.textContent = isEnabled ? "ON" : "OFF";
  statusEl.className = isEnabled ? "status-on" : "status-off";
}

// Load current state on popup open
chrome.storage.local.get(["monitoringEnabled"], (result) => {
  renderStatus(!!result.monitoringEnabled);
});

enableBtn.addEventListener("click", () => {
  // Update storage & UI state immediately
  chrome.storage.local.set({ monitoringEnabled: true }, () => {
    renderStatus(true);
    chrome.runtime.sendMessage({ type: "ENABLE_MONITORING" }, (response) => {
      if (chrome.runtime.lastError) {
        console.warn("Notice: background worker waking up:", chrome.runtime.lastError.message);
      }
    });
  });
});

disableBtn.addEventListener("click", () => {
  // Update storage & UI state immediately
  chrome.storage.local.set({ monitoringEnabled: false }, () => {
    renderStatus(false);
    chrome.runtime.sendMessage({ type: "DISABLE_MONITORING" }, (response) => {
      if (chrome.runtime.lastError) {
        console.warn("Notice: background worker notification:", chrome.runtime.lastError.message);
      }
    });
  });
});
