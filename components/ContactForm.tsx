"use client";

import { useState, type FormEvent } from "react";

const INDUSTRIES = [
  "Manufacturing",
  "Food & Beverage",
  "Pharmaceuticals",
  "Water Treatment",
  "Petroleum & Energy",
  "Research / Laboratory",
  "Agriculture",
  "Government / Institution",
  "Other",
];

type Variant = "compact" | "full";

const STYLES: Record<Variant, { input: string; select: string; textarea: string; button: string }> = {
  compact: {
    input:
      "w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-navy-800 focus:ring-1 focus:ring-navy-800 transition-colors",
    select:
      "w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-navy-800 focus:ring-1 focus:ring-navy-800 transition-colors bg-white",
    textarea:
      "w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-navy-800 focus:ring-1 focus:ring-navy-800 transition-colors resize-none",
    button:
      "w-full bg-navy-900 hover:bg-navy-800 text-white font-heading font-bold py-3.5 rounded-full text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed",
  },
  full: {
    input:
      "w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-navy-800 focus:ring-2 focus:ring-navy-800/10 transition-all",
    select:
      "w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-navy-800 focus:ring-2 focus:ring-navy-800/10 transition-all bg-white",
    textarea:
      "w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-navy-800 focus:ring-2 focus:ring-navy-800/10 transition-all resize-none",
    button:
      "w-full bg-navy-950 hover:bg-navy-800 text-white font-heading font-bold py-4 rounded-full text-sm transition-colors shadow-lg disabled:opacity-60 disabled:cursor-not-allowed",
  },
};

const LABEL_CLASS = "block text-xs font-heading font-bold text-gray-500 uppercase tracking-wider mb-1.5";

export default function ContactForm({
  variant = "compact",
  source,
  buttonLabel = "Send Message",
}: {
  variant?: Variant;
  source: string;
  buttonLabel?: string;
}) {
  const s = STYLES[variant];
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    setStatus("submitting");
    setErrorMessage("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          company: data.get("company"),
          email: data.get("email"),
          phone: data.get("phone"),
          industry: data.get("industry"),
          message: data.get("message"),
          source,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result?.error || "Something went wrong. Please try again.");
      }

      setStatus("success");
      form.reset();
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  if (status === "success") {
    return (
      <div className="text-center py-10">
        <p className="font-heading font-black text-navy-900 text-xl mb-2">Message Sent</p>
        <p className="text-gray-500 text-sm mb-6">
          Thanks for reaching out. Our team will get back to you within 2 business hours.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="text-sm font-heading font-bold text-acc-500 hover:text-acc-600 transition-colors"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={variant === "full" ? "space-y-5" : "space-y-4"}>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>
            Full Name <span className="text-acc-500">*</span>
          </label>
          <input type="text" name="name" required placeholder="John Kamau" className={s.input} />
        </div>
        <div>
          <label className={LABEL_CLASS}>Company Name</label>
          <input type="text" name="company" placeholder="Acme Industries Ltd." className={s.input} />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>
            Email Address <span className="text-acc-500">*</span>
          </label>
          <input type="email" name="email" required placeholder="you@company.com" className={s.input} />
        </div>
        <div>
          <label className={LABEL_CLASS}>Phone Number</label>
          <input type="tel" name="phone" placeholder="+254 7XX XXX XXX" className={s.input} />
        </div>
      </div>

      <div>
        <label className={LABEL_CLASS}>Industry</label>
        <select name="industry" className={s.select} defaultValue="">
          <option value="">Select your industry</option>
          {INDUSTRIES.map((i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
      </div>

      <div>
        <label className={LABEL_CLASS}>
          Message / Product Inquiry <span className="text-acc-500">*</span>
        </label>
        <textarea
          name="message"
          required
          rows={variant === "full" ? 5 : 4}
          placeholder="Describe the products you need, quantities, specifications, or any questions you have..."
          className={s.textarea}
        />
      </div>

      <button type="submit" disabled={status === "submitting"} className={s.button}>
        {status === "submitting" ? "Sending..." : buttonLabel}
      </button>

      {status === "error" && (
        <p className="text-sm text-red-600 text-center">{errorMessage}</p>
      )}

      <p className="text-xs text-gray-400 text-center">
        By submitting, you agree to our{" "}
        <a href="/privacy-policy" className="underline hover:text-gray-600">
          privacy policy
        </a>
        . We never share your information with third parties.
      </p>
    </form>
  );
}
