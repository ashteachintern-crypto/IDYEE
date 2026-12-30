import React, { useRef, useState } from 'react';
import {
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Location from 'expo-location';
import { colors } from '../theme';
import { useApp } from '../context/AppContext';
import { Icon } from './Icon';
import { Button, Pill } from './UI';
import { InteractiveMapView } from './InteractiveMapView';
import { DEFAULT_MAP_COORDS, type MapCoords } from './mapHtml';

interface LocationMapPickerProps {
  value: MapCoords | null;
  onChange: (coords: MapCoords) => void;
  address?: string;
  onAddressDetected?: (address: string) => void;
  onToast?: (message: string) => void;
}

export function LocationMapPicker({
  value,
  onChange,
  address,
  onAddressDetected,
  onToast,
}: LocationMapPickerProps) {
  const { t } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [detectedAddress, setDetectedAddress] = useState<string | null>(null);
  const [focusTarget, setFocusTarget] = useState<{ coords: MapCoords; nonce: number; zoom?: number } | null>(null);
  const [modalFocusTarget, setModalFocusTarget] = useState<{ coords: MapCoords; nonce: number; zoom?: number } | null>(null);
  const nonceRef = useRef(0);

  const notify = (msg: string) => onToast?.(msg);

  const focusBoth = (coords: MapCoords, zoom = 16) => {
    nonceRef.current += 1;
    const target = { coords, nonce: nonceRef.current, zoom };
    setFocusTarget(target);
    setModalFocusTarget(target);
  };

  const reverseGeocode = async (coords: MapCoords) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
          String(coords.latitude),
        )}&lon=${encodeURIComponent(String(coords.longitude))}`,
        { headers: { Accept: 'application/json' } },
      );
      if (!res.ok) return;
      const json = (await res.json()) as { display_name?: string };
      if (json.display_name) {
        setDetectedAddress(json.display_name);
        if (!address?.trim() && onAddressDetected) {
          onAddressDetected(json.display_name);
        }
      }
    } catch {
      // ignore reverse-geocode network failure silently
    }
  };

  const handleMapChange = (coords: MapCoords) => {
    onChange(coords);
    void reverseGeocode(coords);
  };

  const handleSearch = async () => {
    const query = (searchQuery.trim() || address?.trim() || '');
    if (!query) {
      notify(t('Type an address, city, or landmark to search'));
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`,
        { headers: { Accept: 'application/json' } },
      );
      if (!res.ok) throw new Error('Search service unavailable');
      const results = (await res.json()) as Array<{ lat: string; lon: string; display_name?: string }>;
      if (!results.length) {
        notify(t('Location not found — try a broader address or drag the pin'));
        return;
      }
      const next: MapCoords = {
        latitude: Number(results[0].lat),
        longitude: Number(results[0].lon),
      };
      onChange(next);
      focusBoth(next, 16);
      if (results[0].display_name) {
        setDetectedAddress(results[0].display_name);
      }
      notify(t('Pin moved to searched location'));
    } catch {
      notify(t('Unable to search address right now'));
    } finally {
      setSearching(false);
    }
  };

  const handleUseGps = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        notify(t('Location permission denied — tap the map directly to place your pin'));
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      const next: MapCoords = {
        latitude: Number(pos.coords.latitude.toFixed(6)),
        longitude: Number(pos.coords.longitude.toFixed(6)),
      };
      onChange(next);
      focusBoth(next, 16);
      void reverseGeocode(next);
      notify(t('GPS location pinned'));
    } catch {
      const fallback = DEFAULT_MAP_COORDS;
      onChange(fallback);
      focusBoth(fallback, 15);
      notify(t('GPS unavailable — centered on default map pin (drag to adjust)'));
    } finally {
      setLocating(false);
    }
  };

  const handleOpenExternalMaps = async () => {
    const target = value ?? DEFAULT_MAP_COORDS;
    const url = `https://www.google.com/maps/search/?api=1&query=${target.latitude},${target.longitude}`;
    try {
      await Linking.openURL(url);
    } catch {
      notify(t('Unable to open external map app'));
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Icon name="pin" size={16} color={colors.purple} />
          <Text style={styles.label}>{t('Pin on Map')}</Text>
        </View>
        <Pill
          label={value ? `${value.latitude.toFixed(4)}, ${value.longitude.toFixed(4)}` : t('Tap map to pin')}
          tone={value ? 'green' : 'purple'}
        />
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchInputWrap}>
          <Icon name="search" size={15} color={colors.subtle} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={address?.trim() ? t('Search or tap Find for Full Address') : t('Search street or city...')}
            placeholderTextColor={colors.subtle}
            returnKeyType="search"
            onSubmitEditing={() => void handleSearch()}
            style={styles.searchInput}
          />
        </View>
        <Button title={t('Find')} small loading={searching} onPress={() => void handleSearch()} />
      </View>

      <View style={styles.mapFrame}>
        <InteractiveMapView value={value} focusTarget={focusTarget} height={240} onChange={handleMapChange} />
      </View>

      <View style={styles.toolbar}>
        <Button
          title={t('Use My GPS')}
          icon="pin"
          variant="secondary"
          small
          loading={locating}
          onPress={() => void handleUseGps()}
        />
        <Button
          title={t('Expand Map')}
          icon="search"
          variant="ghost"
          small
          onPress={() => {
            if (value) {
              nonceRef.current += 1;
              setModalFocusTarget({ coords: value, nonce: nonceRef.current, zoom: 16 });
            }
            setExpanded(true);
          }}
        />
        <Button
          title={t('Open Maps')}
          icon="arrow"
          variant="ghost"
          small
          onPress={() => void handleOpenExternalMaps()}
        />
      </View>

      {detectedAddress && onAddressDetected && detectedAddress !== address ? (
        <Pressable
          onPress={() => {
            onAddressDetected(detectedAddress);
            setDetectedAddress(null);
            notify(t('Full Address updated from map pin'));
          }}
          style={styles.detectedBar}
        >
          <Icon name="pin" size={14} color={colors.purple} />
          <Text style={styles.detectedText} numberOfLines={2}>
            {t('Use detected address')}: <Text style={styles.detectedBold}>{detectedAddress}</Text>
          </Text>
        </Pressable>
      ) : (
        <Text style={styles.helperText}>
          {t('Tap anywhere on the map or drag the purple pin to mark your exact gate.')}
        </Text>
      )}

      {/* Fullscreen / Expanded Pin Picker Modal */}
      <Modal visible={expanded} animationType="slide" onRequestClose={() => setExpanded(false)}>
        <View style={styles.modalRoot}>
          <View style={styles.modalHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.modalTitle}>{t('Adjust Map Pin')}</Text>
              <Text style={styles.modalSub}>
                {value
                  ? `${t('Selected')}: ${value.latitude.toFixed(6)}, ${value.longitude.toFixed(6)}`
                  : t('Tap anywhere to drop your pin')}
              </Text>
            </View>
            <Button title={t('Done')} variant="green" small icon="check" onPress={() => setExpanded(false)} />
          </View>
          <View style={styles.modalSearchWrap}>
            <View style={styles.searchInputWrap}>
              <Icon name="search" size={15} color={colors.subtle} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder={t('Search address or landmark...')}
                placeholderTextColor={colors.subtle}
                returnKeyType="search"
                onSubmitEditing={() => void handleSearch()}
                style={styles.searchInput}
              />
            </View>
            <Button title={t('Find')} small loading={searching} onPress={() => void handleSearch()} />
            <Button title={t('GPS')} small variant="secondary" loading={locating} onPress={() => void handleUseGps()} />
          </View>
          <View style={{ flex: 1, padding: 12 }}>
            <InteractiveMapView value={value} focusTarget={modalFocusTarget} height={560} onChange={handleMapChange} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#615d79',
  },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  searchInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: '#f5f9fe',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 9,
    fontSize: 13.5,
    color: colors.ink,
  },
  mapFrame: {
    borderWidth: 1,
    borderColor: colors.lavenderBorder,
    borderRadius: 15,
    overflow: 'hidden',
    backgroundColor: '#eef1f9',
  },
  toolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  helperText: {
    fontSize: 11.5,
    color: colors.muted,
    lineHeight: 16,
  },
  detectedBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.lavenderSoft,
    borderWidth: 1,
    borderColor: colors.lavenderBorder,
    borderRadius: 11,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  detectedText: {
    flex: 1,
    fontSize: 11.5,
    color: colors.navy,
    lineHeight: 16,
  },
  detectedBold: {
    fontWeight: '700',
    color: colors.purpleMid,
  },
  modalRoot: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.navy,
  },
  modalSub: {
    fontSize: 11.5,
    color: colors.muted,
    marginTop: 2,
  },
  modalSearchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingTop: 12,
  },
});
