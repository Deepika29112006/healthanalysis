let currentReportId = 0;

function setChatReportContext(reportId, reportTitle) {
  currentReportId = reportId;
  const ctxLabel = document.getElementById("chat-report-context");
  if (ctxLabel) {
    if (reportId > 0) {
      ctxLabel.innerText = `Context: ${reportTitle} (ID #${reportId})`;
    } else {
      ctxLabel.innerText = `Context: General Medical Assistant`;
    }
  }
}

function appendChatMessage(sender, text) {
  const container = document.getElementById("chat-messages-body");
  if (!container) return;

  const bubble = document.createElement("div");
  bubble.className = `chat-bubble ${sender}`;

  // Simple Markdown formatting conversion (bold, lists, line breaks)
  let formatted = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n\n/g, '<br><br>')
    .replace(/\n/g, '<br>');

  bubble.innerHTML = formatted;
  container.appendChild(bubble);

  // Auto-scroll to bottom
  container.scrollTop = container.scrollHeight;
}

function clearChatMessages() {
  const container = document.getElementById("chat-messages-body");
  if (container) {
    container.innerHTML = `
      <div class="chat-bubble assistant">
        Chat cleared. Ask me any question about your medical report, parameter definitions, or general wellness advice!
      </div>
    `;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const chatForm = document.getElementById("chat-form");
  const inputField = document.getElementById("chat-input-field");

  if (chatForm) {
    chatForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const message = inputField.value.trim();
      if (!message) return;

      // Append User Message
      appendChatMessage("user", message);
      inputField.value = "";

      // Show temporary bot loading message
      const loadingBubble = document.createElement("div");
      loadingBubble.className = "chat-bubble assistant";
      loadingBubble.id = "chat-loading-bubble";
      loadingBubble.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Analyzing context & formulating response...';
      document.getElementById("chat-messages-body").appendChild(loadingBubble);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            report_id: currentReportId,
            message: message
          })
        });

        const data = await res.json();
        
        // Remove loading bubble
        const loader = document.getElementById("chat-loading-bubble");
        if (loader) loader.remove();

        if (data.response) {
          appendChatMessage("assistant", data.response);
        } else {
          appendChatMessage("assistant", "Sorry, I could not process your request at this moment.");
        }
      } catch (err) {
        console.error("Chat API error:", err);
        const loader = document.getElementById("chat-loading-bubble");
        if (loader) loader.remove();
        appendChatMessage("assistant", "Error connecting to AI Healthcare Assistant server.");
      }
    });
  }
});
