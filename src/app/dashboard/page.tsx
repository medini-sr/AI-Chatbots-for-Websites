"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Loader2, Globe, Trash2, Plus, ExternalLink } from "lucide-react";

export default function Dashboard() {
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [documents, setDocuments] = useState<any[]>([]);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    setIsFetching(true);
    const { data, error } = await supabase
      .from("documents")
      .select("id, metadata, content")
      .order("id", { ascending: false });

    if (error) {
      console.error("Error fetching documents:", error);
    } else {
      // Group by URL to show unique pages
      const uniqueDocs = data?.reduce((acc: any[], current: any) => {
        const url = current.metadata.url;
        if (!acc.find((item) => item.metadata.url === url)) {
          acc.push(current);
        }
        return acc;
      }, []);
      setDocuments(uniqueDocs || []);
    }
    setIsFetching(false);
  };

  const handleScrape = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setIsLoading(true);
    setMessage(null);

    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();

      if (data.success) {
        setMessage({ type: "success", text: data.message });
        setUrl("");
        fetchDocuments();
      } else {
        const errorMsg = data.details
          ? `${data.error}: ${data.details}`
          : data.error;
        setMessage({ type: "error", text: errorMsg || "Failed to scrape" });
      }
    } catch (error) {
      setMessage({ type: "error", text: "An error occurred" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (urlToDelete: string) => {
    if (!confirm("Are you sure you want to delete all data for this URL?"))
      return;

    const { error } = await supabase
      .from("documents")
      .delete()
      .filter("metadata->>url", "eq", urlToDelete);

    if (error) {
      setMessage({ type: "error", text: "Failed to delete" });
    } else {
      setMessage({ type: "success", text: "Deleted successfully" });
      fetchDocuments();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Knowledge Base</h1>
            <p className="text-gray-500 text-sm">
              Manage the content your AI chatbot knows about.
            </p>
          </div>
        </header>

        {/* Add URL Card */}
        <div className="bg-white rounded-xl border shadow-sm p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Plus size={20} className="text-blue-600" />
            Add Website Content
          </h2>
          <form onSubmit={handleScrape} className="flex gap-4">
            <input
              type="url"
              required
              placeholder="https://example.com/docs"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-black focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Scraping...
                </>
              ) : (
                "Add Content"
              )}
            </button>
          </form>
          {message && (
            <div
              className={`mt-4 p-3 rounded-lg text-sm ${
                message.type === "success"
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {message.text}
            </div>
          )}
        </div>

        {/* Documents List */}
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold">Indexed Pages</h2>
          </div>
          <div className="divide-y">
            {isFetching ? (
              <div className="p-12 text-center text-gray-500">
                <Loader2 size={24} className="animate-spin mx-auto mb-2" />
                Loading pages...
              </div>
            ) : documents.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                <Globe size={32} className="mx-auto mb-4 opacity-20" />
                No pages indexed yet. Add your first URL above!
              </div>
            ) : (
              documents.map((doc) => (
                <div
                  key={doc.id}
                  className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-50 p-2 rounded-lg">
                      <Globe size={20} className="text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">
                        {doc.metadata.title}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span className="truncate max-w-[300px]">
                          {doc.metadata.url}
                        </span>
                        <a
                          href={doc.metadata.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          <ExternalLink size={14} />
                        </a>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(doc.metadata.url)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
