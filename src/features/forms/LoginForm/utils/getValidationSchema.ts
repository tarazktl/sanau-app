import { z } from "zod";

const EMAIL_MAX_LENGTH = 256;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 256;
const UPPERCASE_LATIN_REGEXP = /[A-Z]/;
const LOWERCASE_LATIN_REGEXP = /[a-z]/;
const DIGIT_REGEXP = /\d/;
const SPACE_REGEXP = /\s/;

export const password_Schema = z
  .string({ required_error: "auth:passwordRequired" })
  .trim()
  .refine((password) => LOWERCASE_LATIN_REGEXP.test(password), {
    message: "Пароль должен содержать минимум одну строчную латинскую букву",
  })
  .refine((password) => UPPERCASE_LATIN_REGEXP.test(password), {
    message: "Пароль должен содержать минимум одну заглавную латинскую букву",
  })
  .refine((password) => DIGIT_REGEXP.test(password), {
    message: "Пароль должен содержать минимум одну цифру",
  })
  .refine((password) => password.length >= PASSWORD_MIN_LENGTH, {
    message: "Пароль должен содержать минимум 8 символов",
  })
  .refine((password) => password.length <= PASSWORD_MAX_LENGTH, {
    message: "Пароль должен содержать максимум 256 символов",
  })
  .refine((password) => !SPACE_REGEXP.test(password), {
    message: "Пароль не должен содержать пробелы",
  })
  .refine((password) => password.length > 0, {
    message: "Пароль не должен быть пустым",
  });

//"Имя пользователя должно содержать только латинские буквы, цифры и символ подчеркивания или точку,

export const username_Schema = z
  .string({
    required_error: "Введите имя пользователя",
  })
  .trim()
  .min(1, { message: "Должен содержать минимум 3 символа" })
  .max(30, {
    message: "Должен содержать максимум 30 символов",
  })

  .refine((username) => /^[a-zA-Z0-9_.]+$/.test(username), {
    message:
      "Имя пользователя должно содержать только латинские буквы, цифры и символ подчеркивания или точку",
  })
  .refine((username) => !SPACE_REGEXP.test(username), {
    message: "Не должно содержать пробелы",
  })
  .refine((username) => username.length > 0, {
    message: "Имя пользователя не должно быть пустым",
  });

export const getValidationSchema = () => {
  return z.object({
    //username: username_Schema,
    // password: z
    //   .string({ required_error: "Введите пароль" })
    //   .trim()
    //   .min(8, { message: "Пароль должен содержать минимум 8 символов" })
    //   .max(30, { message: "Пароль должен содержать максимум 30 символов" }),
  });
};

export const getSignUpValidationSchema = () => {
  return z
    .object({
      username: username_Schema,
      password: password_Schema,
      confirmPassword: z
        .string({ required_error: "Подтвердите пароль" })
        .trim()
        .min(8, { message: "Пароль должен содержать минимум 8 символов" }),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: "Пароли не совпадают",
      path: ["confirmPassword"],
    });
};
