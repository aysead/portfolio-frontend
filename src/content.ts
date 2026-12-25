export type Lang = "en" | "tr";

export type CardId =
  | "about" | "work" | "education" | "assistant" | "lumia"
  | "match" | "ai" | "backend" | "frontend" | "contact";

export interface Card { id: CardId; tag: string; title: string; body: string }

export const links = {
  linkedin: "https://www.linkedin.com/in/ayse-asena/",
  github: "https://github.com/aysead",
  medium: "https://medium.com/@ayseadagci",
};

/** Maps a "## heading" of the backend's knowledge file to the card that shows it. */
export function cardForSection(title: string): CardId | null {
  const rules: [RegExp, CardId][] = [
    [/^Genel/, "about"], [/^Deneyim/, "work"], [/^Eğitim/, "education"], [/asistan/i, "assistant"],
    [/LumiaApp/, "lumia"], [/Maç Kaçta/, "match"], [/^Proje listesi/, "assistant"],
    [/Yapay zekâ/, "ai"], [/Backend/, "backend"], [/Frontend/, "frontend"], [/^İletişim/, "contact"],
  ];
  return rules.find(([pattern]) => pattern.test(title))?.[1] ?? null;
}

interface Question { q: string; a: string; sources: CardId[] }

export interface Copy {
  name: string; role: string;
  nav: { notes: string; articles: string; timeline: string; contact: string; switchTo: string };
  headline: [string, string];
  lede: string;
  questions: Question[];
  chat: {
    placeholder: string; send: string; idle: string; thinking: string; used: string; source: string;
    canned: string; error: string; rateLimit: string; disclaimer: string;
  };
  cardsTitle: string;
  cards: Card[];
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
    headline: ["Merak ettiğinizi sorun.", "Cevabı kaynağıyla görün."],
    lede: "Ben Ayşe, yazılım geliştiriciyim. Bu sayfadaki asistan yalnızca aşağıdaki bilgi kartlarına dayanarak cevap verir ve hangilerinden yararlandığını gösterir.",
    questions: [
      { q: "Ayşe şu an ne yapıyor?", a: "2022’den beri ASELSAN’da web, mobil ve gerçek zamanlı backend geliştiriyor; bir yandan da Hacettepe’de Yapay Zekâ yüksek lisansı yapıyor.", sources: ["work", "education"] },
      { q: "Yapay zekâ alanında neler biliyor?", a: "LLM entegrasyonu, RAG, AI ajanları, anomali tespiti ve Edge AI üzerine akademik ve uygulamalı deneyimi var.", sources: ["ai", "education", "assistant"] },
      { q: "Kişisel projeleri neler?", a: "LumiaApp, Maç Kaçta ve şu an kullandığınız bu asistan.", sources: ["lumia", "match", "assistant"] },
      { q: "Tasarımla arası nasıl?", a: "Geliştirdiği mobil uygulamalardan birinin UI/UX tasarımı iF Design Award kazandı.", sources: ["work", "lumia"] },
    ],
    chat: {
      placeholder: "Sorunuzu yazın", send: "Sor",
      idle: "Bir soru seçin ya da kendiniz yazın. Cevap burada, yararlanılan kartlar aşağıda işaretlenecek.",
      thinking: "Kartlara bakıyorum…", used: "Yararlanılan kart sayısı", source: "kaynak",
      canned: "Asistana şu an ulaşılamıyor, bu hazır bir cevap.",
      error: "Şu an cevap veremiyorum. Lütfen biraz sonra tekrar deneyin.",
      rateLimit: "Kısa sürede çok soru geldi. Birkaç dakika bekleyip tekrar deneyin.",
      disclaimer: "Yapay zekâ cevapları hatalı olabilir. Mesajlar EVREN yapay zekâ platformunda işlenir; kişisel bilgi yazmayın.",
    },
    cardsTitle: "Bilgi kartları",
    cards: [
      { id: "about", tag: "Hakkımda", title: "Kısaca ben", body: "Ankara’da yaşıyorum. Savunma sanayii ve telekomünikasyonda 4 yılı aşkın yazılım deneyimim var." },
      { id: "work", tag: "Deneyim", title: "ASELSAN, 2022’den beri", body: "Web panelleri, mobil uygulamalar ve gerçek zamanlı backend servisleri. Bir uygulamanın UI/UX tasarımı iF Design Award kazandı." },
      { id: "education", tag: "Eğitim", title: "Hacettepe ve Gazi", body: "Yapay Zekâ yüksek lisansı (2026 – 2028). Bilgisayar Mühendisliği lisansı (2017 – 2022)." },
      { id: "assistant", tag: "Proje", title: "Bu sitenin asistanı", body: "React, Express ve anlamsal arama ile kurulu bir RAG sistemi. Yalnızca bu kartlardaki bilgiyle cevap verir." },
      { id: "lumia", tag: "Proje", title: "LumiaApp", body: "Günlük motivasyon sözleri sunan bir mobil uygulama. React Native, Firebase, Figma." },
      { id: "match", tag: "Proje", title: "Maç Kaçta", body: "Canlı maç programı ve yayıncı kanal bilgisi. React Native, Expo, Appwrite." },
      { id: "ai", tag: "Yetenek", title: "Yapay zekâ", body: "RAG, AI ajanları, MCP, Edge AI, anomali tespiti, doğal dil işleme." },
      { id: "backend", tag: "Yetenek", title: "Backend ve veri", body: "Python, Java, Spring Boot, Node.js, Kafka, RabbitMQ, PostgreSQL." },
      { id: "frontend", tag: "Yetenek", title: "Arayüz ve mobil", body: "React, TypeScript, Vue.js, React Native, Jetpack Compose." },
      { id: "contact", tag: "İletişim", title: "Bana ulaşın", body: "LinkedIn üzerinden yazabilir, GitHub ve Medium’da çalışmalarımı inceleyebilirsiniz." },
    ],
    cat: { title: "Bir de oynayarak gezin", hint: "Kediye tıklayın" },
    timelineTitle: "Yolculuk",
    timeline: [
      { year: "2017", text: "Gazi Üniversitesi, Bilgisayar Mühendisliği" },
      { year: "2022", text: "ASELSAN, Yazılım Geliştirici" },
      { year: "2025", text: "LumiaApp ve Maç Kaçta" },
      { year: "2026", text: "Hacettepe, Yapay Zekâ yüksek lisansı" },
    ],
    closing: "Aradığınız cevap kartlarda yoksa bana yazın",
    notesPage: { kicker: "Bilgi birikimi", back: "Ana sayfaya dön", all: "Tümü", empty: "Bu kategoride henüz not yok.", flip: "Cevabı gör", answer: "Açıklama" },
  },
  en: {
    name: "Ayse Asena Dagci",
    role: "Software Developer · Ankara",
    nav: { notes: "Notes", articles: "Articles", timeline: "Timeline", contact: "Contact", switchTo: "Türkçe" },
    headline: ["Ask me anything.", "See where each answer comes from."],
    lede: "I'm Ayse, a software developer. The assistant on this page answers only from the cards below, and shows you which ones it used.",
    questions: [
      { q: "What is Ayse doing now?", a: "Building web, mobile and real-time backend software at ASELSAN since 2022, while studying for a master's degree in AI at Hacettepe University.", sources: ["work", "education"] },
      { q: "What is Ayse's AI experience?", a: "Academic and hands-on work with LLM integration, RAG, AI agents, anomaly detection and Edge AI.", sources: ["ai", "education", "assistant"] },
      { q: "Any personal projects?", a: "LumiaApp, Maç Kaçta and the assistant you are using right now.", sources: ["lumia", "match", "assistant"] },
      { q: "Is Ayse good at design?", a: "One of the mobile apps Ayse built won an iF Design Award for its UI/UX design.", sources: ["work", "lumia"] },
    ],
    chat: {
      placeholder: "Type your question", send: "Ask",
      idle: "Pick a question or write your own. The answer appears here, and the cards it used light up below.",
      thinking: "Reading the cards…", used: "Cards used", source: "source",
      canned: "The assistant can't be reached right now, so this is a prepared answer.",
      error: "I can't answer right now. Please try again in a moment.",
      rateLimit: "Too many questions in a short time. Please wait a few minutes.",
      disclaimer: "AI answers may be wrong. Messages are processed by the EVREN AI platform; please don't share personal data.",
    },
    cardsTitle: "Knowledge cards",
    cards: [
      { id: "about", tag: "About", title: "In short", body: "Based in Ankara, with more than four years of software experience in defence and telecommunications." },
      { id: "work", tag: "Experience", title: "ASELSAN, since 2022", body: "Web dashboards, mobile apps and real-time backend services. One app's UI/UX design won an iF Design Award." },
      { id: "education", tag: "Education", title: "Hacettepe and Gazi", body: "MSc in Artificial Intelligence (2026 – 2028). BSc in Computer Engineering (2017 – 2022)." },
      { id: "assistant", tag: "Project", title: "This site's assistant", body: "A RAG system built with React, Express and semantic search. It answers only from these cards." },
      { id: "lumia", tag: "Project", title: "LumiaApp", body: "A mobile app with daily motivational quotes. React Native, Firebase, Figma." },
      { id: "match", tag: "Project", title: "Maç Kaçta", body: "Live football schedules and broadcaster listings. React Native, Expo, Appwrite." },
      { id: "ai", tag: "Skills", title: "Artificial intelligence", body: "RAG, AI agents, MCP, Edge AI, anomaly detection, natural language processing." },
      { id: "backend", tag: "Skills", title: "Backend and data", body: "Python, Java, Spring Boot, Node.js, Kafka, RabbitMQ, PostgreSQL." },
      { id: "frontend", tag: "Skills", title: "Frontend and mobile", body: "React, TypeScript, Vue.js, React Native, Jetpack Compose." },
      { id: "contact", tag: "Contact", title: "Say hello", body: "Write on LinkedIn, or browse the work on GitHub and Medium." },
    ],
    cat: { title: "Or explore it as a game", hint: "Click the cat" },
    timelineTitle: "Timeline",
    timeline: [
      { year: "2017", text: "Gazi University, Computer Engineering" },
      { year: "2022", text: "ASELSAN, Software Developer" },
      { year: "2025", text: "LumiaApp and Maç Kaçta" },
      { year: "2026", text: "Hacettepe University, MSc in AI" },
    ],
    closing: "Not on the cards? Write to me",
    notesPage: { kicker: "Knowledge base", back: "Back to home", all: "All", empty: "No notes in this category yet.", flip: "Show answer", answer: "Explanation" },
  },
};
