import React, { createContext, useContext, useEffect, useState } from 'react';
import { motion, MotionConfig, useReducedMotion } from 'framer-motion';
const Context = createContext({ motionOff: false, skipEntrance: false, paused: false, toggle: () => {} });
export const useSiteMotion = () => useContext(Context);
export function SiteMotionProvider({ children }) {
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const motionOff = paused || (ready && reduced);
  return <Context.Provider value={{ motionOff, skipEntrance: paused || reduced, paused, toggle: () => setPaused((value) => !value) }}>
    <MotionConfig reducedMotion={motionOff ? 'always' : 'user'}>
      <div className={motionOff ? 'site-motion-paused' : undefined}>{children}</div>
    </MotionConfig>
  </Context.Provider>;
}
// MotionConfig suppresses transforms but leaves opacity transitions enabled.
// The prerender already shows the text. Honor reduced motion on the very first
// client render, before the provider's post-hydration effect and any scroll.
export function Reveal({ as, initial, animate, whileInView, transition, viewport, ...props }) {
  const Tag = motion[as];
  const { skipEntrance } = useSiteMotion();
  const animation = skipEntrance
    ? { initial: false, animate: animate || whileInView, transition: { duration: 0 } }
    : { initial, animate, whileInView, transition, viewport };
  return <Tag data-reveal="" {...props} {...animation} />;
}

export function SiteMotionButton() {
  const { paused, toggle } = useSiteMotion();
  return <button type="button" className="cookie-settings-button" aria-pressed={paused} onClick={toggle}>{paused ? 'Resume animations' : 'Pause animations'}</button>;
}
