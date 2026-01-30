import { Layout } from "@/components/Layout";
import { useCourses } from "@/hooks/use-courses";
import { CourseCard } from "@/components/CourseCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

export default function Courses() {
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState<string>("all");
  
  const { data: courses, isLoading } = useCourses({ 
    search: search || undefined,
    level: level !== "all" ? level as any : undefined,
    isPublished: "true" 
  } as any);

  return (
    <Layout>
      <div className="bg-primary/20 py-24">
        <div className="container-custom">
          <h1 className="text-6xl md:text-8xl font-display font-black mb-8 leading-tight tracking-tight">Explore <br /> Courses</h1>
          <p className="text-foreground text-xl md:text-2xl max-w-2xl font-bold leading-relaxed opacity-80">
            Browse our comprehensive collection of Swahili courses. From greetings to grammar, find the perfect path for your journey.
          </p>
        </div>
      </div>

      <div className="bg-background py-24">
        <div className="container-custom">
          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-6 mb-16 items-center">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input 
                placeholder="Search courses..." 
                className="pl-12 h-16 bg-card border-2 border-border rounded-full text-lg font-bold shadow-xl shadow-black/5"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="w-full md:w-64">
              <Select value={level} onValueChange={setLevel}>
                <SelectTrigger className="h-16 bg-card border-2 border-border rounded-full text-lg font-bold shadow-xl shadow-black/5">
                  <SelectValue placeholder="Filter by Level" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-2 border-border font-bold">
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10">
            {isLoading ? (
              Array(6).fill(0).map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="h-64 w-full rounded-[3rem]" />
                  <Skeleton className="h-8 w-3/4 rounded-full" />
                  <Skeleton className="h-4 w-1/2 rounded-full" />
                </div>
              ))
            ) : courses && courses.length > 0 ? (
              courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))
            ) : (
              <div className="col-span-full text-center py-24 bg-muted/20 rounded-[3rem] border-2 border-dashed border-muted">
                <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-4">
                  <Search className="w-6 h-6 text-muted-foreground" />
                </div>
                <h3 className="font-black text-2xl mb-2">No courses found</h3>
                <p className="text-muted-foreground font-medium mb-6">Try adjusting your search or filters.</p>
                <Button 
                  variant="outline" 
                  onClick={() => { setSearch(""); setLevel("all"); }}
                  className="rounded-full border-2 border-border font-black"
                >
                  Clear all filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
