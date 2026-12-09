import { Header } from "./Header";
import { Footer } from "./Footer";
import { StickyMobileCTA } from "./StickyMobileCTA";
import { Chatbot } from "../chatbot/Chatbot";
import { SocialShareBar } from "./SocialShareBar";
import { useLocation } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { PreschoolV15 } from "@/components/preschool/PreschoolV15";
import { PreschoolInstallV9 } from "@/components/preschool/PreschoolInstallV9";
import {
  excludeThisBrowserFromAnalytics,
  includeThisBrowserInAnalytics,
  trackEvent,
} from "@/lib/pisipoukApi";

export function SiteLayout({ children }: { children: ReactNode }) {
  const loc = useLocation();
  const isPreschoolKidWorld = loc.pathname === "/virtual-preschool";

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const analyticsMode = params.get("analytics");

    if (analyticsMode === "off") {
      void excludeThisBrowserFromAnalytics();
      return;
    }

    if (analyticsMode === "on") {
      includeThisBrowserInAnalytics();
    }

    trackEvent("page_view", { title: document.title });
  }, [loc.pathname, loc.search]);

  if (isPreschoolKidWorld) {
    return <><PreschoolV15 /><PreschoolInstallV9 /></>;
  }

  const festive = Date.now() >= Date.UTC(2026, 11, 1) && Date.now() < Date.UTC(2027, 0, 8);
  const showWorkshop = (festive && loc.pathname === "/") || loc.pathname.startsWith("/seasonal-packs");
  return (
    <div className={`flex min-h-screen flex-col ${festive ? "pisipouk-festive" : ""}`}>
      {festive && <style>{`
        .pisipouk-festive .hero-field { background: radial-gradient(circle at 8% 15%, #fae8b8 0 5rem, transparent 5.1rem), radial-gradient(circle at 95% 10%, #f6d5d9 0 8rem, transparent 8.1rem), linear-gradient(135deg,#fffaf0,#eff8ef 60%,#e0efe6); }
        .pisipouk-festive > header { border-bottom: 2px solid #d5ad5c; }
        .pisipouk-festive .holiday-garland { display:flex; justify-content:space-around; gap:4px; background:#174c40; height:15px; overflow:hidden; }
        .pisipouk-festive .holiday-garland span { height:10px; width:8px; border-radius:0 0 50% 50%; flex-shrink:0; box-shadow:0 0 8px currentColor; }
      `}</style>}
      <Header />
      {festive && <div className="holiday-garland" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <span key={i} style={{ backgroundColor: ["#ffd67d", "#f18c96", "#b3e1bd", "#b9e5ff"][i % 4], color: ["#ffd67d", "#f18c96", "#b3e1bd", "#b9e5ff"][i % 4] }} />)}</div>}
      {festive && <aside className="bg-[#174c40] px-4 py-3 text-center text-sm font-bold text-white" aria-label="Γιορτινές δραστηριότητες">
        <a href="/christmas-workshop" className="inline-flex flex-wrap items-center justify-center gap-2 underline-offset-4 hover:underline">
          <span aria-hidden="true">🎄 ✨</span><span>Χριστούγεννα στον Πισιπούκ · 10 παιχνίδια για όλη την οικογένεια</span><span aria-hidden="true">→</span>
        </a>
      </aside>}
      <main className="flex-1 pb-24 md:pb-0">
        {showWorkshop && <section className="mx-auto my-6 max-w-7xl px-4 lg:px-8" aria-label="Χριστουγεννιάτικο εργαστήρι">
          <div className="relative overflow-hidden rounded-[2rem] border border-[#d6b46d] bg-[#fff9ed] p-6 text-[#174c40] sm:p-9">
            <div className="pointer-events-none absolute -right-10 -top-14 h-52 w-52 rounded-full bg-[#dceee0]" aria-hidden="true" />
            <div className="relative grid items-center gap-5 md:grid-cols-[1fr_auto]">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-[#9b2940]">Ο ΠΙΣΙΠΟΥΚ · ΓΙΟΡΤΕΣ 2026–2027</p>
                <h2 className="mt-2 text-3xl font-black sm:text-4xl">Το μαγικό εργαστήρι των γιορτών</h2>
                <p className="mt-2 max-w-2xl leading-relaxed">10 εκτυπώσιμα εκπαιδευτικά παιχνίδια, ζωγραφιές και κατασκευές για παιδιά 2,5–6 ετών. Μικρές ανακαλύψεις, μεγάλα χαμόγελα!</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a className="rounded-full bg-[#9b2940] px-5 py-3 font-bold text-white hover:bg-[#7b2033]" href="/christmas-workshop">Παίζω &amp; μαθαίνω · 10 παιχνίδια</a>
                  <a className="rounded-full border-2 border-[#174c40] bg-white px-5 py-3 font-bold hover:bg-[#edf5eb]" href="/seasonal-packs/christmas">Ζωγραφιές &amp; κατασκευές</a>
                </div>
              </div>
              <svg className="mx-auto h-36 w-44 md:h-44 md:w-52" viewBox="0 0 210 160" aria-hidden="true"><circle cx="105" cy="82" r="72" fill="#e1eee0"/><path d="M105 20 73 60h14L55 99h20l-36 35h132l-36-35h20l-32-39h14Z" fill="#28785a" stroke="#174c40" strokeWidth="3" strokeLinejoin="round"/><rect x="95" y="133" width="20" height="22" rx="4" fill="#b68256"/><path d="m105 0 5 10 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2Z" fill="#e9b64e" stroke="#a97025" strokeWidth="2"/><circle cx="84" cy="81" r="7" fill="#f3a5a9"/><circle cx="124" cy="105" r="7" fill="#ffdb7b"/><circle cx="78" cy="120" r="6" fill="#f6e8d1"/><circle cx="122" cy="61" r="6" fill="#e97584"/><rect x="146" y="118" width="46" height="35" rx="5" fill="#be4054"/><path d="M166 118v35" stroke="#ffd67d" strokeWidth="8"/><path d="M169 119q-25-24-20-5 3 8 20 5 25-24 20-5-3 8-20 5" fill="#ffd67d"/></svg>
            </div>
          </div>
        </section>}
        {children}
      </main>
      <SocialShareBar />
      <Footer />
      <StickyMobileCTA />
      <Chatbot />
    </div>
  );
}
