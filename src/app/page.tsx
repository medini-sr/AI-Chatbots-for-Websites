import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gradient-to-br from-white to-gray-100">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm lg:flex">
        <p className="fixed left-0 top-0 flex w-full justify-center border-b border-gray-300 bg-gradient-to-b from-zinc-200 pb-6 pt-8 backdrop-blur-2xl dark:border-neutral-800 dark:bg-zinc-800/30 dark:from-inherit lg:static lg:w-auto lg:rounded-xl lg:border lg:bg-gray-200 lg:p-4 lg:dark:bg-zinc-800/30">
          Get started by editing&nbsp;
          <code className="font-bold">src/app/page.tsx</code>
        </p>
      </div>

      <div className="relative flex flex-col items-center justify-center text-center space-y-8 mt-20">
        <h1 className="text-6xl font-extrabold tracking-tight text-gray-900 sm:text-7xl">
          AI Chatbot for <span className="text-blue-600">SaaS Startups</span>
        </h1>
        <p className="max-w-2xl text-xl text-gray-600">
          Easily embed a knowledge-aware AI chatbot on your website in minutes.
          Train it on your documentation and let it answer customer questions
          24/7.
        </p>
        <div className="flex gap-4">
          <Link
            href="/dashboard"
            className="rounded-full bg-blue-600 px-8 py-4 text-lg font-semibold text-white shadow-lg hover:bg-blue-700 transition-all active:scale-95"
          >
            Get Started
          </Link>
          <button className="rounded-full border border-gray-300 bg-white px-8 py-4 text-lg font-semibold text-gray-900 shadow-sm hover:bg-gray-50 transition-all active:scale-95">
            View Demo
          </button>
        </div>
      </div>

      <div className="mt-32 grid grid-cols-1 gap-8 sm:grid-cols-3">
        {[
          {
            title: "Knowledge Base",
            description:
              "Automatically scrape and index your website content into a vector database.",
            icon: "📚",
          },
          {
            title: "AI Powered",
            description:
              "Uses GPT-4o and OpenAI embeddings to provide accurate, context-aware answers.",
            icon: "🤖",
          },
          {
            title: "Embed Widget",
            description:
              "Simple copy-paste script to add the chat widget to any website.",
            icon: "💬",
          },
        ].map((feature, i) => (
          <div
            key={i}
            className="rounded-2xl border bg-white p-8 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-4xl mb-4">{feature.icon}</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {feature.title}
            </h3>
            <p className="text-gray-600">{feature.description}</p>
          </div>
        ))}
      </div>

      {/* The Chat Widget is now in RootLayout */}
    </main>
  );
}
