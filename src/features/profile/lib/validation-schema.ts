import { z } from "zod";

const PHONE_DELIMITERS_REGEXP = /[\s()-]/g;
const PHONE_PREFIX_REGEXP = /^\+/;
const PHONE_KZ_REGEXP = /^\+\d{11}$/;
const PHONE_KZ_DIGITS_WITH_PLUS_LENGTH = 12;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 256;
const UPPERCASE_LATIN_REGEXP = /[A-Z]/;
const LOWERCASE_LATIN_REGEXP = /[a-z]/;
const DIGIT_REGEXP = /\d/;
const SPACE_REGEXP = /\s/;

export const password_Schema = z
  .string()
  .transform((str) => str.trim())

  .refine(
    (password) =>
      password.length === 0 || LOWERCASE_LATIN_REGEXP.test(password),
    {
      message: "Пароль должен содержать минимум одну строчную латинскую букву",
    }
  )
  .refine(
    (password) =>
      password.length === 0 || UPPERCASE_LATIN_REGEXP.test(password),
    {
      message: "Пароль должен содержать минимум одну заглавную латинскую букву",
    }
  )
  .refine((password) => password.length === 0 || DIGIT_REGEXP.test(password), {
    message: "Пароль должен содержать минимум одну цифру",
  })
  .refine(
    (password) =>
      password.length === 0 || password.length >= PASSWORD_MIN_LENGTH,
    {
      message: "Пароль должен содержать минимум 8 символов",
    }
  )
  .refine(
    (password) =>
      password.length === 0 || password.length <= PASSWORD_MAX_LENGTH,
    {
      message: "Пароль должен содержать максимум 256 символов",
    }
  )
  .refine((password) => password.length === 0 || !SPACE_REGEXP.test(password), {
    message: "Пароль не должен содержать пробелы",
  });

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

export const validationSchema = z
  .object({
    fathersname: z.string().optional(),
    firstname: z.string().min(1, { message: "Имя не должно быть пустым" }),
    lastname: z.string().min(1, { message: "Фамилия не должна быть пустой" }),
    phoneNumber: phoneKz_Schema,
    newPassword: password_Schema,
    confirmPassword: z.string().optional(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Пароли не совпадают",
    path: ["confirmPassword"],
  });
