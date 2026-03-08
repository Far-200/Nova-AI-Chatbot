import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";

function MessageBubble({ role, text, onFollowUp }) {
  const isUser = role === "user";
  const [copied, setCopied] = useState(false);
  const [selectedText, setSelectedText] = useState("");

  const formattedText = useMemo(() => text || "", [text]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  const handleMouseUp = () => {
    const selection = window.getSelection()?.toString().trim() || "";
    setSelectedText(selection);
  };

  const handleFollowUp = () => {
    if (!selectedText) return;
    onFollowUp?.(selectedText);
  };

  return (
    <div
      className={`group flex ${isUser ? "justify-end" : "justify-start"}`}
      onMouseUp={!isUser ? handleMouseUp : undefined}
    >
      <div
        className={`max-w-[85%] ${isUser ? "items-end" : "items-start"} flex flex-col`}
      >
        <div
          className={`w-full rounded-2xl px-4 py-3 text-sm leading-7 shadow-md ${
            isUser ? "bg-emerald-500 text-black" : "bg-slate-800 text-slate-100"
          }`}
        >
          {isUser ? (
            <p className="break-words whitespace-pre-wrap">{formattedText}</p>
          ) : (
            <div className="break-words text-sm leading-7">
              <ReactMarkdown
                components={{
                  h1: ({ children }) => (
                    <h1 className="mb-3 mt-2 text-xl font-bold text-white">
                      {children}
                    </h1>
                  ),
                  h2: ({ children }) => (
                    <h2 className="mb-3 mt-2 text-lg font-semibold text-white">
                      {children}
                    </h2>
                  ),
                  h3: ({ children }) => (
                    <h3 className="mb-2 mt-2 text-base font-semibold text-white">
                      {children}
                    </h3>
                  ),
                  p: ({ children }) => (
                    <p className="mb-3 text-slate-100 last:mb-0">{children}</p>
                  ),
                  ul: ({ children }) => (
                    <ul className="mb-3 list-disc space-y-1 pl-5 text-slate-100 last:mb-0">
                      {children}
                    </ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="mb-3 list-decimal space-y-1 pl-5 text-slate-100 last:mb-0">
                      {children}
                    </ol>
                  ),
                  li: ({ children }) => <li className="mb-1">{children}</li>,
                  strong: ({ children }) => (
                    <strong className="font-semibold text-white">
                      {children}
                    </strong>
                  ),
                  pre: ({ children }) => (
                    <pre className="mb-4 overflow-x-auto rounded-xl bg-slate-950 p-4 last:mb-0">
                      {children}
                    </pre>
                  ),
                  code: ({ className, children }) => {
                    const isBlock = className?.includes("language-");

                    if (isBlock) {
                      return (
                        <code className="font-mono text-emerald-300">
                          {children}
                        </code>
                      );
                    }

                    return (
                      <code className="rounded bg-slate-950 px-1.5 py-0.5 font-mono text-emerald-300">
                        {children}
                      </code>
                    );
                  },
                  hr: () => <hr className="my-4 border-slate-700" />,
                }}
              >
                {formattedText}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {!isUser && (
          <div className="mt-2 flex items-center gap-2 px-1 opacity-0 transition group-hover:opacity-100">
            <button
              onClick={handleCopy}
              className="cursor-pointer rounded-md px-2 py-1 text-xs text-slate-400 transition hover:bg-slate-800 hover:text-white"
              title="Copy response"
            >
              {copied ? "Copied" : "Copy"}
            </button>

            {selectedText && (
              <button
                onClick={handleFollowUp}
                className="cursor-pointer rounded-md px-2 py-1 text-xs text-slate-400 transition hover:bg-slate-800 hover:text-white"
                title="Ask follow-up about selected text"
              >
                Follow up
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default MessageBubble;
