import { MessagesScreen } from "@/components/messages/messages-screen";

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string }>;
}) {
  const params = await searchParams;
  return <MessagesScreen searchParams={params} />;
}
