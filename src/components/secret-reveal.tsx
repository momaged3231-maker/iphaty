"use client";

import { useState } from "react";
import { revealPasswordAction } from "@/app/actions";

export function SecretReveal({ deviceId, hasCredential }: { deviceId: string; hasCredential: boolean }) {
  const [visible, setVisible] = useState(false);
  const [password, setPassword] = useState("");

  if (!hasCredential) return <span className="muted">لا توجد كلمة مرور</span>;

  async function reveal() {
    if (visible) {
      setVisible(false);
      setPassword("");
      return;
    }
    const value = await revealPasswordAction(deviceId);
    setPassword(value ?? "");
    setVisible(true);
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <code>{visible ? password : "••••••••"}</code>
      <button type="button" className="link" onClick={reveal}>
        {visible ? "إخفاء" : "كشف"}
      </button>
    </div>
  );
}
