import { Layout } from "@/components/Layout";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  Table, TableBody, TableCell, TableHead, 
  TableHeader, TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, MoreHorizontal, Pencil, Trash2, 
  Eye, BarChart3, Users, BookOpen 
} from "lucide-react";
import { useCourses, useDeleteCourse } from "@/hooks/use-courses";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminDashboard() {
  const { data: courses, isLoading } = useCourses();
  const { mutate: deleteCourse } = useDeleteCourse();
  const { toast } = useToast();

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this course?")) {
      deleteCourse(id, {
        onSuccess: () => toast({ title: "Course deleted" }),
        onError: () => toast({ title: "Failed to delete", variant: "destructive" })
      });
    }
  };

  return (
    <Layout>
      <div className="container-custom py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold">Instructor Dashboard</h1>
            <p className="text-muted-foreground">Manage your courses and track student progress.</p>
          </div>
          <Link href="/admin/courses/new">
            <Button className="gap-2 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" />
              Create New Course
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[
            { label: "Total Students", value: "1,240", icon: Users, color: "text-blue-500 bg-blue-500/10" },
            { label: "Active Courses", value: courses?.length || 0, icon: BookOpen, color: "text-primary bg-primary/10" },
            { label: "Revenue", value: "$12,450", icon: BarChart3, color: "text-green-500 bg-green-500/10" },
          ].map((stat, i) => (
            <div key={i} className="bg-background p-6 rounded-xl border border-border/50 shadow-sm flex items-center gap-4">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
                <h3 className="text-2xl font-bold">{stat.value}</h3>
              </div>
            </div>
          ))}
        </div>

        {/* Courses Table */}
        <div className="bg-background rounded-xl border border-border/50 shadow-sm overflow-hidden">
          <div className="p-6 border-b">
            <h2 className="text-xl font-bold">Your Courses</h2>
          </div>
          
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course Title</TableHead>
                <TableHead>Level</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Price</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array(3).fill(0).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : courses && courses.length > 0 ? (
                courses.map((course) => (
                  <TableRow key={course.id} className="group">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-md bg-muted overflow-hidden">
                          <img src={course.imageUrl || ""} alt="" className="w-full h-full object-cover" />
                        </div>
                        {course.title}
                      </div>
                    </TableCell>
                    <TableCell className="capitalize">{course.level}</TableCell>
                    <TableCell>
                      <Badge variant={course.isPublished ? "default" : "secondary"} className={course.isPublished ? "bg-green-600 hover:bg-green-700" : ""}>
                        {course.isPublished ? "Published" : "Draft"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {course.price === 0 ? "Free" : `$${(course.price / 100).toFixed(2)}`}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <Link href={`/courses/${course.id}`}>
                            <DropdownMenuItem className="cursor-pointer">
                              <Eye className="mr-2 h-4 w-4" /> View Public
                            </DropdownMenuItem>
                          </Link>
                          <Link href={`/admin/courses/${course.id}/edit`}>
                            <DropdownMenuItem className="cursor-pointer">
                              <Pencil className="mr-2 h-4 w-4" /> Edit Content
                            </DropdownMenuItem>
                          </Link>
                          <DropdownMenuItem 
                            className="text-destructive focus:text-destructive cursor-pointer"
                            onClick={() => handleDelete(course.id)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No courses found. Create your first one!
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </Layout>
  );
}
