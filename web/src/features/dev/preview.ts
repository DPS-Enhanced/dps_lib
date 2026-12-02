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
  // The character screen as qbx_core sends it: twelve details on each character's card.
  'chars-now': [
    {
      action: 'showContext',
      data: {
        title: 'Your characters',
        canClose: false,
        options: [
          {
            title: 'Marcus Vale',
            icon: 'user',
            metadata: {
              Name: 'Marcus Vale',
              Gender: 'Male',
              Birthdate: '1990-04-12',
              Nationality: 'American',
              'Account Number': 'US07QBX4188203771',
              Bank: '48,250',
              Cash: '1,180',
              Job: 'Los Santos Police Department',
              'Job Grade': 'Sergeant',
              Gang: 'No Gang',
              'Gang Grade': 'Unaffiliated',
              'Phone Number': '5550148',
            },
          },
          { title: 'Dana Reyes', icon: 'user' },
          { title: 'Empty slot', icon: 'user', description: 'Create a new character' },
        ],
      },
    },
  ],
  // The same screen, trimmed: what tells two characters apart, and nothing else.
  'chars-trim': [
    {
      action: 'showContext',
      data: {
        title: 'Your characters',
        canClose: false,
        options: [
          {
            title: 'Marcus Vale',
            description: 'Sergeant, LSPD',
            icon: 'user',
            metadata: {
              Job: 'Los Santos Police Department',
              Rank: 'Sergeant',
              Cash: '$1,180',
              Bank: '$48,250',
              Phone: '555-0148',
            },
          },
          { title: 'Dana Reyes', description: 'Paramedic, SAMS', icon: 'user' },
          { title: 'Empty slot', icon: 'user', description: 'Create a new character' },
        ],
      },
    },
  ],
};

/** Opens the prompt named in the address, if there is one and it is known. */
export const showFromAddress = () => {
  const asked = new URLSearchParams(window.location.hash.slice(1));
  const name = asked.get('show');
  const sample = name ? SAMPLES[name] : undefined;
  if (!sample) return;

  // "&point=0" puts the pointer on a menu row, counted from 0, so the card beside it shows.
  // A browser with no window has no pointer, so the page does it for itself.
  const point = asked.get('point');
  if (point !== null) {
    window.setTimeout(() => {
      const row = document.querySelectorAll('.dps-row')[Number(point) || 0];
      if (row) row.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, relatedTarget: document.body }));
    }, 900);
  }

  // A picture of a prompt does not want the developer drawer's button in the corner.
  document.body.dataset.preview = 'picture';

  // A moment after the page has drawn, so the prompt's own listener is in place.
  window.setTimeout(() => {
    for (const event of sample) {
      window.dispatchEvent(new MessageEvent('message', { data: { action: event.action, data: event.data } }));
    }
  }, 400);
};
