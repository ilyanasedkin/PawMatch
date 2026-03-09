import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

import DiscoverScreen from '../screens/DiscoverScreen';
import PetProfileScreen from '../screens/PetProfileScreen';
import MatchesScreen from '../screens/MatchesScreen';
import ChatScreen from '../screens/ChatScreen';
import AddPetScreen from '../screens/AddPetScreen';
import MyListingsScreen from '../screens/MyListingsScreen';
import SavedPetsScreen from '../screens/SavedPetsScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();
const DiscoverStack = createNativeStackNavigator();
const MatchesStack = createNativeStackNavigator();
const ListingsStack = createNativeStackNavigator();

const TabIcon = ({ emoji, label, focused, badgeCount }) => (
  <View style={styles.tabIconContainer}>
    <View style={[styles.emojiWrapper, focused && styles.emojiWrapperActive]}>
      <Text style={[styles.emoji, focused && styles.emojiFocused]}>{emoji}</Text>
      {badgeCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badgeCount > 9 ? '9+' : badgeCount}</Text>
        </View>
      )}
    </View>
    <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{label}</Text>
  </View>
);

const DiscoverStackNav = () => (
  <DiscoverStack.Navigator screenOptions={{ headerShown: false }}>
    <DiscoverStack.Screen name="DiscoverHome" component={DiscoverScreen} />
    <DiscoverStack.Screen name="PetProfile" component={PetProfileScreen} />
  </DiscoverStack.Navigator>
);

const MatchesStackNav = () => (
  <MatchesStack.Navigator screenOptions={{ headerShown: false }}>
    <MatchesStack.Screen name="MatchesHome" component={MatchesScreen} />
    <MatchesStack.Screen name="Chat" component={ChatScreen} />
    <MatchesStack.Screen name="PetProfileFromMatch" component={PetProfileScreen} />
  </MatchesStack.Navigator>
);

const ListingsStackNav = () => {
  const { isGiver } = useAuth();
  return (
    <ListingsStack.Navigator screenOptions={{ headerShown: false }}>
      {isGiver ? (
        <>
          <ListingsStack.Screen name="MyListings" component={MyListingsScreen} />
          <ListingsStack.Screen name="AddPet" component={AddPetScreen} />
          <ListingsStack.Screen name="EditPet" component={AddPetScreen} />
        </>
      ) : (
        <>
          <ListingsStack.Screen name="SavedPets" component={SavedPetsScreen} />
          <ListingsStack.Screen name="PetProfileFromSaved" component={PetProfileScreen} />
        </>
      )}
    </ListingsStack.Navigator>
  );
};

const MainNavigator = () => {
  const { isGiver } = useAuth();
  const { unreadCount } = useApp();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen
        name="DiscoverTab"
        component={DiscoverStackNav}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🐾" label="Discover" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="MatchesTab"
        component={MatchesStackNav}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="💬" label="Matches" focused={focused} badgeCount={unreadCount} />
          ),
        }}
      />
      <Tab.Screen
        name="ListingsTab"
        component={ListingsStackNav}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              emoji={isGiver ? '📋' : '❤️'}
              label={isGiver ? 'My Pets' : 'Saved'}
              focused={focused}
            />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="👤" label="Profile" focused={focused} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default MainNavigator;

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    height: 72,
    paddingBottom: 8,
    paddingTop: 4,
    elevation: 8,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 60,
  },
  emojiWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiWrapperActive: {
    backgroundColor: colors.primaryLight + '22',
  },
  emoji: {
    fontSize: 22,
    opacity: 0.5,
  },
  emojiFocused: {
    opacity: 1,
  },
  tabLabel: {
    fontSize: 10,
    color: colors.textLight,
    marginTop: 2,
    fontWeight: '500',
  },
  tabLabelActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -4,
    backgroundColor: colors.primary,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '700',
  },
});
