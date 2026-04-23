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

const login_Schema = z
  .string()
  .min(1, { message: "Логин не должен быть пустым" })
  .regex(/^[a-zA-Z0-9._-]+$/, {
    message:
      "Логин может содержать только латинские буквы, цифры, точки, дефисы и подчеркивания",
  });

export const operatorEditValidationSchema = z.object({
  lastname: z.string().min(1, "Фамилия обязательна"),
  firstname: z.string().min(1, "Имя обязательно"),
  phoneNumber: phoneKz_Schema,
  email: z.string().min(1, "Email обязателен").email("Некорректный email"),
  login: login_Schema,
  position: z.string().min(1, "Должность обязательна"),
  fathersname: z.string().optional(),
  privileges: z.array(
    z.object({
      code: z.string().min(1, "Код обязателен"),
      name: z.string().optional(),
      id: z.string().optional(),
    })
  ),
});
