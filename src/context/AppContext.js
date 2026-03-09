import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { MOCK_PETS } from '../data/mockPets';
import {
  getLikedPets,
  saveLikedPet,
  removeLikedPet,
  getPassedPets,
  savePassedPet,
  getMatches,
  saveMatch,
  getMyListings,
  saveMyListing,
  updateListingStatus,
  deleteMyListing,
  getMessages,
  addMessage,
  updateMatchLastMessage,
  markMatchRead,
} from '../utils/storage';
import { useAuth } from './AuthContext';

const AppContext = createContext(null);

// Chance of simulated match when you like a pet
const MATCH_PROBABILITY = 0.6;

export const AppProvider = ({ children }) => {
  const { user } = useAuth();
  const [likedPetIds, setLikedPetIds] = useState([]);
  const [passedPetIds, setPassedPetIds] = useState([]);
  const [matches, setMatches] = useState([]);
  const [myListings, setMyListings] = useState([]);
  const [pendingMatch, setPendingMatch] = useState(null); // triggers match modal
  const [speciesFilter, setSpeciesFilter] = useState('all');

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const loadData = async () => {
    const [liked, passed, storedMatches, listings] = await Promise.all([
      getLikedPets(),
      getPassedPets(),
      getMatches(),
      getMyListings(),
    ]);
    setLikedPetIds(liked);
    setPassedPetIds(passed);
    setMatches(storedMatches);
    setMyListings(listings);
  };

  // --- Discover feed ---
  const getDiscoverFeed = useCallback(() => {
    const seen = new Set([...likedPetIds, ...passedPetIds]);
    // Exclude user's own listings
    const myListingIds = new Set(myListings.map((l) => l.id));

    let feed = MOCK_PETS.filter((p) => !seen.has(p.id) && !myListingIds.has(p.id));

    if (speciesFilter !== 'all') {
      feed = feed.filter((p) => p.species === speciesFilter);
    }
    return feed;
  }, [likedPetIds, passedPetIds, myListings, speciesFilter]);

  // --- Like / Pass ---
  const likePet = useCallback(async (pet) => {
    await saveLikedPet(pet.id);
    setLikedPetIds((prev) => [...prev, pet.id]);

    // Simulate match
    if (Math.random() < MATCH_PROBABILITY) {
      const match = {
        petId: pet.id,
        pet,
        matchedAt: new Date().toISOString(),
        lastMessage: null,
        lastMessageAt: null,
        unread: false,
      };
      await saveMatch(match);
      setMatches((prev) => {
        const exists = prev.find((m) => m.petId === pet.id);
        return exists ? prev : [...prev, match];
      });
      setPendingMatch(match);
    }
  }, []);

  const passPet = useCallback(async (petId) => {
    await savePassedPet(petId);
    setPassedPetIds((prev) => [...prev, petId]);
  }, []);

  const clearPendingMatch = useCallback(() => setPendingMatch(null), []);

  // --- Liked / saved pets list ---
  const getLikedPetDetails = useCallback(() => {
    const allPets = [...MOCK_PETS, ...myListings];
    return likedPetIds
      .map((id) => allPets.find((p) => p.id === id))
      .filter(Boolean);
  }, [likedPetIds, myListings]);

  // --- Messages ---
  const fetchMessages = useCallback((matchId) => getMessages(matchId), []);

  const sendMessage = useCallback(async (matchId, text) => {
    const msg = {
      id: `msg_${Date.now()}`,
      text,
      senderId: user?.id,
      sentAt: new Date().toISOString(),
    };
    await addMessage(matchId, msg);
    await updateMatchLastMessage(matchId, text);
    setMatches((prev) =>
      prev.map((m) =>
        m.petId === matchId
          ? { ...m, lastMessage: text, lastMessageAt: msg.sentAt }
          : m
      )
    );
    // Simulate reply after 1.5s
    setTimeout(async () => {
      const reply = {
        id: `msg_${Date.now()}_reply`,
        text: getAutoReply(),
        senderId: 'owner',
        sentAt: new Date().toISOString(),
      };
      await addMessage(matchId, reply);
      await updateMatchLastMessage(matchId, reply.text);
      setMatches((prev) =>
        prev.map((m) =>
          m.petId === matchId
            ? { ...m, lastMessage: reply.text, lastMessageAt: reply.sentAt, unread: true }
            : m
        )
      );
    }, 1500);
    return msg;
  }, [user]);

  const readMatch = useCallback(async (petId) => {
    await markMatchRead(petId);
    setMatches((prev) => prev.map((m) => (m.petId === petId ? { ...m, unread: false } : m)));
  }, []);

  // --- My Listings ---
  const addListing = useCallback(async (listing) => {
    await saveMyListing(listing);
    setMyListings((prev) => {
      const exists = prev.findIndex((l) => l.id === listing.id);
      if (exists >= 0) {
        const updated = [...prev];
        updated[exists] = listing;
        return updated;
      }
      return [...prev, listing];
    });
  }, []);

  const setListingStatus = useCallback(async (listingId, status) => {
    await updateListingStatus(listingId, status);
    setMyListings((prev) =>
      prev.map((l) => (l.id === listingId ? { ...l, status } : l))
    );
  }, []);

  const removeListing = useCallback(async (listingId) => {
    await deleteMyListing(listingId);
    setMyListings((prev) => prev.filter((l) => l.id !== listingId));
  }, []);

  const unreadCount = matches.filter((m) => m.unread).length;

  return (
    <AppContext.Provider
      value={{
        likedPetIds,
        passedPetIds,
        matches,
        myListings,
        pendingMatch,
        speciesFilter,
        unreadCount,
        setSpeciesFilter,
        getDiscoverFeed,
        likePet,
        passPet,
        clearPendingMatch,
        getLikedPetDetails,
        fetchMessages,
        sendMessage,
        readMatch,
        addListing,
        setListingStatus,
        removeListing,
        reloadData: loadData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};

// Simple auto-reply simulator
const AUTO_REPLIES = [
  "Hi! Thanks for your interest 😊 Feel free to ask anything about them!",
  "Hello! So glad you reached out. They are still available!",
  "Hi there! Yes, they are looking for a wonderful home just like yours!",
  "Thanks for the message! When would you be free for a meet-and-greet?",
  "Oh how exciting! I would love to tell you more about them 🐾",
];
const getAutoReply = () => AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)];
