import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { auditLogsTable, usersTable } from "@workspace/db";
import { count, desc } from "drizzle-orm";
import { requireAdmin } from "../lib/auth";
import { GetAuditLogsQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/logs", requireAdmin, async (req, res) => {
  const parsed = GetAuditLogsQueryParams.safeParse({
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 20,
  });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }
  const { page, limit } = parsed.data;
  const offset = (page - 1) * limit;

  const [logs, [totalRow]] = await Promise.all([
    db.select({
      id: auditLogsTable.id,
      user_id: auditLogsTable.user_id,
      event_type: auditLogsTable.event_type,
      ip_address: auditLogsTable.ip_address,
      status: auditLogsTable.status,
      timestamp: auditLogsTable.timestamp,
    })
    .from(auditLogsTable)
    .orderBy(desc(auditLogsTable.timestamp))
    .limit(limit)
    .offset(offset),
    db.select({ total: count() }).from(auditLogsTable),
  ]);

  const users = await db.select({ id: usersTable.id, student_id: usersTable.student_id, full_name: usersTable.full_name })
    .from(usersTable);
  const userMap: Record<number, { student_id: string; full_name: string }> = {};
  for (const u of users) {
    userMap[u.id] = { student_id: u.student_id, full_name: u.full_name };
  }

  res.json({
    logs: logs.map(l => ({
      id: l.id,
      user_id: l.user_id,
      student_id: userMap[l.user_id]?.student_id ?? null,
      full_name: userMap[l.user_id]?.full_name ?? null,
      event_type: l.event_type,
      ip_address: l.ip_address ?? null,
      status: l.status,
      timestamp: l.timestamp.toISOString(),
    })),
    total: totalRow?.total ?? 0,
    page,
    limit,
  });
});

export default router;
