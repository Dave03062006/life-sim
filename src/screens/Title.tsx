import { DeskLife } from '../ui/desk/DeskLife'
import { AnimatePresence } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { downloadText, exportText, importText } from '../app/backup'
import { GAME_NAME, MEDICAL_NOTE } from '../app/name'
import { useApp } from '../app/store'
import type { SaveFile } from '../engine/save/saves'
import { useSettings } from '../engine/settings'
import { stageOf } from '../life/stages'
import { scenePath, uiArt } from '../styles/art'
import { useReducedMotion } from '../ui/useReducedMotion'
import { ConfirmDialog } from './ConfirmDialog'
import { TopBar } from './TopBar'

export const COVER_MS = 700

/** Where every visit starts: carry on with the active life, or roll a new one. */
export function Title() {
  const life = useApp((s) => s.life)
  const pastCount = useApp((s) => s.past.length)
  const settings = useApp((s) => s.settingsOpen)
  const { continueLife, newRoll, showPast } = useApp.getState()
  const [incoming, setIncoming] = useState<SaveFile | null>(null)
  const [bad, setBad] = useState(false)
  const pick = useRef<HTMLInputElement>(null)
  const first = useRef<HTMLButtonElement>(null)
  const skin = useSettings((s) => s.style)
  const reduced = useReducedMotion()
  const [opening, setOpening] = useState(false)
  const hasIncoming = useRef(false)
  useEffect(() => {
    hasIncoming.current = incoming !== null || settings
  }, [incoming, settings])
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => first.current?.focus(), [])
  useEffect(() => () => clearTimeout(timer.current), [])
  const start = () => {
    if (opening) return
    if (reduced) return newRoll()
    setOpening(true)
    timer.current = setTimeout(() => {
      if (hasIncoming.current) setOpening(false) // an import or the settings arrived mid-opening: let them be answered first
      else newRoll()
    }, COVER_MS)
  }
  const wide = uiArt('start', skin)
  const tall = uiArt('start-tall', skin)
  const stand = scenePath(life ? stageOf(life.age).id : 'baby', life?.gender ?? 'female', skin)
  const room = {
    '--room': `url("${wide ?? stand}")`,
    '--room-tall': `url("${tall ?? wide ?? stand}")`,
  } as CSSProperties
  return (
    <>
      <DeskLife panelOpen={settings || incoming !== null} ladybug={false} />
      <TopBar inert={incoming !== null} />
      <div className={wide ? 'diary-room' : 'diary-room diary-room-blur'} style={room} aria-hidden="true" />
      <div className="diary-book">
        <div className="diary-under" aria-hidden="true" />
        <main className={opening ? 'screen title diary-cover opening' : 'screen title diary-cover'} inert={settings || incoming !== null || opening}>
          <div className="diary-batik" aria-hidden="true" />
          <div className="diary-label paper">
            <h1>{GAME_NAME}</h1>
            {!life && <p className="note">Live one life, a year at a time. Spend each year's energy, play the moments, and see who you become.</p>}
            {life && (
              <p className="note">
                {life.name}, aged {life.age}
              </p>
            )}
            <div className="row">
              {life && (
                <button ref={first} className="primary" onClick={continueLife}>
                  Continue
                </button>
              )}
              <button ref={life ? undefined : first} className={life ? 'ghost' : 'primary'} onClick={start}>
                Start a life
              </button>
            </div>
            <p role="alert">{bad ? "That file isn't a life-sim save, or it's damaged." : ''}</p>
            <p className="note">{MEDICAL_NOTE}</p>
          </div>
          <div className="diary-tabs">
            {pastCount > 0 && (
              <button className="ghost" onClick={showPast}>
                Past lives ({pastCount})
              </button>
            )}
            <button
              className="ghost"
              onClick={() => {
                const { life, past } = useApp.getState()
                downloadText('life-sim-saves.json', exportText({ version: 5, active: life, past }))
              }}
            >
              Export
            </button>
            <button className="ghost" onClick={() => pick.current?.click()}>
              Import
            </button>
            <input
              ref={pick}
              type="file"
              accept=".json,application/json"
              aria-label="Import file"
              tabIndex={-1}
              style={{ display: 'none' }}
              onChange={async (e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (!file) return
                let parsed = null
                try {
                  parsed = importText(await file.text())
                } catch {
                  // an unreadable file is reported like a bad one
                }
                setBad(!parsed)
                setIncoming(parsed)
              }}
            />
          </div>
        </main>
      </div>
      <AnimatePresence>
      {incoming && (
        <ConfirmDialog
          title="Import saves"
          yes="Replace"
          no="Keep mine"
          onAnswer={(yes) => {
            if (yes) useApp.getState().replaceSaves(incoming)
            setIncoming(null)
          }}
        >
          Replace your current life and past lives with this file?
        </ConfirmDialog>
      )}
      </AnimatePresence>
    </>
  )
}
