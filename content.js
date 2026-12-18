  
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "sarcasm-result") {
      const { sarcasmResult } = message;
      let resultText, resultIcon;
      if (sarcasmResult) {
        resultText = "Oh, That's Definitely Sarcasm!";
        resultIcon = "😏";
      } else {
        resultText = "Well, well, well... Someone's feeling extra spicy today!";
        resultIcon = "🤔";
      }
      showSarcasmPopup(resultText, resultIcon);
    } else if (message.type === "sarcasm-error") {
      showSarcasmPopup("Couldn't check that right now. Please try again.", "⚠️");
    }
  });
  
  function showSarcasmPopup(text, icon) {
    // Replace any popup still on screen so repeated checks don't stack.
    document.querySelectorAll(".sarcasm-popup").forEach((el) => el.remove());

    const popup = document.createElement("div");
    popup.classList.add("sarcasm-popup");
    popup.setAttribute("role", "status");
    popup.setAttribute("aria-live", "polite");

    const content = document.createElement("div");
    content.classList.add("sarcasm-popup-content");
    const iconEl = document.createElement("span");
    iconEl.classList.add("sarcasm-popup-icon");
    iconEl.textContent = icon;
    const textEl = document.createElement("span");
    textEl.classList.add("sarcasm-popup-text");
    textEl.textContent = text;
    content.append(iconEl, textEl);
    popup.appendChild(content);
    document.body.appendChild(popup);

    setTimeout(() => {
      popup.classList.add("sarcasm-popup-fade-out");
      popup.addEventListener("transitionend", () => popup.remove());
      // Fallback in case the transition never fires (e.g. background tab).
      setTimeout(() => popup.remove(), 500);
    }, 3000);
  }
