// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";

// server/supabase-storage.ts
import { createClient } from "@supabase/supabase-js";
var supabaseUrl = "https://oprkojzvnvhwqwkmgloo.supabase.co";
var supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9wcmtvanp2bnZod3F3a21nbG9vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE0NzUxNjksImV4cCI6MjA3NzA1MTE2OX0.7et5jEt8ftebbyQXzVevLi92mhEG74y0Kw9C1BDuIqI";
var SupabaseStorage = class {
  userId;
  supabase;
  constructor(userToken) {
    this.supabase = createClient(
      supabaseUrl,
      supabaseAnonKey,
      {
        global: {
          headers: userToken ? {
            Authorization: `Bearer ${userToken}`
          } : {}
        }
      }
    );
  }
  setUserId(userId) {
    this.userId = userId;
  }
  async getReminders() {
    if (!this.userId) {
      throw new Error("User ID not set");
    }
    const { data, error } = await this.supabase.from("reminders").select("*").eq("user_id", this.userId).order("scheduled_for", { ascending: true });
    if (error) {
      console.error("Error fetching reminders:", error);
      throw new Error(`Failed to fetch reminders: ${error.message}`);
    }
    return (data || []).map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      phoneNumber: row.phone_number,
      scheduledFor: row.scheduled_for,
      status: row.status,
      completed: row.completed,
      recurrenceType: row.recurrence_type || "none",
      recurrenceEndDate: row.recurrence_end_date || void 0,
      notificationMethod: row.notification_method || "sms"
    }));
  }
  async getReminder(id) {
    const { data, error } = await this.supabase.from("reminders").select("*").eq("id", id).single();
    if (error) {
      if (error.code === "PGRST116") {
        return void 0;
      }
      console.error("Error fetching reminder:", error);
      throw new Error(`Failed to fetch reminder: ${error.message}`);
    }
    if (!data) return void 0;
    return {
      id: data.id,
      title: data.title,
      description: data.description,
      phoneNumber: data.phone_number,
      scheduledFor: data.scheduled_for,
      status: data.status,
      completed: data.completed,
      recurrenceType: data.recurrence_type || "none",
      recurrenceEndDate: data.recurrence_end_date || void 0,
      notificationMethod: data.notification_method || "sms"
    };
  }
  async createReminder(insertReminder) {
    if (!this.userId) {
      throw new Error("User ID not set");
    }
    const { data, error } = await this.supabase.from("reminders").insert({
      user_id: this.userId,
      title: insertReminder.title,
      description: insertReminder.description || null,
      phone_number: insertReminder.phoneNumber,
      scheduled_for: insertReminder.scheduledFor,
      status: "pending",
      completed: false,
      recurrence_type: insertReminder.recurrenceType || "none",
      recurrence_end_date: insertReminder.recurrenceEndDate || null,
      notification_method: insertReminder.notificationMethod || "sms"
    }).select().single();
    if (error) {
      console.error("Error creating reminder:", error);
      throw new Error(`Failed to create reminder: ${error.message}`);
    }
    return {
      id: data.id,
      title: data.title,
      description: data.description,
      phoneNumber: data.phone_number,
      scheduledFor: data.scheduled_for,
      status: data.status,
      completed: data.completed,
      recurrenceType: data.recurrence_type || "none",
      recurrenceEndDate: data.recurrence_end_date || void 0,
      notificationMethod: data.notification_method || "sms"
    };
  }
  async updateReminder(id, updates) {
    const dbUpdates = {};
    if (updates.title !== void 0) dbUpdates.title = updates.title;
    if (updates.description !== void 0) dbUpdates.description = updates.description;
    if (updates.phoneNumber !== void 0) dbUpdates.phone_number = updates.phoneNumber;
    if (updates.scheduledFor !== void 0) dbUpdates.scheduled_for = updates.scheduledFor;
    if (updates.recurrenceType !== void 0) dbUpdates.recurrence_type = updates.recurrenceType;
    if (updates.recurrenceEndDate !== void 0) dbUpdates.recurrence_end_date = updates.recurrenceEndDate;
    if (updates.notificationMethod !== void 0) dbUpdates.notification_method = updates.notificationMethod;
    const { data, error } = await this.supabase.from("reminders").update(dbUpdates).eq("id", id).select().single();
    if (error) {
      if (error.code === "PGRST116") {
        return void 0;
      }
      console.error("Error updating reminder:", error);
      throw new Error(`Failed to update reminder: ${error.message}`);
    }
    if (!data) return void 0;
    return {
      id: data.id,
      title: data.title,
      description: data.description,
      phoneNumber: data.phone_number,
      scheduledFor: data.scheduled_for,
      status: data.status,
      completed: data.completed,
      recurrenceType: data.recurrence_type || "none",
      recurrenceEndDate: data.recurrence_end_date || void 0,
      notificationMethod: data.notification_method || "sms"
    };
  }
  async deleteReminder(id) {
    const { error } = await this.supabase.from("reminders").delete().eq("id", id);
    if (error) {
      console.error("Error deleting reminder:", error);
      return false;
    }
    return true;
  }
  async completeReminder(id) {
    const { data, error } = await this.supabase.from("reminders").update({ completed: true }).eq("id", id).select().single();
    if (error) {
      if (error.code === "PGRST116") {
        return void 0;
      }
      console.error("Error completing reminder:", error);
      throw new Error(`Failed to complete reminder: ${error.message}`);
    }
    if (!data) return void 0;
    return {
      id: data.id,
      title: data.title,
      description: data.description,
      phoneNumber: data.phone_number,
      scheduledFor: data.scheduled_for,
      status: data.status,
      completed: data.completed,
      recurrenceType: data.recurrence_type || "none",
      recurrenceEndDate: data.recurrence_end_date || void 0,
      notificationMethod: data.notification_method || "sms"
    };
  }
  async markReminderAsSent(id) {
    const { data, error } = await this.supabase.from("reminders").update({ status: "sent" }).eq("id", id).select().single();
    if (error) {
      if (error.code === "PGRST116") {
        return void 0;
      }
      console.error("Error marking reminder as sent:", error);
      throw new Error(`Failed to mark reminder as sent: ${error.message}`);
    }
    if (!data) return void 0;
    return {
      id: data.id,
      title: data.title,
      description: data.description,
      phoneNumber: data.phone_number,
      scheduledFor: data.scheduled_for,
      status: data.status,
      completed: data.completed,
      recurrenceType: data.recurrence_type || "none",
      recurrenceEndDate: data.recurrence_end_date || void 0,
      notificationMethod: data.notification_method || "sms"
    };
  }
  async markReminderAsFailed(id) {
    const { data, error } = await this.supabase.from("reminders").update({ status: "failed" }).eq("id", id).select().single();
    if (error) {
      if (error.code === "PGRST116") {
        return void 0;
      }
      console.error("Error marking reminder as failed:", error);
      throw new Error(`Failed to mark reminder as failed: ${error.message}`);
    }
    if (!data) return void 0;
    return {
      id: data.id,
      title: data.title,
      description: data.description,
      phoneNumber: data.phone_number,
      scheduledFor: data.scheduled_for,
      status: data.status,
      completed: data.completed,
      recurrenceType: data.recurrence_type || "none",
      recurrenceEndDate: data.recurrence_end_date || void 0,
      notificationMethod: data.notification_method || "sms"
    };
  }
};
function createStorage(userId, userToken) {
  const storage = new SupabaseStorage(userToken);
  if (userId) {
    storage.setUserId(userId);
  }
  return storage;
}
var schedulerSupabase = createClient(
  supabaseUrl,
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9wcmtvanp2bnZod3F3a21nbG9vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MTQ3NTE2OSwiZXhwIjoyMDc3MDUxMTY5fQ.0Toq3g3fjXFrBp3QDO3FN1sdhXil9qWMPkxaFaF3wUE"
);
async function markReminderAsSentById(id) {
  const { error } = await schedulerSupabase.from("reminders").update({ status: "sent" }).eq("id", id);
  if (error) {
    console.error("Error marking reminder as sent:", error);
    throw new Error(`Failed to mark reminder as sent: ${error.message}`);
  }
}
async function markReminderAsFailedById(id) {
  const { error } = await schedulerSupabase.from("reminders").update({ status: "failed" }).eq("id", id);
  if (error) {
    console.error("Error marking reminder as failed:", error);
    throw new Error(`Failed to mark reminder as failed: ${error.message}`);
  }
}

