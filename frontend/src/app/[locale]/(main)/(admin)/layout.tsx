import { RoleGuard } from "@/features/auth";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard roles={["ADMIN"]}>{children}</RoleGuard>;
}
