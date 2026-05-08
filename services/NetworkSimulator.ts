import { useAppStore, Device } from '../store/useAppStore';

const MOCK_DEVICES: Device[] = [
  { id: 'dev1', name: 'Johns-iPhone', ip: '192.168.1.15', status: 'Available' },
  { id: 'dev2', name: 'Sarahs-MacBook', ip: '192.168.1.22', status: 'Available' },
];

const BOT_RESPONSES = [
  "Hey there! Got your message.",
  "OfflineNet is pretty cool!",
  "Are we connected over WiFi or Bluetooth?",
  "Haha, nice.",
  "Connection seems stable.",
  "Peer-to-peer messaging rocks.",
  "Sending a file... just kidding! 😜"
];

export const NetworkSimulator = {
  startScanning: () => {
    // Clear current devices to simulate new scan
    useAppStore.getState().setDevices([]);
    
    // Simulate discovering devices over time
    setTimeout(() => {
      useAppStore.getState().setDevices([MOCK_DEVICES[0]]);
    }, 1500);
    
    setTimeout(() => {
      useAppStore.getState().setDevices(MOCK_DEVICES);
    }, 3500);
  },

  connectToDevice: (id: string) => {
    useAppStore.getState().updateDeviceStatus(id, 'Connecting');
    
    // Simulate connection delay
    setTimeout(() => {
      useAppStore.getState().updateDeviceStatus(id, 'Connected');
      useAppStore.getState().setConnectedDevice(id);
      useAppStore.getState().clearMessages();
      
      // Send a Welcome Message from the System
      useAppStore.getState().addMessage({
        id: Date.now().toString(),
        text: 'Device Connected! It is securely linked via peer-to-peer.',
        senderId: 'system',
        timestamp: Date.now()
      });
      
    }, 2000);
  },

  disconnect: () => {
    const { connectedDeviceId } = useAppStore.getState();
    if (connectedDeviceId) {
      useAppStore.getState().updateDeviceStatus(connectedDeviceId, 'Available');
      useAppStore.getState().setConnectedDevice(null);
    }
  },

  sendMessage: (text: string) => {
    const { currentUser, connectedDeviceId } = useAppStore.getState();
    if (!connectedDeviceId) return;

    // Echo the user's message
    useAppStore.getState().addMessage({
      id: Date.now().toString(),
      text,
      senderId: currentUser.id,
      timestamp: Date.now()
    });

    // Simulate bot typing delay and replying
    setTimeout(() => {
      const state = useAppStore.getState();
      // Ensure we are still connected to the same device
      if (state.connectedDeviceId === connectedDeviceId) {
        const randomReply = BOT_RESPONSES[Math.floor(Math.random() * BOT_RESPONSES.length)];
        state.addMessage({
          id: (Date.now() + 1).toString(),
          text: randomReply,
          senderId: connectedDeviceId,
          timestamp: Date.now()
        });
      }
    }, 1200 + Math.random() * 2000);
  }
};
