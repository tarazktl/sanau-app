import { SearchField } from "@/entities/readout/types";

export const searchFields: {
  label: string;
  value: SearchField;
}[] = [
  {
    label: "Наименование",
    value: "title",
  },
  {
    label: "Лицевой счет",
    value: "personalAccountNumber",
  },
  {
    label: "ФИО контрагента",
    value: "fio",
  },
  {
    label: "Серийный номер",
    value: "serialNumber",
  },
  {
    label: "Изготовитель",
    value: "manufacturer",
  },
  {
    label: "Организация настроившая сбор",
    value: "organizationCollection",
  },
];

export const searchTextPlaceholder: {
  [key in SearchField]: string;
} = {
  title: "Поиск по наименованию",
  personalAccountNumber: "Поиск по лицевому счету",
  fio: "Поиск по ФИО контрагента",
  serialNumber: "Поиск по серийному номеру",
  manufacturer: "Поиск по изготовителю",
  organizationCollection: "Поиск по организации настроившей сбор",
};
