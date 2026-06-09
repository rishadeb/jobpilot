import Image from "next/image";
import Link from "next/link";

const navigation = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/find-jobs", label: "Find Jobs" },
  { href: "/profile", label: "Profile" },
];

export function Navbar() {
  return (
    <header className="border-b border-border bg-surface">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-20 w-full max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12"
      >
        <Link
          href="/"
          aria-label="JobPilot home"
          className="shrink-0 transition-opacity hover:opacity-80"
        >
          <Image
            src="/logo.png"
            alt="JobPilot"
            width={148}
            height={50}
            priority
            className="h-auto w-[124px] sm:w-[148px]"
          />
        </Link>

        <div className="hidden items-center gap-10 md:flex">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              className="text-sm font-medium text-text-dark transition-colors hover:text-accent"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <Link
          href="/login"
          prefetch={false}
          className="rounded-md bg-button-dark px-4 py-2.5 text-sm font-medium text-accent-foreground transition-transform hover:-translate-y-0.5 hover:bg-overlay"
        >
          Start for free
        </Link>
      </nav>
    </header>
  );
}