// shared/schema.ts
import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
var reminders = pgTable("reminders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  phoneNumber: text("phone_number").notNull(),
  scheduledFor: timestamp("scheduled_for", { mode: "string" }).notNull(),
  status: text("status", { enum: ["pending", "sent", "failed"] }).notNull().default("pending"),
  completed: boolean("completed").notNull().default(false),
  recurrenceType: text("recurrence_type", { enum: ["none", "daily", "weekly", "monthly"] }).notNull().default("none"),
  recurrenceEndDate: timestamp("recurrence_end_date", { mode: "string" }),
  notificationMethod: text("notification_method", { enum: ["sms", "call"] }).notNull().default("sms")
});
var insertReminderSchema = createInsertSchema(reminders, {
  title: z.string().min(1, "Title is required").max(200, "Title too long"),
  description: z.string().optional(),
  phoneNumber: z.string().min(10, "Phone number must be at least 10 digits").regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number format (E.164 format recommended)"),
  scheduledFor: z.string().min(1, "Schedule date and time is required"),
  recurrenceType: z.enum(["none", "daily", "weekly", "monthly"]).default("none"),
  recurrenceEndDate: z.string().optional(),
  notificationMethod: z.enum(["sms", "call"]).default("sms")
}).omit({
  id: true,
  status: true,
  completed: true
});

