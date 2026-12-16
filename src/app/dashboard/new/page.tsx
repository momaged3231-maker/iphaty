import { redirect } from "next/navigation";
import { createProjectAction } from "@/app/actions";
import { getSessionUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function NewProjectPage() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.role === "VIEWER") redirect("/dashboard");

  return (
    <main className="shell">
      <header className="topbar"><div className="brand">Iphaty</div></header>
      <div className="container">
        <div className="header">
          <h1>مشروع جديد</h1>
        </div>
        <section className="card" style={{ maxWidth: 760 }}>
          <form action={createProjectAction}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="name">اسم المشروع</label>
                <input id="name" name="name" required />
              </div>
              <div className="field">
                <label htmlFor="customer">اسم العميل</label>
                <input id="customer" name="customer" required />
              </div>
              <div className="field">
                <label htmlFor="location">الموقع</label>
                <input id="location" name="location" />
              </div>
              <div className="field">
                <label htmlFor="phone">رقم الهاتف</label>
                <input id="phone" name="phone" dir="ltr" />
              </div>
              <div className="field">
                <label htmlFor="status">الحالة</label>
                <select id="status" name="status" defaultValue="PLANNING">
                  <option value="PLANNING">تخطيط</option>
                  <option value="IN_PROGRESS">قيد التنفيذ</option>
                  <option value="COMPLETED">مكتمل</option>
                  <option value="ON_HOLD">معلق</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="notes">ملاحظات</label>
                <textarea id="notes" name="notes" />
              </div>
            </div>
            <button className="btn" type="submit">حفظ المشروع</button>
          </form>
        </section>
      </div>
    </main>
  );
}
