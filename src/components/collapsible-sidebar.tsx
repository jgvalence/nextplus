"use client";

import Link from "next/link";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  House,
  LayoutDashboard,
} from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type PrimaryLink = {
  href: string;
  label: string;
  icon: "home" | "modules" | "dashboard" | "academy";
};

type CollapsibleSidebarProps = {
  primaryLinks: PrimaryLink[];
};

export function CollapsibleSidebar({
  primaryLinks,
}: CollapsibleSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const iconMap = {
    home: House,
    modules: BookOpen,
    dashboard: LayoutDashboard,
    academy: GraduationCap,
  };

  return (
    <aside
      aria-label="Navigation principale"
      data-collapsed={collapsed}
      className={cn(
        "peer fixed inset-y-0 left-0 hidden border-r bg-sidebar text-sidebar-foreground transition-[width] lg:flex lg:flex-col",
        collapsed ? "w-20" : "w-72",
      )}
    >
      <div className="flex items-start justify-between gap-3 border-b p-6">
        {!collapsed ? (
          <Link href="/" className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">
              Next.js Learning Lab
            </p>
            <p className="text-lg font-semibold tracking-tight">Cours Next.js</p>
          </Link>
        ) : null}

        <button
          type="button"
          onClick={() => setCollapsed((current) => !current)}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border bg-background transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={collapsed ? "Déplier la barre latérale" : "Replier la barre latérale"}
        >
          {collapsed ? (
            <ChevronRight className="size-4" />
          ) : (
            <ChevronLeft className="size-4" />
          )}
        </button>
      </div>

      <nav aria-label="Menu principal" className="space-y-1 p-4">
        {primaryLinks.map(({ href, label, icon }) => {
          const Icon = iconMap[icon];
          const isActive = pathname === href;

          return (
            <Link
              key={href}
              href={href}
              aria-label={collapsed ? label : undefined}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                collapsed && "justify-center px-2",
                isActive && "bg-sidebar-accent text-sidebar-accent-foreground",
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {!collapsed ? label : null}
            </Link>
          );
        })}
      </nav>

    </aside>
  );
}
