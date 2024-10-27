import { Metadata, ResolvingMetadata } from "next";
import { MetadataPageProps } from "../types";

type GetMetadataOptions = {
  pageProps: MetadataPageProps;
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
    const metadata = await getMetadata({
      pageProps: { params, searchParams },
    });

    return {
      ...metadata,
    };
  };
