import { RoleGuard } from "@/features/auth";

export default function AdminLayout({ children }: React.PropsWithChildren) {
  return <RoleGuard roles={["ADMIN"]}>{children}</RoleGuard>;
}
