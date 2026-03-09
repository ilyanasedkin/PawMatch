import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  USER: '@pawmatch_user',
  ONBOARDING_DONE: '@pawmatch_onboarding_done',
  LIKED_PETS: '@pawmatch_liked_pets',
  PASSED_PETS: '@pawmatch_passed_pets',
  MATCHES: '@pawmatch_matches',
  MY_LISTINGS: '@pawmatch_my_listings',
  MESSAGES: '@pawmatch_messages',
};

// --- Generic helpers ---
const get = async (key) => {
  try {
    const value = await AsyncStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch (e) {
    console.warn(`Storage get error [${key}]:`, e);
    return null;
  }
};

const set = async (key, value) => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn(`Storage set error [${key}]:`, e);
  }
};

const remove = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
  } catch (e) {
    console.warn(`Storage remove error [${key}]:`, e);
  }
};

// --- User ---
export const saveUser = (user) => set(KEYS.USER, user);
export const getUser = () => get(KEYS.USER);
export const clearUser = () => remove(KEYS.USER);

// --- Onboarding ---
export const markOnboardingDone = () => set(KEYS.ONBOARDING_DONE, true);
export const isOnboardingDone = () => get(KEYS.ONBOARDING_DONE);

// --- Liked / Passed ---
export const getLikedPets = async () => (await get(KEYS.LIKED_PETS)) || [];
export const saveLikedPet = async (petId) => {
  const liked = await getLikedPets();
  if (!liked.includes(petId)) {
    await set(KEYS.LIKED_PETS, [...liked, petId]);
  }
};
export const removeLikedPet = async (petId) => {
  const liked = await getLikedPets();
  await set(KEYS.LIKED_PETS, liked.filter((id) => id !== petId));
};

export const getPassedPets = async () => (await get(KEYS.PASSED_PETS)) || [];
export const savePassedPet = async (petId) => {
  const passed = await getPassedPets();
  if (!passed.includes(petId)) {
    await set(KEYS.PASSED_PETS, [...passed, petId]);
  }
};

// --- Matches ---
export const getMatches = async () => (await get(KEYS.MATCHES)) || [];
export const saveMatch = async (match) => {
  const matches = await getMatches();
  const exists = matches.find((m) => m.petId === match.petId);
  if (!exists) {
    await set(KEYS.MATCHES, [...matches, match]);
  }
};
export const updateMatchLastMessage = async (petId, message) => {
  const matches = await getMatches();
  const updated = matches.map((m) =>
    m.petId === petId ? { ...m, lastMessage: message, lastMessageAt: new Date().toISOString(), unread: true } : m
  );
  await set(KEYS.MATCHES, updated);
};
export const markMatchRead = async (petId) => {
  const matches = await getMatches();
  const updated = matches.map((m) => (m.petId === petId ? { ...m, unread: false } : m));
  await set(KEYS.MATCHES, updated);
};

// --- Messages ---
export const getMessages = async (matchId) => {
  const all = (await get(KEYS.MESSAGES)) || {};
  return all[matchId] || [];
};
export const addMessage = async (matchId, message) => {
  const all = (await get(KEYS.MESSAGES)) || {};
  const thread = all[matchId] || [];
  const updated = { ...all, [matchId]: [...thread, message] };
  await set(KEYS.MESSAGES, updated);
};

// --- My Listings ---
export const getMyListings = async () => (await get(KEYS.MY_LISTINGS)) || [];
export const saveMyListing = async (listing) => {
  const listings = await getMyListings();
  const existing = listings.findIndex((l) => l.id === listing.id);
  if (existing >= 0) {
    listings[existing] = listing;
    await set(KEYS.MY_LISTINGS, listings);
  } else {
    await set(KEYS.MY_LISTINGS, [...listings, listing]);
  }
};
export const updateListingStatus = async (listingId, status) => {
  const listings = await getMyListings();
  const updated = listings.map((l) => (l.id === listingId ? { ...l, status } : l));
  await set(KEYS.MY_LISTINGS, updated);
};
export const deleteMyListing = async (listingId) => {
  const listings = await getMyListings();
  await set(KEYS.MY_LISTINGS, listings.filter((l) => l.id !== listingId));
};

// --- Clear all (logout) ---
export const clearAllData = async () => {
  try {
    await AsyncStorage.multiRemove([
      KEYS.USER,
      KEYS.LIKED_PETS,
      KEYS.PASSED_PETS,
      KEYS.MATCHES,
      KEYS.MY_LISTINGS,
      KEYS.MESSAGES,
    ]);
  } catch (e) {
    console.warn('Clear all error:', e);
  }
};
