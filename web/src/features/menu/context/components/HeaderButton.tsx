import { createStyles, UnstyledButton } from '@mantine/core';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import LibIcon from '../../../../components/LibIcon';
import { dps } from '../../../../theme';

interface Props {
  icon: IconProp;
  canClose?: boolean;
  iconSize: number;
  handleClick: () => void;
}

// DPS: back and close, as small round buttons on the row colour.
const useStyles = createStyles((_theme, params: { canClose?: boolean }) => ({
  button: {
    flex: '0 0 auto',
    width: 27,
    height: 27,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    backgroundColor: dps.row,
    color: params.canClose === false ? dps.line : dps.text,
    cursor: params.canClose === false ? 'default' : 'pointer',
    '&:hover': {
      backgroundColor: params.canClose === false ? dps.row : dps.line,
    },
  },
}));

const HeaderButton: React.FC<Props> = ({ icon, canClose, iconSize, handleClick }) => {
  const { classes } = useStyles({ canClose });

  return (
    <UnstyledButton className={`${classes.button} dps-round`} disabled={canClose === false} onClick={handleClick}>
      <LibIcon icon={icon} fontSize={iconSize} fixedWidth />
    </UnstyledButton>
  );
};

export default HeaderButton;
