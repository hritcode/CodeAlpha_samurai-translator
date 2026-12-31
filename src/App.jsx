
import { useState } from 'react'
import {
  Languages,
  ArrowLeftRight,
  Copy,
  Volume2,
  Sparkles,
  Menu,
  ShieldCheck,
  LoaderCircle,
  Check,
  X,
  Moon,
  Globe2
} from 'lucide-react'

import './App.css'

const languages = [
  'English', 'Bengali', 'Hindi', 'Japanese',
  'French', 'Spanish', 'German', 'Chinese',
  'Korean', 'Arabic', 'Portuguese', 'Russian',
  'Italian', 'Urdu', 'Tamil', 'Telugu',
  'Marathi', 'Nepali', 'Thai', 'Indonesian'
]

const speechCodes = {
  English: 'en-US',
  Bengali: 'bn-IN',
  Hindi: 'hi-IN',
  Japanese: 'ja-JP',
  French: 'fr-FR',
  Spanish: 'es-ES',
  German: 'de-DE',
  Chinese: 'zh-CN',
  Korean: 'ko-KR',
  Arabic: 'ar-SA',
  Portuguese: 'pt-PT',
  Russian: 'ru-RU',
  Italian: 'it-IT',
  Urdu: 'ur-PK',
  Tamil: 'ta-IN',
  Telugu: 'te-IN',
  Marathi: 'mr-IN',
  Nepali: 'ne-NP',
  Thai: 'th-TH',
  Indonesian: 'id-ID'
}

