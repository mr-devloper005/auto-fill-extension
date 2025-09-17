chrome.runtime.onInstalled.addListener(() => {
  console.log("RowFiller Extension installed");
});

// Optional: toggle side panel from extension icon
chrome.action.onClicked.addListener(async (tab) => {
  await chrome.sidePanel.open({ windowId: tab.windowId });
});
