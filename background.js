// Create the context menu once on install/update. Creating it at the top level
// of a Manifest V3 service worker re-runs on every wake-up and fails with
// "Cannot create item with duplicate id".
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "sarcasm-check",
    title: "Is this sarcasm?",
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== "sarcasm-check" || !tab) return;

  let message;
  try {
    const sarcasmResult = await checkSarcasm(info.selectionText);
    message = { type: "sarcasm-result", sarcasmResult };
  } catch (error) {
    console.error("Sarcasm check failed:", error);
    message = { type: "sarcasm-error" };
  }

  try {
    await chrome.tabs.sendMessage(tab.id, message);
  } catch (error) {
    // Content scripts are not injected into pages like chrome:// or the Web Store.
    console.warn("Could not deliver result to tab:", error);
  }
});

async function checkSarcasm(text) {
  const response = await fetch(`https://sarcasmai.com/detect?text=${encodeURIComponent(text)}`);
  if (!response.ok) {
    throw new Error(`Sarcasm API responded with ${response.status}`);
  }
  const data = await response.json();
  // Don't silently treat a malformed payload as "not sarcasm".
  if (typeof data?.sarcasm !== "boolean") {
    throw new Error("Sarcasm API returned an unexpected response");
  }
  return data.sarcasm;
}
