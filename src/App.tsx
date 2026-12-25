import { useState, useEffect, lazy, Suspense } from "react";
import axios from "axios";
import { AnimatePresence } from "framer-motion";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";
import "./App.css";
import { content, type Lang } from "./content";
import { API_URL } from "./useChat";
import HomePage from "./pages/HomePage";
import NotesPage from "./pages/NotesPage";

// three.js is large, so the 3D world is only downloaded when visited.
const WorldPage = lazy(() => import("./pages/WorldPage"));

const editorialTheme = createTheme({
  typography: {
    fontFamily: '"Manrope", sans-serif',
    h1: { fontFamily: '"Fraunces", serif', fontWeight: 700 }, 
    h2: { fontFamily: '"Fraunces", serif', fontWeight: 600 },
    h3: { fontFamily: '"Fraunces", serif', fontWeight: 600 },
    h4: { fontFamily: '"Fraunces", serif', fontWeight: 600 },
    overline: { letterSpacing: '0.2em', fontWeight: 600, color: '#8a5a3b' } 
  },
  palette: {
    background: { default: '#f4ece0', paper: '#fffaf2' },
    primary: { main: '#6e1b2d' }, 
    text: { primary: '#2a1712', secondary: '#6b4c3b' }
  },
});

interface Note {
  _id: string;
  question: string;
  description: string;
  category: string;
  color: string;
}
function savedLang(): Lang {
  try {
    return localStorage.getItem("lang") === "tr" ? "tr" : "en";
  } catch {
    return "en";
  }
}

function AnimatedRoutes({ notes, lang, onToggleLang }: { notes: Note[]; lang: Lang; onToggleLang: () => void }) {
  const location = useLocation();
  const t = content[lang];
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<HomePage t={t} noteCount={notes.length} onToggleLang={onToggleLang} />} />
        <Route path="/notes" element={<NotesPage notes={notes} t={t} />} />
        <Route path="/dunya" element={<Suspense fallback={null}><WorldPage t={t} lang={lang} /></Suspense>} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  const [lang, setLang] = useState<Lang>(savedLang);
  const [notes, setNotes] = useState<Note[]>([]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem("lang", lang);
    } catch { /* storage may be blocked */ }
  }, [lang]);

  useEffect(() => {
    axios.get(`${API_URL}/api/notes`)
      .then(res => setNotes(res.data))
      .catch(err => {
        console.error("API Error:", err);
      });
  }, []);

  return (
    <ThemeProvider theme={editorialTheme}>
      <CssBaseline />
      <BrowserRouter>
        <AnimatedRoutes notes={notes} lang={lang} onToggleLang={() => setLang(lang === "en" ? "tr" : "en")} />
      </BrowserRouter>
    </ThemeProvider>
  );
}
