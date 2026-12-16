"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BusFront, LayoutDashboard, Ticket, Users, Route, FileBarChart2, Settings, Menu, X, LogOut } from "lucide-react";

const links = [
  ["Dashboard", "/admin/dashboard", LayoutDashboard],
  ["Bookings", "/admin/bookings", Ticket],
  ["Customers", "/admin/customers", Users],
  ["Add bus", "/admin/addbus", BusFront],
  ["Routes", "/admin/routes", Route],
  ["Reports", "/admin/reports", FileBarChart2],
  ["Settings", "/admin/settings", Settings],
] as const;

export default function AdminSidebarLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  if (pathname === "/login") return <>{children}</>;

  return (
    <div className="min-h-screen bg-slate-50">
      {open && <button aria-label="Close sidebar" onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-6">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-red-600 text-white"><BusFront size={22} /></span>
          <span><b className="block text-lg">Express<span className="text-red-600">Line</span></b><small className="text-[10px] font-bold tracking-[.2em] text-slate-400">ADMIN CONSOLE</small></span>
          <button aria-label="Close menu" onClick={() => setOpen(false)} className="ml-auto lg:hidden"><X size={18} /></button>
        </div>
        <p className="px-5 pt-7 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">Workspace</p>
        <nav className="flex-1 space-y-1 px-3 py-3">
          {links.map(([label, href, Icon]) => <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold ${pathname === href || pathname.startsWith(`${href}/`) ? "bg-red-50 text-red-700" : "text-slate-600 hover:bg-slate-50"}`}><Icon size={18} />{label}</Link>)}
        </nav>
        <div className="border-t border-slate-100 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-200 text-xs font-bold text-slate-700">AD</span>
            <span className="min-w-0"><span className="block truncate text-sm font-bold">Administrator</span><span className="block text-xs text-slate-500">Operations</span></span>
          </div>
          <Link href="/login" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-red-50 hover:text-red-700"><LogOut size={16} />Sign out</Link>
        </div>
      </aside>
      <div className="min-h-screen lg:ml-64">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-slate-200 bg-white px-4 shadow-sm lg:hidden">
          <button onClick={() => setOpen(true)} aria-label="Open navigation menu" className="grid h-10 w-10 place-items-center rounded-lg text-slate-700 hover:bg-slate-100">
            <Menu size={21} />
          </button>
          <BusFront size={20} className="text-red-600" />
          <span className="font-black tracking-tight text-slate-900">Express<span className="text-red-600">Line</span></span>
          <span className="ml-auto text-[10px] font-bold tracking-[.16em] text-slate-400">ADMIN</span>
        </header>
        {children}
      </div>
    </div>
  );
}
