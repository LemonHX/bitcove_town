import AnimatedCharacter from "@/play/SkinMenu/AnimatedCharacter";
import { Link } from "wouter-preact";
import BasicButton from "@/components/BasicButton";

export function HomePage() {
  return (
    <div className="w-full grid place-items-center h-screen gradient p-4 relative">
      <div className="max-w-[600px] flex flex-col items-center">
        <div>
          <h1 className="font-semibold text-3xl">Welcome to My Gather Clone!</h1>
          <p className="w-full text-xl my-6">
            This project is a functional recreation of the core features of Gather, built as a
            portfolio piece to demonstrate my technical skills and passion for virtual spaces.
          </p>
        </div>
        <div className="flex flex-col items-center justify-center">
          <Link href="/app">
            <BasicButton>Get Started</BasicButton>
          </Link>
        </div>
        <div className="flex flex-row items-center justify-center mt-6 gap-8">
          <p className="text-sm">created by lemonhx</p>
        </div>
        <AnimatedCharacter src="/sprites/characters/Character_011.png" />
      </div>
    </div>
  );
}
