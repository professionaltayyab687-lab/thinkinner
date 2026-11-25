import { useState } from 'react';
import { MenuIcon, XIcon } from 'lucide-react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { Outlet } from 'react-router';

import { SidebarNav } from '@/components/layout/sidebar-nav';
import { SidebarUser } from '@/components/layout/sidebar-user';
import { Wordmark } from '@/components/layout/wordmark';
import { Button } from '@/components/ui/button';

/** Sidebar on desktop (lg and up); below that, a top bar that opens the same nav in a drawer. */
export function AdminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background lg:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 border-e border-border bg-card px-4 py-6 lg:flex">
        <div className="px-3">
          <Wordmark />
        </div>
        <SidebarNav />
        <SidebarUser />
      </aside>

      <DialogPrimitive.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
        <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border bg-card px-4 md:px-6 lg:hidden">
          <DialogPrimitive.Trigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open navigation">
              <MenuIcon aria-hidden="true" />
            </Button>
          </DialogPrimitive.Trigger>
          <Wordmark />
        </header>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-heading/40 duration-200 ease-standard data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 lg:hidden" />
          <DialogPrimitive.Content className="fixed inset-y-0 start-0 z-50 flex w-72 flex-col gap-6 bg-card p-4 shadow-dialog duration-200 ease-standard data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:animate-in data-[state=open]:slide-in-from-left lg:hidden">
            <div className="flex items-center justify-between ps-3">
              <DialogPrimitive.Title asChild>
                <span>
                  <Wordmark />
                </span>
              </DialogPrimitive.Title>
              <DialogPrimitive.Close asChild>
                <Button variant="ghost" size="icon" aria-label="Close navigation">
                  <XIcon aria-hidden="true" />
                </Button>
              </DialogPrimitive.Close>
            </div>
            <DialogPrimitive.Description className="sr-only">Admin sections</DialogPrimitive.Description>
            <SidebarNav onNavigate={() => setDrawerOpen(false)} />
            <SidebarUser />
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      <main className="min-w-0 flex-1 px-4 pb-12 md:px-6 lg:px-8 xl:px-12">
        <div className="mx-auto w-full max-w-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
