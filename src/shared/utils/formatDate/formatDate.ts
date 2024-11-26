export const formatDate = (
  date: Date | string,
  options: {
    longMonth?: boolean;
    showYear?: boolean;
    useSlashFormat?: boolean;
  } = {}
) => {
  if (typeof date === "string") {
    date = new Date(date);
  }

  const isSameYear = date.getFullYear() === new Date().getFullYear();

  if (options.useSlashFormat) {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  }

  return date.toLocaleString("ru-KZ", {
    day: "numeric",
    month: options.longMonth ? "long" : "short",
    year: !options.showYear && isSameYear ? undefined : "numeric",
  });
};
