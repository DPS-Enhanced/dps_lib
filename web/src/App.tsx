import Notifications from './features/notifications/NotificationWrapper';
import CircleProgressbar from './features/progress/CircleProgressbar';
import Progressbar from './features/progress/Progressbar';
import TextUI from './features/textui/TextUI';
import InputDialog from './features/dialog/InputDialog';
import ContextMenu from './features/menu/context/ContextMenu';
import { useNuiEvent } from './hooks/useNuiEvent';
import { setClipboard } from './utils/setClipboard';
import { fetchNui } from './utils/fetchNui';
import AlertDialog from './features/dialog/AlertDialog';
import ListMenu from './features/menu/list';
import Dev from './features/dev';
import { isEnvBrowser } from './utils/misc';
import SkillCheck from './features/skillcheck';
import RadialMenu from './features/menu/radial';
import { theme } from './theme';
import { MantineProvider } from '@mantine/core';
import { useConfig } from './providers/ConfigProvider';

const App: React.FC = () => {
  const { config } = useConfig();

  useNuiEvent('setClipboard', (data: string) => {
    setClipboard(data);
  });

  fetchNui('init');

  return (
    // DPS: the theme file has the last word. Stock ox_lib let two server settings
    // (ox:primaryColor and ox:primaryShade) override the accent. Here the look is set in one
    // place, web/src/theme/index.ts, so those two settings no longer change anything.
    <MantineProvider withNormalizeCSS withGlobalStyles theme={{ ...config, ...theme }}>
      {/* DPS: the sun, as a paint any drawn shape can use. The second look fills rings with it. */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <linearGradient id="dps-sun" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffc24a" />
            <stop offset="0.48" stopColor="#ff8a3d" />
            <stop offset="1" stopColor="#ff5c8a" />
          </linearGradient>
        </defs>
      </svg>
      <Progressbar />
      <CircleProgressbar />
      <Notifications />
      <TextUI />
      <InputDialog />
      <AlertDialog />
      <ContextMenu />
      <ListMenu />
      <RadialMenu />
      <SkillCheck />
      {isEnvBrowser() && <Dev />}
    </MantineProvider>
  );
};

export default App;
