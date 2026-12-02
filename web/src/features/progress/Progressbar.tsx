import React from 'react';
import { Box, createStyles, Text } from '@mantine/core';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { fetchNui } from '../../utils/fetchNui';
import ScaleFade from '../../transitions/ScaleFade';
import type { ProgressbarProps } from '../../typings';
import { dps } from '../../theme';

// DPS: a small panel with a label and a pill track. The fill is the text colour, never the
// action orange: a wait is not something you press.
const useStyles = createStyles(() => ({
  wrapper: {
    width: '100%',
    height: '20%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    bottom: 0,
    position: 'absolute',
  },
  container: {
    width: 260,
    padding: '10px 16px 13px',
    borderRadius: dps.panelRadius,
    backgroundColor: dps.panel,
    boxShadow: dps.shadow,
  },
  label: {
    maxWidth: '100%',
    marginBottom: 7,
    textOverflow: 'ellipsis',
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    fontSize: 14,
    fontWeight: 500,
    lineHeight: 'normal',
    color: dps.text,
  },
  track: {
    height: 8,
    borderRadius: dps.pill,
    backgroundColor: dps.row,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: dps.pill,
    backgroundColor: dps.text,
  },
}));

const Progressbar: React.FC = () => {
  const { classes } = useStyles();
  const [visible, setVisible] = React.useState(false);
  const [label, setLabel] = React.useState('');
  const [duration, setDuration] = React.useState(0);

  // The number shown beside the label in the second look. Flat does not show it.
  const [percent, setPercent] = React.useState(0);
  const ticker = React.useRef<number | null>(null);

  const stopTicker = () => {
    if (ticker.current !== null) window.clearInterval(ticker.current);
    ticker.current = null;
  };

  useNuiEvent('progressCancel', () => {
    stopTicker();
    setVisible(false);
  });

  useNuiEvent<ProgressbarProps>('progress', (data) => {
    setVisible(true);
    setLabel(data.label);
    setDuration(data.duration);

    stopTicker();
    setPercent(0);
    const startedAt = Date.now();
    ticker.current = window.setInterval(() => {
      const done = Math.min(100, Math.floor(((Date.now() - startedAt) / Math.max(1, data.duration)) * 100));
      setPercent(done);
      if (done >= 100) stopTicker();
    }, 100);
  });

  React.useEffect(() => stopTicker, []);

  return (
    <>
      <Box className={classes.wrapper}>
        <ScaleFade visible={visible} onExitComplete={() => fetchNui('progressComplete')}>
          <Box className={`${classes.container} dps-panel dps-progress`}>
            <div className="dps-progress-head">
              {label && <Text className={`${classes.label} dps-title`}>{label}</Text>}
              <span className="dps-progress-pct">{percent}%</span>
            </div>
            <Box className={`${classes.track} dps-progress-track`}>
              <Box
                className={`${classes.bar} dps-progress-fill`}
                onAnimationEnd={() => setVisible(false)}
                sx={{
                  animation: 'progress-bar linear',
                  animationDuration: `${duration}ms`,
                }}
              />
            </Box>
          </Box>
        </ScaleFade>
      </Box>
    </>
  );
};

export default Progressbar;
