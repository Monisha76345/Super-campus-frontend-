import { createContext, useContext, useMemo, type ReactNode } from 'react';

type AppHeaderContextValue = {
  unreadCount: number;
  refreshUnread: () => Promise<void>;
};

const DEFAULT_HEADER_STATE: AppHeaderContextValue = {
  unreadCount: 0,
  refreshUnread: async () => {},
};

const AppHeaderContext = createContext<AppHeaderContextValue>(DEFAULT_HEADER_STATE);

type AppHeaderProviderProps = {
  unreadCount: number;
  refreshUnread: () => Promise<void>;
  children: ReactNode;
};

/** Supplies notification badge state to `AppStickyHeader` without coupling layouts to features. */
export function AppHeaderProvider({
  unreadCount,
  refreshUnread,
  children,
}: AppHeaderProviderProps) {
  const value = useMemo(
    () => ({ unreadCount, refreshUnread }),
    [unreadCount, refreshUnread],
  );

  return <AppHeaderContext.Provider value={value}>{children}</AppHeaderContext.Provider>;
}

export function useAppHeader(): AppHeaderContextValue {
  return useContext(AppHeaderContext);
}
