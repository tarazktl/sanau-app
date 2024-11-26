import { Metadata, ResolvingMetadata } from "next";
// import { MetadataPageProps } from "../types";

type MetadataPageProps = {
  params: Promise<{ [key: string]: string | string[] | undefined }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

type GetMetadataOptions = {
  pageProps: {
    params: { [key: string]: string | string[] | undefined };
    searchParams: { [key: string]: string | string[] | undefined };
  };
};

type GetMetadata = (
  options: GetMetadataOptions
) => Promise<Metadata> | Metadata;

export const getPageMetadataResolver =
  (getMetadata: GetMetadata) =>
  async (
    { params, searchParams }: MetadataPageProps,
    parent: ResolvingMetadata
  ): Promise<Metadata> => {
    // Ожидаем выполнения промисов params и searchParams
    const resolvedParams = await params;
    const resolvedSearchParams = await searchParams;

    const metadata = await getMetadata({
      pageProps: { params: resolvedParams, searchParams: resolvedSearchParams },
    });

    return {
      ...metadata,
    };
  };
