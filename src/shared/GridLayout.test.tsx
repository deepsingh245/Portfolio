import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Globe } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Project } from "@/types/project";
import GridLayout from "./GridLayout";

const project: Project = {
  name: "Example project",
  category: "Web application",
  featured: true,
  description: "A concise card description.",
  longDescription: "A longer description of the engineering work.",
  techStack: ["React", "TypeScript"],
  featuredFor: ["Accessible project details"],
  liveHref: "https://example.com/project",
  background: <div>Project preview</div>,
  Icon: Globe,
};

afterEach(() => vi.unstubAllGlobals());

describe("Project details", () => {
  it("opens from the card, preserves its link, and returns keyboard focus on Escape", async () => {
    vi.stubGlobal("scrollTo", vi.fn());
    // jsdom has neither observer; the in-view hooks and the carousel need them.
    class ObserverStub {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    }
    vi.stubGlobal("IntersectionObserver", ObserverStub);
    vi.stubGlobal("ResizeObserver", ObserverStub);
    render(<GridLayout features={[project]} />);

    const trigger = screen.getByRole("button", { name: "View details for Example project" });
    trigger.focus();
    fireEvent.click(trigger);

    const dialog = screen.getByRole("dialog", { name: "Example project project details" });
    expect(dialog).toHaveTextContent(project.longDescription!);
    expect(within(dialog).getByRole("link", { name: /Live preview/i })).toHaveAttribute("href", project.liveHref);

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("opens an archive project when any part of its compact card is clicked", () => {
    const archived: Project = { ...project, name: "Archived project", featured: false };
    render(<GridLayout features={[archived]} />);

    const card = screen.getByRole("button", { name: "View details for Archived project" }).closest("article")!;
    expect(card).not.toHaveTextContent(archived.description);
    expect(screen.queryByRole("link", { name: /live preview/i })).not.toBeInTheDocument();

    fireEvent.click(within(card).getByRole("group", { name: "Technologies" }));
    expect(screen.getByRole("dialog", { name: "Archived project project details" })).toBeInTheDocument();
  });
});
