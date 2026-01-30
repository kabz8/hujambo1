import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import logoLight from "@assets/ChatGPT_Image_Jan_30,_2026,_01_30_13_PM_1769769450597.png";
import logoDark from "@assets/ChatGPT_Image_Jan_30,_2026,_01_28_03_PM_1769769456500.png";
import { 
  LogOut, 
  LayoutDashboard, 
  Loader2,
  Moon,
  Sun,
  Languages,
  ChevronDown
} from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, isAuthenticated, logout, isLoading } = useAuth();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [lang, setLang] = useState<"en" | "sw">("en");

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as "light" | "dark";
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle("dark", savedTheme === "dark");
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans transition-colors duration-300">
      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container-custom flex h-24 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <img 
                  src={theme === "light" ? logoLight : logoDark} 
                  alt="Hu-Jambo" 
                  className="h-16 md:h-20 w-auto object-contain"
                />
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              <Link href="/courses">
                <span className={cn(
                  "text-sm font-medium transition-colors hover:text-primary cursor-pointer",
                  location === "/courses" ? "text-primary" : "text-muted-foreground"
                )}>
                  Courses
                </span>
              </Link>
              <Link href="/about">
                <span className={cn(
                  "text-sm font-medium transition-colors hover:text-primary cursor-pointer",
                  location === "/about" ? "text-primary" : "text-muted-foreground"
                )}>
                  About
                </span>
              </Link>
              <Link href="/contact">
                <span className={cn(
                  "text-sm font-medium transition-colors hover:text-primary cursor-pointer",
                  location === "/contact" ? "text-primary" : "text-muted-foreground"
                )}>
                  Contact
                </span>
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            {/* Language Switcher */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2">
                  <Languages className="w-4 h-4" />
                  <span className="hidden sm:inline">{lang === "en" ? "English" : "Kiswahili"}</span>
                  <ChevronDown className="w-3 h-3 opacity-50" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setLang("en")}>English</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLang("sw")}>Kiswahili</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Dark Mode Toggle */}
            <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-full">
              {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </Button>

            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            ) : isAuthenticated ? (
              <div className="flex items-center gap-4">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0">
                      <Avatar className="h-10 w-10 border border-border">
                        <AvatarImage src={user?.profileImageUrl || ""} alt={user?.firstName || "User"} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {user?.firstName?.charAt(0) || "U"}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <div className="flex flex-col space-y-1 p-2">
                      <p className="text-sm font-medium leading-none">{user?.firstName} {user?.lastName}</p>
                      <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                    </div>
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard" className="cursor-pointer">
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive focus:text-destructive cursor-pointer" onClick={() => logout()}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm">Log in</Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm" className="bg-primary hover:bg-primary/90 text-white shadow-md shadow-primary/20">
                    Sign Up
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t bg-muted/40 py-12">
        <div className="container-custom text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <img 
              src={theme === "light" ? logoLight : logoDark} 
              alt="Hu-Jambo" 
              className="h-16 md:h-20 w-auto object-contain"
            />
          </div>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-8">
            Empowering the world to speak Kiswahili. Join thousands of learners mastering the language of East Africa.
          </p>
          <div className="pt-8 border-t text-sm text-muted-foreground flex flex-col gap-2">
            <div>© {new Date().getFullYear()} Hu-Jambo. All rights reserved.</div>
            <div className="text-xs opacity-70">
              Designed by{" "}
              <a 
                href="https://milespace.co.ke" 
                target="_blank" 
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors underline underline-offset-4"
              >
                Milespace Group
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
