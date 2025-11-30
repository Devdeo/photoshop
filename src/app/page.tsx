import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground">
      <header className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center">
        <div className="font-bold text-2xl">PIXFLOW</div>
        <nav>
          <Button variant="ghost" asChild>
            <Link href="/editor/new">Login</Link>
          </Button>
        </nav>
      </header>
      <main className="text-center">
        <h1 className="text-5xl font-bold mb-4">Welcome to PIXFLOW</h1>
        <p className="text-xl text-muted-foreground mb-8">
          The professional in-browser image editor.
        </p>
        <Button size="lg" asChild>
          <Link href="/editor/new">
            Get Started <ArrowRight className="ml-2" />
          </Link>
        </Button>
      </main>
      <footer className="absolute bottom-0 left-0 right-0 p-4 text-center text-sm text-muted-foreground">
        <p>&copy; 2024 PIXFLOW. All rights reserved.</p>
      </footer>
    </div>
  );
}
