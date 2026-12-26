import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { AppShell } from "@/components/app/app-shell";
import { TrialBanner } from "@/components/app/trial-banner";
import { getUnreadInboundCount } from "@/server/stats";
import { getMySubscriptionState } from "@/server/subscription";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  let unreadMessages = 0;
  try {
    unreadMessages = await getUnreadInboundCount();
  } catch {
    unreadMessages = 0;
  }

  // Banner is informational; enforcement lives in each server action.
  let trialExpired = false;
  try {
    trialExpired = !(await getMySubscriptionState()).active;
  } catch {
    trialExpired = false;
  }

  return (
    <AppShell
      userName={session.user.name}
      userEmail={session.user.email}
      userImage={session.user.image ?? undefined}
      unreadMessages={unreadMessages}
    >
      {trialExpired && <TrialBanner />}
      {children}
    </AppShell>
  );
}
