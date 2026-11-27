import { useEffect, useState } from 'react'
import Editor from '@monaco-editor/react'
import './App.css'

const ranks = [
  ['Conditioned Player', '<600'],
  ['Newbie', '600+'],
  ['Class C', '800+'],
  ['Class B', '1000+'],
  ['Class A', '1200+'],
  ['Expert', '1500+'],
  ['Candidate Master', '1900+'],
  ['Master', '2100+'],
  ['International Master', '2300+'],
  ['Grandmaster', '2500+'],
  ['International Grandmaster', '2800+'],
  ['Overlord', '3000+ Custom Title'],
]

const achievements = [
  'Emperor Slayer',
  'King Slayer',
  'Underdog Legend',
  'Perfect Programmer',
]

const starterCode = {
  cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}`,
  python: `def solve():\n    # Write your solution here\n    pass\n\nif __name__ == "__main__":\n    solve()`,
}

function Brand() {
  return (
    <a className="brand" href="#lobby" aria-label="Code Duel home">
      <span className="brand-mark" aria-hidden="true">&gt;</span>
      <span>CODE DUEL</span>
    </a>
  )
}

function LobbyView({ isSearching, language, onJoinQueue, onLanguageChange, onPreviewArena }) {
  return (
    <div className="lobby" id="lobby">
      <header className="topbar">
        <Brand />
        <div className="topbar-account">
          <div className="account-rank">
            <span>Class C</span>
            <span className="account-elo mono">800</span>
          </div>
          <div className="streak"><span aria-hidden="true">🔥</span> <span className="mono">0d</span></div>
          <button className="button button-quiet" type="button">Sign In</button>
        </div>
      </header>

      <main className="lobby-content">
        <section className="lobby-hero" aria-labelledby="lobby-title">
          <p className="section-kicker mono">CODE DUEL / 01</p>
          <h1 id="lobby-title">The greatest programmer wasn&apos;t born,<br />they were made.</h1>
          <p className="lobby-subtitle">Pick a language. Find an opponent. Write the better solution.</p>

          <div className="language-control" aria-label="Choose a programming language">
            <button
              className={language === 'cpp' ? 'language-option is-selected' : 'language-option'}
              type="button"
              aria-pressed={language === 'cpp'}
              onClick={() => onLanguageChange('cpp')}
            >
              <span>C++</span> <span className="mono">20</span>
            </button>
            <button
              className={language === 'python' ? 'language-option is-selected' : 'language-option'}
              type="button"
              aria-pressed={language === 'python'}
              onClick={() => onLanguageChange('python')}
            >
              <span>Python</span> <span className="mono">3.14</span>
            </button>
          </div>

          <div className="queue-actions">
            <button
              className="button button-primary queue-button"
              type="button"
              onClick={onJoinQueue}
              disabled={isSearching}
            >
              {isSearching ? (
                <>
                  <span className="queue-indicator" aria-hidden="true" />
                  Searching for opponent...
                </>
              ) : (
                'Enter 1v1 Queue'
              )}
            </button>
            <button className="button button-secondary preview-button" type="button" onClick={onPreviewArena}>
              Preview Arena
              <span className="mono">↗</span>
            </button>
          </div>
          <p className="queue-note" role="status">
            {isSearching ? 'Queue connection is a backend placeholder.' : 'No match found until queue service is connected.'}
          </p>
        </section>

        <section className="rank-section" aria-labelledby="rank-title">
          <div className="section-heading">
            <div>
              <p className="section-kicker mono">RANK PROGRESSION</p>
              <h2 id="rank-title">Elo ladder</h2>
            </div>
            <span className="section-aside mono">CURRENT ELO / 800</span>
          </div>
          <div className="rank-grid">
            {ranks.map(([name, threshold]) => (
              <div className={name === 'Class C' ? 'rank-card is-current' : 'rank-card'} key={name}>
                <span className="rank-name">{name}</span>
                <span className="rank-threshold mono">{threshold}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="badge-section" aria-labelledby="badges-title">
          <div className="section-heading badge-heading">
            <div>
              <p className="section-kicker mono">MILESTONES</p>
              <h2 id="badges-title">Achievement badges</h2>
            </div>
            <span className="section-aside mono">0 / 4 UNLOCKED</span>
          </div>
          <div className="badge-list">
            {achievements.map((achievement) => (
              <div className="achievement-badge" key={achievement}>
                <span className="badge-symbol" aria-hidden="true">◇</span>
                <span>{achievement}</span>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="lobby-footer">
        <span>CODE DUEL</span>
        <span className="mono">QUEUE / MATCH / SUBMIT</span>
      </footer>
    </div>
  )
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, '0')
  const remainingSeconds = (seconds % 60).toString().padStart(2, '0')
  return `${minutes}:${remainingSeconds}`
}

function ArenaView({
  code,
  language,
  opponentSubmitted,
  runMessage,
  timeRemaining,
  onCodeChange,
  onRunSample,
  onSubmitCode,
}) {
  return (
    <main className="arena">
      <header className="arena-hud">
        <div className="hud-player hud-player-you">
          <span className="hud-name">You</span>
          <span className="hud-elo mono">800 Elo</span>
          <span className="hud-status hud-status-you">YOU</span>
        </div>
        <div className="match-timer mono" aria-label={`${formatTime(timeRemaining)} remaining`}>
          {formatTime(timeRemaining)}
        </div>
        <div className="hud-player hud-player-rival">
          <span className="hud-name">Rival</span>
          <span className="hud-elo mono">820 Elo</span>
          <span className={opponentSubmitted ? 'hud-status is-submitted' : 'hud-status'}>
            {opponentSubmitted ? 'Submitted!' : 'Coding...'}
          </span>
        </div>
      </header>

      <div className="arena-workspace">
        <section className="problem-panel" aria-labelledby="problem-title">
          <div className="problem-meta">
            <span className="section-kicker mono">PROBLEM / 014</span>
            <span className="problem-rating mono">RATING 820</span>
          </div>
          <h1 id="problem-title">Two Sum</h1>
          <p className="problem-summary">
            Given an array of integers <code>nums</code> and an integer <code>target</code>, return the indices
            of the two numbers that add up to <code>target</code>.
          </p>
          <p className="problem-copy">
            You may assume that each input has exactly one solution, and you may not use the same element twice.
            Return the answer in any order.
          </p>

          <div className="example-block">
            <h2>Example <span className="mono">1</span></h2>
            <div className="io-block">
              <span className="io-label mono">INPUT</span>
              <code>nums = [2, 7, 11, 15], target = 9</code>
            </div>
            <div className="io-block">
              <span className="io-label mono">OUTPUT</span>
              <code>[0, 1]</code>
            </div>
            <p className="example-explanation">Because nums[0] + nums[1] == 9, return [0, 1].</p>
          </div>

          <div className="constraints">
            <h2>Constraints</h2>
            <ul>
              <li><code>2 ≤ nums.length ≤ 10⁴</code></li>
              <li><code>-10⁹ ≤ nums[i] ≤ 10⁹</code></li>
              <li><code>-10⁹ ≤ target ≤ 10⁹</code></li>
            </ul>
          </div>
          <div className="problem-language mono">
            SUBMISSION LANGUAGE <span>{language === 'cpp' ? 'C++ 20' : 'Python 3.14'}</span>
          </div>
        </section>

        <section className="editor-panel" aria-label="Code editor">
          <div className="editor-toolbar">
            <span className="editor-file mono">{language === 'cpp' ? 'solution.cpp' : 'solution.py'}</span>
            <span className="editor-language">{language === 'cpp' ? 'C++ 20' : 'Python 3.14'}</span>
          </div>
          <div className="editor-container">
            <Editor
              height="100%"
              language={language === 'cpp' ? 'cpp' : 'python'}
              theme="vs-dark"
              value={code}
              onChange={(value) => onCodeChange(value ?? '')}
              options={{
                automaticLayout: true,
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
                fontSize: 13,
                lineHeight: 22,
                padding: { top: 18 },
                renderLineHighlight: 'line',
                roundedSelection: false,
                overviewRulerBorder: false,
                lineNumbersMinChars: 3,
              }}
            />
          </div>
          <div className="editor-footer">
            <span className="run-message" role="status">{runMessage}</span>
            <div className="editor-actions">
              <button className="button button-secondary run-button" type="button" onClick={onRunSample}>
                Run Sample
              </button>
              <button className="button button-primary submit-button" type="button" onClick={onSubmitCode}>
                Lock In &amp; Submit
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

function ResultModal({ onBackToLobby, onReviewArena }) {
  return (
    <div className="result-overlay">
      <section className="result-modal" role="dialog" aria-modal="true" aria-labelledby="result-title">
        <div className="result-heading">
          <span className="section-kicker mono">MATCH COMPLETE / PREVIEW RESULT</span>
          <span className="result-mark" aria-hidden="true">✓</span>
        </div>
        <p className="result-outcome mono">VICTORY</p>
        <h1 id="result-title">Well played.</h1>
        <p className="result-note">Demo outcome. Match evaluation will be connected to the backend.</p>

        <div className="elo-change">
          <span className="elo-change-label mono">ELO RATING</span>
          <div className="elo-values mono">
            <span>800</span><span className="elo-arrow">→</span><strong>824</strong>
            <span className="elo-gain">(+24)</span>
          </div>
        </div>

        <div className="tiebreaker">
          <p className="section-kicker mono">TIE-BREAK ORDER</p>
          <ol>
            <li><span className="tie-number mono">01</span><span>Correctness</span></li>
            <li><span className="tie-number mono">02</span><span>Execution / I/O Time</span></li>
            <li><span className="tie-number mono">03</span><span>Submission Timestamp</span></li>
          </ol>
        </div>

        <div className="unlocked-badge">
          <span className="badge-symbol" aria-hidden="true">◇</span>
          <span>
            <span className="unlocked-label mono">BADGE UNLOCKED</span>
            <strong>Emperor Slayer</strong>
          </span>
        </div>

        <div className="result-actions">
          <button className="button button-secondary" type="button" onClick={onBackToLobby}>Back to Lobby</button>
          <button className="button button-primary" type="button" onClick={onReviewArena}>Review Arena</button>
        </div>
      </section>
    </div>
  )
}

function App() {
  const [view, setView] = useState('lobby')
  const [language, setLanguage] = useState('cpp')
  const [code, setCode] = useState(starterCode.cpp)
  const [isSearching, setIsSearching] = useState(false)
  const [opponentSubmitted, setOpponentSubmitted] = useState(false)
  const [runMessage, setRunMessage] = useState('')
  const [timeRemaining, setTimeRemaining] = useState(30 * 60)

  useEffect(() => {
    if (view !== 'arena' || timeRemaining === 0) return undefined

    const timeout = window.setTimeout(() => setTimeRemaining(timeRemaining - 1), 1000)
    return () => window.clearTimeout(timeout)
  }, [timeRemaining, view])

  function onJoinQueue() {
    setIsSearching(true)
  }

  function onPreviewArena() {
    setTimeRemaining(30 * 60)
    setRunMessage('')
    setOpponentSubmitted(false)
    setView('arena')
  }

  function onLanguageChange(nextLanguage) {
    setLanguage(nextLanguage)
    setCode(starterCode[nextLanguage])
  }

  function onRunSample() {
    setRunMessage('Sample runner is not connected yet.')
  }

  function onSubmitCode() {
    setView('result')
  }

  function onBackToLobby() {
    setView('lobby')
  }

  function onReviewArena() {
    setView('arena')
  }

  return (
    <div className="app-shell">
      {view === 'lobby' ? (
        <LobbyView
          isSearching={isSearching}
          language={language}
          onJoinQueue={onJoinQueue}
          onLanguageChange={onLanguageChange}
          onPreviewArena={onPreviewArena}
        />
      ) : (
        <>
          <ArenaView
            code={code}
            language={language}
            opponentSubmitted={opponentSubmitted}
            runMessage={runMessage}
            timeRemaining={timeRemaining}
            onCodeChange={setCode}
            onRunSample={onRunSample}
            onSubmitCode={onSubmitCode}
          />
          {view === 'result' && (
            <ResultModal onBackToLobby={onBackToLobby} onReviewArena={onReviewArena} />
          )}
        </>
      )}
    </div>
  )
}

export default App
