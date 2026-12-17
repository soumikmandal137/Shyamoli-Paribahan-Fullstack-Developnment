"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BusFront, LayoutDashboard, Ticket, UserRound, Gift, Headphones, Menu, X, Search } from "lucide-react";

const links = [
  ["Customer overview", "/user/dashboard", LayoutDashboard],
  ["Find a bus", "/findbus", Search],
  ["My bookings", "/booking", BusFront],
  ["View tickets", "/viewtickets", Ticket],
  ["My profile", "/myprofile", UserRound],
  ["Offers & deals", "/offers", Gift],
  ["Help & support", "/support", Headphones],
] as const;

export default function PortalSidebarLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // These dashboards already contain role-specific sidebars.
  const hasOwnSidebar =
    pathname === "/user/dashboard" ||
    pathname === "/driver/dashboard" ||
    pathname === "/driver/passengerlist" ||
    pathname === "/staff/dashboard";
  if (pathname === "/login" || pathname === "/register" || hasOwnSidebar) return <>{children}</>;

  return (
    <div className="min-h-screen bg-slate-50">
      {open && <button aria-label="Close sidebar" onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[265px] flex-col border-r border-slate-100 bg-white transition-transform duration-300 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-[82px] items-center justify-between border-b border-slate-100 px-6">
          <Link href="/user/dashboard" className="flex items-center gap-3" onClick={() => setOpen(false)}>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E00016] text-white"><BusFront size={25} /></span>
            <span><b className="block text-[19px] font-black tracking-tight">EXPRESS<span className="text-[#E00016]">LINE</span></b><small className="text-[9px] font-bold tracking-[2px] text-slate-400">YOUR JOURNEY PARTNER</small></span>
          </Link>
          <button aria-label="Close menu" onClick={() => setOpen(false)} className="text-slate-500 lg:hidden"><X size={20} /></button>
        </div>
        <p className="px-6 pt-7 text-[10px] font-extrabold tracking-[2px] text-slate-400">NAVIGATION</p>
        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-4">
          {links.map(([label, href, Icon]) => <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${pathname === href || pathname.startsWith(`${href}/`) ? "bg-red-600 text-white" : "text-slate-600 hover:bg-red-50 hover:text-red-600"}`}><Icon size={18} />{label}</Link>)}
        </nav>
      </aside>
      <div className="min-h-screen lg:ml-[265px]">
        <button onClick={() => setOpen(true)} aria-label="Open sidebar" className="fixed bottom-4 left-4 z-30 rounded-full bg-red-600 p-3 text-white shadow-lg lg:hidden"><Menu size={20} /></button>
        {children}
      </div>
    </div>
  );
}
