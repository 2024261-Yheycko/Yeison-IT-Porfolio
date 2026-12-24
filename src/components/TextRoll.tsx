import { Fragment, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useTextCycle, type TextCycle } from "@/hooks/useTextCycle";

/** Props for {@link TextRoll}. */
export interface TextRollProps {
  /** The phrases to rotate through. The widest one sets the width, so the layout never jumps. */
  phrases: readonly string[];
  /** Time each phrase stays, in ms. Ignored when `cycle` is passed. */
  interval?: number;
  className?: string;
  /** Shared cycle from useTextCycle, so several TextRolls change in step. */
  cycle?: TextCycle;
  /** Extra delay before this roll starts, in ms. Used to stagger the line under the role. */
  delay?: number;
  /** Animate whole words instead of single letters. */
  wordRoll?: boolean;
  /** Plain white text or the brand gradient. */
  tone?: "white" | "gradient";
}

/** Default time each phrase is shown when TextRoll runs its own cycle. */
const DEFAULT_INTERVAL_MS = 3500;

// Animation timings. ROLL_MS must match the 350ms in the text-roll keyframes in index.css.
const ROLL_MS = 350;
/** The new phrase starts after the old one has mostly left. */
const ENTER_OFFSET_MS = 220;
const LETTER_STAGGER_MS = 20;
const WORD_STAGGER_MS = 70;
const OUT_LETTER_STAGGER_MS = 5;
/** Cap on the outgoing letter stagger, so long phrases still leave quickly. */
const OUT_LETTER_MAX_DELAY_MS = 60;
const OUT_WORD_STAGGER_MS = 15;

/**
 * Rolls between phrases, letter by letter or word by word. It's decorative: it's aria-hidden,
 * and the hero heading carries the real text for screen readers. With reduced motion it just
 * shows the first phrase.
 */
export default function TextRoll({ phrases, interval = DEFAULT_INTERVAL_MS, className = "", cycle, delay = 0, wordRoll = false, tone = "gradient" }: TextRollProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const localCycle = useTextCycle(rootRef, phrases.length, interval, !cycle);
  const state = cycle ?? localCycle;
  const reducedMotion = state.reducedMotion;
  const [leavingDone, setLeavingDone] = useState(0);
  const [animationDone, setAnimationDone] = useState(0);
  const incoming = phrases[reducedMotion ? 0 : state.index] ?? "";
  const outgoing = reducedMotion || state.previous < 0 || leavingDone === state.turn ? "" : phrases[state.previous] ?? "";
  const rolling = !reducedMotion && state.turn > 0 && animationDone !== state.turn;

  useEffect(() => {
    if (!state.turn || reducedMotion) return;
    const turn = state.turn;
    // Animation events remove each face; this also guarantees cleanup if events
    // are suppressed (hidden tabs, reduced motion changes, or test environments).
    const removeOutgoing = setTimeout(() => {
      setLeavingDone(turn);
    }, delay + (wordRoll ? Math.max(0, (phrases[state.previous] ?? "").split(" ").length - 1) * OUT_WORD_STAGGER_MS + ROLL_MS : OUT_LETTER_MAX_DELAY_MS + ROLL_MS));
    const finish = setTimeout(() => {
      setLeavingDone(turn);
      setAnimationDone(turn);
    }, delay + ENTER_OFFSET_MS + Math.max(0, wordRoll ? incoming.split(" ").length - 1 : Array.from(incoming).length - 1) * (wordRoll ? WORD_STAGGER_MS : LETTER_STAGGER_MS) + ROLL_MS);
    return () => { clearTimeout(removeOutgoing); clearTimeout(finish); };
  }, [state.turn, state.previous, incoming, reducedMotion, delay, wordRoll, phrases]);

  const renderWords = (phrase: string, leaving: boolean) => {
    let letterIndex = 0;
    return phrase.split(" ").map((word, wordIndex) => {
      if (wordIndex > 0) letterIndex++;
      const letters = Array.from(word).map(character => {
        const index = letterIndex++;
        const style = { "--roll-delay": `${delay + (leaving ? Math.min(index * OUT_LETTER_STAGGER_MS, OUT_LETTER_MAX_DELAY_MS) : ENTER_OFFSET_MS + index * LETTER_STAGGER_MS)}ms` } as CSSProperties;
        return leaving ? (
          <OutgoingLetter key={index} character={character} style={style} tone={tone} />
        ) : (
          <span key={index} className={`text-roll__letter ${tone === "gradient" ? "gradient-text" : ""}`} data-character={character} style={style}>{character}</span>
        );
      });
      return (
        <Fragment key={wordIndex}>
          {wordIndex > 0 && <span className="text-roll__space" data-character={leaving ? undefined : " "}> </span>}
          {wordRoll && leaving ? (
            <OutgoingWord word={word} tone={tone} style={{ "--roll-delay": `${delay + wordIndex * OUT_WORD_STAGGER_MS}ms` } as CSSProperties} />
          ) : (
            <span className="text-roll__word" style={wordRoll ? { "--roll-delay": `${delay + ENTER_OFFSET_MS + wordIndex * WORD_STAGGER_MS}ms` } as CSSProperties : undefined}>
              {wordRoll ? Array.from(word).map((character, index) => <span key={index} className={`text-roll__letter ${tone === "gradient" ? "gradient-text" : ""}`} data-character={character}>{character}</span>) : letters}
            </span>
          )}
        </Fragment>
      );
    });
  };

  return (
    <span ref={rootRef} aria-hidden="true" className={`text-roll ${className}`}>
      {/* Invisible copies of every phrase stacked in one grid cell, so the box is always as wide as the longest. */}
      {phrases.map((phrase, index) => (
        <span key={index} className="text-roll__measure" data-phrase={phrase} />
      ))}
      <span key={reducedMotion ? "static" : state.turn} className="text-roll__stage" data-rolling={rolling ? "true" : undefined} data-word-roll={wordRoll ? "true" : undefined}>
        <span className="text-roll__incoming">{renderWords(incoming, false)}</span>
        {outgoing && <span className="text-roll__outgoing" aria-hidden="true">{renderWords(outgoing, true)}</span>}
      </span>
    </span>
  );
}

/** A letter of the old phrase. Removes itself when its exit animation ends. */
function OutgoingLetter({ character, style, tone }: { character: string; style: CSSProperties; tone: "white" | "gradient" }) {
  const [finished, setFinished] = useState(false);
  if (finished) return null;
  return (
    <span className={`text-roll__letter text-roll__old-letter ${tone === "gradient" ? "gradient-text" : ""}`} style={style}
      onAnimationEnd={() => setFinished(true)}>{character}</span>
  );
}

/** A word of the old phrase. Removes itself when its exit animation ends. */
function OutgoingWord({ word, style, tone }: { word: string; style: CSSProperties; tone: "white" | "gradient" }) {
  const [finished, setFinished] = useState(false);
  if (finished) return null;
  return <span className="text-roll__word text-roll__old-word" style={style} onAnimationEnd={() => setFinished(true)}>
    {Array.from(word).map((character, index) => <span key={index} className={`text-roll__letter ${tone === "gradient" ? "gradient-text" : ""}`}>{character}</span>)}
  </span>;
}