export default function App() {
  const [source, setSource] = useState('English')
  const [target, setTarget] = useState('Bengali')
  const [input, setInput] = useState('')
  const [translated, setTranslated] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  async function translateText() {
    if (!input.trim()) {
      setError('Please enter some text first.')
      return
    }

    setLoading(true)
    setError('')
    setTranslated('')

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/translate`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            text: input.trim(),
            sourceLanguage: source,
            targetLanguage: target
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Translation failed.')
      }

      if (!data.translation) {
        throw new Error('No translation was returned.')
      }

      setTranslated(data.translation)

    } catch (err) {
      setError(err.message || 'Could not connect to Samurai AI.')
    } finally {
      setLoading(false)
    }
  }

  function swapLanguages() {
    if (loading) return

    const previousSource = source

    setSource(target)
    setTarget(previousSource)

    setInput(translated || input)
    setTranslated('')
    setError('')
  }

  async function copyText() {
    if (!translated) return

    try {
      await navigator.clipboard.writeText(translated)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setError('Copy failed. Please select the text manually.')
    }
  }

  function speakText() {
    if (!translated || !('speechSynthesis' in window)) {
      setError('Speech is not supported on this device.')
      return
    }

    window.speechSynthesis.cancel()

    const speech = new SpeechSynthesisUtterance(translated)
    speech.lang = speechCodes[target] || 'en-US'
    speech.rate = 0.9

    window.speechSynthesis.speak(speech)
  }

  function clearText() {
    setInput('')
    setTranslated('')
    setError('')
    setCopied(false)
    window.speechSynthesis?.cancel()
  }

  return (
    <main className="app" id="home">

      {/* CINEMATIC BACKGROUND */}
      <div className="art-layer" aria-hidden="true">
        <img
          className="samurai-art"
          src="/images/samurai-bg.png"
          alt=""
        />
        <img
          className="sakura-art"
          src="/images/sakura.png"
          alt=""
        />
      </div>

      <div className="moon" aria-hidden="true" />
      <div className="background-glow" aria-hidden="true" />

      {/* NAVIGATION */}
      <nav className="navbar">

        <a className="brand" href="#home">
          <span className="brand-symbol">侍</span>

          <div>
            <h2>SAMURAI</h2>
            <small>WORDS WITHOUT BORDERS</small>
          </div>
        </a>

        <div className={`nav-links ${menuOpen ? 'nav-open' : ''}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>HOME</a>
          <a href="#translator" onClick={() => setMenuOpen(false)}>TRANSLATOR</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>ABOUT</a>
        </div>

        <div className="online-status">
          <span />
          SYSTEM ONLINE
        </div>

        <button
          className="menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

      </nav>

      {/* HERO */}
      <section className="hero">

        <div className="hero-tag">
          <Sparkles size={15} />
          POWERED BY SAMURAI AI
        </div>

        <h1>
          BREAK THE
          <span>LANGUAGE BARRIER</span>
        </h1>

        <p>
          Every language has a story. Let Samurai AI help you
          understand the world without borders.
        </p>

        <a href="#translator" className="hero-button">
          <Moon size={17} />
          BEGIN YOUR JOURNEY
          <span>↗</span>
        </a>

        <div className="hero-decoration">
          <span>TRANSLATE</span>
          <span className="decoration-line" />
          <span>UNDERSTAND</span>
          <span className="decoration-line" />
          <span>UNITE</span>
        </div>

      </section>

      {/* TRANSLATOR */}
      <section className="translator-section" id="translator">

        <div className="section-heading">

          <span className="section-number">
            01 / TRANSLATION ENGINE
          </span>

          <h2>
            THE ART OF <em>UNDERSTANDING</em>
          </h2>

          <p>
            Choose your languages. Enter your words. Begin.
          </p>

        </div>

        <div className="translator-card">

          {/* LANGUAGE SELECTORS */}
          <div className="language-bar">

            <div className="language-control">
              <label>
                <Languages size={13} />
                TRANSLATE FROM
              </label>

              <select
                value={source}
                onChange={e => {
                  const next = e.target.value

                  if (next === target) {
                    setTarget(source)
                  }

                  setSource(next)
                  setTranslated('')
                  setError('')
                }}
                disabled={loading}
              >
                {languages.map(lang => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <button
              className="swap-button"
              onClick={swapLanguages}
              disabled={loading}
              aria-label="Swap languages"
            >
              <ArrowLeftRight size={22} />
            </button>

            <div className="language-control">
              <label>
                <Globe2 size={13} />
                TRANSLATE TO
              </label>

              <select
                value={target}
                onChange={e => {
                  setTarget(e.target.value)
                  setTranslated('')
                  setError('')
                }}
                disabled={loading}
              >
                {languages.filter(lang => lang !== source).map(lang => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* TEXT PANELS */}
          <div className="text-panels">

            <div className="text-panel">

              <label>YOUR MESSAGE</label>

              <textarea
                placeholder="Enter the words of your journey..."
                value={input}
                maxLength={5000}
                onChange={e => {
                  setInput(e.target.value)
                  setError('')
                }}
                disabled={loading}
              />

              <div className="panel-footer">
                <small>{input.length} / 5000 characters</small>

                <button onClick={clearText} disabled={loading}>
                  <X size={14} />
                  CLEAR
                </button>
              </div>

            </div>

            <div className="text-panel result-panel">

              <label>TRANSLATION RESULT</label>

              <div
                className="result-text"
                aria-live="polite"
              >
                {loading
                  ? 'Samurai AI is translating your words...'
                  : translated || 'Your translation will appear here...'}
              </div>

              <div className="result-actions">

                <button
                  onClick={copyText}
                  disabled={!translated}
                  title="Copy translation"
                >
                  {copied ? <Check /> : <Copy />}
                  {copied ? 'COPIED' : 'COPY'}
                </button>

                <button
                  onClick={speakText}
                  disabled={!translated}
                  title="Speak translation"
                >
                  <Volume2 />
                  SPEAK
                </button>

              </div>

            </div>

          </div>

          {/* ERROR */}
          {error && (
            <div className="error-message" role="alert">
              <X size={16} />
              {error}
            </div>
          )}

          {/* TRANSLATE BUTTON */}
          <button
            className="translate-button"
            onClick={translateText}
            disabled={!input.trim() || loading}
          >
            {loading
              ? <LoaderCircle className="spin" />
              : <Sparkles size={20} />
            }

            {loading
              ? 'TRANSLATING...'
              : 'TRANSLATE WITH SAMURAI AI'
            }
          </button>

          {/* SECURITY */}
          <div className="security-note">
            <ShieldCheck size={15} />
            YOUR TRANSLATION IS PROCESSED SECURELY
          </div>

        </div>

      </section>

      {/* FEATURES */}
      <section className="features-section">

        <div className="feature-item">
          <Globe2 />
          <strong>20+</strong>
          <span>LANGUAGES</span>
        </div>

        <div className="feature-item">
          <Sparkles />
          <strong>AI POWERED</strong>
          <span>SMART TRANSLATION</span>
        </div>

        <div className="feature-item">
          <ShieldCheck />
          <strong>SECURE</strong>
          <span>PRIVACY MINDED</span>
        </div>

        <div className="feature-item">
          <Languages />
          <strong>INSTANT</strong>
          <span>LANGUAGE ACCESS</span>
        </div>

      </section>

      {/* FOOTER */}
      <footer id="about">
        <span>侍 SAMURAI TRANSLATOR</span>
        <span>TRANSLATE · UNDERSTAND · UNITE</span>
        <span>© 2026 SAMURAI AI</span>
      </footer>

    </main>
  )
}
