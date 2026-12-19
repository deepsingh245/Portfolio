import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { useEffect, useRef, type RefObject } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  ariaLabel: string;
  initialFocusRef?: RefObject<HTMLElement | null>;
  scrollable?: boolean;
  /** Fills the whole viewport instead of showing a centred box. */
  fullscreen?: boolean;
  /** Render the default floating close button (disable when a dialog supplies its own inline close control). */
  showCloseButton?: boolean;
}

export const Modal = ({
  isOpen,
  onClose,
  children,
  className,
  ariaLabel,
  initialFocusRef,
  scrollable = true,
  fullscreen = false,
  showCloseButton = true,
}: ModalProps) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  const reducedMotion = useReducedMotion() === true;
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const previousPaddingRight = root.style.paddingRight;
    const scrollbarWidth = window.innerWidth - root.clientWidth;

    // Lock the root scroll container in place instead of fixing <body>, which collapses scrollTop to 0.
    root.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      const currentPaddingRight = Number.parseFloat(getComputedStyle(root).paddingRight) || 0;
      root.style.paddingRight = `${currentPaddingRight + scrollbarWidth}px`;
    }
    (initialFocusRef?.current ?? closeRef.current)?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !modalRef.current) return;

      const focusable = Array.from(
        modalRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => element.getClientRects().length > 0);

      if (focusable.length === 0) {
        event.preventDefault();
        modalRef.current.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!modalRef.current.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      root.style.overflow = previousOverflow;
      root.style.paddingRight = previousPaddingRight;
      if (
        document.activeElement === document.body ||
        (modalRef.current && document.activeElement && modalRef.current.contains(document.activeElement))
      ) {
        previousFocus?.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className={cn("fixed inset-0 z-[100] flex items-center justify-center", !fullscreen && "p-4 sm:p-6")}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.18 }}
            className={cn("fixed inset-0", fullscreen ? "bg-background" : "bg-slate-950/20 backdrop-blur-md dark:bg-black/35")}
            onClick={onClose}
          />
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            tabIndex={-1}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: fullscreen ? 0.985 : 0.97, y: fullscreen ? 0 : 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: fullscreen ? 0.985 : 0.97, y: fullscreen ? 0 : 8 }}
            transition={reducedMotion ? { duration: 0.12 } : { duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "relative w-full overscroll-contain bg-background custom-scrollbar",
              fullscreen
                ? "h-dvh max-w-none"
                : "max-w-4xl max-h-[calc(100dvh-2rem)] rounded-2xl border border-border shadow-2xl sm:max-h-[calc(100dvh-3rem)]",
              scrollable ? "overflow-y-auto" : "flex flex-col overflow-hidden",
              className
            )}
            onClick={(event) => event.stopPropagation()}
          >
            {showCloseButton && (
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                className="absolute right-2 top-2 z-10 flex size-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:right-4 sm:top-4"
              >
                <X className="h-5 w-5" aria-hidden="true" />
                <span className="sr-only">Close</span>
              </button>
            )}
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
