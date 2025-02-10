export function convertToBackNumberType(formattedNumber: string) {
  // Remove spaces, parentheses, and dashes
  return formattedNumber.replace(/[\s()-]/g, "");
}

export function convertToMyPhoneNumberType(plainNumber: string): string {
  // Если номер содержит 11 цифр и начинается с "7" или "8",
  // то удаляем первую цифру, так как всегда будем использовать +7.
  if (
    plainNumber.length === 11 &&
    (plainNumber.startsWith("7") || plainNumber.startsWith("8"))
  ) {
    plainNumber = plainNumber.slice(1);
  }

  // Если после преобразования длина не равна 10,
  // можно вернуть исходную строку или выбросить ошибку, в зависимости от требований.
  if (plainNumber.length !== 10) {
    return plainNumber;
  }

  // Форматируем номер в виде: +7 (XXX)-XXX-XX-XX.
  return `+7 (${plainNumber.slice(0, 3)})-${plainNumber.slice(
    3,
    6
  )}-${plainNumber.slice(6, 8)}-${plainNumber.slice(8)}`;
}
