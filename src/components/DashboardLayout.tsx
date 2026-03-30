'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function DashboardLayout({
  children,
  role,
}: {
  children: React.ReactNode;
  role: 'super_admin' | 'admin' | 'user';
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState({ name: 'Loading...', role: '' });

  useEffect(() => {
    // In a real app we'd fetch the user profile. Here we just decode the token or use the passed role.
    setUser({ name: `${role.replace('_', ' ').toUpperCase()}`, role });
  }, [role]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>Ebanitech</h2>
        </div>
        
        <nav className="nav-links">
          {role === 'super_admin' && (
            <>
              <Link 
                href="/dashboard/super-admin" 
                className={`nav-link ${pathname === '/dashboard/super-admin' ? 'active' : ''}`}
              >
                Manage Admins
              </Link>
              <Link 
                href="/dashboard/super-admin/users" 
                className={`nav-link ${pathname === '/dashboard/super-admin/users' ? 'active' : ''}`}
              >
                Manage All Users
              </Link>
            </>
          )}

          {role === 'admin' && (
            <>
              <Link 
                href="/dashboard/admin" 
                className={`nav-link ${pathname === '/dashboard/admin' ? 'active' : ''}`}
              >
                Manage My Users
              </Link>
            </>
          )}

          {role === 'user' && (
            <>
              <Link 
                href="/dashboard/user" 
                className={`nav-link ${pathname === '/dashboard/user' ? 'active' : ''}`}
              >
                My Notes
              </Link>
            </>
          )}
        </nav>

        <div className="user-profile">
          <div className="user-info">
            <span className="user-name">{user.name}</span>
            <span className="user-role">{user.role.replace('_', ' ')}</span>
          </div>
          <button className="btn-outline" onClick={handleLogout} style={{ width: '100%', padding: '0.5rem', fontSize: '0.875rem' }}>
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="page-header">
            {/* Dynamic title based on pathname */}
            <h1>Dashboard</h1>
          </div>
        </header>
        <div className="content-wrapper">
          {children}
        </div>
      </main>
    </div>
  );
}
