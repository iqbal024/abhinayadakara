import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL ?? "admin@abhinayadakara.org";
  const password = process.env.ADMIN_PASSWORD ?? "admin12345";

  const admin = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      name: "Administrator",
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: "ADMIN",
    },
  });

  const categories = ["Pendidikan", "Sosial & Kemanusiaan", "Inspirasi", "Pengembangan SDM"];
  for (const name of categories) {
    const slug = name.toLowerCase().replace(/&/g, "dan").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    await prisma.category.upsert({ where: { slug }, update: {}, create: { name, slug } });
  }

  // Paket contoh sebagai DRAF (tidak tampil di website sampai diedit & dipublikasikan dari dashboard).
  if ((await prisma.trainingPackage.count()) === 0) {
    await prisma.trainingPackage.createMany({
      data: [
        { name: "Paket Dasar", tagline: "Contoh paket. Ubah dari dashboard.", features: ["Materi pelatihan", "Sertifikat"], sortOrder: 1, published: false },
        { name: "Paket Reguler", tagline: "Contoh paket. Ubah dari dashboard.", features: ["Materi pelatihan", "Sertifikat", "Pendampingan"], sortOrder: 2, highlighted: true, published: false },
        { name: "Paket Institusi", tagline: "Contoh paket. Ubah dari dashboard.", features: ["Pelatihan in-house", "Sertifikat", "Pendampingan"], sortOrder: 3, published: false },
      ],
    });
  }

  console.log(`Seed selesai. Admin: ${admin.email}`);
}

main().finally(() => prisma.$disconnect());
