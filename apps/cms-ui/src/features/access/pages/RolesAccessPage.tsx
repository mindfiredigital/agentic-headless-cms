import { RolesTab } from '../components/RolesTab';
import { Typography } from '@repo/shared-ui';
import { SCREEN_NAMES } from '@/constants/screenNames.constants';
export const RolesAccessPage = () => {
  return (
    <div className="flex flex-col h-full bg-background animate-in fade-in duration-500">
      <div className="px-4 sm:px-6 py-4 sm:py-6 border-b border-border/40 shrink-0">
        <Typography variant="h2" className="tracking-tight mb-1 text-xl sm:text-2xl">
          {SCREEN_NAMES.ROLES}
        </Typography>
        <Typography variant="body" className="text-muted-foreground mt-0.5 sm:mt-1 text-xs sm:text-sm">
          Manage roles and system permissions.
        </Typography>
      </div>
      <div className="flex-1 overflow-hidden">
        <RolesTab />
      </div>
    </div>
  );
};
