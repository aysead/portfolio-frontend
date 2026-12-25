import { useRef, useState } from "react";
import axios from "axios";
import { cardForSection, type CardId, type Copy } from "./content";

export const API_URL: string = import.meta.env.VITE_API_URL || "http://localhost:5000";

export interface Answer { question: string; text: string; sources: CardId[]; note?: string }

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
      const { data } = await axios.post(`${API_URL}/api/chat`, { messages }, { timeout: 45000 });
      history.current = [...messages, { role: "assistant", content: data.reply }];
      const found: (CardId | null)[] = (data.sources ?? []).map(cardForSection);
      const sources = [...new Set(found.filter((id): id is CardId => id !== null))];
      setAnswer({ question, text: data.reply, sources });
    } catch (err) {
      const prepared = t.questions.find((item) => item.q === question);
      if (axios.isAxiosError(err) && err.response?.status === 429) setError(t.chat.rateLimit);
      else if (prepared) setAnswer({ question, text: prepared.a, sources: prepared.sources, note: t.chat.canned });
      else setError(t.chat.error);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  };

  return { ask, answer, loading, error };
}
