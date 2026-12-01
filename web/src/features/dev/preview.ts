// DPS: open one prompt by the page's address, for taking a picture of it.
//
//   .../index.html#show=menu      the list menu, as an admin menu would use it
//   .../index.html#show=context   the context menu
//
// The developer drawer opens a prompt with a click, and its sample data only runs in
// development mode. This opens a prompt with no click, in a built page, so a browser with no
// window can load the page and save a picture. That is how previews are made without a window
// appearing on anyone's screen.
//
// It runs in a browser only. It is never reached in game.

type Sample = { action: string; data: unknown };

const SAMPLES: Record<string, Sample[]> = {
  menu: [
    {
      action: 'setMenu',
      data: {
        position: 'top-left',
        title: 'Admin menu',
        items: [
          { label: 'Player management', icon: 'users', description: 'Kick, ban, spectate and revive' },
          { label: 'Noclip', icon: 'ghost', checked: false },
          { label: 'God mode', icon: 'shield-halved', checked: true },
          { label: 'Weather', icon: 'cloud-sun', values: ['Clear', 'Overcast', 'Rain', 'Thunder'], defaultIndex: 1 },
          { label: 'Time of day', icon: 'clock', values: ['Morning', 'Noon', 'Evening', 'Night'], defaultIndex: 2 },
          { label: 'Vehicle', icon: 'car-side', description: 'Spawn, fix and delete' },
          { label: 'Teleport to waypoint', icon: 'location-dot' },
          { label: 'Server announcement', icon: 'bullhorn' },
        ],
      },
    },
  ],
  context: [
    {
      action: 'showContext',
      data: {
        title: 'Vehicle garage',
        options: [
          { title: 'Sultan RS', description: 'Parked. Fuel 62%', icon: 'car-side', arrow: true },
          { title: 'Karin Kuruma', description: 'Parked. Engine damaged', icon: 'car-side', arrow: true },
          { title: 'Bati 801', description: 'Impounded', icon: 'motorcycle', disabled: true },
          { title: 'Store this vehicle', icon: 'warehouse' },
        ],
      },
    },
  ],
};

/** Opens the prompt named in the address, if there is one and it is known. */
export const showFromAddress = () => {
  const name = new URLSearchParams(window.location.hash.slice(1)).get('show');
  const sample = name ? SAMPLES[name] : undefined;
  if (!sample) return;

  // A picture of a prompt does not want the developer drawer's button in the corner.
  document.body.dataset.preview = 'picture';

  // A moment after the page has drawn, so the prompt's own listener is in place.
  window.setTimeout(() => {
    for (const event of sample) {
      window.dispatchEvent(new MessageEvent('message', { data: { action: event.action, data: event.data } }));
    }
  }, 400);
};
