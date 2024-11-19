export const privilegeOptions = {
  main: [
    { value: "1", label: "Считывание показаний" },
    { value: "2", label: "Мониторинг показаний" },
    { value: "13", label: "Доступ к Sanau Mobile" },
  ],
  configuration: [
    { value: "7", label: "Управление группами" },
    { value: "10", label: "Управление ПУ электроэнергии" },
  ],
  administration: [
    { value: "4", label: "Управление новостями" },
    { value: "5", label: "Управление пользователями" },
    { value: "6", label: "Техническая поддержка" },
    { value: "3", label: "Отчеты" },
    { value: "8", label: "Журнал ошибок" },
  ],
};

export const privilegeNames = {
  main: "Основные",
  configuration: "Конфигурация",
  administration: "Администрирование",
};