// server/routes.ts
import { fromZodError } from "zod-validation-error";

// server/twilio.ts
import twilio from "twilio";
async function getTwilioClient() {
  const accountSid = "AC8f3ad7e0fef9b44309ade972cef2034f";
  const authToken = "620299e9003a2d1a528909705f462101";
  return twilio(accountSid, authToken);
}
async function getTwilioFromPhoneNumber() {
  const phoneNumber = "+14582273485";
  return phoneNumber;
}
async function sendReminderSMS(to, title, description) {
  try {
    console.log(`[Twilio] Attempting to send SMS to ${to}`);
    const client = await getTwilioClient();
    const from = await getTwilioFromPhoneNumber();
    console.log(`[Twilio] Using from number: ${from}`);
    let message = `QA Reminder: ${title}`;
    if (description) {
      message += `

${description}`;
    }
    console.log(`[Twilio] Message content: ${message}`);
    let formattedTo = to;
    if (!to.startsWith("+")) {
      if (to.match(/^1\d{10}$/)) {
        formattedTo = `+${to}`;
      } else {
        formattedTo = `+1${to}`;
      }
    }
    const result = await client.messages.create({
      body: message,
      from,
      to: formattedTo
    });
    console.log(`[Twilio] SMS sent successfully with SID: ${result.sid}`);
    return { success: true, messageSid: result.sid };
  } catch (error) {
    console.error("[Twilio] Failed to send SMS:", error);
    console.error("[Twilio] Error details:", {
      message: error.message,
      code: error.code,
      moreInfo: error.moreInfo
    });
    return { success: false, error: error.message };
  }
}
async function makeReminderCall(to, title, description) {
  try {
    console.log(`[Twilio] Attempting to make voice call to ${to}`);
    const client = await getTwilioClient();
    const from = await getTwilioFromPhoneNumber();
    console.log(`[Twilio] Using from number: ${from}`);
    let voiceMessage = `This is a Q A reminder for: ${title}.`;
    if (description) {
      voiceMessage += ` Additional details: ${description}`;
    }
    const twimlUrl = `http://twimlets.com/message?Message=${encodeURIComponent(voiceMessage)}`;
    console.log(`[Twilio] Making call with TwiML URL`);
    let formattedTo = to;
    if (!to.startsWith("+")) {
      if (to.match(/^1\d{10}$/)) {
        formattedTo = `+${to}`;
      } else {
        formattedTo = `+1${to}`;
      }
    }
    const result = await client.calls.create({
      twiml: `<Response><Say voice="alice">${voiceMessage}</Say></Response>`,
      from,
      to: formattedTo
    });
    console.log(`[Twilio] Voice call initiated successfully with SID: ${result.sid}`);
    return { success: true, callSid: result.sid };
  } catch (error) {
    console.error("[Twilio] Failed to make voice call:", error);
    console.error("[Twilio] Error details:", {
      message: error.message,
      code: error.code,
      moreInfo: error.moreInfo
    });
    return { success: false, error: error.message };
  }
}
async function sendReminder(to, title, description, method) {
  switch (method) {
    case "sms":
      return sendReminderSMS(to, title, description);
    case "call":
      return makeReminderCall(to, title, description);
    default:
      return { success: false, error: "Invalid notification method" };
  }
}

