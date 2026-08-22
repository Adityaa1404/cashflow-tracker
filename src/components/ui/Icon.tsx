import React from 'react';
import * as LucideIcons from 'lucide-react';

interface IconProps {
  name: string;
  className?: string;
  size?: number;
  color?: string;
}

export const Icon: React.FC<IconProps> = ({ name, className = '', size = 20, color }) => {
  // @ts-ignore
  const IconComponent = LucideIcons[name] || LucideIcons.Tag;

  return <IconComponent className={className} size={size} color={color} />;
};
