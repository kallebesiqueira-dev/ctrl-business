import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { Sidebar } from "@/components/app/sidebar";
import { AppHeader } from "@/components/app/header";
import { SupportButton } from "@/components/support/support-button";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  return (
    <div className="flex min-h-screen gap-4 p-4">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <AppHeader
          userName={session.user.name}
          userImage={session.user.image ?? undefined}
        />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
      <SupportButton />
    </div>
  );
}
