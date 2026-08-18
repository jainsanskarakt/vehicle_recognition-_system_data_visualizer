import { forwardRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type ViewProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { colors } from '@/theme';

interface ScreenProps extends ViewProps {
  scroll?: boolean;
  keyboardAvoiding?: boolean;
  statusBarStyle?: 'light' | 'dark' | 'auto';
}

export const Screen = forwardRef<View, ScreenProps>(function Screen(
  { scroll, keyboardAvoiding = true, statusBarStyle = 'light', style, children, ...rest },
  ref,
) {
  const insets = useSafeAreaInsets();

  const container = (
    <View ref={ref} style={[styles.root, { paddingTop: insets.top }, style]} {...rest}>
      {children}
    </View>
  );

  const scrollContainer = (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top, paddingBottom: insets.bottom + 16 },
        ]}
      >
        {children}
      </ScrollView>
    </View>
  );

  const body = scroll ? scrollContainer : container;

  if (!keyboardAvoiding) {
    return (
      <>
        <StatusBar style={statusBarStyle} />
        {body}
      </>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style={statusBarStyle} />
      {body}
    </KeyboardAvoidingView>
  );
});

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
  },
});