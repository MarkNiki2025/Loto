import { AppHeader } from "@/widgets/app-header";

export default function MainLayout({ children }: React.PropsWithChildren) {
  return (
    <>
      <AppHeader />
      <main className="flex flex-1 flex-col">{children}</main>
    </>
  );
}
