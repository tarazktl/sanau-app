import { AdminLayout } from "@/widgets/layouts/AdminLayout";
import { TReactFC } from "@/shared";

const RootAdminLayout: TReactFC = ({ children, ...props }) => {
  return <AdminLayout>{children}</AdminLayout>;
};

export default RootAdminLayout;
