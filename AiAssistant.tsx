import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { useState, useRef, useEffect } from "react";
import { Brain, Send, Loader2, Shield, Target, Eye, Zap, MessageSquare, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

const QUICK_PROMPTS = [
  { label: "What should I test next?", icon: Target },
  { label: "Explain SQL injection", icon: Brain },
  { label: "How to detect XSS?", icon: Eye },
  { label: "Best payloads for SSRF?", icon: Zap },
  { label: "How to bypass WAF?", icon: Shield },
  { label: "Explain OWASP Top 10", icon: MessageSquare },
];

export default function AiAssistant() {
  const [message, setMessage] = useState("");
  const [localMessages, setLocalMessages] = useState<Array<{ role: string; content: string; id: number }>>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: history, refetch } = trpc.ai.chatHistory.useQuery();
  const sendMessage = trpc.ai.chat.useMutation({
    onSuccess: (data) => {
      setLocalMessages(prev => [...prev, { role: "assistant", content: data.message, id: Date.now() }]);
      refetch();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to get response");
      setLocalMessages(prev => prev.slice(0, -1));
    },
  });

  const clearHistory = trpc.ai.clearChat.useMutation({
    onSuccess: () => {
      setLocalMessages([]);
      refetch();
      toast.success("Chat history cleared");
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [localMessages]);

  const handleSend = (msg?: string) => {
    const text = msg || message.trim();
    if (!text) return;
    const userMsg = { role: "user", content: text, id: Date.now() };
    setLocalMessages(prev => [...prev, userMsg]);
    setMessage("");
    sendMessage.mutate({ message: text });
  };

  const allMessages = [
    ...(history || []).map(m => ({ role: m.role, content: m.content, id: m.id })),
    ...localMessages,
  ];

  return (
    <DashboardLayout>
      <div className="flex flex-col h-[calc(100vh-8rem)]">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 shrink-0">
          <div>
            <h1 className="text-xl font-mono font-bold text-foreground flex items-center gap-2">
              <Brain className="w-5 h-5 text-primary" />
              AI PENTEST ASSISTANT
            </h1>
            <p className="text-xs text-muted-foreground font-mono mt-1">Powered by AI // Security-focused knowledge base</p>
          </div>
          <Button
            size="sm"
            onClick={() => clearHistory.mutate()}
            disabled={clearHistory.isPending}
            variant="ghost"
            className="font-mono text-xs text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="w-3.5 h-3.5 mr-1" />
            CLEAR
          </Button>
        </div>

        {/* Quick Prompts */}
        <div className="flex gap-2 flex-wrap mb-4 shrink-0">
          {QUICK_PROMPTS.map(p => (
            <button
              key={p.label}
              onClick={() => handleSend(p.label)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded border border-border/40 hover:border-primary/40 hover:bg-primary/10 transition-all"
            >
              <p.icon className="w-3 h-3 text-muted-foreground" />
              <span className="text-[10px] font-mono text-muted-foreground">{p.label}</span>
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4">
          {allMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mb-4">
                <Brain className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-mono text-sm text-foreground mb-2">AEGIS AI ASSISTANT</h3>
              <p className="text-xs text-muted-foreground max-w-sm">
                Ask me anything about penetration testing, vulnerability analysis, security tools, or get recommendations based on your scan results.
              </p>
            </div>
          ) : (
            allMessages.map((msg, i) => (
              <div key={`${msg.id}-${i}`} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-lg p-3 ${msg.role === 'user'
                  ? 'bg-primary/20 border border-primary/30 text-foreground'
                  : 'bg-card border border-border/50 text-foreground'}`}>
                  {msg.role === 'assistant' && (
                    <div className="flex items-center gap-1.5 mb-2">
                      <Brain className="w-3 h-3 text-primary" />
                      <span className="text-[9px] font-mono text-primary tracking-widest">AEGIS AI</span>
                    </div>
                  )}
                  <div className="text-sm leading-relaxed">
                    {msg.role === 'assistant' ? (
                      <Streamdown>{msg.content}</Streamdown>
                    ) : (
                      <p className="font-mono text-xs">{msg.content}</p>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
          {sendMessage.isPending && (
            <div className="flex justify-start">
              <div className="bg-card border border-border/50 rounded-lg p-3 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 text-primary animate-spin" />
                <span className="text-xs font-mono text-muted-foreground">Analyzing...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="flex gap-3 shrink-0">
          <Input
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder="Ask about vulnerabilities, tools, techniques..."
            className="font-mono text-sm bg-input border-border/50 focus:border-primary/50"
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
            disabled={sendMessage.isPending}
          />
          <Button
            onClick={() => handleSend()}
            disabled={sendMessage.isPending || !message.trim()}
            className="font-mono bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 shrink-0"
          >
            {sendMessage.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}
