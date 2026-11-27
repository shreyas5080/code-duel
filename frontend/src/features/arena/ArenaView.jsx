import Editor from '@monaco-editor/react'
import { formatTime } from './arenaData.js'

export default function ArenaView({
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
