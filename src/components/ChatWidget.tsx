import { useState, useRef, useEffect, type FormEvent } from "react";
import axios from "axios";
import { Box, Fab, Paper, Typography, IconButton, TextField } from "@mui/material";
import { MessageCircle, X, Send } from "lucide-react";
import type { translations } from "../translations";

interface Message {
  role: "user" | "assistant";
  content: string;
}

type ChatText = (typeof translations)["en"]["chat"];

export default function ChatWidget({ apiUrl, t }: { apiUrl: string; t: ChatText }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<"error" | "rateLimit" | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages, loading, error, open]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const question = input.trim();
    if (!question || loading) return;

    const next: Message[] = [...messages, { role: "user", content: question }];
    setMessages(next);
    setInput("");
    setError(null);
    setLoading(true);
    try {
      const res = await axios.post(`${apiUrl}/api/chat`, { messages: next.slice(-6) }, { timeout: 60000 });
      setMessages([...next, { role: "assistant", content: res.data.reply }]);
    } catch (err) {
      // Give the question back so the visitor can retry without retyping.
      setMessages(messages);
      setInput(question);
      setError(axios.isAxiosError(err) && err.response?.status === 429 ? "rateLimit" : "error");
    } finally {
      setLoading(false);
    }
  };

  const bubble = (role: Message["role"]) => ({
    alignSelf: role === "user" ? "flex-end" : "flex-start",
    maxWidth: "85%",
    px: 1.5,
    py: 1,
    borderRadius: 2,
    fontSize: "0.9rem",
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
    backgroundColor: role === "user" ? "primary.main" : "#f4f4f4",
    color: role === "user" ? "#fff" : "text.primary",
  });

  if (!open) {
    return (
      <Fab color="primary" aria-label={t.open} onClick={() => setOpen(true)} sx={{ position: "fixed", right: 24, bottom: 24 }}>
        <MessageCircle />
      </Fab>
    );
  }

  return (
    <Paper
      role="dialog"
      aria-label={t.title}
      elevation={8}
      sx={{ position: "fixed", right: { xs: 8, sm: 24 }, bottom: { xs: 8, sm: 24 }, width: { xs: "calc(100vw - 16px)", sm: 360 }, height: 480, maxHeight: "80vh", display: "flex", flexDirection: "column", zIndex: 1300, border: "1px solid #eaeaea", borderRadius: 3 }}
    >
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: 2, py: 1, borderBottom: "1px solid #eaeaea" }}>
        <Typography sx={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700 }}>{t.title}</Typography>
        <IconButton aria-label={t.close} onClick={() => setOpen(false)}><X size={20} /></IconButton>
      </Box>

      <Box aria-live="polite" sx={{ flex: 1, overflowY: "auto", p: 2, display: "flex", flexDirection: "column", gap: 1 }}>
        <Box sx={bubble("assistant")}>{t.greeting}</Box>
        {messages.map((m, i) => (
          <Box key={i} sx={bubble(m.role)}>{m.content}</Box>
        ))}
        {loading && <Box sx={bubble("assistant")}>…</Box>}
        {error && <Typography variant="body2" color="error">{t[error]}</Typography>}
        <div ref={endRef} />
      </Box>

      <Box component="form" onSubmit={send} sx={{ display: "flex", gap: 1, px: 2, pt: 1 }}>
        <TextField size="small" fullWidth autoFocus value={input} onChange={(e) => setInput(e.target.value)} placeholder={t.placeholder} slotProps={{ htmlInput: { maxLength: 500, "aria-label": t.placeholder } }} />
        <IconButton type="submit" color="primary" aria-label={t.send} disabled={loading || !input.trim()}><Send size={20} /></IconButton>
      </Box>
      <Typography sx={{ px: 2, py: 1, fontSize: "0.7rem", color: "#999" }}>{t.disclaimer}</Typography>
    </Paper>
  );
}
