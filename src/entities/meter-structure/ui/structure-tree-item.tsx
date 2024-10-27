// import { TReactFC } from "@/shared";
// import {
//   Box,
//   Group,
//   Loader,
//   Text,
//   Tooltip,
//   useMantineTheme,
// } from "@mantine/core";
// import { IconCaretRightFilled, IconPointFilled } from "@tabler/icons-react";
// import { useIntersection } from "@mantine/hooks";
// import { forwardRef, useRef } from "react";
// import { useSearchParams } from "next/navigation";
// import { IStructure, TMeterStatus } from "../types/structureType";

// interface StructureTreeItemProps {
//   node: any;
//   expanded: boolean;
//   isLoadingChildren: boolean;
//   nodeProps: IStructure;
//   onClick: (event: React.MouseEvent<HTMLDivElement>) => void;
//   setMeterIdToParams: (value: string) => void;
//   entry: IntersectionObserverEntry | null;
// }

// export const StructureTreeItem = forwardRef<
//   HTMLDivElement,
//   StructureTreeItemProps
// >(
//   (
//     {
//       node,
//       expanded,
//       entry,
//       nodeProps,
//       isLoadingChildren,
//       onClick,
//       setMeterIdToParams,
//       ...rest
//     },
//     ref
//   ) => {
//     const searchParams = useSearchParams();
//     const selectedMeterId = searchParams.get("selectedMeter");
//     const meterStatus = searchParams.get("meterStatus") as TMeterStatus;
//     const theme = useMantineTheme();

//     const getBgColor = () => {
//       switch (meterStatus) {
//         case "ACTIVE":
//           return "var(--mantine-color-green-7)";
//         case "INACTIVE":
//           return "var(--mantine-color-red-7)";
//         default:
//           return "var(--mantine-color-pastelBlack-5)";
//       }
//     };

//     const { hasChild, totalMeters } = nodeProps;

//     return (
//       <Group
//         wrap="nowrap"
//         gap={5}
//         {...rest}
//         //ref={ref}
//         justify="space-between"
//         style={{
//           //display: entry?.isIntersecting ? "flex" : "none",
//           cursor: "pointer",
//           backgroundColor:
//             selectedMeterId === node.value.toString()
//               ? theme.colors.blue[1]
//               : "transparent",
//         }}
//         onClick={(event) => {
//           onClick(event);

//           if (!expanded && hasChild) {
//             setMeterIdToParams(node.value); // Передаем id родителя для загрузки детей
//           }
//         }}
//       >
//         <Group gap={5} justify="space-between" align="center">
//           {hasChild ? (
//             <IconCaretRightFilled
//               size={16}
//               style={{
//                 transform: expanded ? "rotate(90deg)" : "rotate(0deg)",
//                 transition: "transform 0.2s",
//               }}
//             />
//           ) : (
//             <IconPointFilled size={16} />
//           )}
//           <Tooltip label={node.label} position="top" withArrow>
//             <Text maw={200} truncate>
//               {node.label}
//             </Text>
//           </Tooltip>
//         </Group>

//         {hasChild && (
//           <Group
//             justify="center"
//             miw={58}
//             maw={58}
//             p="xs"
//             py={4}
//             style={{
//               backgroundColor: "var(--mantine-color-pastelBlack-0)",
//               borderRadius: "var(--mantine-radius-sm)",
//             }}
//           >
//             {isLoadingChildren && node.value === selectedMeterId ? (
//               <Loader size={15} />
//             ) : (
//               <Group wrap="nowrap" gap={3} justify="center" align="center">
//                 <Text size="xs">{totalMeters}</Text>
//               </Group>
//             )}
//           </Group>
//         )}
//       </Group>
//     );
//   }
// );

// StructureTreeItem.displayName = "StructureTreeItem";
