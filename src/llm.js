import { ChatGroq } from "@langchain/groq";
import dotenv from "dotenv";
dotenv.config();

const llm = new ChatGroq({
  model: "openai/gpt-oss-120b",
  temperature: 0,
  apiKey: process.env.GROQ_API_KEY,
});

// Sends a prompt to the LLM and returns its answer as text
async function getLlmResponse(prompt) {
  const aiMessage = await llm.invoke(prompt);
  return aiMessage.content;
}

export default getLlmResponse;
