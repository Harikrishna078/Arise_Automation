import { Link, useLocation } from 'react-router-dom';
import { ChevronRightIcon, HomeIcon } from '@heroicons/react/24/outline';
import { cn } from '@/utils/cn';

interface Crumb {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: Crumb[];
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  const location = useLocation();
  const all: Crumb[] = [{ label: 'Home', href: '/' }, ...items];

  return (
    <nav aria-label="Breadcrumb" className={cn('flex items-center gap-1 text-sm text-muted-foreground', className)}>
      {all.map((item, i) => {
        const isLast = i === all.length - 1;
        return (
          <span key={item.label} className="flex items-center gap-1">
            {i > 0 && <ChevronRightIcon className="h-3.5 w-3.5" />}
            {item.href && !isLast ? (
              <Link to={item.href} className="hover:text-foreground flex items-center gap-1">
                {i === 0 && <HomeIcon className="h-3.5 w-3.5" />}
                {item.label}
              </Link>
            ) : (
              <span className={cn(isLast && 'text-foreground font-medium')}>{item.label}</span>
            )}
          </span>
        );
      })}
      <span className="sr-only">{location.pathname}</span>
    </nav>
  );
}
