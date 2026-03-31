import { View, StyleSheet } from "react-native";
import { Appbar } from "react-native-paper";
import MapView, { Marker } from "react-native-maps";

export default function Map({ route, navigation }) {
  const { address, latitude, longitude } = route.params;

  return (
    <View style={styles.container}>
      <Appbar.Header elevated style={{ backgroundColor: "#3e5ff19d" }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Map" />
      </Appbar.Header>

      <MapView
        style={styles.map}
        initialRegion={{
          latitude: latitude,
          longitude: longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        <Marker
          coordinate={{
            latitude: latitude,
            longitude: longitude,
          }}
          title={address}
        />
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
});