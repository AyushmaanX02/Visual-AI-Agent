// Content script runs in the context of the visited page.
// Provides page metadata when queried by background service worker.

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "GET_PAGE_METADATA") {
    sendResponse({
      title: document.title || "",
      url: window.location.href,
      selectedText: window.getSelection() ? window.getSelection().toString() : "",
    });
  }
  return true;
});
