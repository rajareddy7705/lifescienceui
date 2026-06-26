import type { ReactNode } from 'react';

interface UmsPageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  icon?: string;
}

export default function UmsPageHeader({ title, description, actions, icon }: UmsPageHeaderProps) {
  return (
    <div className="ls-page-header d-flex flex-wrap align-items-start justify-content-between gap-3">
      <div className="d-flex align-items-start gap-3">
        {icon && (
          <div className="ums-page-icon">
            <i className={`bi ${icon}`} />
          </div>
        )}
        <div>
          <h1 className="h4 fw-bold mb-1">{title}</h1>
          {description && <p className="text-muted mb-0">{description}</p>}
        </div>
      </div>
      {actions && <div className="d-flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
