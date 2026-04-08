import { getObservations } from '@/services/storage';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ObservationsListScreen() {
  const [observations, setObservations] = useState([]);
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const data = await getObservations();
    // Sort by latest
    data.sort((a, b) => new Date(b.fecha_hora).getTime() - new Date(a.fecha_hora).getTime());
    setObservations(data);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/observation/${item.id}`)}
    >
      {item.foto_path ? (
        <Image source={{ uri: item.foto_path }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Text style={styles.placeholderText}>🌌</Text>
        </View>
      )}
      <View style={styles.cardContent}>
        <Text style={styles.title}>{item.titulo}</Text>
        <Text style={styles.subtitle}>{new Date(item.fecha_hora).toLocaleString()}</Text>
        <Text style={styles.subtitle}>{item.categoria}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Sky Observations</Text>
      {observations.length === 0 ? (
        <Text style={styles.empty}>No observations found.</Text>
      ) : (
        <FlatList
          data={observations}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000', // Dark theme
    paddingTop: 50,
  },
  header: {
    fontSize: 28,
    color: '#ffffff',
    fontWeight: 'bold',
    marginLeft: 20,
    marginBottom: 20,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#1a1a24',
    borderRadius: 12,
    marginBottom: 15,
    overflow: 'hidden',
  },
  image: {
    width: 100,
    height: 100,
  },
  placeholder: {
    backgroundColor: '#2a2a35',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 40,
  },
  cardContent: {
    flex: 1,
    padding: 15,
    justifyContent: 'center',
  },
  title: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  subtitle: {
    color: '#a0a0b0',
    fontSize: 14,
  },
  empty: {
    color: '#a0a0b0',
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
  },
});
