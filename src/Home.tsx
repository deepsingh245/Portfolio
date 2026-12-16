import PortfolioChatbot from "@/components/chat/PortfolioChatbot";
import { MotionConfig } from "motion/react";
import { Meteors } from "./components/magicui/meteors";
import { ParticleText } from "./components/ParticleText";
import { useScrollReveal } from "./hooks/useScrollReveal";
import About from "./segments/About";
import Contact from "./segments/Contact";
import Header from "./segments/Header";
import Experience from "./segments/Experience";
import Achievements from "./segments/Achievements";
import Projects from "./segments/Projects";
import DockLayout from "./shared/Dock";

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
            <ParticleText text="Singh.Dev" />
            <div className="studio-footer-content relative z-10">
              <Contact />
            </div>
          </div>
        </main>
        <PortfolioChatbot />
        <DockLayout />
      </div>
    </MotionConfig>
  );
};

export default Home;
