import { CreateShopModal } from "@/widgets/modals/create-shop/create-shop.modal";

import { OpenContextModal } from "@/shared/types";

import { styles } from "./modal-styles";

export const globalModalList = {
  [CreateShopModal.id]: CreateShopModal.Component,
} as const;

export type AppModals = keyof typeof globalModalList;

type ModalDict = {
  [CreateShopModal.id]: React.ComponentProps<
    typeof CreateShopModal.Component
  >["innerProps"];
};

export type ModalInnerProps<T extends AppModals> = ModalDict[T];

export const APP_MODALS_DEFAULT_PROPS: {
  [key in AppModals]: OpenContextModal;
} = {
  [CreateShopModal.id]: {
    modal: CreateShopModal.id,
    size: 480,
    styles,
  },
} as const;

export const APP_MODALS_DEFAULT_INNER_PROPS: {
  [key in AppModals]: ModalInnerProps<key>;
} = {
  [CreateShopModal.id]: {},
} as const;
