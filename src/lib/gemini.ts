import { GoogleGenerativeAI } from "@google/generative-ai";

if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
  throw new Error("Missing GOOGLE_GENERATIVE_AI_API_KEY environment variable");
}

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY);

export async function createEmbedding(text: string) {
  try {
    // text-embedding-004 is the most modern and free model
    const model = genAI.getGenerativeModel({ model: "text-embedding-004" });
    const result = await model.embedContent({
      content: { parts: [{ text: text.replace(/\n/g, " ") }] },
    });
    return result.embedding.values;
  } catch (error: any) {
    console.warn("Primary model failed, trying fallback...", error.message);
    
    // Some regions/keys require the "models/" prefix explicitly
    const fallbackModels = ["models/text-embedding-004", "models/embedding-001", "embedding-001"];
    
    for (const modelName of fallbackModels) {
      try {
        const fallbackModel = genAI.getGenerativeModel({ model: modelName });
        const fallbackResult = await fallbackModel.embedContent({
          content: { parts: [{ text: text.replace(/\n/g, " ") }] },
        });
        return fallbackResult.embedding.values;
      } catch (e) {
        continue;
      }
    }
    
    throw new Error(`Gemini: All embedding models failed. If the API is enabled, your API key might still be propagating (wait 5-10 mins) or there's a specific regional restriction.`);
  }
}
