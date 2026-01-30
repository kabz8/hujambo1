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
      <Card className="h-full flex flex-col overflow-hidden border-none shadow-none hover:shadow-2xl hover:-translate-y-4 transition-all duration-700 cursor-pointer group bg-card rounded-[3rem]">
        <div className="relative aspect-[16/11] overflow-hidden">
          <img 
            src={course.imageUrl || `https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&q=80&w=800`} 
            alt={course.title}
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
          />
          <div className="absolute top-6 left-6">
            <Badge className="bg-white/95 backdrop-blur text-black font-black px-5 py-2 rounded-full text-[10px] uppercase tracking-[0.2em] shadow-xl border-none">
              {course.level}
            </Badge>
          </div>
        </div>
        
        <CardContent className="p-10 flex flex-col flex-1">
          <h3 className="font-display font-black text-3xl mb-4 leading-[1.1] tracking-tight group-hover:text-primary transition-colors">
            {course.title}
          </h3>
          
          <p className="text-muted-foreground text-base line-clamp-2 mb-8 font-medium leading-relaxed">
            {course.description}
          </p>
          
          <div className="mt-auto flex items-center justify-between pt-6 border-t border-border">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-[0.1em] font-black text-muted-foreground mb-1">Price</span>
              <span className="font-black text-3xl text-[#10b981]">
                {course.price === 0 ? "FREE" : `$${(course.price / 100).toFixed(0)}`}
              </span>
            </div>
            
            <Button size="lg" className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-black px-8 h-14 transition-all duration-500 shadow-2xl shadow-black/10 text-lg">
              Enroll Now
            </Button>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
