import { create } from 'zustand';

export type NetworkMode = 'WiFi' | 'Bluetooth';
export type AppRole = 'Host' | 'Client' | 'None';

export type Device = {
  id: string;
  name: string;
  ip: string;
  status: 'Available' | 'Connecting' | 'Connected';
};

export type Message = {
  id: string;
  text: string;
  senderId: string;
  senderName?: string;
  senderAvatar?: string;
  senderColor?: string;
  timestamp: number;
  type?: 'text' | 'image';
};

interface AppState {
  mode: NetworkMode;
  setMode: (mode: NetworkMode) => void;
  role: AppRole;
  setRole: (role: AppRole) => void;
  currentUser: { id: string; name: string; ip: string; avatar?: string; color?: string };
  setCurrentUser: (user: { id: string; name: string; ip: string; avatar?: string; color?: string }) => void;
  devices: Device[];
  setDevices: (devices: Device[]) => void;
  addDevice: (device: Device) => void;
  removeDevice: (id: string) => void;
  updateDeviceStatus: (id: string, status: Device['status']) => void;
  connectedDeviceId: string | null;  // For clients, this is the host. For host, this isn't exclusively used since they connect to many.
  setConnectedDevice: (id: string | null) => void;
  messages: Message[];
  addMessage: (msg: Message) => void;
  clearMessages: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  mode: 'WiFi',
  setMode: (mode) => set({ mode }),
  role: 'None',
  setRole: (role) => set({ role }),
  currentUser: { id: 'me-' + Math.floor(Math.random()*1000), name: 'My Device', ip: 'Unknown IP', color: '#6366f1' },
  setCurrentUser: (user) => set({ currentUser: user }),
  devices: [],
  setDevices: (devices) => set({ devices }),
  addDevice: (device) => set((state) => {
    if (state.devices.find(d => d.id === device.id)) return state;
    return { devices: [...state.devices, device] };
  }),
  removeDevice: (id) => set((state) => ({
    devices: state.devices.filter(d => d.id !== id)
  })),
  updateDeviceStatus: (id, status) => set((state) => ({
    devices: state.devices.map(d => d.id === id ? { ...d, status } : d)
  })),
  connectedDeviceId: null,
  setConnectedDevice: (id) => set({ connectedDeviceId: id }),
  messages: [],
  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
  clearMessages: () => set({ messages: [] }),
}));
