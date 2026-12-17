import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import About from "./About";
import Experience from "./Experience";
import Header from "./Header";
import Skills from "./Skills";

vi.mock("@/components/ui/image-carousel", () => ({
  ImageCarousel: ({ alt }: { alt: string }) => <div data-testid="carousel">{alt}</div>,
}));

beforeAll(() => {
  if (!window.matchMedia) {
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  }
  if (!window.IntersectionObserver) {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      }
    );
  }
});

describe("Portfolio section updates", () => {
  it("renders Header with typing headline and without Open to opportunities chip", () => {
    render(<Header />);
    expect(screen.queryByText(/Open to opportunities/i)).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Building software with purpose.");
  });

  it("renders About without duplicating Daffodils Software Pvt. Ltd.", () => {
    render(<About />);
    expect(screen.getByRole("heading", { name: /How I work/ })).toBeInTheDocument();
    expect(screen.queryByText(/Daffodils/i)).not.toBeInTheDocument();
    expect(screen.getAllByText("R&D").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Deploy").length).toBeGreaterThan(0);
    expect(screen.queryByText(/Selected work/i)).not.toBeInTheDocument();
  });

  it("toggles Skills full stack accordion smoothly with accessible state", async () => {
    render(<Skills />);
    const toggle = screen.getByRole("button", { name: /Explore full stack/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("group", { name: "All technology categories" })).not.toBeInTheDocument();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("group", { name: "All technology categories" })).toBeInTheDocument();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await waitFor(() =>
      expect(screen.queryByRole("group", { name: "All technology categories" })).not.toBeInTheDocument()
    );
  });

  it("opens the full-screen Experience deck and shuffles to the next project", () => {
    render(<Experience />);
    fireEvent.click(screen.getByRole("button", { name: /Explore engineering work/i }));

    const dialog = screen.getByRole("dialog", { name: "Professional engineering case studies" });
    expect(within(dialog).getByRole("heading", { name: "Core HRMS" })).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: /OnTheSpotTradeFlex - On The Spot/ })).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: /LDGERS Platform/ })).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "Next project" }));
    return waitFor(() =>
      expect(within(dialog).getByRole("heading", { name: "OnTheSpotTradeFlex - On The Spot" })).toBeInTheDocument()
    );
  });
});
