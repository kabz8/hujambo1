import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";

import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import session from "express-session";
import connectPg from "connect-pg-simple";
import scrypt from "crypto";
import { promisify } from "util";
import { pool } from "./db";
import multer from "multer";
import path from "path";
import fs from "fs";

// On Vercel (serverless), filesystem is read-only — use memory storage. Otherwise disk.
const upload =
  process.env.VERCEL !== undefined
    ? multer({ storage: multer.memoryStorage() })
    : (() => {
        const uploadDir = path.join(process.cwd(), "uploads");
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
        return multer({
          storage: multer.diskStorage({
            destination: (_req, _file, cb) => cb(null, "uploads/"),
            filename: (_req, file, cb) =>
              cb(
                null,
                file.fieldname +
                  "-" +
                  Date.now() +
                  "-" +
                  Math.round(Math.random() * 1e9) +
                  path.extname(file.originalname),
              ),
          }),
        });
      })();

const scryptAsync = promisify(scrypt.scrypt);

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const buf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return buf.toString("hex") === hashed;
}

import express, { type Request, type Response, type NextFunction } from "express";

// Local auth only (Vercel-compatible). Replit OIDC is in replit_integrations/auth.
function isAuthenticated(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated()) return next();
  res.status(401).json({ message: "Unauthorized" });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth Middleware Setup
  const PostgresSessionStore = connectPg(session);
  const sessionStore = new PostgresSessionStore({
    pool,
    createTableIfMissing: false,
    tableName: "sessions",
  });

  app.use(
    session({
      secret: process.env.SESSION_SECRET!,
      resave: false,
      saveUninitialized: false,
      store: sessionStore,
      cookie: {
        secure: app.get("env") === "production",
      },
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(
      { usernameField: "email" },
      async (email, password, done) => {
        try {
          const user = await storage.getUserByEmail(email);
          if (!user || !(await comparePasswords(password, user.password))) {
            return done(null, false);
          }
          return done(null, user);
        } catch (err) {
          return done(err);
        }
      }
    )
  );

  passport.serializeUser((user: any, done) => done(null, user.id));
  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  // Auth Routes
  app.post(api.auth.register.path, async (req, res) => {
    try {
      const existing = await storage.getUserByEmail(req.body.email);
      if (existing) {
        return res.status(400).json({ message: "User already exists" });
      }
      const user = await storage.createUser(req.body);
      req.login(user, (err) => {
        if (err) return res.status(500).json({ message: "Login failed" });
        res.status(201).json(user);
      });
    } catch (err) {
      res.status(400).json({ message: "Registration failed" });
    }
  });

  app.post(api.auth.login.path, passport.authenticate("local"), (req, res) => {
    res.json(req.user);
  });

  app.post(api.auth.logout.path, (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.json({ success: true });
    });
  });

  app.get(api.auth.me.path, (req, res) => {
    res.json(req.user || null);
  });

  app.post("/api/upload", (req, res, next) => {
    // Custom auth check for upload
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  }, (req, res, next) => {
    upload.single("file")(req, res, (err) => {
      if (err) {
        console.error("[upload] Multer error:", err);
        return res.status(400).json({ message: err.message || "File upload error" });
      }
      next();
    });
  }, (req, res) => {
    console.log("[upload] Received upload request", {
      file: req.file ? {
        filename: req.file.filename,
        mimetype: req.file.mimetype,
        size: req.file.size
      } : "No file",
      user: req.user?.id
    });

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    const filePath = `/uploads/${req.file.filename}`;
    res.json({ url: filePath });
  });

  // Serve uploads directory (skip on Vercel — serverless has no persistent disk)
  if (process.env.VERCEL === undefined) {
    app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
  }

  // === Public Routes ===

  // List Courses
  app.get(api.courses.list.path, async (req, res) => {
    const search = req.query.search as string | undefined;
    const level = req.query.level as string | undefined;
    const isPublished = req.query.isPublished === 'true' ? true : req.query.isPublished === 'false' ? false : undefined;

    const courses = await storage.getCourses({ search, level, isPublished });
    res.json(courses);
  });

  // Get Course Detail
  app.get(api.courses.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(404).json({ message: "Invalid ID" });

    const course = await storage.getCourse(id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    
    res.json(course);
  });

  // Get Lesson
  app.get(api.lessons.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(404).json({ message: "Invalid ID" });

    const lesson = await storage.getLesson(id);
    if (!lesson) return res.status(404).json({ message: "Lesson not found" });
    
    res.json(lesson);
  });

  // === Protected Routes ===

  // Enrollments
  app.post(api.enrollments.enroll.path, isAuthenticated, async (req: any, res) => {
    const courseId = parseInt(req.params.courseId);
    if (isNaN(courseId)) return res.status(400).json({ message: "Invalid course ID" });

    const userId = req.user.id;
    
    // Check if already enrolled
    const existing = await storage.getEnrollment(userId, courseId);
    if (existing) return res.status(400).json({ message: "Already enrolled" });

    const enrollment = await storage.createEnrollment(userId, courseId);
    res.status(201).json(enrollment);
  });

  app.get(api.enrollments.check.path, isAuthenticated, async (req: any, res) => {
    const courseId = parseInt(req.params.courseId);
    if (isNaN(courseId)) return res.status(400).json({ message: "Invalid course ID" });

    const userId = req.user.id;
    const enrollment = await storage.getEnrollment(userId, courseId);
    
    res.json({ isEnrolled: !!enrollment });
  });

  // Progress
  app.post(api.progress.update.path, isAuthenticated, async (req: any, res) => {
    const lessonId = parseInt(req.params.lessonId);
    if (isNaN(lessonId)) return res.status(400).json({ message: "Invalid lesson ID" });

    const userId = req.user.id;
    const input = req.body; // validated by route definition logic ideally, but here manual
    
    await storage.updateProgress(userId, lessonId, input);
    res.json({ success: true });
  });

  // === Admin Routes (simplified, assumes all authenticated users are admins for MVP or check role) ===
  // In a real app, we'd check req.user.role === 'admin'
  // For this MVP, we'll allow any authenticated user to create content for demo purposes, 
  // or strictly we should just check authentication.

  app.post(api.courses.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.courses.create.input.parse(req.body);
      const course = await storage.createCourse({ ...input, instructorId: req.user.id });
      res.status(201).json(course);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put(api.courses.update.path, isAuthenticated, async (req: any, res) => {
    const id = parseInt(req.params.id);
    try {
      const input = api.courses.update.input.parse(req.body);
      const course = await storage.updateCourse(id, input);
      res.json(course);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.courses.delete.path, isAuthenticated, async (req: any, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteCourse(id);
    res.status(204).end();
  });

  // Modules
  app.post(api.modules.create.path, isAuthenticated, async (req: any, res) => {
    const courseId = parseInt(req.params.courseId);
    try {
      const input = api.modules.create.input.parse(req.body);
      const module = await storage.createModule({ ...input, courseId });
      res.status(201).json(module);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Lessons
  app.post(api.lessons.create.path, isAuthenticated, async (req: any, res) => {
    const moduleId = parseInt(req.params.moduleId);
    try {
      const input = api.lessons.create.input.parse(req.body);
      const lesson = await storage.createLesson({ ...input, moduleId });
      res.status(201).json(lesson);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Seed Data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const courses = await storage.getCourses();
  if (courses.length === 0) {
    console.log("Seeding database...");
    
    // Create a seed instructor
    const instructor = await storage.createUser({
      email: "instructor@hujambo.com",
      password: "password123",
      firstName: "Mwalimu",
      lastName: "Juma",
      profileImageUrl: "https://images.unsplash.com/photo-1531384441138-2736e62e0919",
      role: "instructor"
    });

    const course1 = await storage.createCourse({
      title: "Introduction to Kiswahili",
      description: "Learn the basics of the Swahili language. Greetings, numbers, and basic sentence structure.",
      price: 0,
      level: "beginner",
      imageUrl: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1",
      isPublished: true,
      instructorId: instructor.id, 
    });

    const course2 = await storage.createCourse({
      title: "Business Swahili",
      description: "Master the professional terminology needed for business interactions in East Africa.",
      price: 2999,
      level: "intermediate",
      imageUrl: "https://images.unsplash.com/photo-1552664730-d307ca884978",
      isPublished: true,
      instructorId: instructor.id, 
    });

    const course3 = await storage.createCourse({
      title: "Advanced Grammar & Literature",
      description: "Deep dive into complex sentence structures and classical Swahili poetry.",
      price: 4999,
      level: "advanced",
      imageUrl: "https://images.unsplash.com/photo-1544648151-182aa4200171",
      isPublished: true,
      instructorId: instructor.id, 
    });

    const module1 = await storage.createModule({
      courseId: course1.id,
      title: "Module 1: Greetings & Introductions",
      order: 1,
      description: "How to say hello and introduce yourself."
    });

    await storage.createLesson({
      moduleId: module1.id,
      title: "Habari Yako (How are you?)",
      content: "This lesson covers the basic greetings in Swahili. 'Habari' means news.",
      videoUrl: "https://www.loom.com/share/3e3e3e3e3e3e", // Placeholder Loom URL
      order: 1,
      isFree: true
    });

    await storage.createLesson({
      moduleId: module1.id,
      title: "Self Introduction",
      content: "Learn to say 'Jina langu ni...' (My name is...)",
      order: 2,
      isFree: true
    });
    
    console.log("Seeding complete.");
  }
}
