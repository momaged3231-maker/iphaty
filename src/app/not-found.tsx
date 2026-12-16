import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container">
      <section className="card empty">
        <h1>الصفحة غير موجودة</h1>
        <Link className="link" href="/dashboard">العودة للمشروعات</Link>
      </section>
    </main>
  );
}
