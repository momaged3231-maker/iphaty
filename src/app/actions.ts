"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { DeviceType, ProjectStatus, Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { clearSession, createSession, getSessionUserId } from "@/lib/auth";
import { decryptSecret, encryptSecret } from "@/lib/crypto";

async function currentUser() {
  const userId = await getSessionUserId();
  if (!userId) return null;
  return prisma.user.findUnique({ where: { id: userId } });
}

async function requireUser(roles?: Role[]) {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (roles && !roles.includes(user.role)) throw new Error("لا تملك صلاحية تنفيذ هذه العملية");
  return user;
}

export async function loginAction(formData: FormData) {
  const schema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
  });
  const parsed = schema.safeParse({
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) throw new Error("بيانات الدخول غير صحيحة");

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    throw new Error("البريد الإلكتروني أو كلمة المرور غير صحيحة");
  }

  await createSession(user.id);
  redirect("/dashboard");
}

export async function logoutAction() {
  await clearSession();
  redirect("/login");
}

export async function createProjectAction(formData: FormData) {
  const user = await requireUser([Role.ADMIN, Role.TECHNICIAN]);
  const schema = z.object({
    name: z.string().trim().min(2),
    customer: z.string().trim().min(2),
    location: z.string().trim().optional(),
    phone: z.string().trim().optional(),
    notes: z.string().trim().optional(),
    status: z.nativeEnum(ProjectStatus),
  });
  const parsed = schema.safeParse({
    name: String(formData.get("name") ?? ""),
    customer: String(formData.get("customer") ?? ""),
    location: String(formData.get("location") ?? "") || undefined,
    phone: String(formData.get("phone") ?? "") || undefined,
    notes: String(formData.get("notes") ?? "") || undefined,
    status: String(formData.get("status") ?? "PLANNING"),
  });
  if (!parsed.success) throw new Error("تحقق من حقول المشروع");

  const project = await prisma.project.create({
    data: { ...parsed.data, ownerId: user.id },
  });
  await prisma.auditLog.create({
    data: {
      action: "PROJECT_CREATED",
      details: project.name,
      userId: user.id,
      projectId: project.id,
    },
  });

  revalidatePath("/dashboard");
  redirect(`/dashboard/${project.id}`);
}

export async function createDeviceAction(projectId: string, formData: FormData) {
  const user = await requireUser([Role.ADMIN, Role.TECHNICIAN]);
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw new Error("المشروع غير موجود");

  const schema = z.object({
    name: z.string().trim().min(2),
    type: z.nativeEnum(DeviceType),
    brand: z.string().trim().optional(),
    model: z.string().trim().optional(),
    ipAddress: z.string().trim().optional(),
    gateway: z.string().trim().optional(),
    vlan: z.string().trim().optional(),
    port: z.coerce.number().int().min(1).max(65535).optional(),
    macAddress: z.string().trim().optional(),
    notes: z.string().trim().optional(),
    username: z.string().trim().optional(),
    password: z.string().optional(),
  });
  const parsed = schema.safeParse({
    name: String(formData.get("name") ?? ""),
    type: String(formData.get("type") ?? "OTHER"),
    brand: String(formData.get("brand") ?? "") || undefined,
    model: String(formData.get("model") ?? "") || undefined,
    ipAddress: String(formData.get("ipAddress") ?? "") || undefined,
    gateway: String(formData.get("gateway") ?? "") || undefined,
    vlan: String(formData.get("vlan") ?? "") || undefined,
    port: String(formData.get("port") ?? "") || undefined,
    macAddress: String(formData.get("macAddress") ?? "") || undefined,
    notes: String(formData.get("notes") ?? "") || undefined,
    username: String(formData.get("username") ?? "") || undefined,
    password: String(formData.get("password") ?? "") || undefined,
  });
  if (!parsed.success) throw new Error("تحقق من حقول الجهاز");

  const { username, password, ...deviceData } = parsed.data;
  const device = await prisma.device.create({
    data: {
      ...deviceData,
      projectId,
      credentials:
        username || password
          ? {
              create: {
                label: "Admin",
                username,
                passwordEnc: encryptSecret(password ?? ""),
              },
            }
          : undefined,
    },
  });
  await prisma.auditLog.create({
    data: {
      action: "DEVICE_CREATED",
      details: `${device.name} (${device.ipAddress ?? "بدون IP"})`,
      userId: user.id,
      projectId,
    },
  });

  revalidatePath(`/dashboard/${projectId}`);
  redirect(`/dashboard/${projectId}`);
}

export async function revealPasswordAction(deviceId: string) {
  const user = await requireUser([Role.ADMIN, Role.TECHNICIAN]);
  const credential = await prisma.credential.findFirst({ where: { deviceId } });
  if (!credential) return null;

  await prisma.auditLog.create({
    data: {
      action: "PASSWORD_REVEALED",
      details: deviceId,
      userId: user.id,
    },
  });
  return decryptSecret(credential.passwordEnc);
}
