"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { notifyManyUsers } from "@/lib/actions/notifikasi";
import { logActivity } from "@/lib/activity";

export async function createThread(kelasId: string, formData: FormData) {
  const { session, mahasiswaId } = await getKelasContext(kelasId);

  const judul = String(formData.get("judul") ?? "").trim();
  const isi = String(formData.get("isi") ?? "").trim();
  if (!judul || !isi) throw new Error("Judul dan isi wajib diisi.");

  const thread = await prisma.forumThread.create({
    data: {
      kelasId,
      judul,
      authorId: session.user.id,
      posts: { create: { authorId: session.user.id, isi } },
    },
  });

  await logActivity({
    userId: session.user.id,
    mahasiswaId,
    kelasId,
    tipe: "FORUM_POST",
    deskripsi: `Membuka topik diskusi "${judul}"`,
  });

  revalidatePath(`/courses/${kelasId}/forum`);
  redirect(`/courses/${kelasId}/forum/${thread.id}`);
}

export async function replyThread(kelasId: string, threadId: string, formData: FormData) {
  const { session, mahasiswaId } = await getKelasContext(kelasId);

  const isi = String(formData.get("isi") ?? "").trim();
  if (!isi) throw new Error("Balasan tidak boleh kosong.");

  await prisma.forumPost.create({ data: { threadId, authorId: session.user.id, isi } });
  await logActivity({
    userId: session.user.id,
    mahasiswaId,
    kelasId,
    tipe: "FORUM_POST",
    deskripsi: "Membalas diskusi forum",
  });

  const thread = await prisma.forumThread.findUniqueOrThrow({
    where: { id: threadId },
    include: { posts: { include: { author: true }, distinct: ["authorId"] } },
  });
  const notifyIds = thread.posts.map((p) => p.authorId).filter((id) => id !== session.user.id);
  await notifyManyUsers(notifyIds, {
    judul: "Balasan forum baru",
    pesan: `Ada balasan baru di diskusi "${thread.judul}".`,
    tipe: "FORUM",
    link: `/courses/${kelasId}/forum/${threadId}`,
  });

  revalidatePath(`/courses/${kelasId}/forum/${threadId}`);
}
