import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { Wifi, Bluetooth, Users, Activity, UserCircle2 } from 'lucide-react-native';
import { useAppStore, NetworkMode } from '../store/useAppStore';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { TcpService } from '../services/TcpService';

const HomeScreen = ({ navigation }: any) => {
  const { mode, setMode, currentUser } = useAppStore();

  const handleModeToggle = (newMode: NetworkMode) => {
    setMode(newMode);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        <View style={styles.header}>
          <Activity color="#818cf8" size={32} />
          <Text style={styles.title}>OfflineNet</Text>
        </View>

        <TouchableOpacity 
           style={{position: 'absolute', top: 20, right: 24, zIndex: 10, padding: 8}}
           onPress={() => navigation.navigate('Profile')}
        >
           <UserCircle2 color="#a1a1aa" size={28} />
        </TouchableOpacity>

        <Card style={styles.statusCard}>
          <Text style={styles.cardTitle}>Current Device</Text>
          <Text style={styles.deviceInfo}>{currentUser.name}</Text>
          <Text style={styles.ipText}>IP: {currentUser.ip}</Text>
          
          <View style={styles.modeToggle}>
            <TouchableOpacity 
              style={[styles.modeTab, mode === 'WiFi' && styles.modeTabActive]} 
              onPress={() => handleModeToggle('WiFi')}
              activeOpacity={0.7}
            >
              <Wifi color={mode === 'WiFi' ? '#fff' : '#71717a'} size={20} />
              <Text style={[styles.modeText, mode === 'WiFi' && styles.modeTextActive]}>WiFi</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.modeTab, mode === 'Bluetooth' && styles.modeTabActive]} 
              onPress={() => handleModeToggle('Bluetooth')}
              activeOpacity={0.7}
            >
              <Bluetooth color={mode === 'Bluetooth' ? '#fff' : '#71717a'} size={20} />
              <Text style={[styles.modeText, mode === 'Bluetooth' && styles.modeTextActive]}>Bluetooth</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.modeHint}>
            {mode === 'WiFi' ? 'Local network discovery enabled.' : 'Simulated Bluetooth mode enabled.'}
          </Text>
        </Card>

        <View style={styles.actionContainer}>
          <Button 
            title="Host Session" 
            icon={<Users color="#fff" size={24} />} 
            onPress={() => {
              TcpService.startServer(currentUser.ip);
              navigation.navigate('Dashboard');
            }}
            style={styles.actionButton}
          />
          <Button 
            title="Join Session" 
            variant="outline"
            onPress={() => navigation.navigate('Discovery')}
            style={styles.actionButton}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090b',
  },
  inner: {
    flex: 1,
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fafafa',
    marginLeft: 12,
  },
  statusCard: {
    marginBottom: 40,
  },
  cardTitle: {
    fontSize: 14,
    color: '#a1a1aa',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  deviceInfo: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  ipText: {
    fontSize: 16,
    color: '#71717a',
    marginBottom: 24,
  },
  modeToggle: {
    flexDirection: 'row',
    backgroundColor: '#09090b',
    borderRadius: 12,
    padding: 4,
    marginBottom: 12,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  modeTabActive: {
    backgroundColor: '#27272a',
  },
  modeText: {
    color: '#71717a',
    marginLeft: 8,
    fontWeight: '600',
  },
  modeTextActive: {
    color: '#fff',
  },
  modeHint: {
    fontSize: 13,
    color: '#52525b',
    textAlign: 'center',
  },
  actionContainer: {
    gap: 16,
    flex: 1,
    justifyContent: 'center',
  },
  actionButton: {
    height: 64,
  }
});

export default HomeScreen;
