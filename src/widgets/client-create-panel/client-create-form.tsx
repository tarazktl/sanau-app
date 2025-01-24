"use client";

import { HeaderTitle, ICON_SIZE, TReactFC, useQueryParam } from "@/shared";
import { Button, Grid, Group, Paper, Select, TextInput } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";

import { useSearchParams } from "next/navigation";
import { useRouter } from "next/router";
export const ClientCreateForm: TReactFC = () => {
  return (
    <>
      <Paper
        p="md"
        component="form"
        id="client-template-form"
        // onSubmit={handleSubmit}
        style={{
          height: "calc(100vh - 105px)",
        }}
      >
        <Grid columns={12}>
          <Grid.Col span={{ md: 4, sm: 12 }}>
            <TextInput required label="Фамилия" placeholder="Введите фамилию" />
          </Grid.Col>
          <Grid.Col span={{ md: 4, sm: 12 }}>
            <TextInput required label="Имя" placeholder="Введите имю" />
          </Grid.Col>
          <Grid.Col span={{ md: 4, sm: 12 }}>
            <TextInput label="Отчество" placeholder="Введите отчество" />
          </Grid.Col>
        </Grid>

        <Grid>
          <Grid.Col span={{ md: 6, sm: 12 }}>
            <TextInput
              required
              label="Наименование организации"
              placeholder="Введите организацию"
            />
          </Grid.Col>
          <Grid.Col span={{ md: 6, sm: 12 }}>
            <TextInput label="Должность" placeholder="Введите должность" />
          </Grid.Col>
        </Grid>

        <Grid>
          <Grid.Col span={{ md: 4, sm: 12 }}>
            <TextInput
              required
              label="Номер лицевого счета"
              placeholder="Введите лицевого счета"
            />
          </Grid.Col>
        </Grid>
        <Grid>
          <Grid.Col span={{ md: 4, sm: 12 }}>
            <TextInput
              required
              label="Номер телефона"
              placeholder="Введите номер телефона"
            />
          </Grid.Col>
          <Grid.Col span={{ md: 4, sm: 12 }}>
            <TextInput
              label="Электронная почта"
              placeholder="Введите электронную почту"
            />
          </Grid.Col>
        </Grid>
      </Paper>
    </>
  );
};
