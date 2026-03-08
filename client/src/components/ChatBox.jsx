import { useEffect, useRef, useState } from "react";
import ChatInput from "./ChatInput";
import MessageBubble from "./MessageBubble";

function ChatBox() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hey 😊. I’m online and ready. Ask me something.",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [draftMessage, setDraftMessage] = useState("");

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (input) => {
    const userMessage = { role: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: input }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setMessages((prev) => [...prev, { role: "assistant", text: data.reply }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Oops. Something broke while talking to Nova.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowUp = (selectedText) => {
    if (!selectedText.trim()) return;

    setDraftMessage(
      `Can you explain this specific part in simpler words? \n\n"${selectedText}"`,
    );
  };

  return (
    <div className="flex h-full flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col">
        <div className="flex-1 space-y-6 overflow-y-auto px-1 py-6 sm:px-2">
          {messages.map((message, index) => (
            <MessageBubble
              key={index}
              role={message.role}
              text={message.text}
              onFollowUp={handleFollowUp}
            />
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-slate-800 px-4 py-3 text-sm text-slate-400 shadow-md">
                Nova is thinking...
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="sticky bottom-0 mt-2 border-t border-slate-800/70 bg-slate-950/80 px-1 py-4 backdrop-blur sm:px-2">
          <ChatInput
            onSend={sendMessage}
            disabled={loading}
            input={draftMessage}
            setInput={setDraftMessage}
          />
        </div>
      </div>
    </div>
  );
}

export default ChatBox;
