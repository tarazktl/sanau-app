import { z } from "zod";
const PHONE_DELIMITERS_REGEXP = /[\s()-]/g;
const PHONE_PREFIX_REGEXP = /^\+/;
const PHONE_KZ_REGEXP = /^\+\d{11}$/;
const PHONE_KZ_DIGITS_WITH_PLUS_LENGTH = 12;

const phoneKz_Schema = z
  .string()
  .trim()
  .min(1, { message: "Номер телефона не должен быть пустым" })
  .transform((str) => str.replaceAll(PHONE_DELIMITERS_REGEXP, ""))
  .refine(
    (str) => PHONE_PREFIX_REGEXP.test(str),
    "Неверный формат номера телефона"
  )
  .refine(
    (str) => str.length === PHONE_KZ_DIGITS_WITH_PLUS_LENGTH,
    "Неверный формат номера телефона"
  )
  .refine(
    (str) => PHONE_KZ_REGEXP.test(str),
    "Неверный формат номера телефона"
  );

export const getValidationSchema = (clientType: "yl" | "fl") => {
  return z.object({
    lastname: z.string().min(1, { message: "Фамилия обязательна" }),
    firstname: z.string().min(1, { message: "Имя обязательно" }),
    fathersname: z.string().optional(),
    organization:
      clientType === "yl"
        ? z.string().min(1, { message: "Наименование организации обязательно" })
        : z.string().optional(),
    position:
      clientType === "yl"
        ? z.string().min(1, { message: "Должность обязательна" })
        : z.string().optional(),
    personalAccountNumber: z
      .string()
      .min(1, { message: "Номер лицевого счета обязателен" }),
    phoneNumber: phoneKz_Schema,
    email: z.string().min(1, "Email обязателен").email("Некорректный email"),
  });
};
