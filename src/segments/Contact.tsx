import { ContactTerminal } from "@/components/contact/ContactTerminal";

const Contact = () => (
  <section id="contact" aria-labelledby="contact-heading" className="studio-section relative z-10 scroll-mt-6">
    <header data-reveal="up" className="mb-7 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          04 / Contact
        </p>
        <h2 id="contact-heading" className="studio-section-title">Let's build something.</h2>
      </div>
      <p className="text-xs text-muted-foreground">no forms — just a terminal. type <span className="text-foreground">send</span>.</p>
    </header>

    <div data-reveal="up" data-reveal-order="1">
      <ContactTerminal />
    </div>
  </section>
);

export default Contact;
