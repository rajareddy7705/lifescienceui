import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import type { ModuleDefinition, NavItem } from '../config/modules';

interface SidebarProps {
  module: ModuleDefinition;
  collapsed: boolean;
  onSetCollapsed: (collapsed: boolean) => void;
}

function useIsDesktopSidebar() {
  const [isDesktop, setIsDesktop] = useState(
    () => window.matchMedia('(min-width: 992px)').matches,
  );

  useEffect(() => {
    const media = window.matchMedia('(min-width: 992px)');
    const handleChange = () => setIsDesktop(media.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  return isDesktop;
}

function SidebarLink({
  to,
  end,
  label,
  icon,
  nested,
  collapsed,
}: {
  to: string;
  end?: boolean;
  label: string;
  icon?: string;
  nested?: boolean;
  collapsed?: boolean;
}) {
  return (
    <NavLink
      to={to}
      end={end}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        `ls-sidebar-link${nested ? ' ls-sidebar-link--nested' : ''}${collapsed ? ' ls-sidebar-link--icon-only' : ''}${isActive ? ' active' : ''}`
      }
    >
      {icon && <i className={`bi ${icon}`} />}
      <span className="ls-sidebar-link-label">{label}</span>
    </NavLink>
  );
}

function SidebarNavItem({
  item,
  basePath,
  collapsed,
  expandGroupLabel,
  onExpandGroupFromCollapsed,
}: {
  item: NavItem;
  basePath: string;
  collapsed: boolean;
  expandGroupLabel: string | null;
  onExpandGroupFromCollapsed: (label: string) => void;
}) {
  const location = useLocation();
  const hasActiveChild =
    item.children?.some((child) => location.pathname.startsWith(child.path)) ?? false;
  const [expanded, setExpanded] = useState(hasActiveChild);

  useEffect(() => {
    if (hasActiveChild) {
      setExpanded(true);
    }
  }, [hasActiveChild]);

  useEffect(() => {
    if (!collapsed && expandGroupLabel === item.label) {
      setExpanded(true);
    }
  }, [collapsed, expandGroupLabel, item.label]);

  if (item.children?.length) {
    const handleGroupClick = () => {
      if (collapsed) {
        onExpandGroupFromCollapsed(item.label);
        return;
      }
      setExpanded((prev) => !prev);
    };

    return (
      <div
        className={`ls-sidebar-group${expanded ? ' ls-sidebar-group--expanded' : ''}${hasActiveChild ? ' ls-sidebar-group--active' : ''}`}
      >
        <button
          type="button"
          className={`ls-sidebar-group-toggle${collapsed ? ' ls-sidebar-group-toggle--icon-only' : ''}`}
          onClick={handleGroupClick}
          aria-expanded={expanded}
          title={collapsed ? item.label : undefined}
        >
          <i className={`bi ${item.icon}`} />
          {!collapsed && <span className="ls-sidebar-link-label">{item.label}</span>}
          {!collapsed && <i className="bi bi-chevron-down ls-sidebar-group-chevron" />}
        </button>
        {expanded && !collapsed && (
          <div className="ls-sidebar-group-items">
            {item.children.map((child) => (
              <SidebarLink key={child.path} to={child.path} label={child.label} nested />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (!item.path) return null;

  return (
    <SidebarLink
      to={item.path}
      end={item.path === basePath}
      label={item.label}
      icon={item.icon}
      collapsed={collapsed}
    />
  );
}

export default function Sidebar({ module, collapsed, onSetCollapsed }: SidebarProps) {
  const isDesktop = useIsDesktopSidebar();
  const isCollapsed = collapsed && isDesktop;
  const [expandGroupLabel, setExpandGroupLabel] = useState<string | null>(null);

  const handleExpandGroupFromCollapsed = (label: string) => {
    setExpandGroupLabel(label);
    onSetCollapsed(false);
  };

  useEffect(() => {
    if (!isCollapsed && expandGroupLabel) {
      const timer = window.setTimeout(() => setExpandGroupLabel(null), 0);
      return () => window.clearTimeout(timer);
    }
  }, [isCollapsed, expandGroupLabel]);

  return (
    <aside className={`ls-sidebar${isCollapsed ? ' ls-sidebar--collapsed' : ''}`}>
      <div className="ls-sidebar-header">
        <button
          type="button"
          className="ls-module-badge-btn"
          style={{ backgroundColor: `${module.color}20`, color: module.color }}
          title={isCollapsed ? `Expand ${module.shortName}` : module.shortName}
          aria-label={isCollapsed ? 'Expand sidebar' : module.shortName}
          onClick={() => isCollapsed && onSetCollapsed(false)}
        >
          <i className={`bi ${module.icon}`} />
        </button>
        <div className="ls-sidebar-header-text">
          <div className="fw-semibold">{module.shortName}</div>
          <small className="text-muted">{module.name}</small>
        </div>
      </div>

      <nav className="ls-sidebar-nav">
        {module.navItems.map((item) => (
          <SidebarNavItem
            key={item.label}
            item={item}
            basePath={module.basePath}
            collapsed={isCollapsed}
            expandGroupLabel={expandGroupLabel}
            onExpandGroupFromCollapsed={handleExpandGroupFromCollapsed}
          />
        ))}
      </nav>

      {isDesktop && (
        <div className="ls-sidebar-footer">
          <button
            type="button"
            className="ls-sidebar-collapse-btn"
            onClick={() => onSetCollapsed(!isCollapsed)}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse to icons'}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse to icons'}
          >
            <i className={`bi ${isCollapsed ? 'bi-chevron-right' : 'bi-chevron-left'}`} />
            {!isCollapsed && <span>Collapse</span>}
          </button>
        </div>
      )}
    </aside>
  );
}
