console.log("Zero-PDF Content Script loaded");

chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  if (request.type === "OPEN_PDF") {
    sendResponse({ success: true });
  }
});
