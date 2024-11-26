import { NumberInput, NumberInputProps } from '@mantine/core';
import { TReactFC } from '../../types';
import classes from './CustomNumberInput.module.css';

interface CustomNumberInputProps extends NumberInputProps {}

export const CustomNumberInput: TReactFC<CustomNumberInputProps> = ({
  ...props
}) => {
  return <NumberInput hideControls className={classes.root} {...props} />;
};
