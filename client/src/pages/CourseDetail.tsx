import { Layout } from "@/components/Layout";
import { useCourse, useEnroll, useEnrollment } from "@/hooks/use-courses";
import { Link, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  PlayCircle, Check, Lock, BookOpen, Clock, 
  BarChart, Share2, AlertCircle 
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function CourseDetail() {
  const [match, params] = useRoute("/courses/:id");
  const courseId = parseInt(params?.id || "0");
  const { data: course, isLoading } = useCourse(courseId);
  const { user, isAuthenticated } = useAuth();
  const { data: enrollment, isLoading: isCheckingEnrollment } = useEnrollment(courseId);
  const { mutate: enroll, isPending: isEnrolling } = useEnroll();
  const { toast } = useToast();

  if (isLoading) {
    return (
      <Layout>
        <div className="container-custom py-12">
          <Skeleton className="h-[400px] w-full rounded-2xl mb-8" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <Skeleton className="h-[300px] w-full rounded-xl" />
          </div>
        </div>
      </Layout>
    );
  }

  if (!course) return <div className="text-center py-24">Course not found</div>;

  const handleEnroll = () => {
    if (!isAuthenticated) {
      window.location.href = "/api/login";
      return;
    }
    enroll(course.id, {
      onSuccess: () => {
        toast({
          title: "Enrolled Successfully!",
          description: "You can now start learning.",
        });
      },
      onError: (err) => {
        toast({
          title: "Enrollment Failed",
          description: err.message,
          variant: "destructive",
        });
      }
    });
  };

  const isEnrolled = enrollment?.isEnrolled;
  const totalLessons = course.modules?.reduce((acc, mod) => acc + (mod.lessons?.length || 0), 0) || 0;

  return (
    <Layout>
      {/* Header / Hero */}
      <div className="bg-primary/5 border-b pb-12 pt-16">
        <div className="container-custom">
          <div className="grid lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex gap-2">
                <Badge variant="outline" className="border-primary/20 text-primary bg-primary/5">
                  {course.level.charAt(0).toUpperCase() + course.level.slice(1)} Level
                </Badge>
                <Badge variant="secondary">Kiswahili</Badge>
              </div>
              
              <h1 className="text-4xl lg:text-5xl font-display font-bold leading-tight">
                {course.title}
              </h1>
              
              <p className="text-lg text-muted-foreground leading-relaxed">
                {course.description}
              </p>

              <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary" />
                  <span>{course.modules?.length || 0} Modules</span>
                </div>
                <div className="flex items-center gap-2">
                  <PlayCircle className="w-4 h-4 text-primary" />
                  <span>{totalLessons} Lessons</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  <span>Self-paced</span>
                </div>
              </div>

              <div className="pt-4 flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted overflow-hidden">
                    {/* Placeholder instructor avatar */}
                    <img 
                      src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&q=80&w=200" 
                      alt="Instructor" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Sarah Johnson</p>
                    <p className="text-xs text-muted-foreground">Lead Instructor</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar Card (Desktop) */}
            <div className="hidden lg:block relative">
              <div className="bg-background rounded-2xl shadow-xl border border-border/50 p-6 sticky top-24">
                <div className="aspect-video rounded-lg overflow-hidden bg-muted mb-6 relative group cursor-pointer">
                  <img 
                    src={course.imageUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=800"} 
                    alt={course.title} 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                    <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <PlayCircle className="w-6 h-6 text-primary ml-1" />
                    </div>
                  </div>
                </div>

                <div className="mb-6">
                  <div className="flex items-end justify-between mb-2">
                    <span className="text-3xl font-bold text-primary">
                      {course.price === 0 ? "Free" : `$${(course.price / 100).toFixed(2)}`}
                    </span>
                    {course.price > 0 && (
                      <span className="text-sm text-muted-foreground line-through mb-1">
                        $${(course.price / 100 * 1.5).toFixed(2)}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-green-600 font-medium">Full lifetime access</p>
                </div>

                {isEnrolled ? (
                   <Link href={`/learn/${course.id}/lesson/${course.modules?.[0]?.lessons?.[0]?.id || ''}`}>
                    <Button className="w-full h-11 text-base font-semibold shadow-lg shadow-primary/20">
                      Continue Learning
                    </Button>
                  </Link>
                ) : (
                  <Button 
                    className="w-full h-11 text-base font-semibold shadow-lg shadow-primary/20"
                    onClick={handleEnroll}
                    disabled={isEnrolling || isCheckingEnrollment}
                  >
                    {isEnrolling ? "Enrolling..." : "Enroll Now"}
                  </Button>
                )}

                <p className="text-xs text-muted-foreground text-center mt-4">
                  30-day money-back guarantee
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-custom py-12">
        <div className="grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            
            {/* Curriculum */}
            <h2 className="text-2xl font-bold font-display mb-6">Course Curriculum</h2>
            <div className="border rounded-xl overflow-hidden bg-background">
              <Accordion type="multiple" defaultValue={["item-0"]} className="w-full">
                {course.modules?.sort((a,b) => a.order - b.order).map((module, index) => (
                  <AccordionItem value={`item-${index}`} key={module.id} className="border-b last:border-0 px-4">
                    <AccordionTrigger className="hover:no-underline py-4">
                      <div className="flex flex-col items-start text-left">
                        <span className="text-sm font-medium text-muted-foreground mb-1">Module {index + 1}</span>
                        <span className="font-semibold text-lg">{module.title}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pt-0 pb-4">
                      <div className="space-y-1">
                        {module.lessons?.sort((a,b) => a.order - b.order).map((lesson) => (
                          <div 
                            key={lesson.id} 
                            className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors group"
                          >
                            <div className="flex items-center gap-3">
                              {lesson.isFree || isEnrolled ? (
                                <PlayCircle className="w-4 h-4 text-primary" />
                              ) : (
                                <Lock className="w-4 h-4 text-muted-foreground" />
                              )}
                              <span className={lesson.isFree || isEnrolled ? "text-foreground" : "text-muted-foreground"}>
                                {lesson.title}
                              </span>
                            </div>
                            {lesson.isFree && !isEnrolled && (
                              <Badge variant="outline" className="text-xs">Preview</Badge>
                            )}
                          </div>
                        ))}
                        {(!module.lessons || module.lessons.length === 0) && (
                          <p className="text-sm text-muted-foreground italic px-2">No lessons yet.</p>
                        )}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>

            {/* What you'll learn */}
            <div className="mt-12">
              <h2 className="text-2xl font-bold font-display mb-6">What you'll learn</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  "Master essential vocabulary", 
                  "Understand basic grammar rules", 
                  "Hold conversations with locals", 
                  "Read and write in Kiswahili"
                ].map((item, i) => (
                  <div key={i} className="flex gap-3">
                    <Check className="w-5 h-5 text-green-500 shrink-0" />
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Mobile Enroll Card (Shows below content on mobile) */}
          <div className="lg:hidden">
            <div className="bg-background rounded-2xl shadow-xl border border-border/50 p-6">
              <div className="flex items-end justify-between mb-4">
                 <span className="text-3xl font-bold text-primary">
                  {course.price === 0 ? "Free" : `$${(course.price / 100).toFixed(2)}`}
                </span>
              </div>
              <Button 
                className="w-full h-11 text-base font-semibold"
                onClick={handleEnroll}
                disabled={isEnrolling || isCheckingEnrollment || isEnrolled}
              >
                {isEnrolled ? "Continue Learning" : (isEnrolling ? "Enrolling..." : "Enroll Now")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
