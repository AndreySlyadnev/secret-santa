import ParticipantPanel from "./ParticipantPanel";

export default async function ParticipantPage({
  params,
}: {
  params: Promise<{ slug: string; token: string }>;
}) {
  const { slug, token } = await params;
  return <ParticipantPanel slug={slug} token={token} />;
}
