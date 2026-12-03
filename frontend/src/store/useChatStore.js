import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { getErrorMessage } from "../lib/utils";
import { useAuthStore } from "./useAuthStore";

export const useChatStore = create((set, get) => ({
  messages: [],
  users: [],
  selectedUser: null,
  isUsersLoading: false,
  isMessagesLoading: false,

  getUsers: async () => {
    set({ isUsersLoading: true });
    try {
      const res = await axiosInstance.get("/messages/users");
      set({ users: res.data });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      set({ isUsersLoading: false });
    }
  },

  getMessages: async (userId) => {
    set({ isMessagesLoading: true, messages: [] });
    try {
      const res = await axiosInstance.get(`/messages/${userId}`);
      // ignore the response if the user switched to another chat meanwhile
      if (get().selectedUser?._id !== userId) return;
      set({ messages: res.data });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      if (get().selectedUser?._id === userId) set({ isMessagesLoading: false });
    }
  },

  sendMessage: async (messageData) => {
    const { selectedUser } = get();
    if (!selectedUser) return false;
    try {
      const res = await axiosInstance.post(`/messages/send/${selectedUser._id}`, messageData);
      // read the latest messages here: a socket message may have arrived while
      // the request was in flight, and a stale copy would drop it
      if (get().selectedUser?._id === selectedUser._id) {
        set({ messages: [...get().messages, res.data] });
      }
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error));
      return false;
    }
  },

  subscribeToMessages: () => {
    const { selectedUser } = get();
    const socket = useAuthStore.getState().socket;
    if (!selectedUser || !socket) return;

    socket.off("newMessage");
    socket.on("newMessage", (newMessage) => {
      const isMessageSentFromSelectedUser = newMessage.senderId === selectedUser._id;
      if (!isMessageSentFromSelectedUser) return;

      set({
        messages: [...get().messages, newMessage],
      });
    });
  },

  unsubscribeFromMessages: () => {
    const socket = useAuthStore.getState().socket;
    socket?.off("newMessage");
  },

  // keep lastSeen current in the contact list and the open chat without refetching
  subscribeToPresence: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;

    socket.off("userLastSeen");
    socket.on("userLastSeen", ({ userId, lastSeen }) => {
      set((state) => ({
        users: state.users.map((user) => (user._id === userId ? { ...user, lastSeen } : user)),
        selectedUser:
          state.selectedUser?._id === userId
            ? { ...state.selectedUser, lastSeen }
            : state.selectedUser,
      }));
    });
  },

  unsubscribeFromPresence: () => {
    useAuthStore.getState().socket?.off("userLastSeen");
  },

  setSelectedUser: (selectedUser) => set({ selectedUser }),

  reset: () => set({ messages: [], users: [], selectedUser: null }),
}));
