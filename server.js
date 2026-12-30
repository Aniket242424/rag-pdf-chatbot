// SERVER: shows the chat page and answers its questions
import express from "express";
import askQuestion from "./src/rag.js";

const app = express();
app.use(express.json());
app.use(express.static("public"));

// The chat page sends every question here
app.post("/api/chat", async (req, res) => {
  const question = req.body?.question;
  const history = req.body?.history;

  // Step 1: Check the input
  if (typeof question !== "string" || question.trim() === "") {
    return res.status(400).json({ error: "Please type a question." });
  }
  if (question.length > 500) {
    return res
      .status(400)
      .json({ error: "Please keep it under 500 characters." });
  }
  if (!Array.isArray(history)) {
    return res.status(400).json({ error: "History must be a list." });
  }

  // Step 2: Get the answer and send it back
  try {
    const lastMessages = history.slice(-6);
    const result = await askQuestion(question, lastMessages);
    res.json({ answer: result.answer, sources: result.sources });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log("Open http://localhost:" + port);
});

// Vercel uses this export to run the app
export default app;
