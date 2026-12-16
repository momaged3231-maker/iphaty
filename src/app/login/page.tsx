import { loginAction } from "@/app/actions";

export default function LoginPage() {
  return (
    <main className="login-shell">
      <section className="login-card">
        <div className="brand" style={{ marginBottom: 8 }}>Iphaty</div>
        <h1 style={{ marginTop: 0 }}>تسجيل الدخول</h1>
        <p className="muted" style={{ marginBottom: 24 }}>إدارة مشروعات الشبكات والأجهزة</p>
        <form action={loginAction}>
          <div className="field">
            <label htmlFor="email">البريد الإلكتروني</label>
            <input id="email" name="email" type="email" required dir="ltr" />
          </div>
          <div className="field">
            <label htmlFor="password">كلمة المرور</label>
            <input id="password" name="password" type="password" required dir="ltr" />
          </div>
          <button className="btn" type="submit" style={{ width: "100%" }}>دخول</button>
        </form>
      </section>
    </main>
  );
}
