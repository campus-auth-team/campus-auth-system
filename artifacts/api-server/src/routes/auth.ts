import { Router, type IRouter, type Request } from "express";
import { randomUUID } from "crypto";
import { db } from "@workspace/db";
import { usersTable, devicesTable, auditLogsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { signToken, requireAuth, type JwtPayload } from "../lib/auth";
import {
  RequestChallengeBody,
  VerifyChallengeBody,
  RequestOtpBody,
  VerifyOtpBody,
  RegisterUserBody,
  RegisterDeviceBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

const challenges: Map<string, string> = new Map();
const otps: Map<string, string> = new Map();

const DEFAULT_DEVICES = [
  { device_name: "MacBook Pro 14\"", credential_id: "cred-mac-pro", public_key: "pk-mac-pro" },
  { device_name: "iPhone 15 Pro", credential_id: "cred-iphone", public_key: "pk-iphone" },
  { device_name: "Windows Laptop", credential_id: "cred-win", public_key: "pk-win" },
  { device_name: "Android Phone", credential_id: "cred-android", public_key: "pk-android" },
];

async function seedDefaultDevices(userId: number) {
  const existing = await db.select({ id: devicesTable.id }).from(devicesTable).where(eq(devicesTable.user_id, userId));
  if (existing.length > 0) return;
  const picks = DEFAULT_DEVICES.slice(0, Math.floor(Math.random() * 2) + 2);
  await db.insert(devicesTable).values(
    picks.map(d => ({
      user_id: userId,
      credential_id: `${d.credential_id}-${userId}-${randomUUID().slice(0, 8)}`,
      public_key: `${d.public_key}-${userId}`,
      device_name: d.device_name,
    }))
  );
}

function getIp(req: Request): string {
  return (req.headers["x-forwarded-for"] as string) || req.socket?.remoteAddress || "unknown";
}

async function logEvent(userId: number, eventType: string, ipAddress: string, status: string) {
  await db.insert(auditLogsTable).values({ user_id: userId, event_type: eventType, ip_address: ipAddress, status });
}

router.post("/challenge", async (req, res) => {
  const parsed = RequestChallengeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const { student_id } = parsed.data;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.student_id, student_id));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  const challenge = randomUUID();
  challenges.set(student_id, challenge);
  res.json({ challenge });
});

router.post("/verify", async (req, res) => {
  const parsed = VerifyChallengeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const { student_id, challenge } = parsed.data;
  const stored = challenges.get(student_id);
  const ip = getIp(req);

  const [user] = await db.select().from(usersTable).where(eq(usersTable.student_id, student_id));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  if (!stored || stored !== challenge) {
    await logEvent(user.id, "biometric_login", ip, "failed");
    res.status(401).json({ error: "Invalid challenge" });
    return;
  }

  challenges.delete(student_id);
  await logEvent(user.id, "biometric_login", ip, "success");
  await seedDefaultDevices(user.id);
  const token = signToken({ userId: user.id, studentId: user.student_id, role: user.role });
  res.json({ token });
});

router.post("/otp/request", async (req, res) => {
  const parsed = RequestOtpBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const { student_id } = parsed.data;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.student_id, student_id));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otps.set(student_id, otp);
  await logEvent(user.id, "otp_request", getIp(req), "success");
  req.log.info({ student_id, otp }, "OTP generated (mock)");
  res.json({ message: `OTP sent (demo: ${otp})` });
});

router.post("/otp/verify", async (req, res) => {
  const parsed = VerifyOtpBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const { student_id, otp } = parsed.data;
  const ip = getIp(req);
  const stored = otps.get(student_id);

  const [user] = await db.select().from(usersTable).where(eq(usersTable.student_id, student_id));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  if (!stored || stored !== otp) {
    await logEvent(user.id, "otp_login", ip, "failed");
    res.status(401).json({ error: "Invalid OTP" });
    return;
  }

  otps.delete(student_id);
  await logEvent(user.id, "otp_login", ip, "success");
  await seedDefaultDevices(user.id);
  const token = signToken({ userId: user.id, studentId: user.student_id, role: user.role });
  res.json({ token });
});

router.post("/register", async (req, res) => {
  const parsed = RegisterUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const { student_id, email, full_name, role } = parsed.data;
  const existing = await db.select().from(usersTable).where(eq(usersTable.student_id, student_id));
  if (existing.length > 0) {
    res.status(409).json({ error: "User already exists" });
    return;
  }
  const [user] = await db.insert(usersTable).values({
    student_id,
    email,
    full_name,
    role: role ?? "student",
  }).returning();
  res.status(201).json({
    id: user.id,
    email: user.email,
    student_id: user.student_id,
    full_name: user.full_name,
    role: user.role,
    created_at: user.created_at.toISOString(),
  });
});

router.get("/me", requireAuth, async (req, res) => {
  const jwtUser = (req as any).user as JwtPayload;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, jwtUser.userId));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({
    id: user.id,
    email: user.email,
    student_id: user.student_id,
    full_name: user.full_name,
    role: user.role,
    created_at: user.created_at.toISOString(),
  });
});

router.get("/devices", requireAuth, async (req, res) => {
  const jwtUser = (req as any).user as JwtPayload;
  const devices = await db.select().from(devicesTable).where(eq(devicesTable.user_id, jwtUser.userId));
  res.json(devices.map(d => ({
    id: d.id,
    device_name: d.device_name,
    registered_at: d.registered_at.toISOString(),
  })));
});

router.post("/devices", requireAuth, async (req, res) => {
  const parsed = RegisterDeviceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const jwtUser = (req as any).user as JwtPayload;
  const [device] = await db.insert(devicesTable).values({
    user_id: jwtUser.userId,
    credential_id: randomUUID(),
    public_key: randomUUID(),
    device_name: parsed.data.device_name,
  }).returning();
  res.status(201).json({
    id: device.id,
    device_name: device.device_name,
    registered_at: device.registered_at.toISOString(),
  });
});

export default router;
