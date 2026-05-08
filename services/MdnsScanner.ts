import { Platform } from 'react-native';
import { useAppStore } from '../store/useAppStore';

let zeroconf: any = null;
if (Platform.OS !== 'web') {
  const Zeroconf = require('react-native-zeroconf').default;
  // Initialize singleton
  zeroconf = new Zeroconf();
}

export const MdnsScanner = {
  start: () => {
    if (!zeroconf) return;
    
    // Clear any previous devices
    useAppStore.getState().setDevices([]);
    
    zeroconf.on('resolved', (service: any) => {
      console.log('Zeroconf resolved:', service);
      const ip = service.addresses?.[0];
      const name = service.name || 'Discovered Device';
      
      if (ip) {
        const { devices } = useAppStore.getState();
        // Prevent duplicate entries
        if (!devices.find((d: any) => d.ip === ip)) {
          useAppStore.getState().setDevices([
            ...devices,
            {
              id: ip,
              name: name,
              ip: ip,
              status: 'Available'
            }
          ]);
        }
      }
    });

    zeroconf.on('error', (err: any) => console.log('mDNS Error:', err));
    
    zeroconf.scan('offlinenet', 'tcp', 'local.');
    console.log('Started mDNS Scan for _offlinenet._tcp');
  },

  stop: () => {
    if (!zeroconf) return;
    zeroconf.stop();
    zeroconf.removeDeviceListeners();
    console.log('Stopped mDNS Scan');
  }
};
