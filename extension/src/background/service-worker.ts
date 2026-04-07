import { Message, ProcessResponse } from "@/types";

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ installedAt: Date.now() });
});

chrome.runtime.onMessage.addListener((message: Message, _sender, sendResponse: (response: ProcessResponse) => void) => {
  if (message.type === "HEALTH_CHECK") {
    sendResponse({ success: true, message: "Zero-PDF extension service worker is running." });
    return false;
  }

  if (message.type === "GET_STORAGE" && message.key) {
    chrome.storage.local.get(message.key).then((result) => sendResponse({ success: true, data: result[message.key as string] }));
    return true;
  }

  if (message.type === "SET_STORAGE" && message.key) {
    chrome.storage.local.set({ [message.key]: message.value }).then(() => sendResponse({ success: true }));
    return true;
  }

  if (message.type === "CLEAR_STORAGE") {
    chrome.storage.local.clear().then(() => sendResponse({ success: true }));
    return true;
  }

  sendResponse({ success: false, error: `Unsupported message type: ${message.type}` });
  return false;
});
