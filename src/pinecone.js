import { Pinecone } from "@pinecone-database/pinecone";
import dotenv from "dotenv";
dotenv.config();

const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });

// Which document to use: "sample" or "agreement" (set DOCUMENT in .env)
export const documentName = process.env.DOCUMENT || "sample";

// Each document has its own separate area (namespace) in the index
const index = pc.index({ name: process.env.INDEX, namespace: documentName });

export default index;
