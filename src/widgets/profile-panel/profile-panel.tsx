"use client";

import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { getCurrentUser } from "@/entities/current-user/api/current-user-api";
import { ProfileForm } from "@/features/profile/profile-form";
import { HeaderTitle } from "@/shared";
import { TReactFC } from "@/shared/types";
import { Button, Group } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { match, P } from "ts-pattern";

export const ProfilePanel: TReactFC = () => {
  const { data: profile } = useQuery({
    queryKey: ["current-user"],
    queryFn: getCurrentUser,
  });

  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Профиль" />
          <Button type="submit" form="profile-form">
            Сохранить
          </Button>
        </Group>
      </AdminLayoutHeaderPortal>

      {match(profile)
        .with(P.nullish, () => <></>)
        .with(P.not(P.nullish), (profile) => <ProfileForm profile={profile} />)
        .exhaustive()}
    </>
  );
};
