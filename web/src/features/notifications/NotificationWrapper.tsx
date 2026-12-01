import { useNuiEvent } from '../../hooks/useNuiEvent';
import { toast, Toaster } from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import { Box, createStyles, keyframes } from '@mantine/core';
import React from 'react';
import tinycolor from 'tinycolor2';
import type { NotificationProps } from '../../typings';
import MarkdownComponents from '../../config/MarkdownComponents';
import LibIcon from '../../components/LibIcon';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { dps } from '../../theme';

// DPS: a notification is a pill. A dot on the left says what kind it is: green for good, red
// for bad, a quiet colour for plain. Then a bold title and a quiet detail on the same line.
// A script that sends its own icon gets that icon in place of the dot.

const useStyles = createStyles(() => ({
  container: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    width: 'fit-content',
    maxWidth: 340,
    height: 'fit-content',
    minHeight: 34,
    padding: '8px 18px 8px 13px',
    backgroundColor: dps.panel,
    color: dps.text,
    borderRadius: dps.panelRadius,
    fontFamily: 'Roboto',
    fontSize: 14,
    lineHeight: 1.35,
    boxShadow: dps.shadow,
  },
  dot: {
    display: 'block',
    flex: '0 0 auto',
    width: 10,
    height: 10,
    borderRadius: '50%',
  },
  icon: {
    flex: '0 0 auto',
    fontSize: 14,
  },
  body: {
    minWidth: 0,
    overflowWrap: 'anywhere',
  },
  title: {
    fontWeight: 700,
    marginRight: 7,
  },
  description: {
    display: 'inline',
    color: dps.quiet,
    '& p': { display: 'inline', margin: 0 },
    '& p + p::before': { content: '" "' },
  },
  // With no title, the detail is the message, so it takes the full text colour.
  alone: {
    color: dps.text,
    fontWeight: 500,
  },
}));

const createAnimation = (from: string, to: string, visible: boolean) =>
  keyframes({
    from: {
      opacity: visible ? 0 : 1,
      transform: `translate${from}`,
    },
    to: {
      opacity: visible ? 1 : 0,
      transform: `translate${to}`,
    },
  });

const getAnimation = (visible: boolean, position: string) => {
  const animationOptions = visible ? '0.2s ease-out forwards' : '0.4s ease-in forwards';
  let animation: { from: string; to: string };

  if (visible) {
    animation = position.includes('bottom') ? { from: 'Y(30px)', to: 'Y(0px)' } : { from: 'Y(-30px)', to: 'Y(0px)' };
  } else {
    if (position.includes('right')) {
      animation = { from: 'X(0px)', to: 'X(100%)' };
    } else if (position.includes('left')) {
      animation = { from: 'X(0px)', to: 'X(-100%)' };
    } else if (position === 'top-center') {
      animation = { from: 'Y(0px)', to: 'Y(-100%)' };
    } else if (position === 'bottom-center') {
      animation = { from: 'Y(0px)', to: 'Y(100%)' };
    } else {
      animation = { from: 'X(0px)', to: 'X(100%)' };
    }
  }

  return `${createAnimation(animation.from, animation.to, visible)} ${animationOptions}`;
};

/** The colour that says what kind of notification this is. */
const kindColour = (type?: string) => {
  switch (type) {
    case 'error':
      return dps.bad;
    case 'success':
      return dps.good;
    case 'warning':
      return dps.warn;
    default:
      return dps.quiet;
  }
};

/** The glyph that says what kind of notification this is, for the second look. */
const kindGlyph = (type?: string): IconProp => {
  switch (type) {
    case 'error':
      return 'xmark';
    case 'success':
      return 'check';
    case 'warning':
      return 'exclamation';
    default:
      return 'info';
  }
};

const STAGGER = 150;
let lastShownAt = 0;

// DPS: at most four blocks show in one corner of the screen. When a fifth arrives, the oldest
// fold into one line, "+2 more", so the stack never grows down into the key hint's lane. A
// notification is something that happened. A key hint is something to act on now.
const MOST_SHOWN = 4;
const MORE_FOR = 4000;

// `keep` marks bad news: an error or a warning. Those fold last, so a run of ordinary
// notifications from one script cannot push a warning off the screen before it is read.
type Shown = { id: string; until: number; keep: boolean };

/** Takes the oldest ordinary notification off the list, or the oldest of all if none is. */
const takeOldest = (list: Shown[], newest: string): Shown | undefined => {
  let at = list.findIndex((entry) => !entry.keep && entry.id !== newest);
  if (at === -1) at = 0;
  return list.splice(at, 1)[0];
};

