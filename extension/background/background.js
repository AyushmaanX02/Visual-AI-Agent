const CAPTURE_INTERVAL_SECONDS = 5;
const API_BASE_URL = "http://localhost:5000/api/activity";
const ALARM_NAME = "visual-ai-capture";

let intervalId = null;

// --- Monitoring toggle handlers (FR-2, FR-3) ---
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  try {
    if (message.type === "ENABLE_MONITORING") {
      enableMonitoring();
      sendResponse({ success: true });
    } else if (message.type === "DISABLE_MONITORING") {
      disableMonitoring();
      sendResponse({ success: true });
    }
  } catch (err) {
    console.error("Message handler error:", err);
    sendResponse({ success: false, error: err.message });
  }
  return true;
});

function enableMonitoring() {
  chrome.storage.local.set({ monitoringEnabled: true });
  chrome.alarms.create(ALARM_NAME, {
    periodInMinutes: CAPTURE_INTERVAL_SECONDS / 60,
  });

  // Capture immediately upon enabling
  captureActiveTab().catch((err) => console.error("Initial capture error:", err));

  if (!intervalId) {
    intervalId = setInterval(() => {
      captureActiveTab().catch((err) => console.error("Interval capture error:", err));
    }, CAPTURE_INTERVAL_SECONDS * 1000);
  }
}

function disableMonitoring() {
  chrome.storage.local.set({ monitoringEnabled: false });
  chrome.alarms.clear(ALARM_NAME);
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

// Trigger capture on tab switch or page load
chrome.tabs.onActivated.addListener(() => {
  captureActiveTab().catch((err) => console.error("Tab activate capture error:", err));
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && tab.active) {
    captureActiveTab().catch((err) => console.error("Tab update capture error:", err));
  }
});

// --- Periodic capture (FR-4) ---
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) {
    captureActiveTab().catch((err) => console.error("Alarm capture error:", err));
  }
});

async function captureActiveTab() {
  try {
    const { monitoringEnabled } = await chrome.storage.local.get([
      "monitoringEnabled",
    ]);
    if (!monitoringEnabled) return;

    // Find active tab across windows
    let tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tabs || tabs.length === 0) {
      tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    }
    if (!tabs || tabs.length === 0) {
      tabs = await chrome.tabs.query({ active: true });
    }

    const activeTab = tabs ? tabs.find((t) => t.url && t.url.startsWith("http")) : null;

    if (!activeTab) {
      console.log("No active HTTP/HTTPS website tab found to capture.");
      return;
    }

    const screenshotDataUrl = await chrome.tabs.captureVisibleTab(
      activeTab.windowId,
      { format: "png" }
    );

    const payload = {
      url: activeTab.url,
      title: activeTab.title || "",
      tabId: String(activeTab.id),
      timestamp: new Date().toISOString(),
      screenshot: screenshotDataUrl,
    };

    console.log("Captured active tab:", activeTab.url);
    await sendActivity(payload);
  } catch (err) {
    console.error("Capture failed:", err);
  }
}

// --- Send to backend (FR-6) ---
async function sendActivity(payload) {
  try {
    const response = await fetch(API_BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Backend rejected activity:", response.status, errText);
    } else {
      const result = await response.json();
      console.log("Activity saved successfully with ID:", result.activityId);
    }
  } catch (err) {
    console.error("Failed to send activity to backend:", err);
  }
}

// Restore alarm on browser restart if monitoring was left on
chrome.runtime.onStartup.addListener(async () => {
  const { monitoringEnabled } = await chrome.storage.local.get([
    "monitoringEnabled",
  ]);
  if (monitoringEnabled) {
    enableMonitoring();
  }
});
