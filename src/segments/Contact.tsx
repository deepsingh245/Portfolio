import { useState, type FormEvent } from "react";
import { ArrowUpRight, BriefcaseBusiness, Mail, MapPin, SendIcon } from "lucide-react";
import { TerminalBox } from "@/components/magicui/terminal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { portfolioKnowledge } from "@/data/profile";

type SubmitStatus = "idle" | "loading" | "success" | "error";

const { identity, experience } = portfolioKnowledge;
const currentRole = experience[0];
const emailLink = identity.links.find((link) => link.kind === "email");

const Contact = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "loading") return;
    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMessage("Please complete all fields before sending.");
      setStatus("error");
      return;
    }

    setStatus("loading");
    setErrorMessage("");
    try {
      const response = await fetch("/.netlify/functions/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), message: message.trim() }),
      });
      if (!response.ok) throw new Error("Message delivery failed");

      setStatus("success");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setErrorMessage("Your message could not be sent. Please try again or use the email link.");
      setStatus("error");
    }
  };

  const resetFeedback = () => {
    if (status !== "loading") setStatus("idle");
  };

  return (
    <section id="contact" aria-labelledby="contact-heading" className="studio-section relative z-10 scroll-mt-6">
      <header className="mb-7">
        <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          04 / Contact
        </p>
        <h2 id="contact-heading" className="studio-section-title">Let's build something.</h2>
      </header>

      <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(290px,0.85fr)]">
        <div className="flex flex-col rounded-lg border border-border bg-card/80 p-5 sm:p-7">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-border pb-5">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">New message</p>
              <h3 className="mt-1 text-lg font-bold tracking-tight text-foreground">Tell me what you're working on.</h3>
            </div>
            <Mail className="size-5 text-muted-foreground" aria-hidden="true" />
          </div>

          <form onSubmit={onSubmit} aria-busy={status === "loading"} className="flex flex-1 flex-col gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="mb-2 block text-sm font-semibold text-foreground">Your alias <span className="font-normal text-muted-foreground">(name)</span></label>
                <Input
                  id="contact-name"
                  name="name"
                  autoComplete="name"
                  placeholder="Your name"
                  value={name}
                  onChange={(event) => { setName(event.target.value); resetFeedback(); }}
                  required
                  maxLength={120}
                  className="h-11 rounded-md border-border bg-background focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="mb-2 block text-sm font-semibold text-foreground">Return address <span className="font-normal text-muted-foreground">(email)</span></label>
                <Input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => { setEmail(event.target.value); resetFeedback(); }}
                  required
                  maxLength={254}
                  className="h-11 rounded-md border-border bg-background focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-message" className="mb-2 block text-sm font-semibold text-foreground">The payload <span className="font-normal text-muted-foreground">(message)</span></label>
              <Textarea
                id="contact-message"
                name="message"
                placeholder="Share a project, question, or idea..."
                value={message}
                onChange={(event) => { setMessage(event.target.value); resetFeedback(); }}
                required
                maxLength={5000}
                rows={6}
                className="min-h-36 resize-y rounded-md border-border bg-background focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="mt-auto">
              <Button type="submit" disabled={status === "loading"} className="min-h-11 w-full gap-2 rounded-md bg-foreground text-sm font-semibold text-background hover:bg-foreground/85">
                {status === "loading" ? "Sending message..." : "Send message"}
                <SendIcon className="size-4" aria-hidden="true" />
              </Button>
              <p className="mt-2 text-center font-mono text-[11px] text-muted-foreground">push to master / contact</p>
              {status === "success" && (
                <p role="status" className="mt-3 text-center text-sm font-medium text-emerald-600 dark:text-emerald-400">Message sent. Thanks for reaching out.</p>
              )}
              {status === "error" && (
                <p role="alert" className="mt-3 text-center text-sm font-medium text-destructive">{errorMessage}</p>
              )}
            </div>
          </form>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <aside className="rounded-lg border border-border bg-card/80 p-5 sm:p-6" aria-label="Contact information">
            <div className="mb-5 flex items-center gap-2">
              <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
              <h3 className="text-base font-bold text-foreground">Open to opportunities</h3>
            </div>
            <dl className="space-y-4 border-t border-border pt-4">
              {currentRole && (
                <div className="flex gap-3">
                  <BriefcaseBusiness className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div>
                    <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">Currently</dt>
                    <dd className="mt-0.5 text-sm font-medium text-foreground">{currentRole.role} · {currentRole.company}</dd>
                  </div>
                </div>
              )}
              <div className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">Based in</dt>
                  <dd className="mt-0.5 text-sm font-medium text-foreground">{identity.location}</dd>
                </div>
              </div>
            </dl>
            {emailLink && (
              <a href={emailLink.url} className="mt-5 inline-flex min-h-10 items-center gap-1.5 border-t border-border pt-4 text-sm font-semibold text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                Prefer email? Write directly <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            )}
          </aside>
          <div role="group" className="h-[260px] min-h-0 overflow-hidden rounded-lg" aria-label="Interactive portfolio terminal">
            <TerminalBox />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
