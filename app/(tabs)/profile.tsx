import { deleteAllData, getProfile, saveProfile } from '@/services/storage';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Toast from 'react-native-root-toast';

export default function ProfileScreen() {
  const [profile, setProfile] = useState({
    nombre: '',
    apellido: '',
    matricula: '',
    foto_path: '',
    frase: ''
  });

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
  );

  const loadProfile = async () => {
    const data = await getProfile();
    if (data) setProfile(data);
  };

  const handleSave = async () => {
    await saveProfile(profile);
    Toast.show('Profile saved successfully!', {
      duration: Toast.durations.SHORT,
      position: Toast.positions.BOTTOM,
      shadow: true,
      animation: true,
      hideOnPress: true,
      backgroundColor: '#0a7ea4',
      textColor: '#ffffff',
    });
  };

  const handleDeleteAll = () => {
    Alert.alert(
      'Security Alert',
      'Are you sure you want to delete all local and remote data? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: async () => {
            await deleteAllData();
            Alert.alert('Deleted', 'All data has been wiped.');
            setProfile({ nombre: '', apellido: '', matricula: '', foto_path: '', frase: '' });
          }
        }
      ]
    );
  };

  const handlePickPhoto = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setProfile({ ...profile, foto_path: result.assets[0].uri });
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Profile</Text>

      <TouchableOpacity onPress={handlePickPhoto} style={styles.photoContainer}>
        {profile.foto_path ? (
          <Image source={{ uri: profile.foto_path }} style={styles.photo} />
        ) : (
          <View style={[styles.photo, styles.placeholder]}>
            <Ionicons name="camera-outline" size={40} color="#a0a0b0" />
          </View>
        )}
      </TouchableOpacity>

      <TextInput style={styles.input} placeholder="First Name" placeholderTextColor="#888" value={profile.nombre} onChangeText={(text) => setProfile({...profile, nombre: text})} />
      <TextInput style={styles.input} placeholder="Last Name" placeholderTextColor="#888" value={profile.apellido} onChangeText={(text) => setProfile({...profile, apellido: text})} />
      <TextInput style={styles.input} placeholder="Matricula" placeholderTextColor="#888" value={profile.matricula} onChangeText={(text) => setProfile({...profile, matricula: text})} />
      <TextInput style={[styles.input, styles.textArea]} placeholder="Favorite Phrase" placeholderTextColor="#888" multiline numberOfLines={3} value={profile.frase} onChangeText={(text) => setProfile({...profile, frase: text})} />

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>Save Profile</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteAll}>
        <Ionicons name="warning-outline" size={20} color="#fff" />
        <Text style={styles.deleteBtnText}>Delete All Data</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  content: { padding: 20, paddingTop: 50, paddingBottom: 100 },
  header: { fontSize: 28, color: '#ffffff', fontWeight: 'bold', marginBottom: 20 },
  photoContainer: { alignSelf: 'center', marginBottom: 20 },
  photo: { width: 120, height: 120, borderRadius: 60 },
  placeholder: { backgroundColor: '#1a1a24', justifyContent: 'center', alignItems: 'center' },
  placeholderText: { fontSize: 40 },
  input: { backgroundColor: '#1a1a24', color: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 16 },
  textArea: { height: 80, textAlignVertical: 'top' },
  saveBtn: { backgroundColor: '#0a7ea4', padding: 18, borderRadius: 10, alignItems: 'center', marginBottom: 30 },
  saveBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  deleteBtn: { flexDirection: 'row', backgroundColor: '#ff3b30', padding: 18, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  deleteBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginLeft: 8 },
});
