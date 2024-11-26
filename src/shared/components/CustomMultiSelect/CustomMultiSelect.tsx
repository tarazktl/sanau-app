import { MultiSelect, MultiSelectProps } from '@mantine/core';
import { IconChevronDown } from '@tabler/icons-react';
import { TReactFC } from '../../types';
import classes from './CustomMultiSelect.module.css';

interface CustomMultiSelectProps extends MultiSelectProps {}

export const CustomMultiSelect: TReactFC<CustomMultiSelectProps> = ({
  ...props
}) => {
  const selectIcon = <IconChevronDown style={{ width: 19, height: 19 }} />;

  return (
    <MultiSelect
      className={`${classes.root} ${classes['mantine-Input-wrapper']}`}
      rightSection={selectIcon}
      {...props}
    />
  );
};
