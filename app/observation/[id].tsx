import { getObservations } from '@/services/storage';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ObservationDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [observation, setObservation] = useState<any>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);

  useEffect(() => {
    loadData();
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [id]);

  const loadData = async () => {
    const data = await getObservations();
    const found = data.find((obs: any) => obs.id.toString() === id);
    if (found) {
      setObservation(found);
    } else {
      Alert.alert('Error', 'Observation not found');
      router.back();
    }
  };

  const playAudio = async () => {
    if (!observation?.audio_path) return;
    try {
      const { sound } = await Audio.Sound.createAsync({ uri: observation.audio_path });
      setSound(sound);
      await sound.playAsync();
    } catch (err) {
      Alert.alert('Error', 'Could not play audio');
    }
  };

  if (!observation) return <View style={styles.container} />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Text style={styles.backBtnText}>← Back</Text>
      </TouchableOpacity>

      {observation.foto_path ? (
        <Image source={{ uri: observation.foto_path }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Ionicons name="image-outline" size={80} color="#a0a0b0" />
        </View>
      )}

      <Text style={styles.title}>{observation.titulo}</Text>
      <Text style={styles.date}>{new Date(observation.fecha_hora).toLocaleString()}</Text>

      <View style={styles.section}>
        <Text style={styles.label}>Category</Text>
        <Text style={styles.value}>{observation.categoria}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Sky Conditions</Text>
        <Text style={styles.value}>{observation.condiciones_cielo}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Location</Text>
        <Text style={styles.value}>
          {observation.ubicacion_texto || (observation.lat ? `Lat: ${observation.lat}, Lng: ${observation.lng}` : 'No location')}
        </Text>
      </View>

      {observation.duracion_seg > 0 && (
        <View style={styles.section}>
          <Text style={styles.label}>Duration</Text>
          <Text style={styles.value}>{observation.duracion_seg} seconds</Text>
        </View>
      )}

      {observation.descripcion ? (
        <View style={styles.section}>
          <Text style={styles.label}>Description</Text>
          <Text style={styles.value}>{observation.descripcion}</Text>
        </View>
      ) : null}

      {observation.audio_path && (
        <TouchableOpacity style={styles.audioBtn} onPress={playAudio}>
          <Ionicons name="play-circle-outline" size={20} color="#fff" />
          <Text style={styles.audioBtnText}>Play Audio Log</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  content: { padding: 20, paddingTop: 50, paddingBottom: 50 },
  backBtn: { marginBottom: 20 },
  backBtnText: { color: '#0a7ea4', fontSize: 18 },
  image: { width: '100%', height: 250, borderRadius: 15, marginBottom: 20 },
  placeholder: { backgroundColor: '#1a1a24', justifyContent: 'center', alignItems: 'center' },
  placeholderText: { fontSize: 80 },
  title: { fontSize: 28, color: '#ffffff', fontWeight: 'bold', marginBottom: 5 },
  date: { fontSize: 16, color: '#a0a0b0', marginBottom: 20 },
  section: { backgroundColor: '#1a1a24', padding: 15, borderRadius: 10, marginBottom: 15 },
  label: { fontSize: 14, color: '#888', marginBottom: 5 },
  value: { fontSize: 16, color: '#fff' },
  audioBtn: { flexDirection: 'row', backgroundColor: '#2a2a35', padding: 18, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  audioBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginLeft: 8 },
});
