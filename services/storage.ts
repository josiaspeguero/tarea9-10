import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

const OBS_KEY = "cielo_observaciones";
const PROFILE_KEY = "cielo_perfil";

const API_URL =
  Platform.OS === "android" ? "http://10.0.2.2:3000" : "http://localhost:3000";

export const syncPendingData = async () => {
  try {
    const existingStr = await AsyncStorage.getItem(OBS_KEY);
    let existing = existingStr ? JSON.parse(existingStr) : [];
    let updated = false;

    for (let i = 0; i < existing.length; i++) {
      if (!existing[i].sync) {
        try {
          const res = await fetch(`${API_URL}/observacion`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(existing[i]),
          });
          if (res.ok) {
            const dbRes = await res.json();
            existing[i].id = dbRes.id;
            existing[i].sync = true;
            updated = true;
          }
        } catch (e) {
          console.log(
            "Aún sin conexión, se omitió sincronización de un elemento",
          );
        }
      }
    }
    if (updated) {
      await AsyncStorage.setItem(OBS_KEY, JSON.stringify(existing));
    }
  } catch (error) {
    console.error("Error en syncPendingData", error);
  }
};

export const saveObservation = async (obs: any) => {
  try {
    const existingStr = await AsyncStorage.getItem(OBS_KEY);
    const existing = existingStr ? JSON.parse(existingStr) : [];
    const newObs = { ...obs, id: Date.now().toString(), sync: false };

    try {
      const res = await fetch(`${API_URL}/observacion`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(obs),
      });
      if (res.ok) {
        const dbRes = await res.json();
        newObs.id = dbRes.id;
        newObs.sync = true;
      }
    } catch (e) {
      console.log("Offline: guardado localmente, se sincronizará luego.");
    }

    existing.push(newObs);
    await AsyncStorage.setItem(OBS_KEY, JSON.stringify(existing));
  } catch (error) {
    console.error("Error guardando observación", error);
  }
};

export const getObservations = async () => {
  try {
    await syncPendingData();

    try {
      const res = await fetch(`${API_URL}/observacion`);
      if (res.ok) {
        const data = await res.json();

        const syncedData = data.map((d: any) => ({ ...d, sync: true }));
        const existingStr = await AsyncStorage.getItem(OBS_KEY);
        const existing = existingStr ? JSON.parse(existingStr) : [];
        const unsynced = existing.filter((o: any) => !o.sync);

        const combined = [...syncedData, ...unsynced];
        await AsyncStorage.setItem(OBS_KEY, JSON.stringify(combined));
        return combined;
      }
    } catch (e) {
      console.log("Offline: Devolviendo observaciones locales.");
    }

    const existingStr = await AsyncStorage.getItem(OBS_KEY);
    return existingStr ? JSON.parse(existingStr) : [];
  } catch (error) {
    return [];
  }
};

export const getProfile = async () => {
  try {
    try {
      const res = await fetch(`${API_URL}/perfil/1`);
      if (res.ok) {
        const data = await res.json();
        await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(data));
        return data;
      }
    } catch (e) {}
    const local = await AsyncStorage.getItem(PROFILE_KEY);
    return local
      ? JSON.parse(local)
      : { nombre: "", apellido: "", matricula: "", foto_path: "", frase: "" };
  } catch (error) {
    return null;
  }
};

export const saveProfile = async (profile: any) => {
  try {
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    try {
      await fetch(`${API_URL}/perfil/1`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
    } catch (e) {
      console.log("Offline: Perfil guardado localmente.");
    }
  } catch (error) {
    console.error(error);
  }
};

export const deleteAllData = async () => {
  try {
    await AsyncStorage.clear();
    try {
      await fetch(`${API_URL}/clear`, { method: "POST" });
    } catch (e) {
      console.log("Backend inalcanzable, solo se borró la data local.");
    }
  } catch (error) {
    console.error(error);
  }
};
