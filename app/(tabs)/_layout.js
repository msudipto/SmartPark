import { Tabs } from 'expo-router/js-tabs';
import { BottomNavigation } from 'react-native-paper';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';

function ParkingTabBar({ state, descriptors, emitter, navigateToTab, insets }) {
  return (
    <BottomNavigation.Bar
      navigationState={state}
      safeAreaInsets={insets}
      getLabelText={({ route }) => descriptors[route.key].options.title}
      renderIcon={({ route, focused, color }) =>
        descriptors[route.key].options.tabBarIcon({ focused, color, size: 24 })
      }
      onTabPress={({ route, preventDefault }) => {
        const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
        if (event.defaultPrevented) {
          preventDefault();
        } else {
          navigateToTab(route.key);
        }
      }}
    />
  );
}

export default function ParkingTabs() {
  return (
    <Tabs initialRouteName="index" screenOptions={{ headerShown: false }} tabBar={ParkingTabBar}>
      <Tabs.Screen name="park" options={{
        title: 'Park',
        tabBarIcon: ({ color, size }) => <FontAwesome5 name="map-marker-alt" color={color} size={size} />,
      }} />
      <Tabs.Screen name="index" options={{
        title: 'Home',
        tabBarIcon: ({ color, size }) => <FontAwesome6 name="map-location-dot" color={color} size={size} />,
      }} />
      <Tabs.Screen name="reserve" options={{
        title: 'Reserve',
        tabBarIcon: ({ color, size }) => <FontAwesome5 name="ticket-alt" color={color} size={size} />,
      }} />
    </Tabs>
  );
}
