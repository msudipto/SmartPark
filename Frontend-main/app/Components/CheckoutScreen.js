import { useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { initStripe, initPaymentSheet, presentPaymentSheet } from '@stripe/stripe-react-native';
import { apiUrl, request } from '../../lib/parking';

export default function CheckoutScreen() {
  const session = useRef(null);
  const busy = useRef(false);
  const [loading, setLoading] = useState(false);
  const [complete, setComplete] = useState(false);
  const [message, setMessage] = useState('');
  const configured = apiUrl?.startsWith('https://');

  async function checkout() {
    if (busy.current || complete || !configured) return;
    busy.current = true;
    setLoading(true);
    setMessage('');
    try {
      if (!session.current) {
        const { data } = await request('/checkout-config');
        if (!data.publishableKey?.startsWith('pk_test_') || !data.checkoutId) {
          throw new Error('Missing Stripe test configuration.');
        }
        session.current = data;
      }
      const { publishableKey, checkoutId } = session.current;
      await initStripe({ publishableKey, urlScheme: 'smart-park' });
      const { data } = await request('/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checkoutId }),
      });
      if (!data.client_secret) throw new Error('Missing payment intent.');
      const setup = await initPaymentSheet({
        merchantDisplayName: 'SmartPark',
        paymentIntentClientSecret: data.client_secret,
        returnURL: 'smart-park://stripe-redirect',
      });
      if (setup.error) throw setup.error;
      const { error } = await presentPaymentSheet();
      if (error?.code === 'Canceled') return;
      if (error) throw error;
      setComplete(true);
      setMessage('Test payment completed. No parking spot was reserved.');
    } catch {
      setMessage('Could not open test checkout. Please try again.');
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  const disabled = !configured || loading || complete;
  return (
    <View style={styles.container}>
      <Text>{configured ? 'Stripe test mode · $10.99' : 'Checkout requires a connected SmartPark server.'}</Text>
      <TouchableOpacity accessibilityRole="button" style={[styles.button, disabled && styles.disabled]}
        disabled={disabled} onPress={checkout}>
        <Text style={styles.label}>{loading ? 'Opening…' : 'Checkout'}</Text>
      </TouchableOpacity>
      {message ? <Text accessibilityLiveRegion="polite">{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', padding: 20, gap: 10 },
  button: { backgroundColor: '#AAEFFF', padding: 16, borderRadius: 10, width: '100%', alignItems: 'center' },
  disabled: { backgroundColor: '#ddd' },
  label: { fontSize: 18, color: '#111', fontWeight: 'bold' },
});
