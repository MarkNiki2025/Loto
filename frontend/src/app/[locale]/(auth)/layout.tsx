import { AuthHeader } from "@/widgets/auth-header";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AuthHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        {children}
      </main>
    </>
  );
}
