import { Button, StyleSheet, Text, View } from 'react-native';
import { apiUrl, openArmoryMap, useAvailability } from '../../lib/parking';

export default function Park() {
  const { status, reload } = useAvailability();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>The Armory</Text>
      <Text>Ames, Iowa</Text>
      <Text>{status}</Text>
      {apiUrl ? <Button title="Refresh availability" onPress={reload} /> : null}
      <Button title="Open in Google Maps" onPress={openArmoryMap} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  title: { fontSize: 24, fontWeight: 'bold' },
});
