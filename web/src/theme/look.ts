// DPS: which look the page is drawn in.
//
//   second  the DPS look, version 2, laid over the components by looks.css. In game the page
//           always wears this one (see the last lines of main.tsx).
//   flat    what the components draw by themselves: pills on solid navy. For comparison in a
//           browser only.
//
// The look is one attribute on the body, so no component has to know. Switching it is for a
// preview in a browser.

export type Look = 'flat' | 'second';

const lookListeners = new Set<(look: Look) => void>();
const backingListeners = new Set<(on: boolean) => void>();

export const getLook = (): Look => (document.body.dataset.look === 'second' ? 'second' : 'flat');

/** The second look is drawn for a screen 1080 high and scales with the screen. */
const applyScale = () => {
  document.body.style.setProperty('--dps-scale', String(Math.max(0.6, window.innerHeight / 1080)));
};

let scaling = false;

export const setLook = (look: unknown) => {
  const next: Look = look === 'second' ? 'second' : 'flat';

  if (next === 'second') {
    document.body.dataset.look = 'second';
    applyScale();
    if (!scaling) {
      scaling = true;
      window.addEventListener('resize', applyScale);
    }
  } else {
    delete document.body.dataset.look;
  }

  lookListeners.forEach((listener) => listener(next));
};

export const onLookChange = (listener: (look: Look) => void) => {
  lookListeners.add(listener);
  return () => {
    lookListeners.delete(listener);
  };
};

// "Backing": a strip of haze behind words that sit straight on the world, for when a bright sky
// would swallow them. Off unless turned on.

export const getBacking = (): boolean => document.body.dataset.backing === 'on';

export const setBacking = (on: unknown) => {
  const next = on === true || on === 'on';

  if (next) document.body.dataset.backing = 'on';
  else delete document.body.dataset.backing;

  backingListeners.forEach((listener) => listener(next));
};

export const onBackingChange = (listener: (on: boolean) => void) => {
  backingListeners.add(listener);
  return () => {
    backingListeners.delete(listener);
  };
};
