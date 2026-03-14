import { processAndStore } from "@/lib/scraper";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    const result = await processAndStore(url);

    return NextResponse.json({
      success: true,
      message: `Scraped ${result.chunksCount} chunks from ${result.title}`,
      data: result,
    });
  } catch (error: any) {
    console.error("Scraping error:", error);

    // Better error message handling
    let errorMessage = "Failed to scrape website";
    if (error.message.includes("Failed to fetch")) {
      errorMessage =
        "Could not reach the website. Check the URL or your internet connection.";
    } else if (error.message.includes("OpenAI")) {
      errorMessage =
        "Error generating embeddings. Check your OpenAI API key and balance.";
    } else if (error.message.includes("supabase")) {
      errorMessage =
        "Error saving to database. Check your Supabase connection.";
    }

    return NextResponse.json(
      {
        error: errorMessage,
        details: error.message,
      },
      { status: 500 },
    );
  }
}