// server/scheduler.ts
import { createClient as createClient2 } from "@supabase/supabase-js";
var supabaseUrl2 = "https://oprkojzvnvhwqwkmgloo.supabase.co";
var supabase = createClient2(
  supabaseUrl2,
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9wcmtvanp2bnZod3F3a21nbG9vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MTQ3NTE2OSwiZXhwIjoyMDc3MDUxMTY5fQ.0Toq3g3fjXFrBp3QDO3FN1sdhXil9qWMPkxaFaF3wUE"
);
function calculateNextOccurrence(scheduledFor, recurrenceType) {
  const current = new Date(scheduledFor);
  switch (recurrenceType) {
    case "daily":
      current.setDate(current.getDate() + 1);
      break;
    case "weekly":
      current.setDate(current.getDate() + 7);
      break;
    case "monthly":
      current.setMonth(current.getMonth() + 1);
      break;
    default:
      return scheduledFor;
  }
  return current.toISOString();
}
async function createNextRecurrence(reminder) {
  const nextScheduledFor = calculateNextOccurrence(reminder.scheduledFor, reminder.recurrenceType);
  if (reminder.recurrenceEndDate) {
    const endDate = new Date(reminder.recurrenceEndDate);
    const nextDate = new Date(nextScheduledFor);
    if (nextDate > endDate) {
      console.log(`[Scheduler] Recurrence ended for: ${reminder.title}`);
      return;
    }
  }
  const { error } = await supabase.from("reminders").insert({
    user_id: reminder.userId,
    title: reminder.title,
    description: reminder.description,
    phone_number: reminder.phoneNumber,
    scheduled_for: nextScheduledFor,
    status: "pending",
    completed: false,
    recurrence_type: reminder.recurrenceType,
    recurrence_end_date: reminder.recurrenceEndDate,
    notification_method: reminder.notificationMethod || "sms"
  });
  if (error) {
    console.error(`[Scheduler] Failed to create next recurrence for ${reminder.title}:`, error);
  } else {
    console.log(`[Scheduler] Created next recurrence for ${reminder.title} at ${nextScheduledFor}`);
  }
}
function startReminderScheduler() {
  setInterval(async () => {
    try {
      const { data: reminders2, error } = await supabase.from("reminders").select("*, user_id").eq("status", "pending").eq("completed", false).order("scheduled_for", { ascending: true });
      if (error) throw error;
      const now = /* @__PURE__ */ new Date();
      console.log(`[Scheduler] Checking ${reminders2?.length || 0} pending reminders at ${now.toISOString()}`);
      for (const reminder of reminders2 || []) {
        const scheduledTime = new Date(reminder.scheduled_for);
        if (scheduledTime <= now) {
          const method = reminder.notification_method || "sms";
          console.log(`[Scheduler] Sending reminder via ${method}: ${reminder.title} to ${reminder.phone_number}`);
          const result = await sendReminder(
            reminder.phone_number,
            reminder.title,
            reminder.description || void 0,
            method
          );
          if (result.success) {
            await markReminderAsSentById(reminder.id);
            console.log(`\u2713 Reminder sent successfully: ${reminder.title}`);
            if (reminder.recurrence_type && reminder.recurrence_type !== "none") {
              await createNextRecurrence({
                userId: reminder.user_id,
                title: reminder.title,
                description: reminder.description,
                phoneNumber: reminder.phone_number,
                scheduledFor: reminder.scheduled_for,
                recurrenceType: reminder.recurrence_type,
                recurrenceEndDate: reminder.recurrence_end_date,
                notificationMethod: reminder.notification_method || "sms"
              });
            }
          } else {
            await markReminderAsFailedById(reminder.id);
            console.error(`\u2717 Failed to send reminder: ${reminder.title} - ${result.error}`);
          }
        }
      }
    } catch (error) {
      console.error("Error in reminder scheduler:", error);
    }
  }, 6e4);
  console.log("Reminder scheduler started (checking every 60 seconds)");
}

