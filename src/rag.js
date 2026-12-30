// RAG: finds the right chunks and asks the LLM to answer from them
import index from "./pinecone.js";
import getLlmResponse from "./llm.js";

async function askQuestion(question, history) {
  // Step 1: Turn the old messages into text, so follow-up questions make sense
  let historyText = "";
  let lastQuestion = "";
  for (const message of history) {
    historyText = historyText + message.role + ": " + message.text + "\n";
    if (message.role === "user") {
      lastQuestion = message.text;
    }
  }

  // Step 2: Find the 5 chunks closest in meaning to the question
  const results = await index.documents.search({
    scoreBy: [
      {
        type: "embed",
        field: "chunk_text",
        query: lastQuestion + " " + question,
      },
    ],
    topK: 5,
    includeFields: ["chunk_text", "page"],
  });

  // Step 3: Join the chunks into one text, and keep them to show as sources
  let context = "";
  const sources = [];
  for (const match of results.matches) {
    context =
      context + "[Page " + match.page + "] " + match.chunk_text + "\n\n";
    sources.push({ page: match.page, text: match.chunk_text });
  }

  // Step 4: Build the prompt
  const prompt = `You are a helpful assistant for questions about a company agreement.
Answer using only the context below.
If the answer is not there, only say you could not find it in the document.
Keep the answer short. Use plain text, not markdown.
After each fact you find, write the page it came from, like this: (page 2)

Context:
${context}

Chat so far:
${historyText}

Question: ${question}`;

  // Step 5: Get the answer from the LLM
  const answer = await getLlmResponse(prompt);
  return { answer: answer, sources: sources };
}

export default askQuestion;
