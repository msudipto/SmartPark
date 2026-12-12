import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CheckoutScreen from '../Components/CheckoutScreen';
import SpotNumber from '../Components/TextBoxes';

export default function Payment() {
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingVertical: 16 }}>
        <SpotNumber />
        <CheckoutScreen />
      </ScrollView>
    </SafeAreaView>
  );
}
