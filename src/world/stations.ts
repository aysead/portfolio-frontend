import { links, type Lang } from "../content";

export type StationId = "home" | "work" | "school" | "match" | "lumia" | "assistant" | "contact";

export interface Station {
  id: StationId;
  x: number;
  z: number;
  radius: number;
  sign: Record<Lang, string>;
  title: Record<Lang, string>;
  body: Record<Lang, string[]>;
  links?: { label: string; href: string }[];
}

export const stations: Station[] = [
  { id: "home", x: 0, z: 3, radius: 2.4, sign: { tr: "", en: "" },
    title: { tr: "Hoş geldiniz", en: "Welcome" },
    body: { tr: ["Ben Ayşe’nin Ankara kedisiyim. Durakları gezin, önünüze çıkanı devirmek serbest.", "Dünyada beş sürpriz saklı."],
      en: ["I'm Ayse's Ankara cat. Visit the stops, and feel free to knock things over.", "Five surprises are hidden in this world."] } },
  { id: "work", x: -12, z: -5, radius: 2.6, sign: { tr: "ASELSAN", en: "ASELSAN" },
    title: { tr: "ASELSAN · 2022’den beri", en: "ASELSAN · since 2022" },
    body: { tr: ["Yazılım geliştirici. React panelleri, Kotlin ve React Native mobil uygulamalar, Python ve Java ile gerçek zamanlı backend.", "Bir mobil uygulamanın UI/UX tasarımı iF Design Award kazandı."],
      en: ["Software developer. React dashboards, Kotlin and React Native mobile apps, real-time backends in Python and Java.", "One mobile app's UI/UX design won an iF Design Award."] } },
  { id: "school", x: 12, z: -5, radius: 2.6, sign: { tr: "Okul", en: "School" },
    title: { tr: "Hacettepe ve Gazi", en: "Hacettepe and Gazi" },
    body: { tr: ["Hacettepe: Yapay Zekâ yüksek lisansı (2026 – 2028).", "Gazi: Bilgisayar Mühendisliği (2017 – 2022), 3.47/4.00."],
      en: ["Hacettepe: MSc in Artificial Intelligence (2026 – 2028).", "Gazi: Computer Engineering (2017 – 2022), 3.47/4.00."] } },
  { id: "match", x: 11, z: 9, radius: 2.4, sign: { tr: "Maç Kaçta", en: "Maç Kaçta" },
    title: { tr: "Maç Kaçta", en: "Maç Kaçta" },
    body: { tr: ["Canlı maç programı ve yayıncı kanal bilgisi. React Native, Expo, SportMonks API, Appwrite.", "Topu kaleye sokmayı deneyin."],
      en: ["Live football schedules and broadcaster listings. React Native, Expo, SportMonks API, Appwrite.", "Try putting the ball in the goal."] } },
  { id: "lumia", x: -11, z: 9, radius: 2.4, sign: { tr: "LumiaApp", en: "LumiaApp" },
    title: { tr: "LumiaApp", en: "LumiaApp" },
    body: { tr: ["Günlük motivasyon sözleri sunan bir mobil uygulama. React Native, Firebase, Figma."],
      en: ["A mobile app with daily motivational quotes. React Native, Firebase, Figma."] } },
  { id: "assistant", x: 0, z: -13, radius: 3, sign: { tr: "Bana sorun", en: "Ask me" },
    title: { tr: "Yapay zekâ asistanı", en: "AI assistant" },
    body: { tr: ["Ayşe hakkında merak ettiğinizi sorun."], en: ["Ask anything about Ayse."] } },
  { id: "contact", x: 0, z: 15, radius: 2.4, sign: { tr: "İletişim", en: "Contact" },
    title: { tr: "Posta kutusu", en: "Mailbox" },
    body: { tr: ["Bana yazın ya da çalışmalarıma göz atın."], en: ["Write to me, or have a look at my work."] },
    links: [{ label: "LinkedIn", href: links.linkedin }, { label: "GitHub", href: links.github }, { label: "Medium", href: links.medium }] },
];

export const secretNames: Record<Lang, Record<string, string>> = {
  tr: { fish: "Altın balığı buldunuz", yarn: "Yumağı kilime getirdiniz", goal: "Gol!", desk: "Masaya çıktınız (tam bir kedi)", robot: "Robotla kedice konuştunuz" },
  en: { fish: "You found the golden fish", yarn: "You brought the yarn to the rug", goal: "Goal!", desk: "You climbed the desk (very cat)", robot: "You spoke cat to the robot" },
};
