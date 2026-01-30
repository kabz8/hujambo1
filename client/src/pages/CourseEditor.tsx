import { Layout } from "@/components/Layout";
import { Link, useRoute, useLocation } from "wouter";
import { useCourse, useUpdateCourse, useCreateCourse, useCreateModule, useCreateLesson } from "@/hooks/use-courses";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCourseSchema, type InsertCourse } from "@shared/schema";
import { Loader2, ArrowLeft, Plus, Video, Trash2, GripVertical } from "lucide-react";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { apiRequest } from "@/lib/queryClient";

// Schema for the form - needs to handle coercion
const formSchema = insertCourseSchema.extend({
  price: insertCourseSchema.shape.price // handled as number
});

export default function CourseEditor() {
  const [match, params] = useRoute("/admin/courses/:id/edit");
  const isEditing = !!match;
  const courseId = isEditing ? parseInt(params!.id) : 0;
  const [, setLocation] = useLocation();

  const { data: course, isLoading } = useCourse(courseId);
  const { mutate: createCourse, isPending: isCreating } = useCreateCourse();
  const { mutate: updateCourse, isPending: isUpdating } = useUpdateCourse();
  const { mutate: createModule, isPending: isCreatingModule } = useCreateModule();
  const { mutate: createLesson, isPending: isAddingLesson } = useCreateLesson();
  
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [moduleDialogOpen, setModuleDialogOpen] = useState(false);
  const [lessonDialogOpen, setLessonDialogOpen] = useState<number | null>(null);
  
  const form = useForm<InsertCourse>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      price: 0,
      level: "beginner",
      imageUrl: "",
      isPublished: false,
    }
  });

  // Reset form when course data loads
  useEffect(() => {
    if (course) {
      form.reset({
        title: course.title,
        description: course.description,
        price: course.price,
        level: course.level,
        imageUrl: course.imageUrl,
        isPublished: course.isPublished || false,
      });
    }
  }, [course, form]);

  const onSubmit = (data: InsertCourse) => {
    if (isEditing) {
      updateCourse({ id: courseId, ...data }, {
        onSuccess: () => {
          toast({ title: "Course updated successfully" });
          setLocation("/admin");
        },
        onError: (err: any) => {
          toast({ 
            title: "Failed to update", 
            description: err.message || "An error occurred",
            variant: "destructive" 
          });
        }
      });
    } else {
      createCourse(data, {
        onSuccess: (newCourse) => {
          toast({ title: "Course created successfully!" });
          setLocation(`/admin/courses/${newCourse.id}/edit`);
        },
        onError: (err: any) => {
          toast({ 
            title: "Failed to create", 
            description: err.message || "An error occurred",
            variant: "destructive" 
          });
        }
      });
    }
  };

  if (isEditing && isLoading) return <div className="p-12 text-center">Loading editor...</div>;

  return (
    <Layout>
      <div className="container-custom py-12 max-w-4xl">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/admin/courses">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold font-display">
            {isEditing ? "Edit Course" : "Create New Course"}
          </h1>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* Basic Info Card */}
          <div className="bg-background border rounded-xl p-6 shadow-sm space-y-6">
            <h2 className="text-xl font-semibold mb-4">Course Details</h2>
            
            <div className="space-y-2">
              <Label>Course Title</Label>
              <Input {...form.register("title")} placeholder="e.g. Swahili for Beginners" />
              {form.formState.errors.title && <p className="text-red-500 text-sm">{form.formState.errors.title.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea {...form.register("description")} placeholder="What will students learn?" rows={4} />
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Level</Label>
                <Select 
                  onValueChange={(val) => form.setValue("level", val as any)}
                  defaultValue={course?.level || "beginner"}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Price (cents)</Label>
                <Input 
                  type="number" 
                  {...form.register("price", { valueAsNumber: true })} 
                  placeholder="0 for free" 
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Cover Image</Label>
              <div className="flex flex-col gap-4">
                {form.watch("imageUrl") && (
                  <div className="relative w-full aspect-video rounded-xl overflow-hidden border">
                    <img 
                      src={form.watch("imageUrl")!} 
                      alt="Preview" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="flex items-center gap-4">
                  <Input 
                    type="file" 
                    accept="image/*" 
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;

                      const formData = new FormData();
                      formData.append("file", file);

                      try {
                        setIsUploading(true);
                        
                        // We use fetch directly here because apiRequest might not handle 
                        // multipart/form-data correctly if it tries to stringify it
                        const response = await fetch("/api/upload", {
                          method: "POST",
                          body: formData,
                        });
                        
                        if (!response.ok) {
                          const errorData = await response.json();
                          throw new Error(errorData.message || `Upload failed with status ${response.status}`);
                        }
                        
                        const data = await response.json();
                        if (!data.url) {
                          throw new Error("No URL returned from server");
                        }
                        
                        form.setValue("imageUrl", data.url);
                        toast({ title: "Image uploaded successfully" });
                      } catch (err: any) {
                        console.error("[upload] Client error:", err);
                        toast({ 
                          title: "Upload failed", 
                          description: err.message,
                          variant: "destructive" 
                        });
                      } finally {
                        setIsUploading(false);
                      }
                    }} 
                    disabled={isUploading}
                  />
                  {isUploading && <Loader2 className="w-5 h-5 animate-spin" />}
                </div>
                <Input {...form.register("imageUrl")} placeholder="Or paste image URL (https://...)" />
              </div>
              <p className="text-xs text-muted-foreground">Upload a cover image or use a URL from Unsplash.</p>
            </div>

            <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
              <div className="space-y-0.5">
                <Label className="text-base">Publish Course</Label>
                <p className="text-sm text-muted-foreground">Make this course visible to students</p>
              </div>
              <Switch 
                checked={form.watch("isPublished") || false}
                onCheckedChange={(checked) => form.setValue("isPublished", checked)}
              />
            </div>
          </div>

          <div className="flex justify-end gap-4">
             <Button type="submit" disabled={isCreating || isUpdating} size="lg">
              {isCreating || isUpdating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : "Save Changes"}
            </Button>
          </div>
        </form>

        {/* Modules & Lessons Section (Only active in edit mode) */}
        {isEditing && course && (
          <div className="mt-12 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold font-display">Curriculum</h2>
              <Dialog open={moduleDialogOpen} onOpenChange={setModuleDialogOpen}>
                <DialogTrigger asChild>
                   <Button variant="outline" className="gap-2">
                    <Plus className="w-4 h-4" /> Add Module
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Module</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    createModule({
                      courseId: course.id,
                      title: formData.get("title") as string,
                      order: (course.modules?.length || 0) + 1,
                    }, { 
                      onSuccess: () => {
                        toast({ title: "Module created" });
                        setModuleDialogOpen(false);
                      },
                      onError: () => toast({ title: "Failed to create module", variant: "destructive" })
                    });
                  }} className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label>Module Title</Label>
                      <Input name="title" required placeholder="e.g. Introduction" />
                    </div>
                    <Button type="submit" className="w-full" disabled={isCreatingModule}>
                      {isCreatingModule ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create Module"}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="space-y-4">
              {course.modules?.sort((a,b) => a.order - b.order).map((module) => (
                <div key={module.id} className="bg-background border rounded-xl overflow-hidden shadow-sm">
                  <div className="bg-muted/30 p-4 border-b flex items-center justify-between">
                    <div className="flex items-center gap-2 font-semibold">
                      <GripVertical className="w-4 h-4 text-muted-foreground cursor-move" />
                      {module.title}
                    </div>
                    
                    <Dialog 
                      open={lessonDialogOpen === module.id} 
                      onOpenChange={(open) => setLessonDialogOpen(open ? module.id : null)}
                    >
                      <DialogTrigger asChild>
                        <Button size="sm" variant="ghost" className="h-8 gap-2">
                          <Plus className="w-3 h-3" /> Lesson
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Add Lesson to {module.title}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={(e) => {
                          e.preventDefault();
                          const formData = new FormData(e.currentTarget);
                          createLesson({
                            moduleId: module.id,
                            title: formData.get("title") as string,
                            videoUrl: formData.get("videoUrl") as string,
                            content: formData.get("content") as string,
                            order: (module.lessons?.length || 0) + 1,
                          }, {
                            onSuccess: () => {
                              toast({ title: "Lesson added" });
                              setLessonDialogOpen(null);
                            },
                            onError: () => toast({ title: "Failed to add lesson", variant: "destructive" })
                          });
                        }} className="space-y-4 pt-4">
                           <div className="space-y-2">
                            <Label>Lesson Title</Label>
                            <Input name="title" required />
                          </div>
                          <div className="space-y-2">
                            <Label>Video URL (Loom/YouTube)</Label>
                            <Input 
                              name="videoUrl" 
                              placeholder="https://www.loom.com/share/..." 
                            />
                            <p className="text-[10px] text-muted-foreground">
                              Loom AI integration: Paste the share link, and we'll handle the embedding and player optimizations.
                            </p>
                          </div>
                           <div className="space-y-2">
                            <Label>Description</Label>
                            <Textarea name="content" />
                          </div>
                          <Button type="submit" className="w-full" disabled={isAddingLesson}>
                            {isAddingLesson ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add Lesson"}
                          </Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </div>

                  <div className="divide-y">
                    {module.lessons?.sort((a,b) => a.order - b.order).map((lesson) => (
                      <div key={lesson.id} className="p-3 pl-8 flex items-center justify-between hover:bg-muted/10">
                        <div className="flex items-center gap-3">
                           <Video className="w-4 h-4 text-primary/70" />
                           <span className="text-sm font-medium">{lesson.title}</span>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="icon" className="h-7 w-7">
                            <Trash2 className="w-3 h-3 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    {!module.lessons?.length && (
                      <div className="p-4 text-center text-sm text-muted-foreground italic">
                        No lessons in this module
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {!course.modules?.length && (
                <div className="text-center py-12 border-2 border-dashed rounded-xl text-muted-foreground">
                  No modules yet. Click "Add Module" to start building your curriculum.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
