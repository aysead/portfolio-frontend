export type Lang = "en" | "tr";

export const links = {
  linkedin: "https://www.linkedin.com/in/ayse-asena/",
  github: "https://github.com/aysead",
  medium: "https://medium.com/@ayseadagci",
};

interface Question { q: string }

export interface Copy {
  name: string; role: string;
  nav: { notes: string; articles: string; timeline: string; contact: string; switchTo: string };
  headline: string;
  questions: Question[];
  chat: {
    placeholder: string; send: string; idle: string; thinking: string;
    error: string; rateLimit: string; disclaimer: string;
  };
  cat: { title: string; hint: string };
  timelineTitle: string;
  timeline: { year: string; text: string }[];
  closing: string;
  notesPage: { kicker: string; back: string; all: string; empty: string; flip: string; answer: string };
}

export const content: Record<Lang, Copy> = {
  tr: {
    name: "Ayşe Asena Dağcı",
    role: "Yazılım Geliştirici · Ankara",
    nav: { notes: "Notlar", articles: "Yazılar", timeline: "Yolculuk", contact: "İletişim", switchTo: "English" },
    headline: "Ayşe'yi merak mı ediyorsunuz? RAG destekli asistanına sorun.",
    questions: [
      { q: "Ayşe şu an ne yapıyor?" },
      { q: "Yapay zekâ alanında neler biliyor?" },
      { q: "Kişisel projeleri neler?" },
      { q: "Tasarımla arası nasıl?" },
    ],
    chat: {
      placeholder: "Sorunuzu yazın", send: "Sor",
      idle: "Bir soru seçin ya da kendiniz yazın.",
      thinking: "Düşünüyorum…",
      error: "Cevap alınamadı. Lütfen tekrar deneyin.",
      rateLimit: "Kısa sürede çok soru geldi. Birkaç dakika bekleyip tekrar deneyin.",
      disclaimer: "Yapay zekâ cevapları hatalı olabilir. Mesajlar EVREN yapay zekâ platformunda işlenir; kişisel bilgi yazmayın.",
    },
    cat: { title: "Bir de oynayarak gezin", hint: "Kediye tıklayın" },
    timelineTitle: "Yolculuk",
    timeline: [
      { year: "2017", text: "Gazi Üniversitesi, Bilgisayar Mühendisliği" },
      { year: "2022", text: "ASELSAN, Yazılım Geliştirici" },
      { year: "2025", text: "LumiaApp ve Maç Kaçta" },
      { year: "2026", text: "Hacettepe, Yapay Zekâ yüksek lisansı" },
    ],
    closing: "Aradığınız cevabı bulamadıysanız bana yazın",
    notesPage: { kicker: "Bilgi birikimi", back: "Ana sayfaya dön", all: "Tümü", empty: "Bu kategoride henüz not yok.", flip: "Cevabı gör", answer: "Açıklama" },
  },
  en: {
    name: "Ayse Asena Dagci",
    role: "Software Developer · Ankara",
    nav: { notes: "Notes", articles: "Articles", timeline: "Timeline", contact: "Contact", switchTo: "Türkçe" },
    headline: "Curious about Ayse? Ask the RAG-powered assistant.",
    questions: [
      { q: "What is Ayse doing now?" },
      { q: "What is Ayse's AI experience?" },
      { q: "Any personal projects?" },
      { q: "Is Ayse good at design?" },
    ],
    chat: {
      placeholder: "Type your question", send: "Ask",
      idle: "Pick a question or write your own.",
      thinking: "Thinking…",
      error: "Couldn't get an answer. Please try again.",
      rateLimit: "Too many questions in a short time. Please wait a few minutes.",
      disclaimer: "AI answers may be wrong. Messages are processed by the EVREN AI platform; please don't share personal data.",
    },
    cat: { title: "Or explore it as a game", hint: "Click the cat" },
    timelineTitle: "Timeline",
    timeline: [
      { year: "2017", text: "Gazi University, Computer Engineering" },
      { year: "2022", text: "ASELSAN, Software Developer" },
      { year: "2025", text: "LumiaApp and Maç Kaçta" },
      { year: "2026", text: "Hacettepe University, MSc in AI" },
    ],
    closing: "Didn't find your answer? Write to me",
    notesPage: { kicker: "Knowledge base", back: "Back to home", all: "All", empty: "No notes in this category yet.", flip: "Show answer", answer: "Explanation" },
  },
};
