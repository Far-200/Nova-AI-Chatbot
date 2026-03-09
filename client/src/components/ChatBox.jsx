import { useEffect, useRef, useState } from "react";

function ChatBox() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hey Farhaan, I’m Cortex AI. Ask me anything.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const typeMessage = async (fullText) => {
    setIsTyping(true);

    setMessages((prev) => [...prev, { role: "assistant", text: "" }]);

    for (let i = 0; i < fullText.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 16));

      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          text: fullText.slice(0, i + 1),
        };
        return updated;
      });
    }

    setIsTyping(false);
  };

  const getFallbackReply = (userText) => {
    const text = userText.toLowerCase();

    if (text.includes("hi") || text.includes("hello")) {
      return "Hey Farhaan. Gemini is taking a coffee break, so local Cortex is covering the shift.";
    }

    if (text.includes("2 + 2")) {
      return "2 + 2 is 4. Even without cloud powers, I still remember kindergarten math.";
    }

    if (text.includes("project")) {
      return "That sounds like a solid project. Build one feature at a time and keep shipping small wins.";
    }

    return "I’m temporarily in offline-brain mode because the API quota got exhausted, but the app is still alive and kicking.";
  };

  const getAIReply = async (userText) => {
    try {
      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: userText }),
      });

      const data = await response.json();

      if (!response.ok) {
        const replyText = data.reply?.toLowerCase() || "";

        if (
          replyText.includes("usage limit") ||
          replyText.includes("try again in a little while") ||
          replyText.includes("quota")
        ) {
          return getFallbackReply(userText);
        }

        return data.reply || "Backend returned an error.";
      }

      return data.reply || "I received no response from the server.";
    } catch (error) {
      console.error("Error fetching AI reply:", error);
      return getFallbackReply(userText);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userText = input.trim();

    setMessages((prev) => [...prev, { role: "user", text: userText }]);
    setInput("");

    const aiReply = await getAIReply(userText);
    await typeMessage(aiReply);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const copyMessage = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);

      setTimeout(() => {
        setCopiedIndex(null);
      }, 1500);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  return (
    <section className="flex flex-col py-6">
      <div className="px-2 pr-3">
        <div className="space-y-5 pb-32">
          {messages.map((msg, index) => {
            const isLastAssistantMessage =
              msg.role === "assistant" &&
              index === messages.length - 1 &&
              isTyping;

            return (
              <div
                key={index}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div className="max-w-[90%] sm:max-w-[72%] lg:max-w-[68%]">
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm leading-7 shadow-md whitespace-pre-wrap break-words overflow-hidden sm:text-base ${
                      msg.role === "user"
                        ? "bg-violet-600 text-white"
                        : "bg-slate-800/90 text-slate-100"
                    }`}
                  >
                    <span>{msg.text}</span>
                    {isLastAssistantMessage && (
                      <span className="typing-cursor">|</span>
                    )}
                  </div>

                  {msg.role === "assistant" &&
                    index !== 0 &&
                    msg.text.trim() &&
                    !isLastAssistantMessage && (
                      <div className="mt-2 flex justify-start">
                        <button
                          onClick={() => copyMessage(msg.text, index)}
                          className="rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-300 transition hover:border-slate-600 hover:bg-slate-800 hover:text-white"
                        >
                          {copiedIndex === index ? "Copied!" : "Copy"}
                        </button>
                      </div>
                    )}
                </div>
              </div>
            );
          })}

          {isTyping && (
            <p className="pl-1 text-sm text-slate-400">
              Cortex AI is typing...
            </p>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="sticky bottom-0 mt-6 border-t border-slate-800/70 bg-slate-950/95 pt-4 pb-4 backdrop-blur">
        <div className="flex items-end gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3 shadow-lg">
          <textarea
            rows="1"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message Cortex AI..."
            className="max-h-40 flex-1 resize-none bg-transparent py-2 text-sm text-white outline-none placeholder:text-slate-500 sm:text-base"
          />
          <button
            onClick={handleSend}
            disabled={isTyping}
            className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </div>
    </section>
  );
}

export default ChatBox;
