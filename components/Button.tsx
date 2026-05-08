import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle, ActivityIndicator } from 'react-native';

interface ButtonProps {
  title: string;
  onPress: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
  variant?: 'primary' | 'secondary' | 'outline';
  icon?: React.ReactNode;
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ title, onPress, style, textStyle, variant = 'primary', icon, loading }) => {
  const isPrimary = variant === 'primary';
  const isOutline = variant === 'outline';

  return (
    <TouchableOpacity 
      style={[
        styles.button, 
        isPrimary && styles.primary, 
        isOutline && styles.outline,
        style
      ]} 
      onPress={onPress}
      activeOpacity={0.8}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator color={isOutline ? '#6366f1' : '#fff'} />
      ) : (
        <>
          {icon}
          <Text style={[
            styles.text, 
            isOutline && styles.textOutline, 
            textStyle,
            icon ? { marginLeft: 8 } : {}
          ]}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    backgroundColor: '#27272a',
  },
  primary: {
    backgroundColor: '#6366f1',
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#6366f1',
  },
  text: {
    color: '#fafafa',
    fontSize: 16,
    fontWeight: '600',
  },
  textOutline: {
    color: '#818cf8',
  }
});
