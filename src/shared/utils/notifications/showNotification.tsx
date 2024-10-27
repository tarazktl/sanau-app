import {
  NotificationData,
  showNotification,
  updateNotification,
} from '@mantine/notifications';

export type TShowNotificationOptions =
  | {
      isUpdate?: false;
      notificationProps?: Partial<NotificationData>;
    }
  | {
      updateId: string;
      notificationProps?: Partial<NotificationData>;
    };

export const showCustomNotification = (
  defaultOptions: NotificationData,
  options: TShowNotificationOptions = {
    isUpdate: false,
    notificationProps: {},
  }
) => {
  const { notificationProps } = options;

  if ('updateId' in options) {
    const { updateId } = options;

    return updateNotification({
      ...defaultOptions,
      ...notificationProps,
      id: updateId,
    });
  }

  showNotification({
    ...defaultOptions,
    ...notificationProps,
  });
};
