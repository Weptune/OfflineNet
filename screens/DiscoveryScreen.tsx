import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, ActivityIndicator, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { ArrowLeft, Radar, Link } from 'lucide-react-native';
import { useAppStore } from '../store/useAppStore';
import { NetworkSimulator } from '../services/NetworkSimulator';
import { TcpService } from '../services/TcpService';
import { MdnsScanner } from '../services/MdnsScanner';
import { DeviceListItem } from '../components/DeviceListItem';
import { Button } from '../components/Button';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing, withSequence, withDelay } from 'react-native-reanimated';

const PulseCircle = ({ delay = 0 }: { delay?: number }) => {
  const scale = useSharedValue(0.5);
  const opacity = useSharedValue(1);

  useEffect(() => {
    scale.value = withDelay(delay, withRepeat(withTiming(2, { duration: 2000, easing: Easing.out(Easing.ease) }), -1, false));
    opacity.value = withDelay(delay, withRepeat(withSequence(withTiming(0.8, { duration: 200 }), withTiming(0, { duration: 1800, easing: Easing.out(Easing.ease) })), -1, false));
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }], opacity: opacity.value }));
  return <Animated.View style={[styles.pulse, animatedStyle]} />;
};

const DiscoveryScreen = ({ navigation }: any) => {
  const { devices, mode, connectedDeviceId } = useAppStore();
  const [targetIp, setTargetIp] = useState('');

  useEffect(() => {
    if (mode === 'Bluetooth') {
      NetworkSimulator.startScanning();
    } else if (mode === 'WiFi') {
      MdnsScanner.start();
      return () => MdnsScanner.stop();
    }
  }, [mode]);

  useEffect(() => {
    if (connectedDeviceId) {
      setTimeout(() => { navigation.replace('Chat'); }, 500);
    }
  }, [connectedDeviceId, navigation]);

  const handleSimulatedConnect = (id: string) => {
    NetworkSimulator.connectToDevice(id);
  };
  
  const handleTcpConnect = (autoIp?: string) => {
    const finalIp = autoIp || targetIp.trim();
    if (finalIp) {
      TcpService.connectToServer(finalIp);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{flex: 1}}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <ArrowLeft color="#fff" size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Join Session ({mode})</Text>
          <View style={{ width: 40 }} />
        </View>

        {mode === 'Bluetooth' ? (
          <>
            <View style={styles.radarContainer}>
              <PulseCircle delay={0} />
              <PulseCircle delay={600} />
              <PulseCircle delay={1200} />
              <View style={styles.radarCenter}><Radar color="#818cf8" size={32} /></View>
              <Text style={styles.radarText}>{devices.length === 0 ? `Scanning via ${mode}...` : `Found ${devices.length} devices`}</Text>
            </View>

            <FlatList
              data={devices}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContainer}
              renderItem={({ item }) => (
                <DeviceListItem device={item} onConnect={handleSimulatedConnect} />
              )}
              ListEmptyComponent={() => (
                <View style={styles.emptyContainer}><ActivityIndicator color="#6366f1" size="small" /></View>
              )}
            />
          </>
        ) : (
          <ScrollView style={styles.wifiContainer}>
            <Text style={styles.sectionTitle}>Auto-Discovered Hosts</Text>
            {devices.length > 0 ? (
              <View style={{marginBottom: 24}}>
                 {devices.map((device: any) => (
                    <DeviceListItem key={device.id} device={device} onConnect={() => handleTcpConnect(device.ip)} />
                 ))}
                 {devices[0].status === 'Connecting' && (
                   <Text style={{color: '#f59e0b', marginTop: 8, textAlign: 'center'}}>Connecting...</Text>
                 )}
              </View>
            ) : (
              <View style={styles.scanningBox}>
                <ActivityIndicator color="#818cf8" size="small" style={{marginBottom: 8}} />
                <Text style={styles.radarText}>Scanning network for OfflineNet hosts...</Text>
              </View>
            )}

            <Text style={styles.sectionTitle}>Manual Connection</Text>
            <View style={styles.inputCard}>
               <TextInput 
                 style={styles.ipInput}
                 placeholder="e.g. 192.168.1.15"
                 placeholderTextColor="#71717a"
                 value={targetIp}
                 onChangeText={setTargetIp}
                 keyboardType="numbers-and-punctuation"
                 autoCapitalize="none"
                 autoCorrect={false}
               />
               <Button 
                title="Connect via IP" 
                variant="outline"
                onPress={() => handleTcpConnect()} 
                style={{marginTop: 16}}
               />
            </View>

            <View style={styles.infoBox}>
              <Text style={styles.infoText}>The host can find their local IP Address in the Session Dashboard after selecting "Host Session".</Text>
            </View>
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09090b', },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#fff', },
  backButton: { padding: 8, },
  radarContainer: { height: 250, justifyContent: 'center', alignItems: 'center', marginBottom: 20, },
  pulse: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: '#6366f1', opacity: 0, },
  radarCenter: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#1e1b4b', borderWidth: 2, borderColor: '#818cf8', justifyContent: 'center', alignItems: 'center', zIndex: 10, },
  radarText: { color: '#a1a1aa', fontSize: 14, },
  listContainer: { paddingHorizontal: 20, },
  emptyContainer: { paddingVertical: 40, justifyContent: 'center', alignItems: 'center', },
  wifiContainer: { flex: 1, paddingHorizontal: 24, paddingVertical: 12 },
  sectionTitle: { color: '#fff', fontSize: 15, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12, marginTop: 12 },
  scanningBox: { alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: '#18181b', borderRadius: 24, borderWidth: 1, borderColor: '#27272a', marginBottom: 24 },
  inputCard: { backgroundColor: '#18181b', padding: 24, borderRadius: 24, borderWidth: 1, borderColor: '#27272a', },
  ipInput: { backgroundColor: '#27272a', borderRadius: 16, padding: 16, color: '#fff', fontSize: 18, textAlign: 'center', letterSpacing: 2, },
  infoBox: { marginTop: 24, padding: 16, backgroundColor: '#1e1b4b', borderRadius: 12, borderWidth: 1, borderColor: '#3730a3', },
  infoText: { color: '#a5b4fc', fontSize: 14, textAlign: 'center', lineHeight: 20, }
});

export default DiscoveryScreen;
