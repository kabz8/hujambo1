import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth Setup
  await setupAuth(app);
  registerAuthRoutes(app);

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

    const userId = req.user.claims.sub;
    
    // Check if already enrolled
    const existing = await storage.getEnrollment(userId, courseId);
    if (existing) return res.status(400).json({ message: "Already enrolled" });

    const enrollment = await storage.createEnrollment(userId, courseId);
    res.status(201).json(enrollment);
  });

  app.get(api.enrollments.check.path, isAuthenticated, async (req: any, res) => {
    const courseId = parseInt(req.params.courseId);
    if (isNaN(courseId)) return res.status(400).json({ message: "Invalid course ID" });

    const userId = req.user.claims.sub;
    const enrollment = await storage.getEnrollment(userId, courseId);
    
    res.json({ isEnrolled: !!enrollment });
  });

  // Progress
  app.post(api.progress.update.path, isAuthenticated, async (req: any, res) => {
    const lessonId = parseInt(req.params.lessonId);
    if (isNaN(lessonId)) return res.status(400).json({ message: "Invalid lesson ID" });

    const userId = req.user.claims.sub;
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
      const course = await storage.createCourse({ ...input, instructorId: req.user.claims.sub });
      res.status(201).json(course);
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
