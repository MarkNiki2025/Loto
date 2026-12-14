import { GuestGuard } from "@/features/auth";
import { AuthHeader } from "@/widgets/auth-header";

export default function GuestLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AuthHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <GuestGuard>{children}</GuestGuard>
      </main>
    </>
  );
}
