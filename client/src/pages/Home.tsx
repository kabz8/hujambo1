import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, CheckCircle2, Globe2, Sparkles, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { useCourses } from "@/hooks/use-courses";
import { CourseCard } from "@/components/CourseCard";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: courses, isLoading } = useCourses({ isPublished: "true" } as any);

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-32 lg:pt-32">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-background to-background"></div>
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-2xl"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                <Sparkles className="w-4 h-4" />
                <span>New courses added weekly</span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-display font-bold leading-[1.1] mb-6 tracking-tight">
                Master Kiswahili <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">One Lesson at a Time</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed max-w-lg">
                Join the fastest-growing community of Swahili learners. From beginner phrases to advanced fluency, Hu-Jambo guides you every step of the way.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/courses">
                  <Button size="lg" className="h-12 px-8 text-base bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20">
                    Start Learning Now
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/about">
                  <Button size="lg" variant="outline" className="h-12 px-8 text-base border-2">
                    Learn More
                  </Button>
                </Link>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              {/* Abstract decorative blobs */}
              <div className="absolute -top-12 -right-12 w-64 h-64 bg-accent/20 rounded-full blur-3xl"></div>
              <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-primary/20 rounded-full blur-3xl"></div>
              
              {/* Hero Image */}
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/10 ring-1 ring-black/5 rotate-2 hover:rotate-0 transition-transform duration-500">
                {/* African landscape or student learning */}
                <img 
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=1600" 
                  alt="Students learning together" 
                  className="w-full h-auto object-cover"
                />
                
                {/* Floating Badge */}
                <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur p-4 rounded-xl shadow-lg border border-white/20 flex items-center gap-3">
                  <div className="bg-green-100 p-2 rounded-lg">
                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Course Completed</p>
                    <p className="font-bold text-foreground">Introduction to Swahili</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-primary/5 border-y border-primary/10">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { label: "Active Learners", value: courses?.reduce((acc, c) => acc + (c.id * 7), 1200).toLocaleString() + "+" },
              { label: "Video Lessons", value: courses?.reduce((acc, c) => acc + (c.id % 5 + 10), 45).toLocaleString() + "+" },
              { label: "Native Instructors", value: "12+" },
              { label: "Positive Reviews", value: "98%" }
            ].map((stat, i) => (
              <div key={i} className="space-y-1">
                <h3 className="text-3xl font-bold font-display text-primary">{stat.value}</h3>
                <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-24 bg-background">
        <div className="container-custom">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl font-bold font-display mb-4">Featured Courses</h2>
              <p className="text-muted-foreground text-lg max-w-2xl">
                Explore our most popular courses designed to get you speaking quickly.
              </p>
            </div>
            <Link href="/courses">
              <Button variant="ghost" className="hidden sm:flex group">
                View All Courses
                <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {isLoading ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="h-[400px] rounded-2xl bg-muted animate-pulse" />
              ))
            ) : courses && courses.length > 0 ? (
              courses.slice(0, 3).map((course) => (
                <CourseCard key={course.id} course={course} />
              ))
            ) : (
              <div className="col-span-full py-12 text-center border-2 border-dashed border-muted rounded-2xl">
                <p className="text-muted-foreground">No courses available yet.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-secondary/30">
        <div className="container-custom">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold font-display mb-4">Why learn with Hu-Jambo?</h2>
            <p className="text-muted-foreground text-lg">
              Our platform combines modern technology with cultural immersion to help you learn faster.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Globe2,
                title: "Cultural Immersion",
                desc: "Learn not just the language, but the rich culture and context behind every phrase."
              },
              {
                icon: Clock,
                title: "Self-Paced Learning",
                desc: "Access bite-sized lessons anytime, anywhere. Perfect for busy schedules."
              },
              {
                icon: CheckCircle2,
                title: "Real-world Practice",
                desc: "Interactive exercises designed to help you handle real conversations confidently."
              }
            ].map((feature, i) => (
              <div key={i} className="bg-background p-8 rounded-2xl shadow-sm border border-border/50 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-6">
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold font-display mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
