import { create } from "zustand";

const useNavbarStore = create((set) => ({
  openMenuItem: null,
  setOpenMenuItem: (index) => set({ openMenuItem: index }),
  resetOpenMenuItem: () => set({ openMenuItem: null }),

  // 왼쪽 사이드바 전체 열림/닫힘
  isSidebarOpen: true,
  openSidebar: () => set({ isSidebarOpen: true }),
  closeSidebar: () => set({ isSidebarOpen: false }),
}));

export default useNavbarStore;
