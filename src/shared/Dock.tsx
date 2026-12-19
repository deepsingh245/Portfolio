import { BriefcaseBusiness, FileDown, FolderKanban, HomeIcon, MailIcon, Search } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import GitHubIcon from "@/assets/icons/GithubIcon";
import LinkedInIcon from "@/assets/icons/LinkedInIcon";
import XIcon from "@/assets/icons/XIcon";
import { Dock, DockIcon } from "@/components/magicui/dock";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { portfolioKnowledge } from "@/data/profile";
import { prepareHoverSound } from "@/lib/audio";
import { cn } from "@/lib/utils";

const CommandPalette = lazy(() =>
  import("@/components/CommandPalette").then((m) => ({ default: m.CommandPalette }))
);

const isEditingField = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || Boolean(target.closest("input, textarea, select, [role='textbox']")));

const navItems = [
  { href: "#top", id: "top", icon: HomeIcon, label: "Home", mobile: true },
  { href: "#experience", id: "experience", icon: BriefcaseBusiness, label: "Experience", mobile: false },
  { href: "#projects", id: "projects", icon: FolderKanban, label: "Projects", mobile: true },
  { href: "#contact", id: "contact", icon: MailIcon, label: "Contact", mobile: true },
] as const;

const socialIconMap = {
  github: GitHubIcon,
  linkedin: LinkedInIcon,
  x: XIcon,
  email: MailIcon,
  resume: FileDown,
} as const;

const trackedSections = ["top", "about", "experience", "projects", "achievements", "contact"];

const DockLayout = () => {
  const [activeSection, setActiveSection] = useState("top");
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" && !isEditingField(event.target)) {
        event.preventDefault();
        setPaletteOpen(true);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    prepareHoverSound();
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -65% 0px" }
    );
    trackedSections.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  const activeNav =
    activeSection === "achievements" ? "projects" :
    activeSection === "about" ? "top" :
    activeSection;

  const dockLinkClass = (active: boolean) => cn(
    buttonVariants({ variant: "ghost", size: "icon" }),
    "size-full rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    active && "bg-secondary text-foreground"
  );

  return (
    <>
      <nav aria-label="Portfolio dock" className="fixed bottom-[calc(env(safe-area-inset-bottom)+1rem)] left-0 right-0 z-50 flex justify-center px-2">
        <TooltipProvider>
          <Dock direction="middle" iconMagnification={60} iconDistance={100}>
            {navItems.map((item) => (
              <DockIcon key={item.id} className={item.mobile ? undefined : "hidden sm:flex"}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <a href={item.href} aria-label={item.label} aria-current={activeNav === item.id ? "location" : undefined} onClick={() => setActiveSection(item.id)} className={dockLinkClass(activeNav === item.id)}>
                      <item.icon className="size-1/2" aria-hidden="true" />
                    </a>
                  </TooltipTrigger>
                  <TooltipContent>{item.label}</TooltipContent>
                </Tooltip>
              </DockIcon>
            ))}
            <DockIcon>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button type="button" aria-label="Search portfolio" onClick={() => setPaletteOpen(true)} className={dockLinkClass(false)}>
                    <Search className="size-1/2" aria-hidden="true" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Search (Ctrl/⌘ K)</TooltipContent>
              </Tooltip>
            </DockIcon>

            <Separator orientation="vertical" className="h-full" />

            {portfolioKnowledge.identity.links.map((social) => {
              const Icon = socialIconMap[social.kind];
              const showOnMobile = social.kind === "github" || social.kind === "resume";
              return (
                <DockIcon key={social.label} className={showOnMobile ? undefined : "hidden sm:flex"}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <a
                        href={social.url}
                        aria-label={social.label}
                        target={social.kind === "email" || social.kind === "resume" ? undefined : "_blank"}
                        rel={social.kind === "email" || social.kind === "resume" ? undefined : "noopener noreferrer"}
                        download={social.download ? "Simrandeep_Singh_Resume.pdf" : undefined}
                        className={dockLinkClass(false)}
                      >
                        <Icon className="size-1/2" aria-hidden="true" />
                      </a>
                    </TooltipTrigger>
                    <TooltipContent>{social.label}</TooltipContent>
                  </Tooltip>
                </DockIcon>
              );
            })}
          </Dock>
        </TooltipProvider>
      </nav>
      {paletteOpen && (
        <Suspense fallback={null}>
          <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />
        </Suspense>
      )}
    </>
  );
};

export default DockLayout;
