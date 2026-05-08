import { Platform } from 'react-native';
import { useAppStore } from '../store/useAppStore';

let TcpSocket: any = null;
let zeroconf: any = null;
if (Platform.OS !== 'web') {
  const tcpRaw = require('react-native-tcp-socket');
  TcpSocket = tcpRaw.default || tcpRaw;
  const zcRaw = require('react-native-zeroconf');
  const Zeroconf = zcRaw.default || zcRaw;
  zeroconf = new Zeroconf();
}

const PORT = 8080;
const PACKET_DELIMITER = '<<<EOF>>>';

let serverInstance: any = null;
let hostClientSocket: any = null; // Used only when this device is a Client
let peerSockets = new Map<string, any>(); // Used when this device is a Host to track all connected clients

let incomingBuffer = '';

const processIncomingData = (data: any, socketId: string) => {
  incomingBuffer += data.toString();
  const chunks = incomingBuffer.split(PACKET_DELIMITER);
  incomingBuffer = chunks.pop() || '';

  chunks.forEach(chunk => {
    if (!chunk.trim()) return;
    
    // If we are the Host computing multiple clients, we act as a Router/Relay!
    // We forward the exact JSON payload block to ALL other connected sockets instantly.
    if (TcpService.isHost) {
      for (const [peerId, socket] of peerSockets.entries()) {
        if (peerId !== socketId) { // Don't echo back to the person who sent it
          try {
            socket.write(chunk + PACKET_DELIMITER);
          } catch(e) { console.log('Relay fail:', e); }
        }
      }
    }

    try {
      const parsed = JSON.parse(chunk);
      useAppStore.getState().addMessage({
        id: Date.now().toString() + Math.random(),
        text: parsed.content,
        senderId: parsed.senderId || socketId,
        senderName: parsed.senderName || 'Unknown Peer',
        senderAvatar: parsed.senderAvatar,
        senderColor: parsed.senderColor,
        timestamp: Date.now(),
        type: parsed.type || 'text'
      });
    } catch (e) {
      useAppStore.getState().addMessage({
        id: Date.now().toString() + Math.random(),
        text: chunk,
        senderId: socketId,
        timestamp: Date.now(),
        type: 'text'
      });
    }
  });
};

export const TcpService = {
  activeSession: false,
  isHost: false,

  startServer: async (ip: string) => {
    if (Platform.OS === 'web') return;
    if (serverInstance) serverInstance.close();
    
    TcpService.isHost = true;
    incomingBuffer = '';
    peerSockets.clear();
    useAppStore.getState().setRole('Host');
    useAppStore.getState().setConnectedDevice(null);
    
    serverInstance = TcpSocket.createServer((socket: any) => {
      const remoteId = socket.remoteAddress + ':' + socket.remotePort;
      const peerName = `Peer-${remoteId.slice(-4)}`;
      
      peerSockets.set(remoteId, socket);
      
      useAppStore.getState().addDevice({ id: remoteId, name: peerName, ip: socket.remoteAddress, status: 'Connected' });
      // We automatically jump the host into the group chat logic by setting the ID temporarily if it's the first connection
      const currentConnected = useAppStore.getState().connectedDeviceId;
      if (!currentConnected) useAppStore.getState().setConnectedDevice(remoteId);

      socket.on('data', (data: any) => processIncomingData(data, remoteId));
      socket.on('error', (error: any) => console.log('Host socket error:', error));
      socket.on('close', () => {
        useAppStore.getState().removeDevice(remoteId);
        peerSockets.delete(remoteId);
      });
    });

    serverInstance.listen({ port: PORT, host: '0.0.0.0', reuseAddress: true }, () => {
      console.log('TCP RELAY Server listening on port', PORT);
      if (zeroconf && Platform.OS === 'ios') {
        try {
          const deviceName = useAppStore.getState().currentUser.name;
          zeroconf.publish('offlinenet', 'tcp', 'local.', deviceName, PORT);
        } catch (e) {}
      }
    });
    TcpService.activeSession = true;
  },

  connectToServer: (targetIp: string) => {
    if (Platform.OS === 'web') return;
    
    TcpService.isHost = false;
    incomingBuffer = '';
    useAppStore.getState().setRole('Client');
    if (hostClientSocket) hostClientSocket.destroy();

    const targetId = targetIp;
    useAppStore.getState().setDevices([{ id: targetId, name: `Host-${targetIp.slice(-4)}`, ip: targetIp, status: 'Connecting' }]);

    hostClientSocket = TcpSocket.createConnection({ port: PORT, host: targetIp }, () => {
      useAppStore.getState().updateDeviceStatus(targetId, 'Connected');
      useAppStore.getState().setConnectedDevice(targetId);
      
      // Handshake
      TcpService.sendPayload('text', 'Just joined the group chat!');
    });

    hostClientSocket.on('data', (data: any) => processIncomingData(data, targetId));
    hostClientSocket.on('error', (error: any) => useAppStore.getState().updateDeviceStatus(targetId, 'Available'));
    hostClientSocket.on('close', () => {
      useAppStore.getState().updateDeviceStatus(targetId, 'Available');
      useAppStore.getState().setConnectedDevice(null);
    });
    TcpService.activeSession = true;
  },

  disconnect: () => {
    if (hostClientSocket) { hostClientSocket.destroy(); hostClientSocket = null; }
    if (serverInstance) { 
      serverInstance.close(); 
      serverInstance = null; 
      for(const s of peerSockets.values()) s.destroy();
      peerSockets.clear();
      if (zeroconf) zeroconf.unpublishAll(); 
    }
    TcpService.activeSession = false;
    useAppStore.getState().setConnectedDevice(null);
    useAppStore.getState().setRole('None');
    incomingBuffer = '';
  },

  sendMessage: (text: string) => TcpService.sendPayload('text', text),

  sendPayload: (type: 'text' | 'image', content: string) => {
    const user = useAppStore.getState().currentUser;
    const payload = JSON.stringify({ 
      type, 
      content,
      senderId: user.id,
      senderName: user.name,
      senderAvatar: user.avatar,
      senderColor: user.color
    }) + PACKET_DELIMITER;

    if (TcpService.isHost) {
      // The host pushes the payload out to every connected peer in the Mesh simultaneously
      for (const socket of peerSockets.values()) {
        try { socket.write(payload); } catch(e){}
      }
    } else if (hostClientSocket) {
      // The client pushes the payload up to the Host (who will then route it to everyone else)
      try { hostClientSocket.write(payload); } catch(e){}
    }

    // Always render our own message on our local screen
    useAppStore.getState().addMessage({
      id: Date.now().toString() + Math.random(),
      text: content,
      senderId: user.id,
      senderName: user.name,
      senderAvatar: user.avatar,
      senderColor: user.color,
      timestamp: Date.now(),
      type: type
    });
  }
};
