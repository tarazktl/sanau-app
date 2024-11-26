"use client";

import { Box, BoxProps, useMantineTheme } from "@mantine/core";
import { useElementSize } from "@mantine/hooks";
import { DataTable, DataTableProps } from "mantine-datatable";
import { TReactFC } from "../types";
import classes from "./StyledDataTable.module.css";
import { useCallback, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export type TStyledDataTableProps = Omit<DataTableProps<any>, "withBorder"> & {
  withBorder?: boolean;
  setPage?: (page: number) => void;
  wrapperProps?: BoxProps;
  pageQueryName?: string;
};

export const StyledDataTable: TReactFC<TStyledDataTableProps> = ({
  withBorder = false,
  setPage,
  wrapperProps,
  className,
  pageQueryName = "page",
  ...props
}) => {
  const { ref, height } = useElementSize();
  const theme = useMantineTheme();

  const { push } = useRouter();

  const searchParams = useSearchParams();

  const pathname = usePathname();

  const pageFromParams = searchParams.get(pageQueryName);

  // useEffect(() => {
  //   if (setPage) {
  //     setPage(pageFromParams ? Number(pageFromParams) : 1);
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [pageFromParams]);

  // const createQueryString = useCallback(
  //   (name: string, value: string) => {
  //     const params = new URLSearchParams(searchParams.toString());
  //     params.set(name, value);
  //     return params.toString();
  //   },
  //   [searchParams]
  // );

  return (
    <Box
      className={classes.wrapper}
      ref={ref}
      {...wrapperProps}
      style={withBorder ? { border: `1px solid ${theme.colors.gray[3]}` } : {}}
    >
      {/* @ts-expect-error For some reason props break when altering the props object, but other than that everything works as expected */}
      <DataTable
        {...props}
        classNames={{
          root: classes.root,
          table: classes.table,
          header: classes.header,
          footer: classes.footer,
          pagination: classes.pagination,
        }}
        noRecordsText="Нет данных"
        height={height}
        borderRadius="sm"
        // onPageChange={(page: number) => {
        //   const newPage = page;

        //   push(
        //     pathname + "?" + createQueryString(pageQueryName, String(newPage))
        //   );

        //   props.onPageChange?.(page);
        // }}
      />
    </Box>
  );
};
