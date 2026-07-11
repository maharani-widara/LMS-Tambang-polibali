import { redirect } from "next/navigation";

export default async function CourseDetailIndex({
  params,
}: {
  params: Promise<{ kelasId: string }>;
}) {
  const { kelasId } = await params;
  redirect(`/courses/${kelasId}/materi`);
}
