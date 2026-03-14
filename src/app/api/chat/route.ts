import { streamText } from "ai";
import { google } from "@ai-sdk/google";
import { createEmbedding } from "@/lib/supabase";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    const lastMessage = messages[messages.length - 1];

    console.log("Chat API: Received message:", lastMessage.content);

    // Create an embedding for the user's query
    const embedding = await createEmbedding(lastMessage.content);
    console.log("Chat API: Created embedding");

    // Search for matching documents in Supabase
    const { data: documents, error } = await supabase.rpc("match_documents", {
      query_embedding: embedding,
      match_threshold: 0.1, // Lowered threshold for testing
      match_count: 5,
    });

    if (error) {
      console.error("Chat API: Supabase error:", error);
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
      });
    }

    console.log(`Chat API: Found ${documents?.length || 0} matching documents`);

    // Combine matching documents into a single context string
    const context = documents
      ?.map((doc: any) => doc.content)
      .join("\n\n---\n\n");

    const prompt = `You are a helpful AI assistant for a website. 
Use the following pieces of context to answer the user's question. 
If you don't know the answer based on the context, just say that you don't know, don't try to make up an answer.

Context:
${context || "No specific context found."}`;

    const result = streamText({
      model: google("gemini-1.5-flash"),
      system: prompt,
      messages,
    });

    return result.toDataStreamResponse();
  } catch (err: any) {
    console.error("Chat API: Global error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
    });
  }
}
