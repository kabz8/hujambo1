import { useRoute, Link } from "wouter";
import { useCourse, useLesson, useUpdateProgress } from "@/hooks/use-courses";
import { useAuth } from "@/hooks/use-auth";
import { 
  ChevronLeft, ChevronRight, CheckCircle, 
  Menu, PlayCircle, FileText, ArrowLeft, Loader2 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import ReactPlayer from "react-player";

export default function LessonPlayer() {
  const [match, params] = useRoute("/learn/:courseId/lesson/:lessonId");
  const courseId = parseInt(params?.courseId || "0");
  const lessonId = parseInt(params?.lessonId || "0");
  
  const { data: course, isLoading: isCourseLoading } = useCourse(courseId);
  const { data: lesson, isLoading: isLessonLoading } = useLesson(lessonId);
  const { mutate: updateProgress } = useUpdateProgress();
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'video' | 'transcript'>('video');

  // Handle lesson completion
  const handleComplete = (completed: boolean) => {
    updateProgress({ lessonId, completed });
  };

  if (isCourseLoading || isLessonLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!course || !lesson) return <div>Lesson not found</div>;

  // Flatten lessons for navigation
  const allLessons = course.modules?.flatMap(m => m.lessons || []).sort((a, b) => a.order - b.order) || [];
  const currentIndex = allLessons.findIndex(l => l.id === lessonId);
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 border-b flex items-center justify-between px-4 bg-background shrink-0 z-10">
        <div className="flex items-center gap-4">
          <Link href={`/courses/${courseId}`}>
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back to Course</span>
            </Button>
          </Link>
          <div className="h-4 w-px bg-border" />
          <h1 className="font-semibold text-sm sm:text-base truncate max-w-[200px] sm:max-w-md">
            {lesson.title}
          </h1>
        </div>
        
        <div className="flex items-center gap-2">
           <Button 
            variant="ghost" 
            size="sm" 
            className="md:hidden"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            <Menu className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden relative">
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-y-auto bg-muted/10">
          <div className="flex-1 p-4 md:p-8 max-w-5xl mx-auto w-full">
            
            {/* Video Player Container */}
            <div className="aspect-video bg-black rounded-[2.5rem] overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.5)] border-[12px] border-black relative mb-12">
              {lesson.videoUrl ? (
                lesson.videoUrl.includes('loom.com') ? (
                  <iframe
                    src={lesson.videoUrl.replace('/share/', '/embed/').split('?')[0] + "?hide_owner=true&hide_share=true&hide_title=true&hide_embed_reveal=true"}
                    frameBorder="0"
                    webkitallowfullscreen
                    mozallowfullscreen
                    allowfullscreen
                    className="absolute top-0 left-0 w-full h-full"
                  ></iframe>
                ) : (
                  <ReactPlayer
                    url={lesson.videoUrl}
                    width="100%"
                    height="100%"
                    controls
                    onEnded={() => handleComplete(true)}
                  />
                )
              ) : (
                <div className="absolute inset-0 flex items-center justify-center flex-col gap-4 text-white/50">
                  <PlayCircle className="w-16 h-16" />
                  <p>No video available for this lesson</p>
                </div>
              )}
            </div>

            {/* Tabs for content/transcript */}
            <div className="bg-background rounded-xl border border-border/50 shadow-sm p-6 mb-8">
              <div className="flex items-center gap-4 border-b mb-6">
                <button
                  onClick={() => setActiveTab('video')}
                  className={cn(
                    "px-4 py-2 text-sm font-medium border-b-2 transition-colors",
                    activeTab === 'video' 
                      ? "border-primary text-primary" 
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  )}
                >
                  Description
                </button>
                {lesson.transcript && (
                  <button
                    onClick={() => setActiveTab('transcript')}
                    className={cn(
                      "px-4 py-2 text-sm font-medium border-b-2 transition-colors",
                      activeTab === 'transcript' 
                        ? "border-primary text-primary" 
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Transcript
                  </button>
                )}
              </div>

              {activeTab === 'video' ? (
                <div className="prose prose-sm max-w-none">
                  {/* Markdown content would go here */}
                  <h3 className="text-lg font-semibold mb-2">About this lesson</h3>
                  <p className="text-muted-foreground">{lesson.content || "No description provided."}</p>
                </div>
              ) : (
                <div className="prose prose-sm max-w-none">
                  <p className="whitespace-pre-wrap text-muted-foreground">{lesson.transcript}</p>
                </div>
              )}
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between mt-auto pb-8">
              {prevLesson ? (
                <Link href={`/learn/${courseId}/lesson/${prevLesson.id}`}>
                  <Button variant="outline" className="gap-2">
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </Button>
                </Link>
              ) : <div />}

              {nextLesson ? (
                <Link href={`/learn/${courseId}/lesson/${nextLesson.id}`}>
                  <Button className="gap-2 bg-primary hover:bg-primary/90">
                    Next Lesson
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </Link>
              ) : (
                <Button 
                  className="gap-2 bg-green-600 hover:bg-green-700"
                  onClick={() => window.location.href = `/courses/${courseId}`}
                >
                  Finish Course
                  <CheckCircle className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar - Course Content */}
        <div 
          className={cn(
            "w-80 border-l bg-background flex flex-col transition-all duration-300 absolute md:relative h-full z-20",
            isSidebarOpen ? "translate-x-0" : "translate-x-full md:translate-x-0 md:w-80"
          )}
        >
          <div className="p-4 border-b font-semibold bg-muted/30">
            Course Content
          </div>
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-6">
              {course.modules?.sort((a,b) => a.order - b.order).map((module, i) => (
                <div key={module.id}>
                  <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">
                    Module {i + 1}: {module.title}
                  </h4>
                  <div className="space-y-1">
                    {module.lessons?.sort((a,b) => a.order - b.order).map((l) => (
                      <Link key={l.id} href={`/learn/${courseId}/lesson/${l.id}`}>
                        <div 
                          className={cn(
                            "flex items-start gap-3 p-2 rounded-lg text-sm transition-colors cursor-pointer group",
                            l.id === lessonId 
                              ? "bg-primary/10 text-primary font-medium" 
                              : "hover:bg-muted text-muted-foreground"
                          )}
                        >
                          <div className="mt-0.5">
                            {/* In real app, check progress state for checked box */}
                            <Checkbox 
                              checked={l.id === lessonId} // naive check for demo
                              className={l.id === lessonId ? "border-primary data-[state=checked]:bg-primary" : ""}
                            /> 
                          </div>
                          <span className="leading-tight group-hover:text-foreground transition-colors">
                            {l.title}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
