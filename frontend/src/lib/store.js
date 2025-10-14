import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Store de autenticação
 */
export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      
      setAuth: (user, accessToken, refreshToken) => {
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        set({
          user,
          accessToken,
          refreshToken,
          isAuthenticated: true
        });
      },
      
      setUser: (user) => set({ user }),
      
      logout: () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false
        });
      }
    }),
    {
      name: 'auth-storage'
    }
  )
);

/**
 * Store de carrinho (para múltiplos produtos no futuro)
 */
export const useCartStore = create((set) => ({
  items: [],
  
  addItem: (product) => set((state) => ({
    items: [...state.items, { ...product, quantity: 1 }]
  })),
  
  removeItem: (productId) => set((state) => ({
    items: state.items.filter((item) => item.id !== productId)
  })),
  
  clearCart: () => set({ items: [] }),
  
  getTotal: () => {
    return useCartStore.getState().items.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }
}));

/**
 * Store de notificações
 */
export const useNotificationStore = create((set) => ({
  notifications: [],
  unreadCount: 0,
  
  addNotification: (notification) => set((state) => ({
    notifications: [notification, ...state.notifications],
    unreadCount: state.unreadCount + 1
  })),
  
  markAsRead: (id) => set((state) => ({
    notifications: state.notifications.map((n) =>
      n.id === id ? { ...n, isRead: true } : n
    ),
    unreadCount: Math.max(0, state.unreadCount - 1)
  })),
  
  markAllAsRead: () => set((state) => ({
    notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
    unreadCount: 0
  })),
  
  clearNotifications: () => set({ notifications: [], unreadCount: 0 })
}));

/**
 * Store de UI
 */
export const useUIStore = create((set) => ({
  theme: 'dark',
  language: 'pt-BR',
  sidebarOpen: true,
  
  setTheme: (theme) => set({ theme }),
  setLanguage: (language) => set({ language }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen }))
}));

/**
 * Store de chat
 */
export const useChatStore = create((set) => ({
  conversations: [],
  activeConversation: null,
  messages: [],
  unreadMessages: 0,
  
  setConversations: (conversations) => set({ conversations }),
  
  setActiveConversation: (conversation) => set({
    activeConversation: conversation
  }),
  
  setMessages: (messages) => set({ messages }),
  
  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message]
  })),
  
  incrementUnread: () => set((state) => ({
    unreadMessages: state.unreadMessages + 1
  })),
  
  resetUnread: () => set({ unreadMessages: 0 })
}));

