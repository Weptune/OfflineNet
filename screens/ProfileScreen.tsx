import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, TextInput, Image, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { ArrowLeft, Camera, Check } from 'lucide-react-native';
import { useAppStore } from '../store/useAppStore';
import * as ImagePicker from 'expo-image-picker';
import { Button } from '../components/Button';

const COLORS = ['#6366f1', '#ec4899', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6'];

const ProfileScreen = ({ navigation }: any) => {
  const { currentUser, setCurrentUser } = useAppStore();
  
  const [name, setName] = useState(currentUser.name);
  const [avatar, setAvatar] = useState(currentUser.avatar);
  const [color, setColor] = useState(currentUser.color || '#6366f1');

  const handlePickAvatar = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return alert("Permission needed to select avatar!");

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.1, // Compressing hard for instant transfer efficiency
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setAvatar(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const handleSave = () => {
    setCurrentUser({
      ...currentUser,
      name: name.trim() || 'Anonymous Device',
      avatar,
      color
    });
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft color="#fff" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Customize Profile</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{flex: 1}}>
        <ScrollView contentContainerStyle={styles.content}>
          
          <View style={styles.avatarSection}>
            <TouchableOpacity style={styles.avatarContainer} onPress={handlePickAvatar}>
              {avatar ? (
                <Image source={{ uri: avatar }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Camera color="#a1a1aa" size={32} />
                </View>
              )}
              <View style={styles.editBadge}>
                <Camera color="#fff" size={14} />
              </View>
            </TouchableOpacity>
            <Text style={styles.avatarHint}>Tap to change avatar</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Display Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="e.g. John Doe"
              placeholderTextColor="#71717a"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Chat Bubble Accent Color</Text>
            <View style={styles.colorRow}>
              {COLORS.map((c) => (
                <TouchableOpacity 
                  key={c} 
                  style={[styles.colorCircle, { backgroundColor: c }, color === c && styles.colorCircleSelected]}
                  onPress={() => setColor(c)}
                >
                  {color === c && <Check color="#fff" size={16} />}
                </TouchableOpacity>
              ))}
            </View>
          </View>

        </ScrollView>
        <View style={styles.footer}>
          <Button title="Save Profile" onPress={handleSave} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09090b', },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#27272a', backgroundColor: '#18181b', },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#fff', },
  backButton: { padding: 8, },
  content: { padding: 24, paddingBottom: 60 },
  avatarSection: { alignItems: 'center', marginVertical: 32 },
  avatarContainer: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#27272a', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#3f3f46' },
  avatarImage: { width: 116, height: 116, borderRadius: 58 },
  avatarPlaceholder: { justifyContent: 'center', alignItems: 'center' },
  editBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#6366f1', width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#09090b' },
  avatarHint: { color: '#a1a1aa', fontSize: 14, marginTop: 16 },
  inputGroup: { marginBottom: 32 },
  label: { color: '#e4e4e7', fontSize: 14, fontWeight: '600', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 },
  input: { backgroundColor: '#18181b', borderWidth: 1, borderColor: '#27272a', borderRadius: 16, color: '#fff', fontSize: 18, paddingHorizontal: 20, paddingVertical: 16 },
  colorRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  colorCircle: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  colorCircleSelected: { borderWidth: 3, borderColor: '#fff' },
  footer: { padding: 24, borderTopWidth: 1, borderTopColor: '#27272a', backgroundColor: '#18181b' }
});

export default ProfileScreen;
