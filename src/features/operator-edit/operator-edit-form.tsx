import { getPrivileges } from "@/entities/operator/api/operator-api";
import {
  ICreateOperator,
  IOperator,
} from "@/entities/operator/types/operatorType";
import { Checkbox, InputBase, Loader, Select, Skeleton } from "@mantine/core";
import { Stack } from "@mantine/core";
import { TReactFC } from "@/shared";
import { Paper, Grid, TextInput, CheckboxGroup, Text } from "@mantine/core";
import { useForm, zodResolver } from "@mantine/form";
import { useQuery } from "@tanstack/react-query";
import { privilegeNames } from "../access-template/lib/privilege-options";
import {
  getAccessTemplateById,
  getAccessTemplates,
} from "@/entities/access-template/api/access-template-api";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { IMaskInput } from "react-imask";
import { operatorEditValidationSchema } from "./lib/validation-schema";
import {
  convertToBackNumberType,
  convertToMyPhoneNumberType,
} from "@/shared/utils/convertPhoneNumber";

interface IOperatorEditFormProps {
  operator?: IOperator;
  onSubmit: (values: ICreateOperator) => void;
}

export const OperatorEditForm: TReactFC<IOperatorEditFormProps> = ({
  operator,
  onSubmit,
}) => {
  console.log("operator = ", operator);
  const isEditMode = !!operator;

  const { operatorId } = useParams();

  const [accessTemplateId, setAccessTemplateId] = useState<string | null>(null);

  const { data: privilegeOptions, isLoading: isPrivilegeOptionsLoading } =
    useQuery({
      queryKey: ["privileges"],
      queryFn: getPrivileges,
    });

  const {
    data: accessTemplates,
    isLoading: isAccessTemplatesLoading,
    isFetching: isAccessTemplatesFetching,
  } = useQuery({
    queryKey: ["access-templates"],
    queryFn: () => getAccessTemplates(""),
  });

  const { data: accessTemplate, isLoading: isAccessTemplateLoading } = useQuery(
    {
      queryKey: ["access-template", accessTemplateId],
      queryFn: () => getAccessTemplateById(accessTemplateId as string),
      enabled: !!accessTemplateId,
    }
  );

  console.log("accessTemplate", accessTemplate);

  const form = useForm({
    initialValues: {
      email: operator?.email ?? "",
      fathersname: operator?.fathersname ?? "",
      firstname: operator?.firstname ?? "",
      lastname: operator?.lastname ?? "",
      login: operator?.login ?? "",
      phoneNumber: operator?.phoneNumber
        ? convertToMyPhoneNumberType(operator?.phoneNumber)
        : "",
      position: operator?.position ?? "",
      privileges:
        operator?.privileges.map((privilege) => ({
          code: privilege.code,
          name: privilege.name,
          id: privilege.id,
        })) ?? [],
    },
    validate: zodResolver(operatorEditValidationSchema),
  });

  const handleSubmit = form.onSubmit(async (values) => {
    await onSubmit({
      ...values,
      privileges: values.privileges.map((privilege) => ({
        code: privilege.code ?? "",
      })),
      phoneNumber: values.phoneNumber
        ? convertToBackNumberType(values.phoneNumber)
        : "",
    });
  });

  useEffect(() => {
    if (accessTemplateId && accessTemplate) {
      form.setFieldValue(
        "privileges",
        accessTemplate?.privileges.map((privilege) => ({
          code: privilege.code,
          name: privilege.name,
          id: privilege.id,
        })) ?? []
      );
    }
  }, [accessTemplateId, accessTemplate]);

  console.log("form", form);
  console.log("accessTemplate?.privileges", accessTemplate?.privileges);

  return (
    <form id="operator-form" onSubmit={handleSubmit}>
      <Paper p="md" mb="md">
        <Grid columns={12}>
          <Grid.Col span={3}>
            <TextInput
              withAsterisk
              label="Фамилия"
              placeholder="Введите фамилию"
              {...form.getInputProps("lastname")}
            />
          </Grid.Col>
          <Grid.Col span={3}>
            <TextInput
              withAsterisk
              label="Имя"
              placeholder="Введите имю"
              {...form.getInputProps("firstname")}
            />
          </Grid.Col>
          <Grid.Col span={3}>
            <TextInput
              label="Отчество"
              placeholder="Введите отчество"
              {...form.getInputProps("fathersname")}
            />
          </Grid.Col>
          <Grid.Col span={3}>
            <TextInput
              withAsterisk
              label="Должность"
              placeholder="Введите должность"
              {...form.getInputProps("position")}
            />
          </Grid.Col>
        </Grid>
        <Grid columns={12}>
          <Grid.Col span={4}>
            <PersonalPhoneInput
              withAsterisk
              mask="+{7} (000) 000-00-00"
              placeholder="+7 (777) 777-77-77"
              label="Телефон"
              {...form.getInputProps("phoneNumber")}
            />
          </Grid.Col>
          <Grid.Col span={4}>
            <TextInput
              withAsterisk
              label="Электронная почта"
              placeholder="Введите электронную почту"
              {...form.getInputProps("email")}
            />
          </Grid.Col>
          <Grid.Col span={4}>
            <TextInput
              withAsterisk
              label="Логин"
              placeholder="Логин пользователя"
              {...form.getInputProps("login")}
            />
          </Grid.Col>
        </Grid>
      </Paper>
      <Paper p="md">
        <Select
          label="Шаблон доступа"
          placeholder="Выберите шаблон доступа"
          data={accessTemplates?.map((accessTemplate) => ({
            value: accessTemplate.id.toString(),
            label: accessTemplate.name,
          }))}
          mb="md"
          onChange={(value) => {
            setAccessTemplateId(value);
          }}
        />

        <Grid columns={12}>
          {isPrivilegeOptionsLoading ||
          isAccessTemplatesLoading ||
          isAccessTemplatesFetching ? (
            <Skeleton h={300} />
          ) : (
            privilegeOptions &&
            Object.keys(JSON.parse(JSON.stringify(privilegeOptions))).map(
              (categoryKey) => (
                <Grid.Col span={4} key={categoryKey}>
                  <CheckboxGroup
                    value={form.values.privileges
                      .map((priv) => priv.code?.toString())
                      .filter((code): code is string => code !== undefined)}
                    onChange={(selectedValues: string[]) => {
                      const updatedPrivileges: any[] = selectedValues
                        .map((selectedValue) => {
                          const privilege = Object.values(privilegeOptions)
                            .flat()
                            .find((item) => item.code === selectedValue);

                          return privilege
                            ? { code: privilege.code, name: privilege.name }
                            : null;
                        })
                        .filter(Boolean) as any[];

                      form.setFieldValue("privileges", updatedPrivileges);
                    }}
                  >
                    <Text fw={500} mb="md">
                      {
                        privilegeNames[
                          categoryKey as keyof typeof privilegeNames
                        ]
                      }
                    </Text>
                    <Stack gap="xs">
                      {privilegeOptions[
                        categoryKey as keyof typeof privilegeOptions
                      ].map((item) => (
                        <Checkbox
                          key={item.code}
                          value={item.code}
                          label={item.name}
                        />
                      ))}
                    </Stack>
                  </CheckboxGroup>
                </Grid.Col>
              )
            )
          )}
        </Grid>
      </Paper>
    </form>
  );
};

const PersonalPhoneInput = InputBase.withProps({
  mask: "+{7} ({7}00) 000-00-00",
  component: IMaskInput,
});
