import { PaperProvider, Appbar, Card, TextInput, Button, List, Text, Divider } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import { View, FlatList, StyleSheet, Alert } from "react-native";
import { useState, useEffect } from "react";
import * as SQLite from "expo-sqlite";
import * as Location from "expo-location";

const db = SQLite.openDatabaseSync("shopdb");

export default function App({ navigation }) {
  const [address, setAddress] = useState("");
  const [places, setPlaces] = useState([]);

  const initialize = async () => {
    try {
      await db.execAsync(`DROP TABLE IF EXISTS places;`);

      await db.execAsync(`
      CREATE TABLE IF NOT EXISTS places (id INTEGER PRIMARY KEY AUTOINCREMENT,address TEXT,latitude REAL,longitude REAL);
    `);
    } catch (e) {
      console.error("Error creating table:", e);
    }
  };

  const getPlaces = async () => {
    try {
      const result = await db.getAllAsync("SELECT * FROM places");
      setPlaces(result);
    } catch (error) {
      console.log("Fetch error:", error);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      await initialize();
      await getPlaces();
    };

    loadData();
  }, []);

  const savePlace = async () => {
    if (address.trim() === "") {
      Alert.alert("Error", "Write an address first");
      return;
    }

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert("Error", "Location permission not granted");
        return;
      }

      const geocoded = await Location.geocodeAsync(address);

      if (geocoded.length === 0) {
        Alert.alert("Error", "Address not found");
        return;
      }

      const { latitude, longitude } = geocoded[0];

      await db.runAsync(
        "INSERT INTO places (address, latitude, longitude) VALUES (?, ?, ?)", address, latitude, longitude
      );

      setAddress("");
      await getPlaces();
    } catch (error) {
      console.log("Save error:", error);
      Alert.alert("Error", "Saving failed");
    }
  };

  const deletePlace = async (id) => {
    try {
      await db.runAsync("DELETE FROM places WHERE id = ?", id);
      await getPlaces();
    } catch (error) {
      console.log("Delete error:", error);
    }
  };

  return (
    <PaperProvider>
      <View style={styles.container}>
        <Appbar.Header elevated style={{ backgroundColor: "#3e5ff19d" }}>
          <Appbar.Content title="My Places" />
        </Appbar.Header>

        <Card style={styles.formCard}>
          <Card.Content>
            <TextInput
              style={styles.input}
              label="Type in address"
              value={address}
              onChangeText={setAddress}
              mode="outlined"
            />

            <Button
              style={styles.button}
              mode="contained"
              onPress={savePlace}
              icon="content-save"
            >
              Save
            </Button>
          </Card.Content>
        </Card>

        <FlatList
          data={places}
          keyExtractor={(item) => item.id.toString()}
          ItemSeparatorComponent={() => <Divider />}
          renderItem={({ item }) => (
            <List.Item
              style={styles.listItem}
              title={item.address}
              right={() => <Text>Show on map</Text>}
              left={() => <List.Icon icon="map-marker" />}
              onPress={() =>
                navigation.navigate("Map", {
                  address: item.address,
                  latitude: item.latitude,
                  longitude: item.longitude,
                })
              }
              onLongPress={() => deletePlace(item.id)}
            />
          )}
        />


        <StatusBar style="auto" />
      </View>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  formCard: {
    margin: 10,
    marginBottom: 10,
  },
  input: {
    marginBottom: 5,
  },
  button: {
    marginTop: 5,
    backgroundColor: "#3e5ff19d",
  },
  listItem: {
    marginHorizontal: 16,
    marginBottom: 4,
  },
});