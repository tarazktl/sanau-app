export const formatDateWithTime = (
  date: Date | string,
  options: {
    longMonth?: boolean;
    showYear?: boolean;
    showTime?: boolean;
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
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${day}:${month}:${year} ${hours}:${minutes}`;
  }

  const time = options.showTime
    ? ` ${String(date.getHours()).padStart(2, "0")}:${String(
        date.getMinutes()
      ).padStart(2, "0")}`
    : "";

  return date.toLocaleString("ru-KZ", {
    day: "numeric",
    month: options.longMonth ? "long" : "short",
    year: !options.showYear && isSameYear ? undefined : "numeric",
    hour: options.showTime ? "numeric" : undefined,
    minute: options.showTime ? "numeric" : undefined,
  });
};
