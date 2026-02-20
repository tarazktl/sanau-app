import {
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  TReactFC,
} from "@/shared";
import { Checkbox, CheckboxGroup, Grid, Paper, Stack, Text, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";

import {
  createAccessTemplate,
  updateAccessTemplate,
} from "@/entities/access-template/api/access-template-api";
import { getPrivileges } from "@/entities/operator/api/operator-api";
import { IAccessTemplate } from "@/shared/types/access-template";
import { privilegeNames } from "./lib/privilege-options";

type PrivilegeOption = {
  id: string | number;
  name: string;
  code: string;
};

type PrivilegesByCategory = Record<string, PrivilegeOption[]>;

type FormValues = {
  name: string;
  description?: string;
  privileges: { code: string }[]; // сюда кладём name (RU) в поле code
};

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

  const { mutateAsync: createAccessTemplateMutate } = useMutation({
    mutationKey: ["create-access-template"],
    mutationFn: createAccessTemplate,
  });

  const { mutateAsync: updateAccessTemplateMutate } = useMutation({
    mutationKey: ["update-access-template"],
    mutationFn: updateAccessTemplate,
  });

  const form = useForm<FormValues>({
    initialValues: {
      name: "",
      description: "",
      privileges: [],
    },
  });

 
  useEffect(() => {
    if (!accessTemplate) {
      form.setValues({ name: "", description: "", privileges: [] });
      form.resetDirty();
      return;
    }

    form.setValues({
      name: accessTemplate.name ?? "",
      description: (accessTemplate as any).description ?? "",
      privileges: (accessTemplate.privileges ?? []).map((p: any) => ({
        code: p.name, // кладём name в code
      })),
    });
    form.resetDirty();
  }, [accessTemplate]);

  const options = privilegeOptions as unknown as PrivilegesByCategory;

  
  const flatOptions = useMemo(() => {
    if (!options) return [];
    return Object.values(options).flat();
  }, [options]);

 
  const selectedIds = useMemo(() => {
    if (!options) return [];
    const selectedNames = new Set(form.values.privileges.map((p) => p.code));
    return flatOptions
      .filter((opt) => selectedNames.has(opt.name))
      .map((opt) => opt.id.toString());
  }, [flatOptions, form.values.privileges, options]);

  const handleSubmit = form.onSubmit(async (values) => {
    showLoadingNotification({
      notificationProps: { id: "access-template-form", title: "Сохранение шаблона" },
    });

    try {
      if (isEditMode) {
        await updateAccessTemplateMutate({
          id: accessTemplate!.id,
          ...values,
        } as any);

        showSuccessNotification({
          updateId: "access-template-form",
          notificationProps: { title: "Шаблон успешно сохранен" },
        });
      } else {
        await createAccessTemplateMutate(values as any);

        showSuccessNotification({
          updateId: "access-template-form",
          notificationProps: { title: "Шаблон успешно создан" },
        });
      }

      push("/access-template");
    } catch (error: any) {
      showErrorNotification({
        updateId: "access-template-form",
        notificationProps: {
          title: isEditMode
            ? "Ошибка при сохранении шаблона"
            : "Ошибка при создании шаблона",
          message: error?.message ?? "Ошибка запроса",
        },
      });
    }
  });

  return (
    <Paper
      p="md"
      component="form"
      id="access-template-form"
      onSubmit={handleSubmit}
      style={{ height: "calc(100vh - 105px)" }}
    >
      <TextInput mb="md" label="Название" {...form.getInputProps("name")} />

      {/* ✅ FIX #2: один общий CheckboxGroup на ВСЕ категории */}
      <CheckboxGroup
        value={selectedIds}
        onChange={(selectedValues: string[]) => {
          const updated = selectedValues
            .map((selectedId) => {
              const priv = flatOptions.find(
                (item) => item.id?.toString() === selectedId
              );
              return priv ? { code: priv.name } : null; // кладём name в code
            })
            .filter(Boolean) as { code: string }[];

          form.setFieldValue("privileges", updated);
        }}
      >
        <Grid columns={12}>
          {options &&
            Object.keys(options).map((categoryKey) => (
              <Grid.Col span={4} key={categoryKey}>
                <Text fw={500} mb="md">
                  {privilegeNames[categoryKey as keyof typeof privilegeNames] ??
                    categoryKey}
                </Text>

                <Stack gap="xs">
                  {options[categoryKey].map((item) => (
                    <Checkbox
                      key={item.id}
                      value={item.id.toString()}
                      label={item.name}
                    />
                  ))}
                </Stack>
              </Grid.Col>
            ))}
        </Grid>
      </CheckboxGroup>
    </Paper>
  );
};






