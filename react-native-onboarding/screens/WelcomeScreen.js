import React from 'react';
import {
  Image,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import PrimaryButton from '../components/PrimaryButton';

export default function WelcomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />
      <View style={styles.container}>
        <View style={styles.imageSection}>
          <Image
            source={require('../assets/welcome-turf.png')}
            resizeMode="cover"
            style={styles.heroImage}
          />
        </View>

        <View style={styles.content}>
          <View style={styles.brandRow}>
            <Image
              source={require('../assets/logo.png')}
              resizeMode="cover"
              style={styles.logo}
            />
            <Text style={styles.brandText}>Arena</Text>
          </View>

          <Text style={styles.title}>Premium Turf Experience at Pamban</Text>

          <PrimaryButton
            label="Get Started"
            onPress={() => navigation.replace('Home')}
            style={styles.button}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
  },
  imageSection: {
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 28,
  },
  heroImage: {
    width: '85%',
    aspectRatio: 1,
    borderRadius: 20,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 8,
  },
  content: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  logo: {
    width: 60,
    height: 60,
    borderRadius: 14,
    marginRight: 12,
  },
  brandText: {
    color: '#374151',
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  title: {
    color: '#1f2937',
    fontSize: 30,
    fontWeight: '700',
    lineHeight: 38,
    textAlign: 'center',
    marginBottom: 24,
  },
  button: {
    marginTop: 'auto',
    width: '100%',
  },
});
