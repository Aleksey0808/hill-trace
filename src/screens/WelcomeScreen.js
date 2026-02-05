import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../utils/colors';

const { width } = Dimensions.get('window');

const WelcomeScreen = ({ navigation }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = useMemo(
    () => [
      {
        image: require('../../assets/welcome/img1.png'),
        title: 'Track with One Tap',
        description: 'Switch your activity in seconds.',
      },
      {
        image: require('../../assets/welcome/img2.png'),
        title: 'Your Day as a Timeline',
        description: 'A beautiful map of your time.',
      },
      {
        image: require('../../assets/welcome/img3.png'),
        title: 'Understand Your Patterns',
        description: 'Spot what drains or boosts you.',
      },
    ],
    []
  );

  const current = slides[currentSlide];
  const isLast = currentSlide === current.length - 1;
  console.log('isLast', currentSlide)

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide((p) => p + 1);
      return;
    }
    navigation.replace('Home');
  };

  const handleSkip = () => {
    navigation.replace('Home');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.wrap}>

        {/* Content */}
        <View style={styles.content}>
          <View
            style={[
              styles.iconCircle,
            ]}
          >
            <Image source={current.image} style={styles.image}/>
            {/* <Text style={[styles.image, { color: current.accent }]}>{current.image}</Text> */}
          </View>

          <Text style={styles.title}>{current.title}</Text>
          <Text style={styles.desc}>{current.description}</Text>

        </View>

        <View style={styles.dotsRow}>
          {slides.map((_, index) => {
            const active = index === currentSlide;
            return (
              <TouchableOpacity
                key={index}
                onPress={() => handleDotClick(index)}
                activeOpacity={0.85}
                style={styles.dotBtn}
              >
                <View style={[styles.dot, active ? styles.dotActive : styles.dotInactive]} />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Bottom Button */}
        <View style={styles.bottom}>
          <TouchableOpacity
            style={styles.btn}
            activeOpacity={0.9}
            onPress={handleNext}
          >
            {currentSlide === 2 ? 
              <Image source={require('../../assets/welcome/start.png')} />
              :
              <Image source={require('../../assets/welcome/next.png')} />
            }
          </TouchableOpacity>
          <TouchableOpacity onPress={handleSkip} activeOpacity={0.85} style={styles.skipBtn}>
            <Text style={styles.skipText}>Skip to App</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default WelcomeScreen;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg
  },
  wrap: {
    flex: 1,
  },

  content: {
    flex: 1,
    // paddingHorizontal: 22,
    alignItems: 'center',
    justifyContent: 'center',
    // paddingBottom: 20,
  },
  image: {
    marginBottom: 20,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 12,
  },
  desc: {
    color: colors.text,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 22,
  },

  bottom: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    alignItems: 'center'
  },
  btn: {

  },

  skipBtn: {
    marginTop: 10
  },

  skipText: {
    color: '#99A1AF',
    fontSize: 14,
    fontWeight: '600',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 10
  },

  dotBtn: {
    padding: 6,
  },

  dot: {
    borderRadius: 999,
  },

  dotActive: {
    width: 32,
    height: 8,
    backgroundColor: '#2B7FFF',
  },

  dotInactive: {
    width: 8,
    height: 8,
    backgroundColor: '#364153',
  },
});
