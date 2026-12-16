import Link from "next/link";
import { redirect } from "next/navigation";
import { logoutAction } from "@/app/actions";
import { getSessionUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const statusLabels = {
  PLANNING: "تخطيط",
  IN_PROGRESS: "قيد التنفيذ",
  COMPLETED: "مكتمل",
  ON_HOLD: "معلق",
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) redirect("/login");

  const { q = "" } = await searchParams;
  const projects = await prisma.project.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { customer: { contains: q, mode: "insensitive" } },
            { location: { contains: q, mode: "insensitive" } },
          ],
        }
      : undefined,
    include: { _count: { select: { devices: true } } },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand">Iphaty</div>
        <form action={logoutAction}>
          <button className="btn-secondary" type="submit">تسجيل الخروج</button>
        </form>
      </header>
      <div className="container">
        <div className="header">
          <div>
            <h1 style={{ marginBottom: 6 }}>المشروعات</h1>
            <p className="muted" style={{ margin: 0 }}>
              مرحبًا {user.name} · {projects.length} مشروع
            </p>
          </div>
          {user.role !== "VIEWER" && (
            <Link className="btn" href="/dashboard/new">مشروع جديد</Link>
          )}
        </div>

        <form style={{ marginBottom: 20 }}>
          <input className="search" name="q" defaultValue={q} placeholder="ابحث باسم المشروع أو العميل أو الموقع" />
        </form>

        {projects.length === 0 ? (
          <div className="card empty">لا توجد مشروعات مطابقة.</div>
        ) : (
          <div className="grid">
            {projects.map((project) => (
              <Link key={project.id} href={`/dashboard/${project.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                <article className="card">
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                    <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>{project.name}</h2>
                    <span className="status">{statusLabels[project.status]}</span>
                  </div>
                  <p className="muted" style={{ margin: "5px 0" }}>{project.customer}</p>
                  <p className="muted" style={{ margin: "5px 0" }}>{project.location || "بدون موقع"}</p>
                  <p style={{ margin: "14px 0 0", fontWeight: 700 }}>{project._count.devices} جهاز</p>
                </article>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
