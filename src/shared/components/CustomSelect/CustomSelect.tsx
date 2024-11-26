import { Select, SelectProps } from '@mantine/core';
import { IconChevronDown } from '@tabler/icons-react';
import { TReactFC } from '../../types';
import classes from './CustomSelect.module.css';

interface CustomSelectProps extends SelectProps {}

export const CustomSelect: TReactFC<CustomSelectProps> = ({ ...props }) => {
  const selectIcon = <IconChevronDown style={{ width: 19, height: 19 }} />;

  return (
    <Select
      className={`${classes.root} ${classes['mantine-Input-wrapper']}`}
      rightSection={selectIcon}
      {...props}
    />
  );
};
