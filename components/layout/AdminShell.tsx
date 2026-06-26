'use client';
import Sidebar from '@/components/layout/Sidebar';
import { useAdminStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const { user } = useAdminStore();
  const router = useRouter();
  useEffect(() => { if (!user) router.push('/'); }, [user, router]);
  if (!user) return null;
  return (
    <div className="flex min-h-screen">
      <Sidebar/>
      <main className="flex-1 overflow-auto p-7 bg-gray-50">{children}</main>
    </div>
  );
}
