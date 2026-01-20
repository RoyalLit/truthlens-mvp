document.addEventListener("DOMContentLoaded", () => {
  const analyzeBtn = document.getElementById("analyzeBtn");
  const loading = document.getElementById("loadingText");
  const result = document.getElementById("result");

  analyzeBtn.addEventListener("click", () => {
    // Reset UI
    loading.style.display = "block";
    loading.innerText = "Analyzing listing integrity...";
    result.style.display = "none";
    analyzeBtn.disabled = true;

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      // Safety: valid tab
      if (!tabs || !tabs.length || !tabs[0].url) {
        loading.innerText = "Please open a product page first.";
        analyzeBtn.disabled = false;
        return;
      }

      const tab = tabs[0];
      const currentUrl = tab.url;

      // Block chrome:// pages
      if (currentUrl.startsWith("chrome://")) {
        loading.innerText = "Cannot analyze Chrome internal pages.";
        analyzeBtn.disabled = false;
        return;
      }

      // Detect fake urgency on page
      chrome.scripting.executeScript(
        {
          target: { tabId: tab.id },
          func: () => {
  const text = document.body.innerText || "";
  const lower = text.toLowerCase();

  const fakeUrgency =
    lower.includes("hurry") ||
    lower.includes("ends in") ||
    lower.includes("only") ||
    lower.includes("deal expires");

  return {
    fakeUrgency,
    pageText: text.slice(0, 8000) // cap size for safety
  };
}

        },
        (res) => {
          const scriptResult = res?.[0]?.result || {};
const fakeUrgencyDetected = scriptResult.fakeUrgency || false;
const pageText = scriptResult.pageText || "";


          // 🔥 BACKEND-CONTRACT PAYLOAD
          const payload = {
            url: currentUrl,
            domain: new URL(currentUrl).hostname,
            title: document.title || "Unknown Product",
            price: 9999,                // MVP placeholder
            reviews: [],                // Backend expects list
            page_text: pageText,
             // Backend expects string
            star_rating: 5,
            timer_reset_detected: fakeUrgencyDetected
          };

          fetch("https://truthlens-backend-stkw.onrender.com/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          })
            .then((res) => res.json())
            .then((data) => {
              // ✅ Correct keys from backend
              const score = data.final_score ?? 0;
              const warnings = data.breakdown ?? [];

              // Verdict logic
              let verdictText = "HIGH RISK";
              let verdictClass = "high-risk";

              if (score >= 70) {
                verdictText = "SAFE";
                verdictClass = "safe";
              } else if (score >= 40) {
                verdictText = "CAUTION";
                verdictClass = "caution";
              }

              // Update UI
              document.getElementById("scoreText").innerText =
                score + " / 100";

              const verdictEl = document.getElementById("verdictText");
              verdictEl.innerText = verdictText;
              verdictEl.className = verdictClass;

              const list = document.getElementById("warningList");
              list.innerHTML = "";
              warnings.forEach((w) => {
                const li = document.createElement("li");
                li.innerText = w;
                list.appendChild(li);
              });

              loading.style.display = "none";
              result.style.display = "block";
              analyzeBtn.disabled = false;
            })
            .catch((err) => {
              console.error(err);
              loading.innerText = "Backend error. Try again.";
              analyzeBtn.disabled = false;
            });
        }
      );
    });
  });
});
