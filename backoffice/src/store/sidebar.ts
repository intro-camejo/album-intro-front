import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SidebarState {
  readonly isCollapsed: boolean;
  readonly toggleSidebar: () => void;
  readonly collapseSidebar: () => void;
  readonly expandSidebar: () => void;
}

/**
 * Sidebar state management store with persistence
 * Stores the collapsed state in localStorage to maintain user preference
 */
export const useSidebarStore = create<SidebarState>()(
  persist(
    (set) => ({
      isCollapsed: false,
      
      toggleSidebar: () => {
        set((state) => ({ isCollapsed: !state.isCollapsed }));
      },
      
      collapseSidebar: () => {
        set({ isCollapsed: true });
      },
      
      expandSidebar: () => {
        set({ isCollapsed: false });
      },
    }),
    {
      name: 'sidebar-state',
      partialize: (state) => ({ isCollapsed: state.isCollapsed }),
    }
  )
);