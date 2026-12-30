// CHAT PAGE: sends questions to the server and shows the answers
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const form = document.getElementById("chat-form");
const input = document.getElementById("question");
const sendButton = document.getElementById("send");

// All messages in this chat
const chatHistory = [];

// Adds one message bubble to the page
function showMessage(role, text) {
  const bubble = document.createElement("div");
  bubble.className = "message " + role;
  bubble.textContent = text;
  messages.appendChild(bubble);
  bubble.scrollIntoView();
  return bubble;
}

// Adds the document text under an answer (click to open)
function showSources(sources) {
  const box = document.createElement("details");
  const title = document.createElement("summary");
  title.textContent = "Show text from the document";
  box.appendChild(title);

  for (const source of sources) {
    const item = document.createElement("blockquote");
    item.textContent = "Page " + source.page + "\n" + source.text;
    box.appendChild(item);
  }
  messages.appendChild(box);
}

async function sendQuestion(question) {
  // Step 1: Show the question
  welcome.hidden = true;
  showMessage("user", question);
  const answerBubble = showMessage("assistant", "Thinking...");
  input.value = "";
  sendButton.disabled = true;

  try {
    // Step 2: Send it to the server
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: question, history: chatHistory }),
    });
    const data = await response.json();

    // Step 3: Show the answer, or the error
    if (response.ok) {
      answerBubble.textContent = data.answer;
      showSources(data.sources);
      chatHistory.push({ role: "user", text: question });
      chatHistory.push({ role: "assistant", text: data.answer });
    } else {
      answerBubble.textContent = data.error;
    }
  } catch (error) {
    console.error(error);
    answerBubble.textContent = "Could not reach the server. Please try again.";
  }

  sendButton.disabled = false;
  answerBubble.scrollIntoView();
  input.focus();
}

// When the user presses Send or Enter
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const question = input.value.trim();
  if (question !== "" && !sendButton.disabled) {
    sendQuestion(question);
  }
});

// When the user clicks an example question
for (const button of document.querySelectorAll("#examples button")) {
  button.addEventListener("click", () => sendQuestion(button.textContent));
}

// Start again with an empty chat
document.getElementById("new-chat").addEventListener("click", () => {
  location.reload();
});