/** What is on screen now, oldest first, for each corner of the screen. */
const shown: Record<string, Shown[]> = {};
/** How many have been folded away in this corner since its stack was last empty. */
const folded: Record<string, number> = {};

/**
 * Notes a notification as on screen, and says which older ones must fold to keep to the limit.
 * Returns how many are folded in this corner in all, or 0 when nothing had to fold.
 */
const makeRoom = (
  position: string,
  id: string,
  duration: number,
  keep: boolean
): { fold: string[]; more: number } => {
  const now = Date.now();
  const list = (shown[position] || []).filter((entry) => entry.until > now && entry.id !== id);

  // The stack emptied, so the count of what was folded starts again.
  if (list.length === 0) folded[position] = 0;

  list.push({ id, until: now + duration, keep });

  const fold: string[] = [];
  if (list.length > MOST_SHOWN) {
    // One of the four places goes to the "+N more" line.
    while (list.length > MOST_SHOWN - 1) {
      const oldest = takeOldest(list, id);
      if (oldest) fold.push(oldest.id);
    }
    folded[position] = (folded[position] || 0) + fold.length;
  } else if ((folded[position] || 0) > 0 && list.length > MOST_SHOWN - 1) {
    // The "+N more" line is already up and holds a place.
    const oldest = takeOldest(list, id);
    if (oldest) fold.push(oldest.id);
    folded[position] += 1;
  }

  shown[position] = list;
  return { fold, more: fold.length > 0 ? folded[position] : 0 };
};

let nextId = 0;

const Notifications: React.FC = () => {
  const { classes } = useStyles();

  useNuiEvent<NotificationProps>('notify', (data) => {
    if (!data.title && !data.description) return;

    // Every notification gets an id here, so the page can tell which ones are on screen.
    const toastId = data.id?.toString() ?? `dps-${(nextId += 1)}`;
    const duration = data.duration || 3000;
    let position = data.position || 'top-right';

    // Backwards compat with old notifications
    switch (position) {
      case 'top':
        position = 'top-center';
        break;
      case 'bottom':
        position = 'bottom-center';
        break;
    }

    const colour = data.iconColor ? tinycolor(data.iconColor).toRgbString() : kindColour(data.type);

    // Several notifications sent in the same moment arrive one after the other. Only the
    // second look uses this delay.
    const now = Date.now();
    const showAt = Math.max(now, lastShownAt + STAGGER);
    lastShownAt = showAt;
    const delay = showAt - now;

    // Keep to four. The oldest fold away, and one line says how many.
    const room = makeRoom(position, toastId, duration, data.type === 'error' || data.type === 'warning');
    room.fold.forEach((id) => toast.dismiss(id));

    if (room.more > 0) {
      const more = room.more;
      toast.custom(
        (t) => (
          <Box
            sx={{ animation: getAnimation(t.visible, position) }}
            data-visible={t.visible}
            className={`${classes.container} dps-notify dps-notify-more`}
          >
            <span className="dps-title">+{more} more</span>
          </Box>
        ),
        { id: `dps-more-${position}`, duration: MORE_FOR, position: position }
      );
    }

    toast.custom(
      (t) => (
        <Box
          sx={{
            animation: getAnimation(t.visible, position),
            ...data.style,
          }}
          style={{ ['--dps-delay' as string]: `${delay}ms` }}
          data-visible={t.visible}
          className={`${classes.container} dps-notify`}
        >
          {/* Flat: a dot, or the script's own icon. */}
          <span className="dps-notify-flat">
            {data.icon ? (
              <LibIcon
                icon={data.icon}
                fixedWidth
                className={classes.icon}
                style={{ color: colour }}
                animation={data.iconAnimation}
              />
            ) : (
              <span className={classes.dot} style={{ backgroundColor: colour }} />
            )}
          </span>
          {/* The second look: the sun, with a glyph for the kind. Hidden in Flat. */}
          <span className="dps-notify-mark" data-kind={data.type || 'inform'}>
            <LibIcon icon={data.icon || kindGlyph(data.type)} fixedWidth animation={data.iconAnimation} />
          </span>
          <div className={classes.body}>
            {data.title && <span className={`${classes.title} dps-title`}>{data.title}</span>}
            {data.description && (
              <ReactMarkdown
                components={MarkdownComponents}
                className={`${classes.description} ${data.title ? '' : classes.alone} description`}
              >
                {data.description}
              </ReactMarkdown>
            )}
          </div>
        </Box>
      ),
      {
        id: toastId,
        duration: duration,
        position: position,
      }
    );
  });

  return <Toaster gutter={10} />;
};

export default Notifications;
