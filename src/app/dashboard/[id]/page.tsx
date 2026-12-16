import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createDeviceAction } from "@/app/actions";
import { getSessionUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SecretReveal } from "@/components/secret-reveal";

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) redirect("/login");
  const { id } = await params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      devices: {
        include: { credentials: { select: { id: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!project) notFound();

  const addDevice = createDeviceAction.bind(null, project.id);

  return (
    <main className="shell">
      <header className="topbar">
        <Link href="/dashboard" className="brand" style={{ textDecoration: "none" }}>Iphaty</Link>
      </header>
      <div className="container">
        <div className="header">
          <div>
            <Link href="/dashboard" className="link">← رجوع للمشروعات</Link>
            <h1 style={{ margin: "8px 0 4px" }}>{project.name}</h1>
            <p className="muted" style={{ margin: 0 }}>{project.customer} · {project.location || "بدون موقع"}</p>
          </div>
        </div>

        {user.role !== "VIEWER" && (
          <section className="card" style={{ marginBottom: 20 }}>
            <h2 style={{ marginTop: 0 }}>إضافة جهاز</h2>
            <form action={addDevice}>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="name">اسم الجهاز</label>
                  <input id="name" name="name" required />
                </div>
                <div className="field">
                  <label htmlFor="type">النوع</label>
                  <select id="type" name="type" defaultValue="ROUTER">
                    <option value="ROUTER">راوتر</option>
                    <option value="ACCESS_POINT">Access Point</option>
                    <option value="CAMERA">كاميرا</option>
                    <option value="NVR">NVR</option>
                    <option value="SWITCH">سوفتش</option>
                    <option value="SERVER">سيرفر</option>
                    <option value="OTHER">أخرى</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="brand">الماركة</label>
                  <input id="brand" name="brand" />
                </div>
                <div className="field">
                  <label htmlFor="model">الموديل</label>
                  <input id="model" name="model" />
                </div>
                <div className="field">
                  <label htmlFor="ipAddress">عنوان IP</label>
                  <input id="ipAddress" name="ipAddress" dir="ltr" placeholder="192.168.1.1" />
                </div>
                <div className="field">
                  <label htmlFor="gateway">Gateway</label>
                  <input id="gateway" name="gateway" dir="ltr" />
                </div>
                <div className="field">
                  <label htmlFor="vlan">VLAN</label>
                  <input id="vlan" name="vlan" dir="ltr" />
                </div>
                <div className="field">
                  <label htmlFor="port">المنفذ</label>
                  <input id="port" name="port" type="number" min="1" max="65535" dir="ltr" />
                </div>
                <div className="field">
                  <label htmlFor="macAddress">MAC Address</label>
                  <input id="macAddress" name="macAddress" dir="ltr" />
                </div>
                <div className="field">
                  <label htmlFor="username">اسم المستخدم</label>
                  <input id="username" name="username" dir="ltr" />
                </div>
                <div className="field">
                  <label htmlFor="password">كلمة المرور</label>
                  <input id="password" name="password" type="password" dir="ltr" />
                </div>
                <div className="field">
                  <label htmlFor="notes">ملاحظات</label>
                  <textarea id="notes" name="notes" />
                </div>
              </div>
              <button className="btn" type="submit">حفظ الجهاز</button>
            </form>
          </section>
        )}

        <section className="card">
          <h2 style={{ marginTop: 0 }}>الأجهزة</h2>
          {project.devices.length === 0 ? (
            <div className="empty">لم يتم إضافة أجهزة لهذا المشروع بعد.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>الجهاز</th>
                    <th>النوع</th>
                    <th>IP</th>
                    <th>Gateway</th>
                    <th>VLAN</th>
                    <th>الموديل</th>
                    <th>كلمة المرور</th>
                  </tr>
                </thead>
                <tbody>
                  {project.devices.map((device) => (
                    <tr key={device.id}>
                      <td><strong>{device.name}</strong></td>
                      <td>{device.type}</td>
                      <td dir="ltr">{device.ipAddress || "-"}</td>
                      <td dir="ltr">{device.gateway || "-"}</td>
                      <td dir="ltr">{device.vlan || "-"}</td>
                      <td>{device.brand ? `${device.brand} ${device.model ?? ""}` : device.model || "-"}</td>
                      <td>
                        <SecretReveal
                          deviceId={device.id}
                          hasCredential={device.credentials.length > 0 && user.role !== "VIEWER"}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
