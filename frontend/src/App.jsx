import { useEffect, useMemo, useRef, useState } from 'react'
import { getPersonas, sendChat } from './lib/api'

const DEFAULT_PERSONAS = [
  {
    id: 'anshuman',
    name: 'Anshuman Singh',
    tagline: 'Quality-over-quantity, systems mindset, career pragmatist.',
    suggestionChips: [
      'How should I learn DSA while working full-time?',
      'What does “world-class engineer” mean in practice?',
      'How do I decide between product vs startup role early?',
    ],
  },
  {
    id: 'abhimanyu',
    name: 'Abhimanyu Saxena',
    tagline: 'Teacher-builder, pragmatic, transparent, loves web/product building.',
    suggestionChips: [
      'Is an ISA worth it? How should I decide?',
      'How do I become a strong “technology builder”?',
      'What’s the fastest path to full-stack competency?',
    ],
  },
  {
    id: 'kshitij',
    name: 'Kshitij Mishra',
    tagline: 'Empathetic mentor, DSA clarity, “Jeetu Bhaiya” energy.',
    suggestionChips: [
      'I struggle with recursion. Can you teach it simply?',
      'How do I stop panicking in interviews?',
      'Can you give me a 30-day DSA plan?',
    ],
  },
]

function cx(...xs) {
  return xs.filter(Boolean).join(' ')
}

function App() {
  const [personas, setPersonas] = useState(DEFAULT_PERSONAS)
  const [activePersonaId, setActivePersonaId] = useState('anshuman')
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [error, setError] = useState('')

  const listRef = useRef(null)

  const activePersona = useMemo(
    () => personas.find((p) => p.id === activePersonaId) || personas[0],
    [activePersonaId, personas],
  )

  useEffect(() => {
    let ignore = false
    ;(async () => {
      try {
        const remote = await getPersonas()
        if (!ignore && remote?.length) setPersonas(remote)
      } catch {
        // keep defaults
      }
    })()
    return () => {
      ignore = true
    }
  }, [])

  useEffect(() => {
    if (!listRef.current) return
    listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages, isTyping])

  function switchPersona(id) {
    setActivePersonaId(id)
    setMessages([])
    setError('')
    setInput('')
    setIsTyping(false)
  }

  async function onSend(text) {
    const trimmed = (text ?? input).trim()
    if (!trimmed || isTyping) return

    setError('')
    setInput('')

    const next = [...messages, { role: 'user', content: trimmed }]
    setMessages(next)
    setIsTyping(true)
    try {
      const reply = await sendChat({
        personaId: activePersonaId,
        messages: next,
      })
      setMessages([...next, { role: 'assistant', content: reply }])
    } catch (e) {
      setError(e?.message || 'Something went wrong. Please try again.')
    } finally {
      setIsTyping(false)
    }
  }

  return (
    <div className="appShell">
      <header className="topbar">
        <div className="brand">
          <div className="brandTitle">Persona Chat</div>
          <div className="brandSub">Scaler personalities — prompt-engineered</div>
        </div>

        <nav className="tabs" aria-label="Persona switcher">
          {personas.map((p) => (
            <button
              key={p.id}
              type="button"
              className={cx('tab', p.id === activePersonaId && 'tabActive')}
              onClick={() => switchPersona(p.id)}
            >
              <div className="tabName">{p.name}</div>
              <div className="tabTagline">{p.tagline}</div>
            </button>
          ))}
        </nav>
      </header>

      <main className="content">
        <section className="chatCard" aria-label="Chat">
          <div className="chatHeader">
            <div>
              <div className="chatTitle">{activePersona?.name}</div>
              <div className="chatHint">
                Persona switching resets the conversation. Suggestions help you start quickly.
              </div>
            </div>
            <div className="chipRow" aria-label="Suggestion chips">
              {(activePersona?.suggestionChips || []).slice(0, 4).map((c) => (
                <button
                  key={c}
                  type="button"
                  className="chip"
                  onClick={() => onSend(c)}
                  disabled={isTyping}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="chatList" ref={listRef}>
            {messages.length === 0 ? (
              <div className="emptyState">
                Ask anything — interview prep, learning plans, concepts, or career advice.
              </div>
            ) : null}

            {messages.map((m, idx) => (
              <div
                key={idx}
                className={cx('msg', m.role === 'user' ? 'msgUser' : 'msgBot')}
              >
                <div className="msgBubble">{m.content}</div>
              </div>
            ))}

            {isTyping ? (
              <div className="msg msgBot" aria-label="Typing indicator">
                <div className="msgBubble">
                  <span className="dots">
                    <span>.</span>
                    <span>.</span>
                    <span>.</span>
                  </span>
                </div>
              </div>
            ) : null}

            {error ? <div className="errorBanner">{error}</div> : null}
          </div>

          <form
            className="composer"
            onSubmit={(e) => {
              e.preventDefault()
              onSend()
            }}
          >
            <input
              className="composerInput"
              value={input}
              placeholder="Type your message…"
              onChange={(e) => setInput(e.target.value)}
              disabled={isTyping}
            />
            <button className="composerBtn" type="submit" disabled={isTyping || !input.trim()}>
              Send
            </button>
          </form>
        </section>
      </main>

      <footer className="footer">
        <span className="footerMuted">
          Set API keys in <code>backend/.env</code>. No keys are stored in the frontend.
        </span>
      </footer>
    </div>
  )
}

export default App
