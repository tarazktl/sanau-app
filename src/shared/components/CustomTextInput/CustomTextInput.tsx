import {
  Box,
  Input,
  InputDescription,
  InputWrapper,
  InputWrapperProps,
} from '@mantine/core';
import { ReactNode } from 'react';
import { TReactFC } from '../../types';
import classes from './CustomTextInput.module.css';

interface CustomInputProps extends Omit<InputWrapperProps, 'onChange'> {
  label: string;
  placeholder?: string;
  description?: string;
  leftSection?: ReactNode;
  value?: string;
  onChange: (value: string) => void;
}

export const CustomTextInput: TReactFC<CustomInputProps> = ({
  label,
  placeholder,
  description,
  leftSection,
  value,
  onChange,
  ...props
}) => {
  return (
    <InputWrapper
      label={label}
      description={description}
      inputWrapperOrder={['label', 'input', 'error']}
      className={classes.root}
      {...props}
    >
      <Box className={classes.inputBase}>
        <Input
          className={classes.input}
          placeholder={placeholder}
          leftSection={leftSection}
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
        />
        <InputDescription>{description}</InputDescription>
      </Box>
    </InputWrapper>
  );
};
