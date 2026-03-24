"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-white to-slate-100 p-6">
      <Card className="max-w-md w-full shadow-md">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold text-center">
            Welcome to your To‑Do Hub
          </CardTitle>
          <CardDescription className="text-center text-slate-600">
            Scroll endlessly, manage effortlessly.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <p className="text-center text-slate-700">
            Ready to check your tasks?
          </p>
          <Link href="/todos">
            <Button size="lg" className="w-full">
              Show My To‑Dos
            </Button>
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
