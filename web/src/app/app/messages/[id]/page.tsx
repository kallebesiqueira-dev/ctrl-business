import { notFound } from "next/navigation";
import { MessagesScreen } from "@/components/messages/messages-screen";
import { getConversationThread } from "@/server/conversations";

export default async function ConversationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ q?: string; filter?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const thread = await getConversationThread(id).catch(() => null);
  if (!thread) notFound();
  return <MessagesScreen selectedId={id} searchParams={query} />;
}
