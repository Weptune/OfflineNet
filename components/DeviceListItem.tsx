import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Smartphone, Laptop, CheckCircle2 } from 'lucide-react-native';
import { Device } from '../store/useAppStore';

interface Props {
  device: Device;
  onConnect: (id: string) => void;
}

export const DeviceListItem: React.FC<Props> = ({ device, onConnect }) => {
  const isAvailable = device.status === 'Available';
  const isConnected = device.status === 'Connected';
  const isConnecting = device.status === 'Connecting';

  return (
    <TouchableOpacity 
      style={styles.container} 
      disabled={!isAvailable}
      onPress={() => onConnect(device.id)}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        {device.name.toLowerCase().includes('macbook') ? <Laptop color="#a1a1aa" size={24} /> : <Smartphone color="#a1a1aa" size={24} />}
      </View>
      
      <View style={styles.infoContainer}>
        <Text style={styles.name}>{device.name}</Text>
        <Text style={styles.ip}>{device.ip}</Text>
      </View>

      <View style={styles.statusContainer}>
        {isConnected ? (
          <CheckCircle2 color="#22c55e" size={20} />
        ) : (
          <Text style={[styles.statusText, isConnecting && styles.connectingText]}>
            {device.status}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#18181b',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#27272a'
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#27272a',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  infoContainer: {
    flex: 1,
  },
  name: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  ip: {
    color: '#71717a',
    fontSize: 13,
  },
  statusContainer: {
    minWidth: 80,
    alignItems: 'flex-end',
  },
  statusText: {
    color: '#6366f1',
    fontSize: 14,
    fontWeight: '500',
  },
  connectingText: {
    color: '#f59e0b',
  }
});
