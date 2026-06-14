import { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send } from "lucide-react";
import http from "../../connection/http";

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Hi! I'm Journavo's travel assistant 🌍 Ask me anything about Egyptian destinations, hotels, trips, or transport!",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (open && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setLoading(true);

    try {
      const res = await http.client.post("/chatbot", { message: userMsg });
      const reply = res.data?.response || "Sorry, I couldn't get a response.";
      setMessages((prev) => [...prev, { role: "bot", text: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: "Sorry, I'm having trouble connecting. Please try again later.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative z-[9999]">
      {/* Toggle Button */}
      <button
        onClick={() => setOpen(!open)}
        className="bg-blue-600 text-white p-2 rounded-full shadow-lg hover:scale-110 transition-transform"
        aria-label="Open chat"
      >
        {open ? <X size={28} /> : <MessageSquare size={28} />}
      </button>

      {/* Chat Window */}
      <div
        className={`${
          open
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-5 pointer-events-none"
        } transition-all duration-500
        fixed md:absolute
        bottom-16 md:bottom-auto md:top-full md:right-0
        left-1/2 md:left-auto md:translate-x-0 translate-x-[-50%]
        w-[92vw] md:w-96
        bg-white rounded-xl shadow-2xl border z-[9999] flex flex-col`}
        style={{ maxHeight: "80vh" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-blue-600 text-white p-4 rounded-t-xl flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xl">🌍</span>
            <div>
              <p className="font-semibold text-sm">Journavo Assistant</p>
              <p className="text-xs opacity-80">Travel Guide for Egypt</p>
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="hover:scale-110 transition-transform"
          >
            <X size={20} />
          </button>
        </div>

        {/* Messages */}
        <div
          className="flex-1 overflow-y-auto p-4 space-y-3"
          style={{ minHeight: "220px", maxHeight: "50vh" }}
        >
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-blue-600 text-white rounded-br-sm"
                    : "bg-gray-100 text-gray-800 rounded-bl-sm"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 text-gray-500 px-4 py-2 rounded-2xl rounded-bl-sm text-sm">
                <span className="animate-pulse">Typing...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="flex border-t p-3 gap-2 flex-shrink-0">
          <input
            className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-blue-500"
            placeholder="Ask about Egypt travel..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            disabled={loading}
          />
          <button
            className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition disabled:opacity-50"
            onClick={sendMessage}
            disabled={loading || !input.trim()}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
