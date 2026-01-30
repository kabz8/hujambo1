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
        </div>
      </Layout>
    );
  }

  if (!course) return <div className="text-center py-24">Course not found</div>;

  const handleEnroll = () => {
    if (!isAuthenticated) {
      window.location.href = "/login";
      return;
    }
    enroll(course.id, {
      onSuccess: () => {
        toast({
          title: "Enrolled Successfully!",
          description: "You can now start learning.",
        });
      },
    });
  };

  const isEnrolled = enrollment?.isEnrolled;
  const getLoomEmbedUrl = (url: string) => {
    if (!url) return null;
    const loomId = url.split("/").pop();
    if (!loomId) return null;
    return `https://www.loom.com/embed/${loomId}`;
  };

  const loomEmbedUrl = getLoomEmbedUrl(course.modules?.[0]?.lessons?.[0]?.videoUrl || "");
  const instructorName = course.instructorId ? "Mwalimu Juma" : "Lead Instructor";
  const instructorRole = "Lead Instructor";
  const instructorImage = "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&q=80&w=200";

  return (
    <Layout>
      {/* Sticky Header */}
      <div className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b py-3 md:py-4">
        <div className="container-custom flex items-center justify-between">
          <div>
            <h2 className="font-display font-black text-lg md:text-xl">{course.title}</h2>
            <p className="text-xs text-muted-foreground hidden sm:block">Join 30,000+ students mastering Kiswahili</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-baseline gap-2">
              <span className="text-muted-foreground line-through text-sm font-medium">${(course.price / 100 * 1.5).toFixed(0)}</span>
              <span className="text-lg md:text-2xl font-black text-primary">${(course.price / 100).toFixed(0)}</span>
            </div>
            <Button 
              className="rounded-full px-6 font-bold h-10 md:h-12 text-sm md:text-base shadow-lg"
              onClick={handleEnroll}
              disabled={isEnrolling}
              variant="default"
            >
              {isEnrolled ? "Continue Learning" : "Buy Now!"}
            </Button>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="bg-[#fdfcf9] pt-12 md:pt-20 pb-20 overflow-hidden">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <h1 className="text-5xl md:text-7xl font-display font-black leading-tight tracking-tight">
                {course.title.split(' ').map((word, i) => (
                  <span key={i} className={i >= 1 ? "block text-[#2d2d2d]" : ""}>{word} </span>
                ))}
              </h1>
              
              <div className="flex gap-4 font-black tracking-widest text-xs uppercase">
                <span className="text-primary">Total Value: ${(course.price / 100 * 1.5).toFixed(0)}</span>
                <span className="text-green-600">Your Price: ${(course.price / 100).toFixed(2)}</span>
              </div>

              <p className="text-lg md:text-xl text-[#4a4a4a] leading-relaxed max-w-xl font-medium">
                {course.description}
              </p>

              <div className="flex flex-wrap gap-4 pt-4">
                <Button 
                  className="rounded-full px-10 h-14 text-lg font-black shadow-xl"
                  onClick={handleEnroll}
                  variant="default"
                >
                  {isEnrolled ? "Continue Learning" : "Buy Now!"}
                </Button>
                <Button variant="outline" className="rounded-full border-2 border-black bg-transparent px-8 h-14 text-lg font-black hover:bg-black hover:text-white transition-all gap-2">
                  <PlayCircle className="w-5 h-5" />
                  Watch Trailer
                </Button>
              </div>
            </div>

            <div className="relative">
              <div className="relative z-10 rounded-[2.5rem] overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.3)] border-[12px] border-black aspect-[16/10] bg-white">
                {course.imageUrl ? (
                  <img 
                    src={course.imageUrl} 
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#1a1a1a] text-white/20">
                    <PlayCircle className="w-24 h-24" />
                  </div>
                )}
              </div>
              {/* Desktop Base */}
              <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-[35%] h-10 bg-[#e5e5e5] rounded-b-2xl z-0" />
            </div>
          </div>
        </div>
      </div>

      {/* Mint Section */}
      <div className="bg-[#98dfb6] py-24">
        <div className="container-custom text-center">
          <h2 className="text-4xl md:text-5xl font-display font-black mb-20 text-[#2d2d2d]">Do you ever feel like...</h2>
          <div className="grid md:grid-cols-4 gap-12">
            {[
              { icon: "📄", title: "Struggling to find the right words when speaking Kiswahili?" },
              { icon: "👤", title: "Want to connect deeper with East African culture?" },
              { icon: "⏳", title: "Feeling like you're learning too slowly on your own?" },
              { icon: "⚙️", title: "Confused by complex grammar and sentence structures?" }
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center gap-6 group">
                <div className="text-6xl filter grayscale group-hover:grayscale-0 transition-all duration-500 scale-110">
                  {item.icon}
                </div>
                <p className="text-sm md:text-base font-bold text-[#2d2d2d] leading-relaxed max-w-[200px]">
                  {item.title}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Curriculum Section */}
      <div className="bg-[#fdfcf9] py-24 border-b">
        <div className="container-custom">
          <div className="grid lg:grid-cols-12 gap-16">
            <div className="lg:col-span-4">
              <h2 className="text-5xl font-display font-black mb-4 leading-tight">Course Curriculum</h2>
              <p className="text-muted-foreground font-bold tracking-widest text-xs uppercase mb-8">
                {totalLessons} VIDEO LESSONS • 10+ RESOURCES
              </p>
              
              <div className="space-y-4">
                <Accordion type="single" collapsible className="w-full">
                  {course.modules?.sort((a,b) => a.order - b.order).map((module, idx) => (
                    <AccordionItem key={module.id} value={`item-${idx}`} className="border-b last:border-0">
                      <AccordionTrigger className="hover:no-underline py-4 font-bold text-lg">
                        <span className="text-left">{idx + 1}. {module.title}</span>
                      </AccordionTrigger>
                      <AccordionContent>
                        <ul className="space-y-3 pl-4">
                          {module.lessons?.sort((a,b) => a.order - b.order).map((l) => (
                            <li key={l.id} className="flex items-center gap-3 text-sm font-medium text-muted-foreground">
                              <PlayCircle className="w-4 h-4 text-primary" />
                              {l.title}
                            </li>
                          ))}
                        </ul>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="rounded-[2.5rem] overflow-hidden shadow-2xl bg-black aspect-video relative group border-8 border-white">
                {loomEmbedUrl ? (
                  <iframe 
                    src={loomEmbedUrl} 
                    frameBorder="0" 
                    webkitallowfullscreen="true" 
                    mozallowfullscreen="true" 
                    allowFullScreen={true}
                    className="absolute inset-0 w-full h-full"
                  ></iframe>
                ) : (
                  <>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent z-10" />
                    <img 
                      src={course.imageUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1200"} 
                      alt="Preview" 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 flex items-center justify-center z-20">
                      <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center shadow-2xl group-hover:scale-110 transition-all cursor-pointer">
                        <PlayCircle className="w-10 h-10 text-white fill-white ml-1" />
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="bg-[#fdfcf9] py-24">
        <div className="container-custom">
          <div className="grid lg:grid-cols-12 gap-16">
            <div className="lg:col-span-4">
              <h2 className="text-6xl font-display font-black leading-[1.1]">
                Frequently Asked <br /> Questions
              </h2>
            </div>
            <div className="lg:col-span-8">
              <Accordion type="single" collapsible className="w-full">
                {[
                  { q: "How long will the course take me?", a: "Each course is self-paced. Most students complete the core material in 4-6 weeks." },
                  { q: "Do I have to start at a certain date?", a: "No! You get instant access as soon as you enroll and can start whenever you like." },
                  { q: "Will I have lifetime access?", a: "Yes! Once you purchase, you have lifetime access to the course and all future updates." },
                  { q: "What if I am not satisfied?", a: "We offer a 30-day money-back guarantee. No questions asked." }
                ].map((faq, i) => (
                  <AccordionItem key={i} value={`faq-${i}`} className="border-b py-2">
                    <AccordionTrigger className="hover:no-underline text-xl font-bold text-left py-6">
                      {faq.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-lg text-muted-foreground pb-6">
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
