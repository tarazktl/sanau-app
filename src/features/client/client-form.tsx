import { TReactFC } from "@/shared/types/react";
import { InputBase, Paper, TextInput } from "@mantine/core";
import { Grid } from "@mantine/core";
import { useForm, zodResolver } from "@mantine/form";
import { IMaskInput } from "react-imask";
import { getValidationSchema } from "./lib/validation-schema";
import { Client } from "@/entities/client/types/client-types";
import { convertToMyPhoneNumberType } from "@/shared/utils/convertPhoneNumber";

interface IClientFormProps {
  clientType: "yl" | "fl";
  onSubmit: (values: any) => void;
  client?: Client;
}

export const ClientForm: TReactFC<IClientFormProps> = ({
  clientType,
  onSubmit,
  client,
}) => {
  const form = useForm({
    initialValues: {
      lastname: client?.lastname || "",
      firstname: client?.firstname || "",
      fathersname: client?.fathersname || "",
      organization: client?.organization || "",
      position: client?.position || "",
      personalAccountNumber: client?.personalAccountNumber || "",
      phoneNumber: client?.phoneNumber
        ? convertToMyPhoneNumberType(client?.phoneNumber)
        : "",
      email: client?.email || "",
    },
    validate: zodResolver(getValidationSchema(clientType)),
  });

  const handleSubmit = form.onSubmit(async (values) => {
    onSubmit(values);
  });

  return (
    <Paper
      p="md"
      component="form"
      id="client-form"
      style={{ height: "calc(100vh - 105px)" }}
      onSubmit={handleSubmit}
    >
      <Grid columns={12}>
        <Grid.Col span={{ md: 4, sm: 12 }}>
          <TextInput
            name="lastname"
            withAsterisk
            label="Фамилия"
            placeholder="Введите фамилию"
            {...form.getInputProps("lastname")}
          />
        </Grid.Col>
        <Grid.Col span={{ md: 4, sm: 12 }}>
          <TextInput
            name="firstname"
            withAsterisk
            label="Имя"
            placeholder="Введите имя"
            {...form.getInputProps("firstname")}
          />
        </Grid.Col>
        <Grid.Col span={{ md: 4, sm: 12 }}>
          <TextInput
            name="fathersname"
            label="Отчество"
            placeholder="Введите отчество"
            {...form.getInputProps("fathersname")}
          />
        </Grid.Col>

        {clientType === "yl" && (
          <>
            <Grid.Col span={{ md: 6, sm: 12 }}>
              <TextInput
                name="organization"
                withAsterisk
                label="Наименование организации"
                placeholder="Введите наименование организации"
                {...form.getInputProps("organization")}
              />
            </Grid.Col>
            <Grid.Col span={{ md: 6, sm: 12 }}>
              <TextInput
                name="position"
                withAsterisk
                label="Должность"
                placeholder="Введите должность"
                {...form.getInputProps("position")}
              />
            </Grid.Col>
          </>
        )}
      </Grid>

      <Grid>
        <Grid.Col span={{ md: 4, sm: 12 }}>
          <TextInput
            name="personalAccountNumber"
            withAsterisk
            label="Номер лицевого счета"
            placeholder="Введите номер лицевого счета"
            {...form.getInputProps("personalAccountNumber")}
          />
        </Grid.Col>
      </Grid>
      <Grid>
        <Grid.Col span={{ md: 4, sm: 12 }}>
          <PersonalPhoneInput
            withAsterisk
            mask="+{7} (000) 000-00-00"
            placeholder="+7 (777) 777-77-77"
            label="Телефон"
            {...form.getInputProps("phoneNumber")}
          />
        </Grid.Col>
        <Grid.Col span={{ md: 4, sm: 12 }}>
          <TextInput
            name="email"
            label="Электронная почта"
            withAsterisk
            placeholder="Введите электронную почту"
            {...form.getInputProps("email")}
          />
        </Grid.Col>
      </Grid>
    </Paper>
  );
};

const PersonalPhoneInput = InputBase.withProps({
  mask: "+{7} ({7}00) 000-00-00",
  component: IMaskInput,
});
