import React, { act, useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { useReducedMotion } from 'framer-motion';
import { Reveal, SiteMotionButton, SiteMotionProvider } from './SiteMotion';

jest.mock('framer-motion', () => ({
  ...jest.requireActual('framer-motion'),
  useReducedMotion: jest.fn()
}));

const content = (
  <SiteMotionProvider>
    <Reveal as="main" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <Reveal as="section" id="price" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
        viewport={{ once: true }} transition={{ delay: 10 }}>
        <input aria-label="Quantity" defaultValue="3" />
      </Reveal>
    </Reveal>
    <SiteMotionButton />
  </SiteMotionProvider>
);

function firstRender(reduced) {
  useReducedMotion.mockReturnValue(reduced);
  const host = document.createElement('div');
  const root = createRoot(host);
  const previous = globalThis.IS_REACT_ACT_ENVIRONMENT;
  const observer = window.IntersectionObserver;
  // Never mark the section in view. Its text must already be visible.
  window.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let firstFrame;
  function Capture() {
    useLayoutEffect(() => {
      firstFrame = host.cloneNode(true);
    }, []);
    return content;
  }
  try {
    act(() => root.render(<Capture />));
    return firstFrame;
  } finally {
    act(() => root.unmount());
    globalThis.IS_REACT_ACT_ENVIRONMENT = previous;
    if (observer) window.IntersectionObserver = observer;
    else delete window.IntersectionObserver;
  }
}

test('reduced motion shows page and delayed in-view text on the first render', () => {
  const host = firstRender(true);
  for (const node of [host.querySelector('main'), host.querySelector('section#price')]) {
    expect(node.style.opacity).toBe('1');
    expect(['', 'none']).toContain(node.style.transform);
    expect(node.hasAttribute('data-reveal')).toBe(true);
    expect(node.hasAttribute('initial')).toBe(false);
    expect(node.hasAttribute('viewport')).toBe(false);
  }
});

test('ordinary entrances retain their starting state', () => {
  const host = firstRender(false);
  expect(host.querySelector('main').style.opacity).toBe('0');
  expect(host.querySelector('section').style.opacity).toBe('0');
});

test('pausing a reveal keeps the existing form and its input value', () => {
  useReducedMotion.mockReturnValue(false);
  const host = document.createElement('div');
  const root = createRoot(host);
  const previous = globalThis.IS_REACT_ACT_ENVIRONMENT;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    act(() => root.render(
      <SiteMotionProvider>
        <Reveal as="section" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <input aria-label="Quantity" defaultValue="3" />
        </Reveal>
        <SiteMotionButton />
      </SiteMotionProvider>
    ));
    const input = host.querySelector('input');
    input.value = '12';
    act(() => host.querySelector('button').click());
    expect(input.closest('.site-motion-paused [data-reveal]')).not.toBeNull();
    expect(host.querySelector('input')).toBe(input);
    expect(input.value).toBe('12');
    act(() => host.querySelector('button').click());
    expect(input.closest('.site-motion-paused')).toBeNull();
    expect(host.querySelector('input')).toBe(input);
    expect(input.value).toBe('12');
  } finally {
    act(() => root.unmount());
    globalThis.IS_REACT_ACT_ENVIRONMENT = previous;
  }
});
