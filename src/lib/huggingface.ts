import { HfInference } from "@huggingface/inference";

if (!process.env.HUGGINGFACE_API_KEY) {
  throw new Error("Missing HUGGINGFACE_API_KEY environment variable");
}

const hf = new HfInference(process.env.HUGGINGFACE_API_KEY);

export async function createEmbedding(text: string) {
  try {
    const response = await hf.featureExtraction({
      model: "sentence-transformers/all-MiniLM-L6-v2",
      inputs: text.replace(/\n/g, " "),
    });

    // MinLM returns a number[] directly
    if (Array.isArray(response)) {
      return response as number[];
    }
    
    throw new Error("Invalid response from Hugging Face API");
  } catch (error: any) {
    console.error("Hugging Face Embedding Error:", error);
    throw new Error(`HuggingFace: ${error.message}`);
  }
}
