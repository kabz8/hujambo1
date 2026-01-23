import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  Menu, X, BookOpen, GraduationCap, 
  LogOut, User as UserIcon, Settings, 
  LayoutDashboard, Loader2
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, isAuthenticated, logout, isLoading } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const NavLink = ({ href, children, icon: Icon }: any) => {
    const isActive = location === href;
    return (
      <Link href={href}>
        <div className={`
          flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer
          ${isActive 
            ? "bg-primary/10 text-primary" 
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }
        `}>
          {Icon && <Icon className="w-4 h-4" />}
          {children}
        </div>
      </Link>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans">
      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container-custom flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <div className="bg-primary rounded-lg p-1.5">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold tracking-tight font-display">Hu-Jambo</span>
              </div>
            </Link>
            
            <nav className="hidden md:flex items-center gap-1">
              <NavLink href="/courses" icon={BookOpen}>Courses</NavLink>
              {isAuthenticated && (
                <NavLink href="/dashboard" icon={LayoutDashboard}>My Learning</NavLink>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            ) : isAuthenticated ? (
              <div className="flex items-center gap-4">
                {/* Admin Link Check - naive check for demo, real RBAC needed */}
                <Link href="/admin/courses">
                  <Button variant="ghost" size="sm" className="hidden md:flex">
                    Instructor Mode
                  </Button>
                </Link>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                      <Avatar className="h-10 w-10 border border-border">
                        <AvatarImage src={user?.profileImageUrl || ""} alt={user?.firstName || "User"} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {user?.firstName?.charAt(0) || "U"}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{user?.firstName} {user?.lastName}</p>
                        <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard" className="cursor-pointer">
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/admin/courses" className="cursor-pointer">
                        <Settings className="mr-2 h-4 w-4" />
                        Admin Panel
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive focus:text-destructive cursor-pointer" onClick={() => logout()}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <a href="/api/login">
                  <Button variant="ghost" size="sm">Log in</Button>
                </a>
                <a href="/api/login">
                  <Button size="sm" className="bg-primary hover:bg-primary/90 text-white shadow-md shadow-primary/20">
                    Get Started
                  </Button>
                </a>
              </div>
            )}

            {/* Mobile Menu */}
            <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <div className="flex flex-col gap-4 mt-8">
                  <Link href="/courses" onClick={() => setIsMobileOpen(false)}>
                    <div className="flex items-center gap-2 text-lg font-medium p-2 hover:bg-muted rounded-md cursor-pointer">
                      <BookOpen className="w-5 h-5" />
                      Courses
                    </div>
                  </Link>
                  {isAuthenticated && (
                    <>
                      <Link href="/dashboard" onClick={() => setIsMobileOpen(false)}>
                        <div className="flex items-center gap-2 text-lg font-medium p-2 hover:bg-muted rounded-md cursor-pointer">
                          <LayoutDashboard className="w-5 h-5" />
                          My Learning
                        </div>
                      </Link>
                      <Link href="/admin/courses" onClick={() => setIsMobileOpen(false)}>
                        <div className="flex items-center gap-2 text-lg font-medium p-2 hover:bg-muted rounded-md cursor-pointer">
                          <Settings className="w-5 h-5" />
                          Instructor Admin
                        </div>
                      </Link>
                      <div className="h-px bg-border my-2" />
                      <div 
                        onClick={() => { logout(); setIsMobileOpen(false); }}
                        className="flex items-center gap-2 text-lg font-medium p-2 text-destructive hover:bg-destructive/10 rounded-md cursor-pointer"
                      >
                        <LogOut className="w-5 h-5" />
                        Log out
                      </div>
                    </>
                  )}
                  {!isAuthenticated && (
                    <div className="flex flex-col gap-2 mt-4">
                      <a href="/api/login">
                        <Button className="w-full" variant="outline">Log in</Button>
                      </a>
                      <a href="/api/login">
                        <Button className="w-full">Sign up</Button>
                      </a>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t bg-muted/40 py-12">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="bg-primary rounded-lg p-1.5">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-bold tracking-tight font-display">Hu-Jambo</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Empowering the world to speak Kiswahili. Join thousands of learners mastering the language of East Africa.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/courses" className="hover:text-foreground">Browse Courses</Link></li>
                <li><Link href="#" className="hover:text-foreground">Instructors</Link></li>
                <li><Link href="#" className="hover:text-foreground">Pricing</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#" className="hover:text-foreground">Community</Link></li>
                <li><Link href="#" className="hover:text-foreground">Help Center</Link></li>
                <li><Link href="#" className="hover:text-foreground">Terms of Service</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Connect</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Twitter</a></li>
                <li><a href="#" className="hover:text-foreground">LinkedIn</a></li>
                <li><a href="#" className="hover:text-foreground">Instagram</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} Hu-Jambo. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
