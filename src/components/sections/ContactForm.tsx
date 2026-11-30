"use client";

import { useId, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CircleAlert, Sparkles } from "lucide-react";
import { waitlistForm } from "@/config/content";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { cn, isValidEmail } from "@/lib/utils";
import { EASE_VAULT } from "@/lib/motion";

type Fields = { name: string; email: string; interest: string };
type Errors = Partial<Record<keyof Fields, string>>;

const INTERESTS = ["Hardware Wallet", "Card Wallet", "Both", "Partnerships / Press"];
const empty: Fields = { name: "", email: "", interest: INTERESTS[2] };

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Enter your name (at least 2 characters).";
  if (!f.email.trim()) e.email = "Enter your email address.";
  else if (!isValidEmail(f.email)) e.email = "Enter an email address like name@example.com.";
  return e;
}

export function ContactForm() {
  const uid = useId();
  const [fields, setFields] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({});
  const [joined, setJoined] = useState(false);

  const set = (k: keyof Fields, v: string) => {
    const next = { ...fields, [k]: v };
    setFields(next);
    setJoined(false);
    if (touched[k]) setErrors(validate(next));
  };

  const onBlur = (k: keyof Fields) => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validate(fields));
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = validate(fields);
    setErrors(v);
    setTouched({ name: true, email: true, interest: true });
    if (Object.keys(v).length > 0) {
      const first = (Object.keys(v) as (keyof Fields)[])[0];
      document.getElementById(`${uid}-${first}`)?.focus();
      setJoined(false);
      return;
    }
    setJoined(true);
    const subject = encodeURIComponent("Falaha Wallet waitlist");
    const body = encodeURIComponent(
      `Name: ${fields.name}\nEmail: ${fields.email}\nInterest: ${fields.interest}\n\nSubmitted via ${siteConfig.url}/#contact`,
    );
    window.location.href = `mailto:${siteConfig.contact.email}?subject=${subject}&body=${body}`;
  };

  const field =
    "mt-2 block w-full rounded-[2px] border bg-obsidian/60 px-4 py-3 text-body text-white placeholder:text-muted/60 transition-colors duration-300 focus:border-gold focus:outline-none focus-visible:outline-none";

  const errorText = (k: keyof Fields) =>
    errors[k] && touched[k] ? (
      <p id={`${uid}-${k}-error`} className="mt-2 flex items-center gap-2 text-small text-danger">
        <CircleAlert aria-hidden size={15} strokeWidth={1.75} />
        {errors[k]}
      </p>
    ) : null;

  const invalid = (k: keyof Fields) => Boolean(errors[k] && touched[k]);
  const describedBy = (k: keyof Fields) => (invalid(k) ? `${uid}-${k}-error` : undefined);

  return (
    <div>
      <div className="mb-8 flex gap-3 rounded-[2px] border border-gold/35 bg-gold/[0.06] px-4 py-3 text-small text-platinum">
        <Sparkles aria-hidden size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-gold" />
        <p>{waitlistForm.banner}</p>
      </div>

      <form noValidate onSubmit={onSubmit} aria-describedby={`${uid}-status`} className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-name`} className="text-small text-platinum">
            Name
          </label>
          <input
            id={`${uid}-name`}
            name="name"
            autoComplete="name"
            value={fields.name}
            onChange={(e) => set("name", e.target.value)}
            onBlur={() => onBlur("name")}
            aria-invalid={invalid("name")}
            aria-describedby={describedBy("name")}
            className={cn(field, invalid("name") ? "border-danger/70" : "border-line")}
          />
          {errorText("name")}
        </div>

        <div>
          <label htmlFor={`${uid}-email`} className="text-small text-platinum">
            Email
          </label>
          <input
            id={`${uid}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={fields.email}
            onChange={(e) => set("email", e.target.value)}
            onBlur={() => onBlur("email")}
            aria-invalid={invalid("email")}
            aria-describedby={describedBy("email")}
            className={cn(field, invalid("email") ? "border-danger/70" : "border-line")}
          />
          {errorText("email")}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={`${uid}-interest`} className="text-small text-platinum">
            I am interested in
          </label>
          <select
            id={`${uid}-interest`}
            name="interest"
            value={fields.interest}
            onChange={(e) => set("interest", e.target.value)}
            className={cn(field, "select-chevron appearance-none border-line pr-10")}
          >
            {INTERESTS.map((t) => (
              <option key={t} value={t} className="bg-graphite">
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-micro text-muted">Launch updates only. Unsubscribe anytime.</p>
          <Button type="submit">{waitlistForm.submitLabel}</Button>
        </div>

        <div id={`${uid}-status`} role="status" aria-live="polite" className="sm:col-span-2">
          <AnimatePresence>
            {joined ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: EASE_VAULT }}
                className="rounded-[2px] border border-gold/40 bg-gold/[0.08] px-5 py-4 text-small"
              >
                <p className="text-white">{waitlistForm.successTitle}</p>
                <p className="mt-1 text-muted">{waitlistForm.successBody}</p>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </form>
    </div>
  );
}