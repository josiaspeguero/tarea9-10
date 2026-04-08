import { saveObservation } from '@/services/storage';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function AddObservationScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [locationText, setLocationText] = useState('');
  const [duration, setDuration] = useState('');
  const [category, setCategory] = useState('');
  const [skyConditions, setSkyConditions] = useState('');
  const [description, setDescription] = useState('');
  
  const [gps, setGps] = useState<{lat: number, lng: number} | null>(null);
  const [photoPath, setPhotoPath] = useState<string | null>(null);
  const [audioPath, setAudioPath] = useState<string | null>(null);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);

  const handleGetLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission to access location was denied');
      return;
    }
    let location = await Location.getCurrentPositionAsync({});
    setGps({ lat: location.coords.latitude, lng: location.coords.longitude });
    setLocationText(`Lat: ${location.coords.latitude.toFixed(4)}, Lng: ${location.coords.longitude.toFixed(4)}`);
  };

  const handlePickPhoto = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setPhotoPath(result.assets[0].uri);
    }
  };

  const startRecording = async () => {
    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);
    } catch (err) {
      console.error('Failed to start recording', err);
    }
  };

  const stopRecording = async () => {
    if (!recording) return;
    setRecording(null);
    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    setAudioPath(uri);
  };

  const handleSave = async () => {
    if (!title || !category || !skyConditions) {
      Alert.alert('Error', 'Title, category, and sky conditions are required.');
      return;
    }

    const obs = {
      titulo: title,
      fecha_hora: new Date().toISOString().slice(0, 19).replace('T', ' '),
      lat: gps?.lat || null,
      lng: gps?.lng || null,
      ubicacion_texto: locationText,
      duracion_seg: parseInt(duration) || 0,
      categoria: category,
      condiciones_cielo: skyConditions,
      descripcion: description,
      foto_path: photoPath,
      audio_path: audioPath
    };

    await saveObservation(obs);
    Alert.alert('Success', 'Observation saved!');
    router.replace('/(tabs)/');
    
    setTitle(''); setLocationText(''); setDuration(''); setCategory('');
    setSkyConditions(''); setDescription(''); setGps(null); setPhotoPath(null); setAudioPath(null);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>New Observation</Text>

      <TextInput style={styles.input} placeholder="Title *" placeholderTextColor="#888" value={title} onChangeText={setTitle} />
      
      <TextInput style={styles.input} placeholder="Category *" placeholderTextColor="#888" value={category} onChangeText={setCategory} />
      
      <TextInput style={styles.input} placeholder="Sky Conditions *" placeholderTextColor="#888" value={skyConditions} onChangeText={setSkyConditions} />
      
      <View style={styles.row}>
        <TextInput style={[styles.input, {flex: 1}]} placeholder="Location" placeholderTextColor="#888" value={locationText} onChangeText={setLocationText} />
        <TouchableOpacity style={styles.iconBtn} onPress={handleGetLocation}>
          <Ionicons name="location-outline" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <TextInput style={styles.input} placeholder="Duration (seconds)" placeholderTextColor="#888" keyboardType="numeric" value={duration} onChangeText={setDuration} />
      
      <TextInput style={[styles.input, styles.textArea]} placeholder="Description" placeholderTextColor="#888" multiline numberOfLines={4} value={description} onChangeText={setDescription} />

      <View style={styles.mediaRow}>
        <TouchableOpacity style={styles.mediaBtn} onPress={handlePickPhoto}>
          <Ionicons name="camera-outline" size={20} color="#fff" />
          <Text style={styles.mediaBtnText}>Add Photo</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.mediaBtn} onPress={recording ? stopRecording : startRecording}>
          <Ionicons name={recording ? "stop-circle-outline" : "mic-outline"} size={20} color="#fff" />
          <Text style={styles.mediaBtnText}>{recording ? 'Stop Audio' : 'Add Audio'}</Text>
        </TouchableOpacity>
      </View>

      {photoPath && <Image source={{ uri: photoPath }} style={styles.previewImage} />}
      {audioPath && <Text style={styles.audioText}>Audio recorded</Text>}

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>Save Observation</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  content: { padding: 20, paddingTop: 50, paddingBottom: 100 },
  header: { fontSize: 28, color: '#ffffff', fontWeight: 'bold', marginBottom: 20 },
  input: { backgroundColor: '#1a1a24', color: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 16 },
  textArea: { height: 100, textAlignVertical: 'top' },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  iconBtn: { backgroundColor: '#2a2a35', padding: 15, borderRadius: 10, marginLeft: 10 },
  iconBtnText: { color: '#fff', fontSize: 16 },
  mediaRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  mediaBtn: { flex: 1, flexDirection: 'row', backgroundColor: '#2a2a35', padding: 15, borderRadius: 10, marginHorizontal: 5, alignItems: 'center', justifyContent: 'center' },
  mediaBtnText: { color: '#fff', fontSize: 16, marginLeft: 8 },
  previewImage: { width: '100%', height: 200, borderRadius: 10, marginBottom: 20 },
  audioText: { color: '#a0a0b0', marginBottom: 20, textAlign: 'center' },
  saveBtn: { backgroundColor: '#0a7ea4', padding: 18, borderRadius: 10, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});
