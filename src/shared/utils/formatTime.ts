export const formatTime = (date: Date | string) => {
  if (typeof date === 'string') {
    date = new Date(date);
  }

  return date.toLocaleTimeString('ru-KZ', {
    hour: 'numeric',
    minute: 'numeric',
  });
};
