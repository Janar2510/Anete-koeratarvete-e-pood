"use client";

import { useState, type FormEvent } from "react";

/** Demo contact form: nothing is sent anywhere yet. */
export function ContactForm() {
  const [done, setDone] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setDone(true);
  }

  if (done) {
    return (
      <p className="mm-form__done" role="status">
        Aitäh! See on esitlusversioon, nii et sõnumit ei saadetud. Päris saidil jõuab see otse Anetele.
      </p>
    );
  }

  return (
    <form className="mm-form" onSubmit={handleSubmit}>
      <label>
        Nimi
        <input name="name" type="text" autoComplete="name" required />
      </label>
      <label>
        E-post
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Sõnum
        <textarea name="message" required />
      </label>
      <button type="submit" className="mm-btn mm-btn--dark mm-btn--solid">
        Saada sõnum
      </button>
    </form>
  );
}
