import ChatBox from "./components/ChatBox";

function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="sticky top-0 z-10 border-b border-slate-800/70 bg-slate-950/80 backdrop-blur">
          <div className="py-5 text-center">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Cortex AI
            </h1>
            <p className="mt-2 text-sm text-slate-400 sm:text-base">
              A full-stack AI chatbot built with React, Express, and Google’s
              Gemini API.
            </p>
          </div>
        </header>

        <main className="flex-1">
          <ChatBox />
        </main>
      </div>
    </div>
  );
}

export default App;
