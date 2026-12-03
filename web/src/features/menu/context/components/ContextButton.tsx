import { Button, createStyles, Group, HoverCard, Image, Progress, Stack, Text } from '@mantine/core';
import ReactMarkdown from 'react-markdown';
import { ContextMenuProps, Option } from '../../../../typings';
import { fetchNui } from '../../../../utils/fetchNui';
import { isIconUrl } from '../../../../utils/isIconUrl';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import MarkdownComponents from '../../../../config/MarkdownComponents';
import LibIcon from '../../../../components/LibIcon';

const openMenu = (id: string | undefined) => {
  fetchNui<ContextMenuProps>('openContext', { id: id, back: false });
};

const clickContext = (id: string) => {
  fetchNui('clickContext', id);
};

const useStyles = createStyles((theme, params: { disabled?: boolean; readOnly?: boolean }) => ({
  inner: {
    justifyContent: 'flex-start',
  },
  label: {
    width: '100%',
    color: params.disabled ? theme.colors.dark[3] : theme.colors.dark[0],
    whiteSpace: 'pre-wrap',
  },
  // DPS: each option is a pill row on the row colour.
  button: {
    height: 'fit-content',
    minHeight: 38,
    width: '100%',
    padding: '7px 14px',
    fontWeight: 500,
    '&:hover': {
      backgroundColor: params.readOnly ? theme.colors.dark[5] : undefined,
      cursor: params.readOnly ? 'unset' : 'pointer',
    },
    '&:active': {
      transform: params.readOnly ? 'unset' : undefined,
    },
  },
  iconImage: {
    maxWidth: '25px',
  },
  description: {
    color: params.disabled ? theme.colors.dark[3] : theme.colors.dark[2],
    fontSize: 12,
  },
  state: {
    flex: '0 0 auto',
    color: params.disabled ? theme.colors.dark[3] : theme.colors.dark[2],
    fontSize: 13,
    fontWeight: 400,
    whiteSpace: 'nowrap',
  },
  dropdown: {
    padding: '10px 14px',
    backgroundColor: theme.colors.dark[6],
    borderRadius: 16,
    color: theme.colors.dark[0],
    fontSize: 14,
    maxWidth: 256,
    width: 'fit-content',
    border: 'none',
  },
  buttonStack: {
    gap: 4,
    flex: '1',
  },
  buttonGroup: {
    gap: 4,
    flexWrap: 'nowrap',
  },
  buttonIconContainer: {
    width: 25,
    height: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonTitleText: {
    overflowWrap: 'break-word',
  },
  buttonArrowContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 25,
    height: 25,
  },
}));

