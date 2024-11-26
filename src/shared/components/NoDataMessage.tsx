import { Center, Stack, Text } from '@mantine/core';
import { ReactNode } from 'react';
import { TReactFC } from '@/shared';

export interface INoDataMessage {
  icon?: ReactNode;
  title?: string;
  message?: string;
  height?: string;
  button?: ReactNode;
}

export const NoDataMessage: TReactFC<INoDataMessage> = ({
  icon,
  title,
  message,
  height,
  button,
}) => {
  return (
    <Center h={height}>
      <Stack gap="xs" align="center">
        {icon}
        {title && <Text fw={500}>{title}</Text>}
        <Text c="dimmed">{message}</Text>
        {button}
      </Stack>
    </Center>
  );
};
