import { CoreMessage, generateText } from "ai";
import { createEmbedding, supabase } from "@/lib/supabase";

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    console.log("Chat API: Request received");
    console.log("OPENROUTER_API_KEY present:", !!process.env.OPENAI_API_KEY);
    console.log(
      "OPENROUTER_API_KEY starts with:",
      process.env.OPENAI_API_KEY?.substring(0, 10),
    );
    const { messages }: { messages: CoreMessage[] } = await req.json();
    console.log("Chat API: Messages:", messages);
    const lastMessage = messages[messages.length - 1];
    console.log("Chat API: Last message:", lastMessage.content);

    const embedding = await createEmbedding(lastMessage.content as string);

    const { data: documents, error } = await supabase.rpc("match_documents", {
      query_embedding: embedding,
      match_threshold: 0.7,
      match_count: 5,
    });

    if (error) {
      console.error("Chat API: Supabase error:", error);
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
      });
    }

    const context =
      documents && documents.length > 0
        ? documents.map((doc: any) => doc.content).join("\n\n---\n\n")
        : "No documents have been indexed yet. The AI will respond based on general knowledge.";

    console.log("Chat API: Context length:", context.length);
    console.log(
      "Chat API: Context preview:",
      context.substring(0, 200) + "...",
    );

    const prompt = `You are a helpful AI assistant for a website. 
Use the following pieces of context to answer the user's question. 
If you don't know the answer based on the context, just say that you don't know, don't try to make up an answer.

Context:
${context || "No specific context found."}`;

    console.log("Chat API: Calling AI model...");
    let result;
    try {
      // Use OpenRouter API
      const openaiResponse = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [{ role: "system", content: prompt }, ...messages],
            max_tokens: 1000,
            temperature: 0.7,
          }),
        },
      );

      if (!openaiResponse.ok) {
        const errorText = await openaiResponse.text();
        console.log("OpenAI API error response:", errorText);
        throw new Error(
          `OpenAI API error: ${openaiResponse.status} - ${errorText}`,
        );
      }

      const openaiData = await openaiResponse.json();
      result = { text: openaiData.choices[0].message.content };
    } catch (aiError) {
      console.log("AI API failed, using mock response:", aiError.message);
      // Fallback mock response
      const mockResponses = [
        "Hello! I'm a demo AI assistant. The AI service is currently unavailable, but I'm here to help with basic questions about this website.",
        "Hi there! This is a fallback response since the AI service is temporarily down. How can I assist you today?",
        "Greetings! The AI is currently offline, but I can still provide information about our services and answer common questions.",
        "Hello! While our AI is being updated, I'm here to help. What would you like to know about our website?",
      ];
      const randomResponse =
        mockResponses[Math.floor(Math.random() * mockResponses.length)];
      return Response.json({ message: randomResponse });
    }
    console.log("Chat API: AI call completed, response:", result.text);

    return Response.json({ message: result.text });
  } catch (err: any) {
    console.error("Chat API: Global error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
    });
  }
}
