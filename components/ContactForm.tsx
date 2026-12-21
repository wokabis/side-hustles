"use client";
import { useState } from "react";

const EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";

export default function ContactForm() {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") || "").trim(), email = String(f.get("email") || ""), message = String(f.get("message") || "").trim();
    if (!name || !/\S+@\S+\.\S+/.test(email) || !message) return setMsg({ ok: false, text: "Please enter your name, a valid email and a message." });
    if (!EMAIL) return setMsg({ ok: true, text: `Thanks, ${name}. Set NEXT_PUBLIC_CONTACT_EMAIL to send messages from this form.` });
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Message from " + name)}&body=${encodeURIComponent(message + "\n\n" + email)}`;
    setMsg({ ok: true, text: "Opening your email app…" });
  };
  const field = "mb-3.5 w-full rounded-[10px] border-2 border-ink bg-white p-2.5 text-ink";
  return (
    <form onSubmit={submit} noValidate className="mx-auto mt-8 max-w-lg rounded-2xl border-[3px] border-ink bg-white/95 p-5 shadow-[0_5px_0_#0003]">
      <label htmlFor="name" className="mb-1 block font-semibold">Name</label>
      <input id="name" name="name" autoComplete="name" required className={field} />
      <label htmlFor="email" className="mb-1 block font-semibold">Email</label>
      <input id="email" name="email" type="email" autoComplete="email" required className={field} />
      <label htmlFor="message" className="mb-1 block font-semibold">Message</label>
      <textarea id="message" name="message" rows={4} required className={field} />
      <button type="submit" className="btn w-full">Send message</button>
      {msg && <p role="status" className={`mt-3.5 font-semibold ${msg.ok ? "text-green-700" : "text-red-700"}`}>{msg.text}</p>}
    </form>
  );
}
