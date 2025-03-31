export const formatDateWithTime = (
  inputDate: Date | string,
  options: {
    longMonth?: boolean;
    showYear?: boolean;
    showTime?: boolean;
    useSlashFormat?: boolean;
  } = {
    longMonth: false,
    showYear: false,
    showTime: true,
    useSlashFormat: false,
  }
): string => {
  const date = typeof inputDate === "string" ? new Date(inputDate) : inputDate;

  // Проверка на невалидную дату
  if (!(date instanceof Date) || isNaN(date.getTime())) {
    return "-";
  }

  const day = String(date.getDate()).padStart(2, "0");
  const monthIndex = date.getMonth();
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  const month = options.longMonth
    ? date.toLocaleString("default", { month: "long" })
    : String(monthIndex + 1).padStart(2, "0");

  const dateStr = options.useSlashFormat
    ? `${day}.${month}.${year}`
    : `${day}.${month}.${options.showYear === false ? "" : year}`.trim();

  if (options.showTime) {
    return `${dateStr} ${hours}:${minutes}`;
  }

  return dateStr;
};
