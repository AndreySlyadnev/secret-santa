import AdminPanel from "./AdminPanel";

export default async function AdminPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ key?: string | string[] | undefined }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const key = typeof sp.key === "string" ? sp.key : "";
  return <AdminPanel slug={slug} initialKey={key} />;
}
