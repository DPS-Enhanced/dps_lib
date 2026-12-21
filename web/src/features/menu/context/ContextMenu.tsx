import { useNuiEvent } from '../../../hooks/useNuiEvent';
import { Box, createStyles, Flex, Stack, Text } from '@mantine/core';
import { useEffect, useState } from 'react';
import { ContextMenuPosition, ContextMenuProps } from '../../../typings';
import ContextButton from './components/ContextButton';
import { fetchNui } from '../../../utils/fetchNui';
import ReactMarkdown from 'react-markdown';
import HeaderButton from './components/HeaderButton';
import ScaleFade from '../../../transitions/ScaleFade';
import MarkdownComponents from '../../../config/MarkdownComponents';
import { dps } from '../../../theme';

// DPS: the menu panel. One rounded panel. The title rides in a pill chip at the top left, with
// back and close as small round buttons at the top right. Each option is a pill row.

const openMenu = (id: string | undefined) => {
  fetchNui<ContextMenuProps>('openContext', { id: id, back: true });
};

const useStyles = createStyles((_theme, params: { position?: ContextMenuPosition }) => ({
  container: {
    position: 'absolute',
    top: params.position === 'bottom-left' || params.position === 'bottom-right' ? undefined : '15%',
    bottom: params.position === 'bottom-left' || params.position === 'bottom-right' ? '15%' : undefined,
    left: params.position === 'top-left' || params.position === 'bottom-left' ? '25%' : undefined,
    right: params.position === 'top-left' || params.position === 'bottom-left' ? undefined : '25%',
    width: 320,
  },
  panel: {
    padding: 10,
    borderRadius: dps.panelRadius,
    backgroundColor: dps.panel,
    boxShadow: dps.shadow,
  },
  header: {
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
  },
  titleContainer: {
    flex: '1 1 auto',
    minWidth: 0,
  },
  titleText: {
    display: 'inline-block',
    maxWidth: '100%',
    padding: '3px 14px',
    borderRadius: dps.pill,
    backgroundColor: dps.row,
    color: dps.text,
    fontWeight: 700,
    fontSize: 14,
    lineHeight: 1.5,
    overflowWrap: 'anywhere',
    '& p, & h1, & h2, & h3': { margin: 0, fontSize: 14, fontWeight: 700, lineHeight: 1.5 },
  },
  buttonsContainer: {
    maxHeight: 560,
    overflowY: 'auto',
    scrollbarWidth: 'none',
    '&::-webkit-scrollbar': { display: 'none' },
  },
  buttonsFlexWrapper: {
    gap: 6,
  },
}));

const ContextMenu: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [contextMenu, setContextMenu] = useState<ContextMenuProps>({
    title: '',
    options: { '': { description: '', metadata: [] } },
  });
  const { classes } = useStyles({ position: contextMenu.position });

  const closeContext = () => {
    if (contextMenu.canClose === false) return;
    setVisible(false);
    fetchNui('closeContext');
  };

  // DPS: Esc and Backspace go back one step. In a menu with a parent that is the parent menu;
  // in a top menu it closes.
  useEffect(() => {
    if (!visible) return;

    const keyHandler = (e: KeyboardEvent) => {
      if (!['Escape', 'Backspace'].includes(e.code)) return;

      if (contextMenu.menu) openMenu(contextMenu.menu);
      else closeContext();
    };

    window.addEventListener('keydown', keyHandler);

    return () => window.removeEventListener('keydown', keyHandler);
  }, [visible, contextMenu]);

  useNuiEvent('hideContext', () => setVisible(false));

  useNuiEvent<ContextMenuProps>('showContext', async (data) => {
    if (visible) {
      setVisible(false);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    setContextMenu(data);
    setVisible(true);
  });

  return (
    <Box className={`${classes.container} dps-context`}>
      <ScaleFade visible={visible}>
        <Box className={`${classes.panel} dps-panel`}>
          <Flex className={`${classes.header} dps-context-head`}>
            <Box className={classes.titleContainer}>
              <Text className={`${classes.titleText} dps-title`}>
                <ReactMarkdown components={MarkdownComponents}>{contextMenu.title}</ReactMarkdown>
              </Text>
            </Box>
            {contextMenu.menu && (
              <HeaderButton icon="chevron-left" iconSize={13} handleClick={() => openMenu(contextMenu.menu)} />
            )}
            <HeaderButton icon="xmark" canClose={contextMenu.canClose} iconSize={14} handleClick={closeContext} />
          </Flex>
          <Box className={`${classes.buttonsContainer} dps-context-scroll`}>
            <Stack className={`${classes.buttonsFlexWrapper} dps-cards`}>
              {Object.entries(contextMenu.options).map((option, index) => (
                <ContextButton option={option} key={`context-item-${index}`} />
              ))}
            </Stack>
          </Box>
        </Box>
      </ScaleFade>
    </Box>
  );
};

export default ContextMenu;
