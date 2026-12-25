import { useRef, useState } from "react";
import axios from "axios";
import type { Copy } from "./content";

export const API_URL: string = import.meta.env.VITE_API_URL || "http://localhost:5000";

export interface Answer { question: string; text: string }

// Some networks and ad blockers cut off calls to *.vercel.app. The second try therefore goes
// through this site's own address, which vercel.json forwards to the backend.
const RETRY_URL = import.meta.env.PROD ? "" : API_URL;

async function request(messages: { role: string; content: string }[]) {
  const send = (base: string) => axios.post<{ reply: string }>(`${base}/api/chat`, { messages }, { timeout: 45000 });
  try {
    return await send(API_URL);
  } catch (err) {
    const status = axios.isAxiosError(err) ? err.response?.status : undefined;
    if (status && status < 500) throw err;
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return send(RETRY_URL);
  }
}

export function useChat(t: Copy) {
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const history = useRef<{ role: "user" | "assistant"; content: string }[]>([]);
  const busy = useRef(false);

  const ask = async (raw: string) => {
    const question = raw.trim();
    if (!question || busy.current) return;
    busy.current = true;
    setLoading(true);
    setError(null);
    setAnswer(null);
    const messages = [...history.current, { role: "user" as const, content: question }].slice(-6);
    try {
      const { data } = await request(messages);
      history.current = [...messages, { role: "assistant", content: data.reply }];
      setAnswer({ question, text: data.reply });
    } catch (err) {
      console.error("Chat request failed", err);
      const limited = axios.isAxiosError(err) && err.response?.status === 429;
      setError(limited ? t.chat.rateLimit : t.chat.error);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  };

  return { ask, answer, loading, error };
}
