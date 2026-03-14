import { CohereClient } from "cohere-ai";

if (!process.env.COHERE_API_KEY) {
  throw new Error("Missing COHERE_API_KEY environment variable");
}

const cohere = new CohereClient({
  token: process.env.COHERE_API_KEY,
});

export async function createEmbedding(text: string) {
  try {
    const response = await cohere.embed({
      texts: [text.replace(/\n/g, " ")],
      model: "embed-english-v3.0",
      inputType: "search_document",
    });

    // Cohere v3 returns an object where embeddings is a number[][]
    if (Array.isArray(response.embeddings)) {
      return response.embeddings[0];
    }
    
    throw new Error("Invalid response from Cohere API");
  } catch (error: any) {
    console.error("Cohere Embedding Error:", error);
    throw new Error(`Cohere: ${error.message}`);
  }
}
