import { db } from "./db";
import { 
  users, courses, modules, lessons, enrollments, progress, reviews,
  type InsertUser, type User,
  type InsertCourse, type Course, type CourseWithModules,
  type InsertModule, type Module,
  type InsertLesson, type Lesson,
  type Enrollment,
  type Progress,
  type InsertReview, type Review
} from "@shared/schema";
import { eq, and, desc, ilike, sql } from "drizzle-orm";
import scrypt from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt.scrypt);

async function hashPassword(password: string) {
  const salt = scrypt.randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

export interface IStorage {
  // Auth & Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Courses
  getCourses(filters?: { search?: string, level?: string, isPublished?: boolean }): Promise<Course[]>;
  getCourse(id: number): Promise<CourseWithModules | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: number, course: Partial<InsertCourse>): Promise<Course>;
  deleteCourse(id: number): Promise<void>;

  // Modules
  createModule(module: InsertModule): Promise<Module>;
  updateModule(id: number, module: Partial<InsertModule>): Promise<Module>;
  deleteModule(id: number): Promise<void>;

  // Lessons
  getLesson(id: number): Promise<Lesson | undefined>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  updateLesson(id: number, lesson: Partial<InsertLesson>): Promise<Lesson>;
  deleteLesson(id: number): Promise<void>;

  // Enrollments
  createEnrollment(userId: string, courseId: number): Promise<Enrollment>;
  getEnrollment(userId: string, courseId: number): Promise<Enrollment | undefined>;
  getUserEnrollments(userId: string): Promise<Enrollment[]>;

  // Progress
  updateProgress(userId: string, lessonId: number, data: { completed?: boolean, lastPosition?: number }): Promise<Progress>;
  getLessonProgress(userId: string, lessonId: number): Promise<Progress | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const hashedPassword = await hashPassword(user.password);
    const [newUser] = await db.insert(users).values({ ...user, password: hashedPassword }).returning();
    return newUser;
  }

  // Courses
  async getCourses(filters?: { search?: string, level?: string, isPublished?: boolean }): Promise<Course[]> {
    let query = db.select().from(courses);
    const conditions = [];

    if (filters?.search) {
      conditions.push(ilike(courses.title, `%${filters.search}%`));
    }
    if (filters?.level && filters.level !== 'undefined') {
      conditions.push(eq(courses.level, filters.level as any));
    }
    if (filters?.isPublished !== undefined) {
      conditions.push(eq(courses.isPublished, filters.isPublished));
    }

    if (conditions.length > 0) {
      // @ts-ignore
      query = query.where(and(...conditions));
    }

    return await query.orderBy(desc(courses.createdAt));
  }

  async getCourse(id: number): Promise<CourseWithModules | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    if (!course) return undefined;

    const courseModules = await db.select().from(modules).where(eq(modules.courseId, id)).orderBy(modules.order);
    
    // Fetch lessons for each module
    const modulesWithLessons = await Promise.all(courseModules.map(async (mod) => {
      const modLessons = await db.select().from(lessons).where(eq(lessons.moduleId, mod.id)).orderBy(lessons.order);
      return { ...mod, lessons: modLessons };
    }));

    const [instructor] = course.instructorId 
      ? await db.select().from(users).where(eq(users.id, course.instructorId))
      : [undefined];

    return { ...course, instructor, modules: modulesWithLessons };
  }

  async createCourse(course: InsertCourse): Promise<Course> {
    const [newCourse] = await db.insert(courses).values(course).returning();
    return newCourse;
  }

  async updateCourse(id: number, course: Partial<InsertCourse>): Promise<Course> {
    const [updated] = await db.update(courses).set(course).where(eq(courses.id, id)).returning();
    return updated;
  }

  async deleteCourse(id: number): Promise<void> {
    await db.delete(courses).where(eq(courses.id, id));
  }

  // Modules
  async createModule(module: InsertModule): Promise<Module> {
    const [newModule] = await db.insert(modules).values(module).returning();
    return newModule;
  }

  async updateModule(id: number, module: Partial<InsertModule>): Promise<Module> {
    const [updated] = await db.update(modules).set(module).where(eq(modules.id, id)).returning();
    return updated;
  }

  async deleteModule(id: number): Promise<void> {
    await db.delete(modules).where(eq(modules.id, id));
  }

  // Lessons
  async getLesson(id: number): Promise<Lesson | undefined> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    return lesson;
  }

  async createLesson(lesson: InsertLesson): Promise<Lesson> {
    const [newLesson] = await db.insert(lessons).values(lesson).returning();
    return newLesson;
  }

  async updateLesson(id: number, lesson: Partial<InsertLesson>): Promise<Lesson> {
    const [updated] = await db.update(lessons).set(lesson).where(eq(lessons.id, id)).returning();
    return updated;
  }

  async deleteLesson(id: number): Promise<void> {
    await db.delete(lessons).where(eq(lessons.id, id));
  }

  // Enrollments
  async createEnrollment(userId: string, courseId: number): Promise<Enrollment> {
    const [enrollment] = await db.insert(enrollments).values({ userId, courseId }).returning();
    return enrollment;
  }

  async getEnrollment(userId: string, courseId: number): Promise<Enrollment | undefined> {
    const [enrollment] = await db.select().from(enrollments)
      .where(and(eq(enrollments.userId, userId), eq(enrollments.courseId, courseId)));
    return enrollment;
  }

  async getUserEnrollments(userId: string): Promise<Enrollment[]> {
    return await db.select().from(enrollments).where(eq(enrollments.userId, userId));
  }

  // Progress
  async updateProgress(userId: string, lessonId: number, data: { completed?: boolean, lastPosition?: number }): Promise<Progress> {
    const [existing] = await db.select().from(progress)
      .where(and(eq(progress.userId, userId), eq(progress.lessonId, lessonId)));

    if (existing) {
      const [updated] = await db.update(progress)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(progress.id, existing.id))
        .returning();
      return updated;
    } else {
      const [newProgress] = await db.insert(progress)
        .values({ 
          userId, 
          lessonId, 
          completed: data.completed ?? false, 
          lastPosition: data.lastPosition ?? 0 
        })
        .returning();
      return newProgress;
    }
  }

  async getLessonProgress(userId: string, lessonId: number): Promise<Progress | undefined> {
    const [prog] = await db.select().from(progress)
      .where(and(eq(progress.userId, userId), eq(progress.lessonId, lessonId)));
    return prog;
  }
}

export const storage = new DatabaseStorage();
