import React from 'react';
import { usePermissions } from '@shared/lib/hooks/usePermissions';
import { PermissionGuardProps } from '@shared/types';

export const PermissionGuard: React.FC<PermissionGuardProps> = ({ 
  children, 
  permission, 
  fallback = null 
}) => {
  const permissions = usePermissions();
  const hasPermission = permissions[permission];

  if (!hasPermission) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};
