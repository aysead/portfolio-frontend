export type Lang = "en" | "tr";

export const links = {
  linkedin: "https://www.linkedin.com/in/ayse-asena/",
  github: "https://github.com/aysead",
  medium: "https://medium.com/@ayseadagci",
};

interface Question { q: string; a: string }

export interface Copy {
  name: string; role: string;
  nav: { notes: string; articles: string; timeline: string; contact: string; switchTo: string };
  headline: string;
  questions: Question[];
  chat: {
    placeholder: string; send: string; idle: string; thinking: string;
    canned: string; error: string; rateLimit: string; disclaimer: string;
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
      { q: "Ayşe şu an ne yapıyor?", a: "2022’den beri ASELSAN’da web, mobil ve gerçek zamanlı backend geliştiriyor; bir yandan da Hacettepe’de Yapay Zekâ yüksek lisansı yapıyor." },
      { q: "Yapay zekâ alanında neler biliyor?", a: "LLM entegrasyonu, RAG, AI ajanları, anomali tespiti ve Edge AI üzerine akademik ve uygulamalı deneyimi var." },
      { q: "Kişisel projeleri neler?", a: "LumiaApp, Maç Kaçta ve şu an kullandığınız bu asistan." },
      { q: "Tasarımla arası nasıl?", a: "Geliştirdiği mobil uygulamalardan birinin UI/UX tasarımı iF Design Award kazandı." },
    ],
    chat: {
      placeholder: "Sorunuzu yazın", send: "Sor",
      idle: "Bir soru seçin ya da kendiniz yazın.",
      thinking: "Düşünüyorum…",
      canned: "Asistana şu an ulaşılamıyor, bu hazır bir cevap.",
      error: "Şu an cevap veremiyorum. Lütfen biraz sonra tekrar deneyin.",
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
      { q: "What is Ayse doing now?", a: "Building web, mobile and real-time backend software at ASELSAN since 2022, while studying for a master's degree in AI at Hacettepe University." },
      { q: "What is Ayse's AI experience?", a: "Academic and hands-on work with LLM integration, RAG, AI agents, anomaly detection and Edge AI." },
      { q: "Any personal projects?", a: "LumiaApp, Maç Kaçta and the assistant you are using right now." },
      { q: "Is Ayse good at design?", a: "One of the mobile apps Ayse built won an iF Design Award for its UI/UX design." },
    ],
    chat: {
      placeholder: "Type your question", send: "Ask",
      idle: "Pick a question or write your own.",
      thinking: "Thinking…",
      canned: "The assistant can't be reached right now, so this is a prepared answer.",
      error: "I can't answer right now. Please try again in a moment.",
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
