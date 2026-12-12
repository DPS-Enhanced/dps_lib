import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './looks.css';
import App from './App';
import { setBacking, setLook } from './theme/look';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { far } from '@fortawesome/free-regular-svg-icons';
import { fab } from '@fortawesome/free-brands-svg-icons';
import { library } from '@fortawesome/fontawesome-svg-core';
import { isEnvBrowser } from './utils/misc';
import LocaleProvider from './providers/LocaleProvider';
import ConfigProvider from './providers/ConfigProvider';
import ErrorBoundary from './providers/errorBoundary';

library.add(fas, far, fab);

if (isEnvBrowser()) {
  const root = document.getElementById('root');

  // https://i.imgur.com/iPTAdYV.png - Night time img
  root!.style.backgroundImage = 'url("https://i.imgur.com/3pzRj9n.png")';
  root!.style.backgroundSize = 'cover';
  root!.style.backgroundRepeat = 'no-repeat';
  root!.style.backgroundPosition = 'center';

  // DPS: in a browser the look can be switched for a preview, three ways: the switch in the
  // developer drawer, window.dpsLook('second'), or a message { action: 'dpsLook', data: 'second' }.
  // The same for the backing: window.dpsBacking(true), or { action: 'dpsBacking', data: true }.
  // None of this runs in game, where the page always wears the DPS look (version 2).
  const preview = window as unknown as { dpsLook: typeof setLook; dpsBacking: typeof setBacking };
  preview.dpsLook = setLook;
  preview.dpsBacking = setBacking;
  window.addEventListener('message', (event) => {
    if (event.data?.action === 'dpsLook') setLook(event.data.data);
    if (event.data?.action === 'dpsBacking') setBacking(event.data.data);
  });
}

// DPS: the DPS look (version 2, in looks.css) is what the page wears. The plain Flat look is
// kept for comparison in a browser only: open the page with #flat on the end of the address.
setLook(isEnvBrowser() && window.location.hash === '#flat' ? 'flat' : 'second');

const root = document.getElementById('root');

createRoot(root!).render(
  <StrictMode>
    <LocaleProvider>
      <ConfigProvider>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </ConfigProvider>
    </LocaleProvider>
  </StrictMode>
);

// DPS: in a browser, "#show=menu" on the end of the address opens that prompt with no click.
// See features/dev/preview.ts.
if (isEnvBrowser()) import('./features/dev/preview').then((preview) => preview.showFromAddress());
