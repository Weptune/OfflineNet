import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Image, Modal } from 'react-native';
import { ArrowLeft, Send, CheckCircle2, UserCircle2, Image as ImageIcon, X } from 'lucide-react-native';
import { useAppStore, Message } from '../store/useAppStore';
import { TcpService } from '../services/TcpService';
import * as ImagePicker from 'expo-image-picker';

const ChatScreen = ({ navigation }: any) => {
  const { messages, currentUser, connectedDeviceId, devices, clearMessages } = useAppStore();
  const [inputText, setInputText] = useState('');
  const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);
  const flatListRef = useRef<FlatList>(null);
  
  const connectedDevice = devices.find(d => d.id === connectedDeviceId);

  const handleSend = () => {
    if (inputText.trim()) {
      TcpService.sendMessage(inputText.trim());
      setInputText('');
    }
  };

  const handleImagePick = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) return alert("Permission to access gallery is required!");

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.3,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      const base64URI = `data:image/jpeg;base64,${result.assets[0].base64}`;
      TcpService.sendPayload('image', base64URI);
    }
  };

  const handleDisconnect = () => {
    TcpService.disconnect();
    navigation.popToTop();
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isMe = item.senderId === currentUser.id;
    const isSystem = item.senderId === 'system';

    if (isSystem) {
      return (
        <View style={styles.systemMessageContainer}>
          <Text style={styles.systemMessageText}>{item.text}</Text>
        </View>
      );
    }

    const isImage = item.type === 'image';

    return (
      <View style={[styles.messageWrapper, isMe ? styles.messageWrapperRight : styles.messageWrapperLeft]}>
        {!isMe && (
          item.senderAvatar ? (
             <Image source={{ uri: item.senderAvatar }} style={[styles.avatar, {width: 28, height: 28, borderRadius: 14}]} />
          ) : (
             <UserCircle2 color={item.senderColor || '#71717a'} size={28} style={styles.avatar} />
          )
        )}
        <View style={[
          styles.messageBubble, 
          isMe ? styles.messageBubbleMe : styles.messageBubbleOther,
          isImage && { padding: 4, backgroundColor: isMe ? (currentUser.color || '#6366f1') : '#3f3f46' },
          !isImage && isMe && { backgroundColor: currentUser.color || '#6366f1' }
        ]}>
          {!isMe && (
            <Text style={{ color: item.senderColor || '#a1a1aa', fontSize: 12, marginBottom: 4, fontWeight: '700' }}>
              {item.senderName || 'Peer'}
            </Text>
          )}
          {isImage ? (
            <TouchableOpacity activeOpacity={0.8} onPress={() => setFullScreenImage(item.text)}>
              <Image source={{ uri: item.text }} style={styles.attachedImage} resizeMode="cover" />
            </TouchableOpacity>
          ) : (
            <Text style={[styles.messageText, isMe ? styles.messageTextMe : styles.messageTextOther]}>
              {item.text}
            </Text>
          )}
          <View style={[styles.messageFooter, isImage && styles.imageFooter]}>
            <Text style={[styles.timestamp, isMe ? styles.timestampMe : styles.timestampOther]}>
              {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
            {isMe && <CheckCircle2 color="#a5b4fc" size={12} style={{ marginLeft: 4 }} />}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Full Screen Image Modal */}
      <Modal visible={!!fullScreenImage} transparent={true} animationType="fade">
        <View style={styles.modalContainer}>
          <TouchableOpacity style={styles.modalCloseButton} onPress={() => setFullScreenImage(null)}>
            <X color="#fff" size={32} />
          </TouchableOpacity>
          {fullScreenImage && (
            <Image source={{ uri: fullScreenImage }} style={styles.fullScreenImage} resizeMode="contain" />
          )}
        </View>
      </Modal>

      <View style={styles.header}>
        <TouchableOpacity onPress={handleDisconnect} style={styles.backButton}>
          <ArrowLeft color="#fff" size={24} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>{connectedDevice?.name || 'Mesh Room'}</Text>
          <Text style={styles.headerStatus}>Connected via Peer-to-Peer</Text>
        </View>
        <TouchableOpacity onPress={clearMessages} style={styles.clearButton}>
          <Text style={styles.clearText}>Clear</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />

        <View style={styles.inputContainer}>
          <TouchableOpacity style={styles.attachButton} onPress={handleImagePick}>
            <ImageIcon color="#a1a1aa" size={24} />
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor="#71717a"
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={handleSend}
          />
          <TouchableOpacity 
            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]} 
            onPress={handleSend}
            disabled={!inputText.trim()}
          >
            <Send color={inputText.trim() ? '#fff' : '#52525b'} size={20} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09090b', },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#27272a', backgroundColor: '#18181b', },
  backButton: { padding: 8, marginRight: 8, },
  headerInfo: { flex: 1, },
  headerTitle: { fontSize: 16, fontWeight: '600', color: '#fff', },
  headerStatus: { fontSize: 12, color: '#22c55e', },
  clearButton: { padding: 8, backgroundColor: 'rgba(239,68,68,0.1)', borderRadius: 8 },
  clearText: { color: '#ef4444', fontWeight: 'bold', fontSize: 12 },
  keyboardContainer: { flex: 1, },
  messageList: { padding: 16, paddingBottom: 32, },
  systemMessageContainer: { alignItems: 'center', marginVertical: 16, },
  systemMessageText: { color: '#a1a1aa', fontSize: 12, backgroundColor: '#27272a', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, overflow: 'hidden', },
  messageWrapper: { flexDirection: 'row', marginVertical: 6, alignItems: 'flex-end', },
  messageWrapperLeft: { justifyContent: 'flex-start', },
  messageWrapperRight: { justifyContent: 'flex-end', },
  avatar: { marginRight: 8, marginBottom: 4, },
  messageBubble: { maxWidth: '78%', padding: 14, borderRadius: 20, },
  messageBubbleMe: { backgroundColor: '#6366f1', borderBottomRightRadius: 4, },
  messageBubbleOther: { backgroundColor: '#27272a', borderBottomLeftRadius: 4, },
  attachedImage: { width: 220, height: 220, borderRadius: 16, },
  messageText: { fontSize: 15, lineHeight: 22, },
  messageTextMe: { color: '#fff', },
  messageTextOther: { color: '#e4e4e7', },
  messageFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', marginTop: 6, },
  imageFooter: { position: 'absolute', bottom: 12, right: 12, backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  timestamp: { fontSize: 11, },
  timestampMe: { color: '#c7d2fe', },
  timestampOther: { color: '#a1a1aa', },
  inputContainer: { flexDirection: 'row', padding: 12, paddingHorizontal: 16, backgroundColor: '#18181b', borderTopWidth: 1, borderTopColor: '#27272a', alignItems: 'center', },
  attachButton: { padding: 8, marginRight: 8, },
  input: { flex: 1, backgroundColor: '#27272a', borderRadius: 24, paddingHorizontal: 16, paddingVertical: 12, color: '#fff', fontSize: 15, maxHeight: 120, },
  sendButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#6366f1', justifyContent: 'center', alignItems: 'center', marginLeft: 12, },
  sendButtonDisabled: { backgroundColor: '#27272a', },
  modalContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
  modalCloseButton: { position: 'absolute', top: 50, right: 24, zIndex: 10, padding: 12, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 24 },
  fullScreenImage: { width: '100%', height: '80%' }
});

export default ChatScreen;
