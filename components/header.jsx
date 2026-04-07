import { SignInButton, UserButton } from "@clerk/nextjs"; 
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, PenBox, Settings } from "lucide-react";
import { checkUser } from "@/lib/checkUser";
import { ThemeToggle } from "@/components/theme-toggle";

const Header = async () => {
  const user = await checkUser();

  return (
    <div className="fixed top-0 w-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-md z-50 border-b dark:border-gray-800 transition-colors duration-300">
      <nav className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/">
          <Image 
            src="/name-logo.jpeg" 
            alt="logo" 
            height={60} 
            width={200} 
            className="h-12 w-auto object-contain dark:brightness-110"
            priority 
          />
        </Link>

        <div className="flex items-center space-x-3">
          <ThemeToggle />
          
          {user ? (
            <>
              <Link href="/settings">
                <Button variant="outline" size="icon" className="h-9 w-9 rounded-full">
                  <Settings size={16} />
                </Button>
              </Link>

              <Link href="/dashboard">
                <Button variant="outline" className="flex items-center gap-2">
                  <LayoutDashboard size={18} />
                  <span className="hidden md:inline">Dashboard</span>
                </Button>
              </Link>

              <Link href="/transaction/create">
                <Button className="flex items-center gap-2">
                  <PenBox size={18} />
                  <span className="hidden md:inline">Add transaction</span>
                </Button>
              </Link>
              
              <UserButton 
                afterSignOutUrl="/" 
                appearance={{
                  elements: {
                    avatarBox: "w-10 h-10",
                  },
                }} 
              />
            </>
          ) : (
            <SignInButton mode="modal">
              <Button>Login</Button>
            </SignInButton>
          )}
        </div>
      </nav>
    </div>
  );
};

export default Header;