// server/auth-middleware.ts
import { createClient as createClient3 } from "@supabase/supabase-js";
var supabaseUrl3 = "https://oprkojzvnvhwqwkmgloo.supabase.co";
var supabaseAnonKey2 = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9wcmtvanp2bnZod3F3a21nbG9vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE0NzUxNjksImV4cCI6MjA3NzA1MTE2OX0.7et5jEt8ftebbyQXzVevLi92mhEG74y0Kw9C1BDuIqI";
var supabase2 = createClient3(supabaseUrl3, supabaseAnonKey2);
async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing or invalid authorization header" });
  }
  const token = authHeader.substring(7);
  try {
    const { data: { user }, error } = await supabase2.auth.getUser(token);
    if (error || !user) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
    req.userId = user.id;
    req.userToken = token;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(401).json({ message: "Authentication failed" });
  }
}

// server/routes.ts
async function registerRoutes(app2) {
  app2.use("/api", authMiddleware);
  app2.get("/api/reminders", async (req, res) => {
    try {
      const storage = createStorage(req.userId, req.userToken);
      const reminders2 = await storage.getReminders();
      res.json(reminders2);
    } catch (error) {
      console.error("Error fetching reminders:", error);
      res.status(500).json({ message: "Failed to fetch reminders" });
    }
  });
  app2.post("/api/reminders", async (req, res) => {
    try {
      const result = insertReminderSchema.safeParse(req.body);
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ message: validationError.message });
      }
      const storage = createStorage(req.userId, req.userToken);
      const reminder = await storage.createReminder(result.data);
      res.status(201).json(reminder);
    } catch (error) {
      console.error("Error creating reminder:", error);
      res.status(500).json({ message: "Failed to create reminder" });
    }
  });
  app2.patch("/api/reminders/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const result = insertReminderSchema.partial().safeParse(req.body);
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ message: validationError.message });
      }
      const storage = createStorage(req.userId, req.userToken);
      const updated = await storage.updateReminder(id, result.data);
      if (!updated) {
        return res.status(404).json({ message: "Reminder not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating reminder:", error);
      res.status(500).json({ message: "Failed to update reminder" });
    }
  });
  app2.patch("/api/reminders/:id/complete", async (req, res) => {
    try {
      const { id } = req.params;
      const storage = createStorage(req.userId, req.userToken);
      const updated = await storage.completeReminder(id);
      if (!updated) {
        return res.status(404).json({ message: "Reminder not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error completing reminder:", error);
      res.status(500).json({ message: "Failed to complete reminder" });
    }
  });
  app2.delete("/api/reminders/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const storage = createStorage(req.userId, req.userToken);
      const deleted = await storage.deleteReminder(id);
      if (!deleted) {
        return res.status(404).json({ message: "Reminder not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting reminder:", error);
      res.status(500).json({ message: "Failed to delete reminder" });
    }
  });
  startReminderScheduler();
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      ),
      await import("@replit/vite-plugin-dev-banner").then(
        (m) => m.devBanner()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  },
  envDir: path.resolve(import.meta.dirname)
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
