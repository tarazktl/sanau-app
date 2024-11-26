import { ICON_SIZE, TMeterType } from "@/shared";
import { IconBolt } from "@tabler/icons-react";

type IMeterTypeTabOptions = {
  [key in TMeterType]: {
    icon?: React.ReactNode;
    label: string;
  };
};

export const meterTypeTabOptions: IMeterTypeTabOptions = {
  electric: {
    //icon: <IconBolt size={ICON_SIZE} stroke={1.5} />,
    label: "Приборы учета электроэнергии",
  },

  water: {
    //icon: <IconBolt size={ICON_SIZE} stroke={1.5} />,
    label: "Приборы учета воды",
  },

  gas: {
    //icon: <IconBolt size={ICON_SIZE} stroke={1.5} />,
    label: "Приборы учета газа",
  },

  warm: {
    //icon: <IconBolt size={ICON_SIZE} stroke={1.5} />,
    label: "Приборы учета тепла",
  },
};
