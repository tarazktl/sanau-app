import { NotificationData } from '@mantine/notifications';
import {
  showCustomNotification,
  TShowNotificationOptions,
} from './showNotification';
import classes from './showNotifications.module.css';

const defaultOptions: NotificationData = {
  title: 'Загрузка...',
  message: '',
  color: 'blue',
  loading: true,
  autoClose: false,
  withCloseButton: true,
  classNames: {
    root: classes.notificationRoot,
    title: classes.title,
    loader: classes.loader,
  },
};

export const showLoadingNotification = (options?: TShowNotificationOptions) =>
  showCustomNotification(defaultOptions, options);
