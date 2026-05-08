import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { ArrowLeft, Server, Activity, ShieldCheck } from 'lucide-react-native';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/Card';

const DashboardScreen = ({ navigation }: any) => {
  const { mode, currentUser, devices, connectedDeviceId } = useAppStore();
  
  const connectedDevice = devices.find(d => d.id === connectedDeviceId);
  const activePeersCount = connectedDevice ? 1 : 0;
  
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft color="#fff" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Network Dashboard</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card style={styles.card}>
          <View style={styles.cardHeader}>
            <Server color="#818cf8" size={24} />
            <Text style={styles.cardTitle}>Host Information</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Device Name</Text>
            <Text style={styles.value}>{currentUser.name}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Identifier (IP)</Text>
            <Text style={styles.value}>{currentUser.ip}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Role</Text>
            <Text style={styles.valueHighlight}>Host / Server</Text>
          </View>
        </Card>

        <Card style={styles.card}>
          <View style={styles.cardHeader}>
            <Activity color="#22c55e" size={24} />
            <Text style={styles.cardTitle}>Session Status</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Network Mode</Text>
            <Text style={styles.value}>{mode} P2P</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Active Peers</Text>
            <Text style={styles.value}>{devices.filter(d => d.status === 'Connected').length}</Text>
          </View>
          {devices.filter(d => d.status === 'Connected').map((peer) => (
            <View key={peer.id} style={styles.peerBox}>
              <Text style={styles.peerName}>{peer.name}</Text>
              <Text style={styles.peerIp}>{peer.ip}</Text>
            </View>
          ))}
          {devices.filter(d => d.status === 'Connected').length > 0 && (
             <TouchableOpacity 
               style={{marginTop: 16, backgroundColor: '#6366f1', padding: 14, borderRadius: 12, alignItems: 'center'}}
               onPress={() => navigation.navigate('Chat')}
             >
                <Text style={{color: '#fff', fontWeight: '600', fontSize: 16}}>Enter Group Chat</Text>
             </TouchableOpacity>
          )}
        </Card>

        <Card style={styles.card}>
          <View style={styles.cardHeader}>
            <ShieldCheck color="#f59e0b" size={24} />
            <Text style={styles.cardTitle}>Security & Diagnostic</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Encryption</Text>
            <Text style={styles.value}>Simulated AES-256</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Latency</Text>
            <Text style={styles.value}>{connectedDevice ? '12ms' : '--'}</Text>
          </View>
        </Card>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090b',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#27272a',
    backgroundColor: '#18181b',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  backButton: {
    padding: 8,
  },
  scrollContent: {
    padding: 16,
  },
  card: {
    marginBottom: 16,
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#27272a',
    paddingBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fafafa',
    marginLeft: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  label: {
    color: '#a1a1aa',
    fontSize: 15,
  },
  value: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
  },
  valueHighlight: {
    color: '#818cf8',
    fontSize: 15,
    fontWeight: '600',
  },
  peerBox: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#27272a',
    borderRadius: 8,
  },
  peerName: {
    color: '#fff',
    fontWeight: '500',
    marginBottom: 4,
  },
  peerIp: {
    color: '#a1a1aa',
    fontSize: 13,
  }
});

export default DashboardScreen;
