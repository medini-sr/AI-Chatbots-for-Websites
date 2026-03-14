import * as cheerio from "cheerio";
import { createEmbedding } from "./supabase";
import { supabaseAdmin } from "./supabase";

export async function scrapeWebsite(url: string) {
  try {
    // Add https:// if missing
    let targetUrl = url;
    if (!targetUrl.startsWith("http://") && !targetUrl.startsWith("https://")) {
      targetUrl = `https://${targetUrl}`;
    }

    const response = await fetch(targetUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
      redirect: "follow",
    });

    if (!response.ok) {
      throw new Error(
        `Failed to fetch ${targetUrl}: ${response.status} ${response.statusText}`,
      );
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Wikipedia-specific: Remove navigation and non-article content
    if (targetUrl.includes("wikipedia.org")) {
      $(
        ".mw-editsection, .navbox, .reflist, .reference, .infobox, .hatnote, #mw-navigation, #footer",
      ).remove();
    }

    // General cleanup: Remove script tags, style tags, and other non-content elements
    $("script, style, nav, footer, iframe, noscript").remove();

    const title = $("title").text().replace(" - Wikipedia", "") || targetUrl;
    const content = $("body").text().replace(/\s+/g, " ").trim();

    return { title, content, url: targetUrl };
  } catch (error) {
    console.error(`Error scraping ${url}:`, error);
    throw error;
  }
}

export function chunkText(text: string, maxChunkSize: number = 1000) {
  const sentences = text.split(/[.!?]\s+/);
  const chunks: string[] = [];
  let currentChunk = "";

  for (const sentence of sentences) {
    if ((currentChunk + sentence).length <= maxChunkSize) {
      currentChunk += (currentChunk ? " " : "") + sentence;
    } else {
      if (currentChunk) chunks.push(currentChunk);
      currentChunk = sentence;
    }
  }
  if (currentChunk) chunks.push(currentChunk);

  return chunks;
}

export async function processAndStore(url: string) {
  const { content, title } = await scrapeWebsite(url);
  const chunks = chunkText(content);

  // Limit to first 50 chunks for safety/speed during initial development
  const limitedChunks = chunks.slice(0, 50);

  for (const chunk of limitedChunks) {
    const embedding = await createEmbedding(chunk);

    const { error } = await supabaseAdmin.from("documents").insert({
      content: chunk,
      metadata: { url, title, chunk_length: chunk.length },
      embedding,
    });

    if (error) {
      console.error("Error storing chunk:", error);
      throw new Error(`supabase: ${error.message}`);
    }
  }

  return { chunksCount: limitedChunks.length, title };
}
