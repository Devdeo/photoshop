"use client";

import { loadProjectList } from "@/core/storage/localProjects";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type LocalProject = {
  id: string;
  thumbnail: string;
  updatedAt: number;
};

export default function LandingPage() {
  const [projects, setProjects] = useState<LocalProject[]>([]);

  useEffect(() => {
    setProjects(loadProjectList());
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="p-4 flex justify-between items-center border-b">
        <div className="font-bold text-2xl">PIXFLOW</div>
        <nav>
          <Button variant="default" asChild>
            <Link href="/editor/new-project">
              New Project <ArrowRight className="ml-2" />
            </Link>
          </Button>
        </nav>
      </header>
      <main className="flex-1 p-8">
        <h2 className="text-3xl font-bold mb-6">Recent Projects</h2>
        {projects.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {projects.map((p) => (
              <Link
                key={p.id}
                href={`/editor/${p.id}`}
                className="group block bg-card border rounded-lg overflow-hidden transition-all hover:shadow-lg hover:border-primary"
              >
                <div className="aspect-video bg-muted overflow-hidden">
                  <img
                    src={p.thumbnail}
                    alt={`Project ${p.id}`}
                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                  />
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium truncate">
                    Project: {p.id}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Updated {new Date(p.updatedAt).toLocaleString()}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground">No recent projects found.</p>
            <p className="text-sm text-muted-foreground mt-2">
              Start a new project to see it here.
            </p>
          </div>
        )}
      </main>
      <footer className="p-4 text-center text-sm text-muted-foreground border-t">
        <p>&copy; 2024 PIXFLOW. All rights reserved.</p>
      </footer>
    </div>
  );
}
