import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width: SCREEN_W } = Dimensions.get('window');

export default function ImageLightboxModal({ visible, source, title, subtitle, onClose }) {
  const [zoom, setZoom] = useState(1);
  const scaleAnim = useRef(new Animated.Value(0.92)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setZoom(1);
      scaleAnim.setValue(0.92);
      fadeAnim.setValue(0);
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 7,
          tension: 65,
          useNativeDriver: true
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true
        })
      ]).start();
    }
  }, [visible, scaleAnim, fadeAnim]);

  const handleZoomStep = (nextZoom) => {
    setZoom(nextZoom);
    Animated.spring(scaleAnim, {
      toValue: nextZoom,
      friction: 7,
      useNativeDriver: true
    }).start();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
        <View style={styles.topBar}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={styles.title} numberOfLines={1}>
              {title || 'Product Preview'}
            </Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Ionicons name="close" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.centerWrap}
          maximumZoomScale={3}
          minimumZoomScale={1}
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          horizontal={zoom > 1}
        >
          <Animated.Image
            source={source}
            style={[
              styles.image,
              { transform: [{ scale: scaleAnim }] }
            ]}
            resizeMode="contain"
          />
        </ScrollView>

        <View style={styles.controlsBar}>
          {[1, 1.5, 2, 2.5].map((level) => {
            const active = zoom === level;
            return (
              <TouchableOpacity
                key={level}
                style={[styles.zoomChip, active && styles.zoomChipActive]}
                onPress={() => handleZoomStep(level)}
              >
                <Ionicons
                  name={level === 1 ? 'contract-outline' : 'search-outline'}
                  size={14}
                  color={active ? '#0B2240' : '#E2E8F0'}
                />
                <Text style={[styles.zoomText, active && styles.zoomTextActive]}>
                  {level}x
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.94)',
    justifyContent: 'space-between',
    paddingVertical: 42
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18
  },
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700'
  },
  subtitle: {
    color: '#67E8F9',
    fontSize: 12,
    marginTop: 2
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  centerWrap: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16
  },
  image: {
    width: SCREEN_W - 32,
    height: SCREEN_W - 32,
    borderRadius: 16
  },
  controlsBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 18
  },
  zoomChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)'
  },
  zoomChipActive: {
    backgroundColor: '#67E8F9',
    borderColor: '#67E8F9'
  },
  zoomText: {
    color: '#E2E8F0',
    fontSize: 12.5,
    fontWeight: '700'
  },
  zoomTextActive: {
    color: '#0B2240'
  }
});
