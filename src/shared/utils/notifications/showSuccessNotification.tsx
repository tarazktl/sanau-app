import { NotificationData } from '@mantine/notifications';
import {
  TShowNotificationOptions,
  showCustomNotification,
} from './showNotification';
import classes from './showNotifications.module.css';

const defaultOptions: NotificationData = {
  title: 'Успешно!',
  message: '',
  loading: false,
  autoClose: true,
  withCloseButton: true,
  classNames: {
    root: `${classes.notificationRoot} ${classes.successRoot}`,
    title: classes.title,
  },
};

export const showSuccessNotification = (options?: TShowNotificationOptions) =>
  showCustomNotification(defaultOptions, options);
