import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Clock, BarChart, Users } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { type Course } from "@shared/schema";
import { Button } from "@/components/ui/button";

interface CourseCardProps {
  course: Course;
}

export function CourseCard({ course }: CourseCardProps) {
  return (
    <Link href={`/courses/${course.id}`}>
      <Card className="h-full flex flex-col overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-border/50 cursor-pointer group">
        <div className="relative aspect-video overflow-hidden bg-muted">
          <img 
            src={course.imageUrl || `https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=800`} 
            alt={course.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute top-2 right-2">
            <Badge variant="secondary" className="bg-white/90 backdrop-blur text-foreground font-semibold shadow-sm">
              {course.level.charAt(0).toUpperCase() + course.level.slice(1)}
            </Badge>
          </div>
        </div>
        
        <CardHeader className="p-5 pb-2">
          <h3 className="font-display font-bold text-xl line-clamp-2 group-hover:text-primary transition-colors">
            {course.title}
          </h3>
        </CardHeader>
        
        <CardContent className="p-5 pt-2 flex-1">
          <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
            {course.description}
          </p>
          
          <div className="flex items-center gap-4 text-xs text-muted-foreground font-medium">
            <div className="flex items-center gap-1">
              <BarChart className="w-3.5 h-3.5" />
              <span>{course.level}</span>
            </div>
            {/* These would be dynamic in a real app */}
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>4h 30m</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              <span>1.2k</span>
            </div>
          </div>
        </CardContent>
        
        <CardFooter className="p-5 pt-0 mt-auto flex items-center justify-between border-t border-border/50 bg-secondary/20 py-3">
          <div className="font-bold text-lg text-primary">
            {course.price === 0 ? "Free" : `$${(course.price / 100).toFixed(2)}`}
          </div>
          <Button size="sm" variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10">
            View Course
          </Button>
        </CardFooter>
      </Card>
    </Link>
  );
}
