export type MetadataPageProps<Params extends object = {}> = {
  params: Params & { [key: string]: string | string[] | undefined };
  searchParams: { [key: string]: string | string[] | undefined };
};
