import React, { useRef, useState, useCallback } from 'react';
import {
  Animated,
  PanResponder,
  StyleSheet,
  View,
  Text,
  Dimensions,
} from 'react-native';
import { colors } from '../theme/colors';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.28;
const SWIPE_OUT_DURATION = 280;
const ROTATION_MAGNITUDE = 10; // degrees
const STACK_SCALE = 0.96;
const STACK_OFFSET_Y = 10;

const SwipeDeck = ({
  data,
  renderCard,
  onSwipeLeft,
  onSwipeRight,
  onSwipedAll,
  renderEmpty,
  keyExtractor,
}) => {
  const [cardIndex, setCardIndex] = useState(0);
  const position = useRef(new Animated.ValueXY()).current;
  const swipeInProgress = useRef(false);

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => !swipeInProgress.current,
    onMoveShouldSetPanResponder: (_, gesture) =>
      !swipeInProgress.current && (Math.abs(gesture.dx) > 5 || Math.abs(gesture.dy) > 5),
    onPanResponderMove: (_, gesture) => {
      position.setValue({ x: gesture.dx, y: gesture.dy });
    },
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dx > SWIPE_THRESHOLD) {
        forceSwipe('right');
      } else if (gesture.dx < -SWIPE_THRESHOLD) {
        forceSwipe('left');
      } else {
        resetPosition();
      }
    },
    onPanResponderTerminate: () => resetPosition(),
  });

  const forceSwipe = useCallback(
    (direction) => {
      if (swipeInProgress.current) return;
      swipeInProgress.current = true;
      const x = direction === 'right' ? SCREEN_WIDTH * 1.4 : -SCREEN_WIDTH * 1.4;
      Animated.timing(position, {
        toValue: { x, y: 0 },
        duration: SWIPE_OUT_DURATION,
        useNativeDriver: false,
      }).start(() => {
        const currentCard = data[cardIndex];
        if (direction === 'right') {
          onSwipeRight && onSwipeRight(currentCard);
        } else {
          onSwipeLeft && onSwipeLeft(currentCard);
        }
        position.setValue({ x: 0, y: 0 });
        swipeInProgress.current = false;
        setCardIndex((prev) => {
          const next = prev + 1;
          if (next >= data.length) {
            onSwipedAll && onSwipedAll();
          }
          return next;
        });
      });
    },
    [cardIndex, data, onSwipeLeft, onSwipeRight, onSwipedAll, position]
  );

  const resetPosition = () => {
    Animated.spring(position, {
      toValue: { x: 0, y: 0 },
      friction: 6,
      tension: 40,
      useNativeDriver: false,
    }).start();
  };

  // Expose forceSwipe via ref trick (we return it via a ref prop)
  SwipeDeck._forceSwipeRef = forceSwipe;

  const getCardStyle = () => {
    const rotate = position.x.interpolate({
      inputRange: [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
      outputRange: [`-${ROTATION_MAGNITUDE}deg`, '0deg', `${ROTATION_MAGNITUDE}deg`],
      extrapolate: 'clamp',
    });
    return {
      ...position.getLayout(),
      transform: [{ rotate }],
    };
  };

  const getLikeOpacity = () =>
    position.x.interpolate({
      inputRange: [0, SWIPE_THRESHOLD / 2],
      outputRange: [0, 1],
      extrapolate: 'clamp',
    });

  const getNopeOpacity = () =>
    position.x.interpolate({
      inputRange: [-SWIPE_THRESHOLD / 2, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });

  const renderCards = () => {
    if (cardIndex >= data.length) {
      return renderEmpty ? renderEmpty() : null;
    }

    return data
      .map((item, i) => {
        if (i < cardIndex) return null;

        if (i === cardIndex) {
          // Top card — draggable
          return (
            <Animated.View
              key={keyExtractor ? keyExtractor(item) : i}
              style={[styles.card, getCardStyle()]}
              {...panResponder.panHandlers}
            >
              {renderCard(item)}
              {/* LIKE label */}
              <Animated.View
                style={[styles.overlayLabel, styles.likeLabel, { opacity: getLikeOpacity() }]}
                pointerEvents="none"
              >
                <Text style={styles.likeLabelText}>LIKE</Text>
              </Animated.View>
              {/* NOPE label */}
              <Animated.View
                style={[styles.overlayLabel, styles.nopeLabel, { opacity: getNopeOpacity() }]}
                pointerEvents="none"
              >
                <Text style={styles.nopeLabelText}>NOPE</Text>
              </Animated.View>
            </Animated.View>
          );
        }

        // Cards in the stack (up to 2 behind)
        if (i > cardIndex + 2) return null;

        const stackDepth = i - cardIndex; // 1 or 2
        const scale = 1 - stackDepth * (1 - STACK_SCALE);
        const translateY = stackDepth * STACK_OFFSET_Y;

        return (
          <View
            key={keyExtractor ? keyExtractor(item) : i}
            style={[
              styles.card,
              {
                transform: [{ scale }, { translateY }],
                zIndex: -stackDepth,
              },
            ]}
            pointerEvents="none"
          >
            {renderCard(item)}
          </View>
        );
      })
      .reverse();
  };

  return <View style={styles.container}>{renderCards()}</View>;
};

// Static method to programmatically swipe
SwipeDeck.swipeLeft = () => SwipeDeck._forceSwipeRef && SwipeDeck._forceSwipeRef('left');
SwipeDeck.swipeRight = () => SwipeDeck._forceSwipeRef && SwipeDeck._forceSwipeRef('right');

export default SwipeDeck;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  overlayLabel: {
    position: 'absolute',
    top: 48,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 3,
    borderRadius: 8,
    zIndex: 10,
  },
  likeLabel: {
    left: 20,
    borderColor: colors.success,
    transform: [{ rotate: '-15deg' }],
  },
  nopeLabel: {
    right: 20,
    borderColor: colors.danger,
    transform: [{ rotate: '15deg' }],
  },
  likeLabelText: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.success,
    letterSpacing: 2,
  },
  nopeLabelText: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.danger,
    letterSpacing: 2,
  },
});
