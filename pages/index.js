import { useState } from 'react';
import styles from '../styles/Home.module.css';

// Paste your Google Apps Script Web App URL here after completing the Google Sheets setup.
// It should look like: https://script.google.com/macros/s/AKfycby.../exec
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbw_FPMnh9G8oXuO7ru1ACus1EOqOBjsKcrI_9C9KZNXbgXI-UKp_O1iNYS1eeb9CwjI/exec';

export default function Home() {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus('submitting');

    try {
      // Google Apps Script requires no-cors mode because it returns an opaque response.
      // We assume success if the request doesn't throw a network error.
      await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          message: formData.message,
          timestamp: new Date().toISOString(),
        }),
      });
      setStatus('success');
    } catch (err) {
      setStatus('error');
    }
  }

  return (
    <main className={styles.main}>
      <div className={styles.container}>

        <p className={styles.eyebrow}>&#9733;&nbsp; Members Only &nbsp;&#9733;</p>

        <h1 className={styles.headline}>
          Finally.<br />Someone Worth<br />Talking To.
        </h1>

        <p className={styles.subheadline}>
          Most people who land here close the tab immediately.
          They know it&apos;s not for them.
          <br /><br />
          But you&apos;re still reading. That says something.
          If you&apos;re genuinely awesome — the kind of person
          who actually does things — fill out the form below.
          We&apos;ll be in touch.
        </p>

        {status === 'success' ? (
          <div className={styles.successBox}>
            <p className={styles.successStar}>&#9733;</p>
            <p className={styles.successTitle}>Confirmed.</p>
            <p className={styles.successText}>
              You&apos;re one of us now. We&apos;ll reach out when the time is right.
              In the meantime, keep being awesome — it suits you.
            </p>
          </div>
        ) : (
          <form className={styles.form} onSubmit={handleSubmit} noValidate>

            <label className={styles.label} htmlFor="name">
              Your Name
              <span className={styles.labelNote}> — so we know who&apos;s awesome</span>
            </label>
            <input
              className={styles.input}
              type="text"
              id="name"
              name="name"
              placeholder="First name is fine"
              value={formData.name}
              onChange={handleChange}
              required
              autoComplete="given-name"
            />

            <label className={styles.label} htmlFor="email">
              Email Address
              <span className={styles.labelNote}> — for awesome people only</span>
            </label>
            <input
              className={styles.input}
              type="email"
              id="email"
              name="email"
              placeholder="you@yourdomain.com"
              value={formData.email}
              onChange={handleChange}
              required
              autoComplete="email"
            />

            <label className={styles.label} htmlFor="phone">
              Phone Number
              <span className={styles.labelNote}> — optional, but we&apos;ll respect you more</span>
            </label>
            <input
              className={styles.input}
              type="tel"
              id="phone"
              name="phone"
              placeholder="(555) 000-0000"
              value={formData.phone}
              onChange={handleChange}
              autoComplete="tel"
            />

            <label className={styles.label} htmlFor="message">
              Say Something
              <span className={styles.labelNote}> — make it good</span>
            </label>
            <textarea
              className={styles.textarea}
              id="message"
              name="message"
              placeholder="Tell us what you're about..."
              rows={4}
              value={formData.message}
              onChange={handleChange}
              required
            />

            {status === 'error' && (
              <p className={styles.errorText}>
                Something went wrong on our end. Try again — you&apos;re worth it.
              </p>
            )}

            <button
              className={styles.button}
              type="submit"
              disabled={status === 'submitting'}
            >
              {status === 'submitting' ? 'Sending...' : "I'm In. I'm Awesome."}
            </button>

          </form>
        )}

        <footer className={styles.footer}>
          Not everyone qualifies. You probably do.
        </footer>

      </div>
    </main>
  );
}
