"use client";

import { useState, type FormEvent } from "react";

/** Demo "notify me" form for upcoming products. Nothing is stored. */
export function NotifyForm() {
  const [done, setDone] = useState(false);
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setDone(true);
  }
  if (done) {
    return (
      <p className="mm-notify__done" role="status">
        Aitäh! See on esitlusversioon, nii et e-posti ei salvestatud.
      </p>
    );
  }
  return (
    <form className="mm-notify" onSubmit={handleSubmit}>
      <input type="email" name="email" placeholder="Sinu e-post" aria-label="E-post" required />
      <button type="submit" className="mm-btn mm-btn--solid">
        Teavita mind
      </button>
    </form>
  );
}
