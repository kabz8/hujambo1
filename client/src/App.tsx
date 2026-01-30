import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Courses from "@/pages/Courses";
import About from "@/pages/About";
import CourseDetail from "@/pages/CourseDetail";
import LessonPlayer from "@/pages/LessonPlayer";
import AdminDashboard from "@/pages/AdminDashboard";
import CourseEditor from "@/pages/CourseEditor";
import AuthPage from "@/pages/AuthPage";
import Contact from "@/pages/Contact";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/courses" component={Courses} />
      <Route path="/about" component={About} />
      <Route path="/courses/:id" component={CourseDetail} />
      <Route path="/contact" component={Contact} />
      <Route path="/login">
        <AuthPage mode="login" />
      </Route>
      <Route path="/signup">
        <AuthPage mode="signup" />
      </Route>
      
      {/* Learning Routes */}
      <Route path="/learn/:courseId/lesson/:lessonId" component={LessonPlayer} />
      
      {/* Protected Admin Routes */}
      <Route path="/dashboard" component={AdminDashboard} /> {/* Reusing for now */}
      <Route path="/admin/courses" component={AdminDashboard} />
      <Route path="/admin/courses/new" component={CourseEditor} />
      <Route path="/admin/courses/:id/edit" component={CourseEditor} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
