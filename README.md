# RAG PDF Chatbot

A chatbot that answers questions from a PDF and shows the page each answer came from. It uses retrieval-augmented generation (RAG): it finds the relevant parts of the document first, then asks a language model to answer from those parts only.

![The chatbot answering a question about the notice period and a follow-up about probation, each with a page number](docs/screenshot.png)

## Features

- Answers with page numbers, and the original text one click away
- Follow-up questions that use the earlier chat
- Says when it cannot find the answer in the document
- Light and dark themes, following the device setting

## How it works

**Storing the document (once)**

```mermaid
flowchart LR
  A[PDF] --> B[Text of each page] --> C[Overlapping chunks] --> D[(Pinecone)]
```

**Answering a question**

```mermaid
flowchart LR
  A[Question] --> B[Pinecone finds the 5 closest chunks] --> C[Chunks and question go in the prompt] --> D[LLM answers with page numbers]
```

## Tech stack

| Part                         | Technology                                       |
| ---------------------------- | ------------------------------------------------ |
| Server                       | Node.js, Express                                 |
| Vector search and embeddings | Pinecone with `llama-text-embed-v2`              |
| Language model               | `openai/gpt-oss-120b` on Groq, through LangChain |
| PDF reading                  | unpdf                                            |
| Chat page                    | HTML, CSS, JavaScript                            |

## Run it yourself

You need Node.js 22 or later, and free [Groq](https://console.groq.com) and [Pinecone](https://app.pinecone.io) accounts.

1. Create a Pinecone index with a text field named `chunk_text` that uses the `llama-text-embed-v2` embedding model.
2. Install the packages:
   ```
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in your keys and index name.
4. Store the sample document:
   ```
   npm run store
   ```
5. Start the app and open http://localhost:3000:
   ```
   npm start
   ```

To use your own PDF, put it in the `data` folder, set `DOCUMENT` in `.env` to its name without `.pdf`, and run step 4 again. The PDF must contain selectable text. Scanned pages need OCR first.

## Code quality

ESLint checks the code for problems, and Prettier keeps the formatting consistent.

```
npm run check
npm run format
```

## Project structure

```
server.js         Serves the chat page and the /api/chat endpoint
store.js          Reads the PDF, splits it into chunks and stores them
src/rag.js        Finds the matching chunks and builds the prompt
src/pinecone.js   Connects to Pinecone
src/llm.js        Connects to the language model
public/           The chat page
data/sample.pdf   Sample document
```

## Limitations

- Chats are not saved. Refreshing the page starts a new one.
- There is no limit on questions per visitor.
- The model can still make mistakes, so check important answers against the source text.

The sample agreement is made up for this demo.
