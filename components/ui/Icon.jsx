import * as LucideIcons from 'lucide-react';

// Converts kebab-case icon names (e.g. "layout-dashboard") to PascalCase ("LayoutDashboard")
function toPascalCase(str) {
  return str.split('-').map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join('');
}

export default function Icon({ name, size = 16, className = '', strokeWidth = 1.75, style }) {
  const iconName = toPascalCase(name);
  const LucideIcon = LucideIcons[iconName];
  if (!LucideIcon) return <span className={'inline-flex items-center justify-center ' + className} style={style} />;
  return (
    <span className={'inline-flex items-center justify-center ' + className} style={style}>
      <LucideIcon size={size} strokeWidth={strokeWidth} />
    </span>
  );
}
