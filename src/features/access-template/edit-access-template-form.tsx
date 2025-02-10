import {
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  StyledDataTable,
  TReactFC,
} from "@/shared";
import { TableSearchInput } from "./ui/table-search-input";
import {
  Box,
  Checkbox,
  CheckboxGroup,
  Grid,
  Paper,
  Text,
  Textarea,
  TextInput,
  Stack,
} from "@mantine/core";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ACCESS_TEMPLATE_QUERY_PARAMS } from "@/shared/constants/url-query/access-template";
import { useQueryState } from "nuqs";
import {
  createAccessTemplate,
  getAccessTemplates,
  updateAccessTemplate,
} from "@/entities/access-template/api/access-template-api";
import { useGetAccessTemplateColumns } from "./lib/use-get-access-template-columns";
import { IAccessTemplate } from "@/shared/types/access-template";
import { useForm } from "@mantine/form";
import { privilegeNames } from "./lib/privilege-options";
import { useRouter } from "next/navigation";
import { getPrivileges } from "@/entities/operator/api/operator-api";

interface IEditAccessTemplateFormProps {
  accessTemplate: IAccessTemplate | null;
}

export const EditAccessTemplateForm: TReactFC<IEditAccessTemplateFormProps> = ({
  accessTemplate,
}) => {
  const isEditMode = !!accessTemplate;
  const { push } = useRouter();

  const { data: privilegeOptions } = useQuery({
    queryKey: ["privileges"],
    queryFn: getPrivileges,
  });

  const { mutate: createAccessTemplateMutate } = useMutation({
    mutationKey: ["create-access-template"],
    mutationFn: createAccessTemplate,
    onSuccess: () => {
      showSuccessNotification({
        updateId: "access-template-form",
        notificationProps: {
          title: "Шаблон успешно создан",
        },
      });
      push("/access-template");
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "access-template-form",
        notificationProps: {
          title: "Ошибка при создании шаблона",
          message: error.message ?? "Не удалось создать шаблон",
        },
      });
    },
  });
  const { mutate: updateAccessTemplateMutate } = useMutation({
    mutationKey: ["update-access-template"],
    mutationFn: updateAccessTemplate,
    onSuccess: () => {
      showSuccessNotification({
        updateId: "access-template-form",
        notificationProps: {
          title: "Шаблон успешно сохранен",
        },
      });
      push("/access-template");
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "access-template-form",
        notificationProps: {
          title: "Ошибка при сохранении шаблона",
          message: error.message ?? "Не удалось сохранить шаблон",
        },
      });
    },
  });

  const form = useForm({
    initialValues: accessTemplate ?? {
      name: "",
      description: "",
      privileges: [],
    },
  });

  const handleSubmit = form.onSubmit(async (values) => {
    showLoadingNotification({
      notificationProps: {
        id: "access-template-form",
        title: "Сохранение шаблона",
      },
    });
    if (isEditMode) {
      await updateAccessTemplateMutate({
        id: accessTemplate.id,
        ...values,
      });
    } else {
      await createAccessTemplateMutate(values);
    }
  });

  return (
    <Paper
      p="md"
      component="form"
      id="access-template-form"
      onSubmit={handleSubmit}
      style={{
        height: "calc(100vh - 105px)",
      }}
    >
      <TextInput mb="md" label="Название" {...form.getInputProps("name")} />

      <Grid columns={12}>
        {privilegeOptions &&
          Object.keys(JSON.parse(JSON.stringify(privilegeOptions))).map(
            (categoryKey) => (
              <Grid.Col span={4} key={categoryKey}>
                <CheckboxGroup
                  value={form.values.privileges
                    .map((priv) => priv.id?.toString())
                    .filter((id): id is string => id !== undefined)}
                  onChange={(selectedValues: string[]) => {
                    const updatedPrivileges: any[] = selectedValues
                      .map((selectedValue) => {
                        const privilege = Object.values(privilegeOptions)
                          .flat()
                          .find((item) => item.id === selectedValue);

                        return privilege
                          ? { id: privilege.id, name: privilege.name }
                          : null;
                      })
                      .filter(Boolean) as any[];

                    form.setFieldValue("privileges", updatedPrivileges);
                  }}
                >
                  <Text fw={500} mb="md">
                    {privilegeNames[categoryKey as keyof typeof privilegeNames]}
                  </Text>
                  <Stack gap="xs">
                    {privilegeOptions[
                      categoryKey as keyof typeof privilegeOptions
                    ].map((item) => (
                      <Checkbox
                        key={item.id}
                        value={item.id}
                        label={item.name}
                      />
                    ))}
                  </Stack>
                </CheckboxGroup>
              </Grid.Col>
            )
          )}
      </Grid>
    </Paper>
  );
};
