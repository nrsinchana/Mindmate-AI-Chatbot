import { NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Leaf,
  LogOut,
  MessageCircleHeart,
  SmilePlus,
  Sparkles,
  UserCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/chat', label: 'AI Companion', icon: MessageCircleHeart },
  { to: '/moods', label: 'Mood Tracker', icon: SmilePlus },
  { to: '/journal', label: 'My Journal', icon: BookOpen },
  { to: '/wellness', label: 'Wellness Goals', icon: Sparkles },
  { to: '/profile', label: 'Profile & Settings', icon: UserCircle },
];

export default function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/auth');
  };

  const navLinkClass = ({ isActive }) =>
    `group flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-[#EEF3EE] text-[#426B55] font-semibold shadow-xs border border-[#C7DACD]/70'
        : 'text-[#849087] hover:bg-[#F7F8F4] hover:text-[#303B35]'
    }`;

  return (
    <>
      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-[#303B35]/30 backdrop-blur-xs"
          onClick={onCloseMobile}
        >
          <aside
            className="h-full w-72 bg-white p-5 shadow-float flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-[#789B83] to-[#426B55] text-white">
                    <Leaf className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-heading font-bold text-[#303B35] leading-tight">MindMate</p>
                    <p className="text-xs text-[#849087]">Wellness Companion</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  className="rounded-xl p-1.5 text-[#849087] hover:bg-[#F7F8F4]"
                  aria-label="Close navigation menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="space-y-1.5" aria-label="Mobile navigation">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={navLinkClass}
                      onClick={onCloseMobile}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-3 border-t border-[#EEF3EE] pt-4">
              <div className="px-2">
                <p className="truncate text-sm font-semibold text-[#303B35]">{user?.full_name}</p>
                <p className="truncate text-xs text-[#849087]">{user?.email}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-[#8B4A42] hover:bg-[#FAF1EF] transition"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:justify-between border-r border-[#E3ECE6] bg-white/90 p-4 backdrop-blur-md transition-all duration-300 ${
          collapsed ? 'lg:w-20' : 'lg:w-68'
        }`}
      >
        <div>
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between px-1.5'} mb-7`}>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#789B83] to-[#426B55] text-white shadow-soft">
                <Leaf className="h-5 w-5" />
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <h1 className="font-heading text-lg font-bold text-[#303B35] leading-tight">MindMate</h1>
                  <p className="text-[11px] text-[#849087]">Mindful Student Space</p>
                </div>
              )}
            </div>
            {!collapsed && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="rounded-xl p-1.5 text-[#849087] hover:bg-[#EEF3EE] hover:text-[#426B55] transition"
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
          </div>

          {collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="mx-auto mb-4 flex h-8 w-8 items-center justify-center rounded-xl text-[#849087] hover:bg-[#EEF3EE] hover:text-[#426B55] transition"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}

          <nav className="space-y-1.5" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={navLinkClass}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3">
          {!collapsed && (
            <div className="rounded-2xl border border-[#D8CEF0]/70 bg-[#EAE5F4]/45 p-3.5 text-xs text-[#534175] leading-relaxed">
              <p className="font-semibold mb-1">Gentle Reminder</p>
              Supportive AI companion, not medical care. In a crisis in India, call{' '}
              <span className="font-bold">112</span>.
            </div>
          )}

          <div
            className={`flex items-center ${
              collapsed ? 'justify-center' : 'justify-between'
            } rounded-2xl border border-[#E3ECE6] bg-[#F7F8F4] px-3 py-2.5`}
          >
            {!collapsed && (
              <div className="min-w-0 pr-2">
                <p className="truncate text-sm font-semibold text-[#303B35]">{user?.full_name}</p>
                <p className="truncate text-xs text-[#849087]">{user?.email}</p>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl p-2 text-[#849087] hover:bg-[#FAF1EF] hover:text-[#8B4A42] transition"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
