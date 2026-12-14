import { AuthGuard } from "@/features/auth";

export default function ProtectedLayout({ children }: React.PropsWithChildren) {
  return <AuthGuard>{children}</AuthGuard>;
}
