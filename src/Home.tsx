import { lazy, Suspense, useState } from "react";
import { MotionConfig } from "motion/react";
import { MessageCircleMore } from "lucide-react";
import { Button } from "./components/ui/button";
import { Meteors } from "./components/magicui/meteors";
import { useScrollReveal } from "./hooks/useScrollReveal";
import About from "./segments/About";
import Contact from "./segments/Contact";
import Header from "./segments/Header";
import Experience from "./segments/Experience";
import Achievements from "./segments/Achievements";
import Projects from "./segments/Projects";
import DockLayout from "./shared/Dock";

const ParticleText = lazy(() =>
  import("./components/ParticleText").then((m) => ({ default: m.ParticleText }))
);
const PortfolioChatbot = lazy(() => import("@/components/chat/PortfolioChatbot"));

const ChatbotLauncher = () => {
  const [mounted, setMounted] = useState(false);

  if (mounted) {
    return (
      <Suspense fallback={null}>
        <PortfolioChatbot defaultOpen />
      </Suspense>
    );
  }

  return (
    <div className="fixed bottom-[calc(env(safe-area-inset-bottom)+6rem)] right-4 lg:bottom-6 lg:right-6 z-[60]">
      <Button
        type="button"
        aria-expanded={false}
        aria-controls="portfolio-chat-panel"
        onMouseEnter={() => { void import("@/components/chat/PortfolioChatbot"); }}
        onFocus={() => { void import("@/components/chat/PortfolioChatbot"); }}
        onClick={() => setMounted(true)}
        className="h-14 rounded-full px-5 shadow-2xl border backdrop-blur-md border-primary/20 bg-background/95 text-foreground hover:bg-background transition-[background-color,border-color,box-shadow] duration-[var(--studio-duration)]"
      >
        <span className="flex items-center gap-2" aria-hidden="true">
          <MessageCircleMore className="size-5" />
        </span>
        <span className="font-semibold">Ask about Me</span>
      </Button>
    </div>
  );
};

const Home = () => {
  useScrollReveal();

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-hidden">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-md focus:bg-background focus:px-4 focus:py-3 focus:text-foreground focus:outline-2 focus:outline-ring">
          Skip to content
        </a>
        <Meteors className="-z-10" />
        <main id="main-content" tabIndex={-1}>
          <div className="studio-shell min-h-full">
            <Header />
            <About />
            <Experience />
            <Projects />
            <Achievements />
          </div>
          <div className="relative isolate w-full overflow-hidden pb-16 md:pb-20">
            <div
              className="studio-boundary-fade pointer-events-none absolute left-1/2 top-0 z-20 h-80 -translate-x-1/2"
              style={{
                backgroundImage:
                  "linear-gradient(to bottom, var(--border), transparent), linear-gradient(to bottom, var(--border), transparent)",
                backgroundPosition: "left top, right top",
                backgroundRepeat: "no-repeat",
                backgroundSize: "2px 100%, 2px 100%",
              }}
            />
            <Suspense fallback={null}>
              <ParticleText text="Singh.Dev" />
            </Suspense>
            <div className="studio-footer-content relative z-10">
              <Contact />
            </div>
          </div>
        </main>
        <ChatbotLauncher />
        <DockLayout />
      </div>
    </MotionConfig>
  );
};

export default Home;
