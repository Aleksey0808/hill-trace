import { View, Image, StyleSheet, StatusBar, AppState, Linking, } from "react-native";
import React, { useEffect, useState } from 'react';

import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { requestTrackingPermissionsAsync } from "expo-tracking-transparency";

import { navigationRef, replace } from './navigationRef';
import { AppProvider } from './src/context/AppContext';
// import { initNotifications } from './src/utils/notifeeNotifications';

import PreviewScreen from './src/screens/PreviewScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import HomeScreen from './src/screens/HomeScreen';
import CreateModeScreen from './src/screens/CreateModeScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import ManageModesScreen from './src/screens/ManageModesScreen';
// import DaySummaryScreen from './src/screens/DaySummaryScreen';
// import HistoryScreen from './src/screens/HistoryScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const home = require("./assets/tab/home.png");
const summary = require("./assets/tab/summary.png");
const history = require("./assets/tab/history.png");
const settings = require("./assets/tab/settings.png");

// const TabNavigator = () => {
//   return (
//     <Tab.Navigator
//       screenOptions={({ route }) => ({
//         tabBarIcon: ({ color, size, focused }) => {
//           let icon;
//           let iconColor = focused ? '#2B7FFF' : '#99A1AF'; 

//           if (route.name === 'HomeTab') {
//             icon = home;
//           } else if (route.name === 'DaySummary') {
//             icon = summary;
//           } else if (route.name === 'History') {
//             icon = history;
//           } else if (route.name === 'Settings') {
//             icon = settings;
//           }

//           return (
//             <View style={styles.iconWrapper}>
//                 <Image source={icon} style={[styles.icon, { tintColor: iconColor }]} />
//             </View>
//           ); 
//         },
//         tabBarActiveTintColor: '#34C759', 
//         tabBarInactiveTintColor: 'gray',
//         tabBarStyle: styles.tabBar,
//         tabBarLabelStyle: styles.tabLabel,
//         tabBarShowLabel: true,
//       })}
//     >
//       <Tab.Screen name="HomeTab" component={HomeScreen} options={{ headerShown: false, tabBarLabel: 'Home', }} />
//       <Tab.Screen name="DaySummary" component={DaySummaryScreen} options={{ headerShown: false, tabBarLabel: 'Summary', }} />
//       <Tab.Screen name="History" component={HistoryScreen} options={{ headerShown: false, tabBarLabel: 'History', }} />
//       <Tab.Screen name="Settings" component={SettingsScreen} options={{ headerShown: false, tabBarLabel: 'Settings', }} />
//     </Tab.Navigator>
//   );
// };

export default function App() {

  const getPermission = async () => {
    if (AppState.currentState === "active") {
      await requestTrackingPermissionsAsync();
    } else {
      setTimeout(() => getPermission(), 100);
    }
  };

  useEffect(() => {
    getPermission();
    // initNotifications();
  }, []);

  useEffect(() => {
    const handleDeepLink = (url) => {
      if (!url || globalThis.__deeplinkRedirected) return;
  
      globalThis.__deeplinkRedirected = true;
      replace('Preview');
    };
  
    Linking.getInitialURL().then(handleDeepLink);
  
    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url);
    });
  
    return () => subscription.remove();
  }, []);

  return (
      <AppProvider>
        <NavigationContainer ref={navigationRef}>
          <StatusBar 
                barStyle="light-content" 
                backgroundColor="transparent" 
                translucent 
              />
          <Stack.Navigator initialRouteName="Preview">
            <Stack.Screen name="Preview" component={PreviewScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
            <Stack.Screen name="CreateMode" component={CreateModeScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Settings" component={SettingsScreen} options={{ headerShown: false }} />
            <Stack.Screen name="ManageModes" component={ManageModesScreen} options={{ headerShown: false }} />
          </Stack.Navigator>
        </NavigationContainer>
      </AppProvider>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "#101828", 
    position: "absolute",
    height: 90,
  },
  iconWrapper: {
    marginTop: 40,
    alignItems: "center",
    justifyContent: "center",
    width: 100,
    height: 55,
    borderRadius: 80
  },
  icon: {
    resizeMode: "contain",
    marginBottom: 30,
    // color: '#7B7B7D',
    height: 19,
    width: 19
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
    color: '#99A1AF'
  },
});
