import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Modal } from "./modal";

afterEach(() => {
  document.documentElement.style.overflow = "";
  document.documentElement.style.paddingRight = "";
  vi.restoreAllMocks();
});

describe("Modal scroll preservation", () => {
  it("locks root overflow without fixing body or scrolling to top, and restores state on close", async () => {
    const scrollSpy = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const trigger = document.createElement("button");
    trigger.textContent = "Trigger";
    document.body.appendChild(trigger);
    const triggerFocusSpy = vi.spyOn(trigger, "focus");
    trigger.focus();

    const { rerender } = render(
      <Modal isOpen={true} onClose={() => {}} ariaLabel="Sample dialog">
        <p>Modal body</p>
      </Modal>
    );

    expect(screen.getByRole("dialog", { name: "Sample dialog" })).toBeInTheDocument();
    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(document.body.style.position).not.toBe("fixed");
    expect(scrollSpy).not.toHaveBeenCalled();

    rerender(
      <Modal isOpen={false} onClose={() => {}} ariaLabel="Sample dialog">
        <p>Modal body</p>
      </Modal>
    );

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(document.documentElement.style.overflow).toBe("");
    expect(scrollSpy).not.toHaveBeenCalled();
    expect(triggerFocusSpy).toHaveBeenCalledWith({ preventScroll: true });

    trigger.remove();
  });
});
