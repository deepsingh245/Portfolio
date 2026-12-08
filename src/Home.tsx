import { AnimatedThemeToggler } from "@/components/magicui/animated-theme-toggler";
import PortfolioChatbot from "@/components/chat/PortfolioChatbot";
import { Meteors } from "./components/magicui/meteors";
import { ParticleText } from "./components/ParticleText";
import About from "./segments/About";
import Contact from "./segments/Contact";
import Header from "./segments/Header";
import Experience from "./segments/Experience";
import Achievements from "./segments/Achievements";
import Projects from "./segments/Projects";
import Skills from "./segments/Skills";
import DockLayout from "./shared/Dock";

const Home = () => {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <Meteors className="-z-10" />
      {/* <AnimatedThemeToggler className="fixed top-0 right-0 m-4 z-50" /> */}
      <div className="mx-auto min-h-full border-x-2 md:w-[80rem]">
        <Header />
        <About />
        <Skills />
        <Experience />
        <Achievements />
        <Projects />
      </div>
      <div className="relative isolate w-full overflow-hidden pb-16 md:pb-20">
        <div
          className="pointer-events-none absolute left-1/2 top-0 z-20 h-80 w-full -translate-x-1/2 md:w-[80rem]"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, var(--border), transparent), linear-gradient(to bottom, var(--border), transparent)",
            backgroundPosition: "left top, right top",
            backgroundRepeat: "no-repeat",
            backgroundSize: "2px 100%, 2px 100%",
          }}
        />
        <ParticleText text="Singh.Dev" />
        <div className="relative z-10 mx-auto w-full md:max-w-[80rem]">
          <Contact />
        </div>
      </div>
      <PortfolioChatbot />
      <DockLayout />
    </div>
  );
};

export default Home;
