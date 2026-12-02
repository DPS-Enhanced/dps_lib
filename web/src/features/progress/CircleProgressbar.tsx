import React from 'react';
import { Box, createStyles, keyframes, RingProgress, Stack, Text } from '@mantine/core';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { fetchNui } from '../../utils/fetchNui';
import ScaleFade from '../../transitions/ScaleFade';
import type { CircleProgressbarProps } from '../../typings';
import { dps } from '../../theme';

// DPS: a round panel with a ring. The fill is the text colour, never the action orange.
// The number sits in the middle. A label, when there is one, rides in a pill underneath.

const SIZE = 76;
const THICKNESS = 6;
// The r of the ring's circle, as Mantine draws it.
const R = (SIZE - THICKNESS * 2) / 2;

const progressCircle = keyframes({
  '0%': { strokeDasharray: `0, ${R * 2 * Math.PI}` },
  '100%': { strokeDasharray: `${R * 2 * Math.PI}, 0` },
});

const useStyles = createStyles((_theme, params: { position: 'middle' | 'bottom'; duration: number }) => ({
  container: {
    width: '100%',
    height: params.position === 'middle' ? '100%' : '20%',
    bottom: 0,
    position: 'absolute',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  panel: {
    width: SIZE,
    height: SIZE,
    borderRadius: '50%',
    backgroundColor: dps.panel,
    boxShadow: dps.shadow,
  },
  progress: {
    '> svg > circle:nth-of-type(1)': {
      stroke: dps.row,
    },
    // Grabs the first section and animates it.
    '> svg > circle:nth-of-type(2)': {
      transition: 'none',
      animation: `${progressCircle} linear forwards`,
      animationDuration: `${params.duration}ms`,
    },
  },
  value: {
    textAlign: 'center',
    fontWeight: 700,
    fontSize: 16,
    lineHeight: 'normal',
    color: dps.text,
    fontVariantNumeric: 'tabular-nums',
  },
  label: {
    marginTop: 8,
    padding: '4px 14px',
    borderRadius: dps.pill,
    backgroundColor: dps.panel,
    boxShadow: dps.shadow,
    fontSize: 13,
    fontWeight: 500,
    lineHeight: 'normal',
    color: dps.text,
    maxWidth: 260,
    textOverflow: 'ellipsis',
    overflow: 'hidden',
    whiteSpace: 'nowrap',
  },
  wrapper: {
    marginTop: params.position === 'middle' ? 25 : undefined,
  },
}));

const CircleProgressbar: React.FC = () => {
  const [visible, setVisible] = React.useState(false);
  const [progressDuration, setProgressDuration] = React.useState(0);
  const [position, setPosition] = React.useState<'middle' | 'bottom'>('middle');
  const [value, setValue] = React.useState(0);
  const [label, setLabel] = React.useState('');
  const { classes } = useStyles({ position, duration: progressDuration });

  useNuiEvent('progressCancel', () => {
    setValue(99);
    setVisible(false);
  });

  useNuiEvent<CircleProgressbarProps>('circleProgress', (data) => {
    if (visible) return;
    setVisible(true);
    setValue(0);
    setLabel(data.label || '');
    setProgressDuration(data.duration);
    setPosition(data.position || 'middle');
    const onePercent = data.duration * 0.01;
    const updateProgress = setInterval(() => {
      setValue((previousValue) => {
        const newValue = previousValue + 1;
        newValue >= 100 && clearInterval(updateProgress);
        return newValue;
      });
    }, onePercent);
  });

  return (
    <>
      <Stack spacing={0} className={classes.container}>
        <ScaleFade visible={visible} onExitComplete={() => fetchNui('progressComplete')}>
          <Stack spacing={0} align="center" className={classes.wrapper}>
            <Box className={`${classes.panel} dps-panel-round`}>
              <RingProgress
                size={SIZE}
                thickness={THICKNESS}
                roundCaps
                sections={[{ value: 0, color: dps.text }]}
                onAnimationEnd={() => setVisible(false)}
                className={`${classes.progress} dps-ring`}
                label={<Text className={`${classes.value} dps-ring-value`}>{value}</Text>}
              />
            </Box>
            {label && <Text className={`${classes.label} dps-hint dps-hint-plain`}>{label}</Text>}
          </Stack>
        </ScaleFade>
      </Stack>
    </>
  );
};

export default CircleProgressbar;