const ContextButton: React.FC<{
  option: [string, Option];
}> = ({ option }) => {
  const button = option[1];
  const buttonKey = option[0];
  const { classes } = useStyles({ disabled: button.disabled, readOnly: button.readOnly });

  // DPS: a short description is the option's state ("Parked", "Out"). It sits at the right of
  // the row in quiet text. A longer one stays underneath, as a sentence.
  const stateAtRight =
    typeof button.description === 'string' &&
    button.description.length <= 22 &&
    !button.description.includes('\n') &&
    button.progress === undefined &&
    !!(button.title || Number.isNaN(+buttonKey));

  // What pressing this row does, as one short verb. A script can name it by sending `verb` on
  // the option ("Take out"). Without one it is "Open" for a row that leads to another menu, and
  // "Select" for the rest.
  const sentVerb = (button as { verb?: unknown }).verb;
  const verb =
    typeof sentVerb === 'string' && sentVerb.trim().length > 0 && sentVerb.length <= 18
      ? sentVerb.trim()
      : button.menu || button.arrow
      ? 'Open'
      : 'Select';

  return (
    <>
      <HoverCard
        position="right-start"
        disabled={button.disabled || !(button.metadata || button.image)}
        openDelay={200}
      >
        <HoverCard.Target>
          <Button
            classNames={{ inner: classes.inner, label: classes.label, root: `${classes.button} dps-row` }}
            onClick={() =>
              !button.disabled && !button.readOnly
                ? button.menu
                  ? openMenu(button.menu)
                  : clickContext(buttonKey)
                : null
            }
            variant="default"
            disabled={button.disabled}
          >
            <Group position="apart" w="100%" noWrap>
              <Stack className={classes.buttonStack}>
                {(button.title || Number.isNaN(+buttonKey)) && (
                  <Group className={classes.buttonGroup}>
                    {button?.icon && (
                      <Stack className={`${classes.buttonIconContainer} dps-row-icon`}>
                        {typeof button.icon === 'string' && isIconUrl(button.icon) ? (
                          <img src={button.icon} className={classes.iconImage} alt="Missing img" />
                        ) : (
                          <LibIcon
                            icon={button.icon as IconProp}
                            fixedWidth
                            size="lg"
                            style={{ color: button.iconColor }}
                            animation={button.iconAnimation}
                          />
                        )}
                      </Stack>
                    )}
                    <Text className={`${classes.buttonTitleText} dps-card-label`}>
                      <ReactMarkdown components={MarkdownComponents}>{button.title || buttonKey}</ReactMarkdown>
                    </Text>
                  </Group>
                )}
                {button.description && !stateAtRight && (
                  <Text className={`${classes.description} dps-row-line`}>
                    <ReactMarkdown components={MarkdownComponents}>{button.description}</ReactMarkdown>
                  </Text>
                )}
                {button.progress !== undefined && (
                  <Progress value={button.progress} size="sm" color={button.colorScheme || 'dark.3'} />
                )}
              </Stack>
              {stateAtRight && <Text className={`${classes.state} dps-row-state`}>{button.description}</Text>}
              {/* The second look: the row you are on shows what pressing it does, in the one orange pill. */}
              {!button.disabled && !button.readOnly && <span className="dps-row-verb">{verb}</span>}
              {(button.menu || button.arrow) && button.arrow !== false && (
                <Stack className={`${classes.buttonArrowContainer} dps-row-arrow`}>
                  <LibIcon icon="chevron-right" fixedWidth />
                </Stack>
              )}
            </Group>
          </Button>
        </HoverCard.Target>
        {/* DPS: each line of the card is a name and a value in their own parts, so the look can
            set them in two columns. Run together as "Name: value" they read as a jumble once
            there are more than a few. The ": " between them is kept for the Flat look. */}
        <HoverCard.Dropdown className={`${classes.dropdown} dps-meta`}>
          {button.image && <Image src={button.image} />}
          {Array.isArray(button.metadata) ? (
            button.metadata.map(
              (
                metadata: string | { label: string; value?: any; progress?: number; colorScheme?: string },
                index: number
              ) => (
                <>
                  <Text key={`context-metadata-${index}`} className="dps-meta-line">
                    {typeof metadata === 'string' ? (
                      `${metadata}`
                    ) : (
                      <>
                        <span className="dps-meta-l">{metadata.label}</span>
                        <span className="dps-meta-sep">: </span>
                        <span className="dps-meta-v">{metadata?.value ?? ''}</span>
                      </>
                    )}
                  </Text>

                  {typeof metadata === 'object' && metadata.progress !== undefined && (
                    <Progress
                      value={metadata.progress}
                      size="sm"
                      color={metadata.colorScheme || button.colorScheme || 'dark.3'}
                    />
                  )}
                </>
              )
            )
          ) : (
            <>
              {typeof button.metadata === 'object' &&
                Object.entries(button.metadata).map((metadata: { [key: string]: any }, index) => (
                  <Text key={`context-metadata-${index}`} className="dps-meta-line">
                    <span className="dps-meta-l">{metadata[0]}</span>
                    <span className="dps-meta-sep">: </span>
                    <span className="dps-meta-v">{metadata[1]}</span>
                  </Text>
                ))}
            </>
          )}
        </HoverCard.Dropdown>
      </HoverCard>
    </>
  );
};

export default ContextButton;
