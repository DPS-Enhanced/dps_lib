import React from 'react';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { Box, createStyles } from '@mantine/core';
import ReactMarkdown from 'react-markdown';
import ScaleFade from '../../transitions/ScaleFade';
import remarkGfm from 'remark-gfm';
import type { TextUiPosition, TextUiProps } from '../../typings';
import MarkdownComponents from '../../config/MarkdownComponents';
import LibIcon from '../../components/LibIcon';
import { dps } from '../../theme';

// DPS: key hints. Each line of the text is its own pill, so a script can show several at once
// by sending several lines. A line written as "[E] Call EMS" shows the key in a smaller pill,
// then the label. Any other line is a plain pill.
//
// Nothing changes for a script: it still calls lib.showTextUI with one piece of text.

const KEY_LINE = /^\s*\[([^\]\n]{1,14})\]\s*(.*)$/;

const useStyles = createStyles((_theme, params: { position?: TextUiPosition }) => ({
  wrapper: {
    height: '100%',
    width: '100%',
    position: 'absolute',
    display: 'flex',
    alignItems:
      params.position === 'top-center' ? 'baseline' : params.position === 'bottom-center' ? 'flex-end' : 'center',
    justifyContent:
      params.position === 'right-center' ? 'flex-end' : params.position === 'left-center' ? 'flex-start' : 'center',
  },
  stack: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    margin: 10,
    alignItems:
      params.position === 'right-center' ? 'flex-end' : params.position === 'left-center' ? 'flex-start' : 'center',
  },
  hint: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    minHeight: 30,
    padding: '5px 16px 5px 5px',
    borderRadius: dps.pill,
    backgroundColor: dps.panel,
    color: dps.text,
    boxShadow: dps.shadow,
    fontFamily: 'Roboto',
    fontSize: 14,
    fontWeight: 500,
    lineHeight: 'normal',
    '& p': { margin: 0 },
  },
  plain: {
    paddingLeft: 16,
  },
  key: {
    minWidth: 26,
    padding: '2px 9px',
    borderRadius: dps.pill,
    backgroundColor: dps.row,
    fontWeight: 700,
    fontSize: 13,
    textAlign: 'center',
    whiteSpace: 'nowrap',
  },
  icon: {
    marginLeft: 8,
  },
}));

const TextUI: React.FC = () => {
  const [data, setData] = React.useState<TextUiProps>({
    text: '',
    position: 'right-center',
  });
  const [visible, setVisible] = React.useState(false);
  const { classes, cx } = useStyles({ position: data.position });

  useNuiEvent<TextUiProps>('textUi', (data) => {
    if (!data.position) data.position = 'right-center'; // Default right position
    setData(data);
    setVisible(true);
  });

  useNuiEvent('textUiHide', () => setVisible(false));

  const lines = String(data.text ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  return (
    <>
      <Box className={classes.wrapper}>
        <ScaleFade visible={visible}>
          <Box className={`${classes.stack} dps-hints`} data-position={data.position}>
            {lines.map((line, index) => {
              const match = KEY_LINE.exec(line);
              const key = match ? match[1].trim() : undefined;
              // A dash or colon between the key and the words ("[E] - Open trunk") is dropped.
              // Left in, the words would be read as a list and draw a stray dot.
              const label = match ? match[2].replace(/^[\s\-–:|·•*+>]+/, '') : line;
              const showIcon = index === 0 && data.icon && !key;

              return (
                <Box
                  key={index}
                  style={index === 0 ? data.style : undefined}
                  className={cx(classes.hint, 'dps-hint', {
                    [classes.plain]: !key && !showIcon,
                    'dps-hint-plain': !key && !showIcon,
                    'dps-hint-key': !!key,
                  })}
                >
                  {key && <span className={`${classes.key} dps-key`}>{key}</span>}
                  {showIcon && data.icon && (
                    <LibIcon
                      icon={data.icon}
                      fixedWidth
                      animation={data.iconAnimation}
                      className={classes.icon}
                      style={{ color: data.iconColor }}
                    />
                  )}
                  <ReactMarkdown components={MarkdownComponents} remarkPlugins={[remarkGfm]}>
                    {label}
                  </ReactMarkdown>
                </Box>
              );
            })}
          </Box>
        </ScaleFade>
      </Box>
    </>
  );
};

export default TextUI;
