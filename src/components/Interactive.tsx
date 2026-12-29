"use client";
import { useActionState, useState, useTransition } from "react";
import Image from "next/image";
import { submit } from "@/actions";
export function Form({ children }: { children: React.ReactNode }) {
  const [result, action, pending] = useActionState(submit, "");
  return (
    <form action={action}>
      {children}
      <button className="btn" disabled={pending}>
        {pending ? "Please wait…" : "Submit"}
      </button>
      <p role="status">{result}</p>
    </form>
  );
}
export function Picture({
  src,
  alt,
  priority = false,
}: {
  src: string;
  alt: string;
  priority?: boolean;
}) {
  return src ? (
    <Image
      fill
      sizes="(max-width: 760px) 100vw, 70vw"
      unoptimized={src.startsWith("https")}
      src={src}
      alt={alt}
      preload={priority}
    />
  ) : (
    <span>Photograph pending</span>
  );
}

export function Enquiry() {
  const [result, setResult] = useState("");
  const [pending, start] = useTransition();
  return (
    <form
      className="enquiry"
      method="post"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const data = new FormData(form);
        start(async () => {
          try {
            const response = await submit("", data);
            setResult(response);
            if (response === "Thank you. Your request was received.")
              form.reset();
          } catch {
            setResult("Unable to confirm delivery. Please try again.");
          }
        });
      }}
    >
      <input type="hidden" name="action" value="enquiries" />
      <label>
        Full Name
        <input
          name="name"
          autoComplete="name"
          required
          minLength={2}
          maxLength={100}
          pattern=".*\S.*\S.*"
        />
      </label>
      <label>
        Phone Number
        <input
          type="tel"
          name="phone"
          autoComplete="tel"
          required
          pattern="[+]?[0-9]{7,15}"
          title="7 to 15 digits with an optional leading +"
        />
      </label>
      <label>
        Email Address
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          maxLength={200}
        />
      </label>
      <label>
        Interested In
        <select name="interest" required defaultValue="">
          <option value="" disabled>
            Select an interest
          </option>
          <option>Properties</option>
          <option>Lands &amp; Plots</option>
          <option>General Enquiry</option>
        </select>
      </label>
      <label className="col-span-full">
        Message
        <textarea name="message" rows={4} required maxLength={1450} />
      </label>
      <button
        className="btn col-span-full justify-self-start"
        disabled={pending || Boolean(process.env.NEXT_PUBLIC_PREVIEW_PATH)}
      >
        {pending ? "Sending…" : "Submit Enquiry"}
      </button>
      <div className="col-span-full" role="status">
        {pending ? "" : result}
      </div>
    </form>
  );
}
