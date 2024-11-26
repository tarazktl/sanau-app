import { NotificationData } from '@mantine/notifications';
import {
  showCustomNotification,
  TShowNotificationOptions,
} from './showNotification';
import classes from './showNotifications.module.css';

const defaultOptions: NotificationData = {
  title: 'Произошла непредвиденная ошибка',
  message: '',
  loading: false,
  withCloseButton: true,
  classNames: {
    root: `${classes.notificationRoot} ${classes.errorRoot}`,
    title: classes.title,
  },
};

export const showErrorNotification = (options?: TShowNotificationOptions) =>
  showCustomNotification(defaultOptions, options);
