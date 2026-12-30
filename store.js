// STORE: run this once to save your PDF in Pinecone
import fs from "fs";
import { extractText, getDocumentProxy } from "unpdf";
import index, { documentName } from "./src/pinecone.js";

// Step 1: Read the PDF and get the text of every page
const fileName = "data/" + documentName + ".pdf";
const file = fs.readFileSync(fileName);
const pdf = await getDocumentProxy(new Uint8Array(file));
const result = await extractText(pdf, { mergePages: false });
const pages = result.text;

// Step 2: Split every page into chunks of 8 lines
// We move 6 lines each time, so chunks share 2 lines and no sentence is lost
const documents = [];
for (let i = 0; i < pages.length; i++) {
  const lines = pages[i].split("\n");

  for (let start = 0; start < lines.length; start = start + 6) {
    const chunk = lines
      .slice(start, start + 8)
      .join("\n")
      .trim();
    if (chunk !== "") {
      documents.push({
        _id: "chunk-" + documents.length,
        page: i + 1,
        chunk_text: chunk,
      });
    }
  }
}

if (documents.length === 0) {
  throw new Error("No text found. This PDF is probably a scan and needs OCR.");
}

// Step 3: Remove the old chunks of this document
try {
  await index.documents.delete({ deleteAll: true });
} catch (error) {
  // The first time there is nothing to remove, so "not found" is fine
  if (error.name !== "PineconeNotFoundError") {
    throw error;
  }
}

// Step 4: Save the new chunks (Pinecone creates the embeddings for us)
await index.documents.upsert({ documents: documents });

console.log("Stored", documents.length, "chunks from", fileName);
