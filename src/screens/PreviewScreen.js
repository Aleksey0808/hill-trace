
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ImageBackground,
  Image,
} from 'react-native';
import * as Updates from "expo-updates";
import LoadingDots from "react-native-loading-dots";
import colors from '../utils/colors';

const PreviewScreen = ({ navigation }) => {
  
  async function updatetext() {
    const res = await Updates.checkForUpdateAsync();
    if (res.isAvailable) {
      await Updates.fetchUpdateAsync();
      await Updates.reloadAsync();
    }
  }

  useEffect(() => {
    updatetext();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.navigate('Welcome');
    }, 6000);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View 
      style={styles.backgroundImg}
      >
      <View style={{flex: 1, marginTop: 400,}}>
        <Image source={require('../../assets/previewIcon.png')} />
      </View>
      <View style={styles.wrapper}>
        <Text style={{fontSize: 18, color: '#fff', marginBottom: 20}}>See where your day goes.</Text>
        <LoadingDots 
          dots={3}
          colors={['#2B7FFF', '#2B7FFF', '#2B7FFF']}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  backgroundImg: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg
  },
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
    marginBottom: 60,
  },
});

export default PreviewScreen;
