import React from 'react';
import { ScrollView, View, Text, StyleSheet, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { BookOpen, Heart, Sun, Mic, Volume2 } from 'lucide-react-native';

import { useBibleTheme } from '../../context/ThemeContext';
import { BibleCard } from '../../components/BibleCard';
import { BibleButton } from '../../components/BibleButton';
import { speakText } from '../../services/ttsService';

// Mock Data
const VERSE_OF_DAY = {
  ref: "Salmos 23:1",
  text: "O Senhor é o meu pastor, nada me faltará."
};

export default function HomeScreen() {
  const { colors, theme, getFontScale } = useBibleTheme();
  const fontScale = getFontScale();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      
      {/* AppBar Customizada */}
      <View style={[styles.header, { backgroundColor: colors.primary, borderColor: colors.accent }]}>
        <Text style={[styles.headerTitle, { color: '#F4EAD5' }]}>Bíblia Responde</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Card Versículo do Dia */}
        <View style={styles.sectionHeader}>
           <Sun color={colors.accent} size={24} />
           <Text style={[styles.sectionTitle, { color: colors.text, fontSize: 20 * fontScale }]}> Versículo do Dia</Text>
        </View>
        
        <BibleCard variant="gold-border">
          <Text style={[styles.verseText, { color: colors.text, fontSize: 22 * fontScale }]}>"{VERSE_OF_DAY.text}"</Text>
          <Text style={[styles.verseRef, { color: colors.accent, fontSize: 18 * fontScale }]}>{VERSE_OF_DAY.ref}</Text>
          
          <View style={styles.actionRow}>
            <BibleButton 
              title="Ouvir" 
              onPress={() => speakText(`Versículo de hoje. ${VERSE_OF_DAY.ref}. ${VERSE_OF_DAY.text}`)} 
              variant="outline"
              icon={<Volume2 size={24} color={colors.text} />}
              style={{ flex: 1, marginRight: 8 }}
            />
            <BibleButton 
              title="Salvar" 
              onPress={() => {}} 
              variant="outline"
              icon={<Heart size={24} color={colors.text} />}
              style={{ flex: 1, marginLeft: 8 }}
            />
          </View>
        </BibleCard>

        {/* Menu Principal */}
        <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 32, marginBottom: 16, fontSize: 20 * fontScale }]}>O que você precisa hoje?</Text>
        
        <BibleButton 
          title="Tirar Dúvidas (Chat)" 
          onPress={() => {}} 
          variant="primary"
          icon={<Mic size={28} color="#F4EAD5" />}
          style={{ marginBottom: 16 }}
        />

        <View style={styles.grid}>
          <BibleCard style={styles.gridItem} onPress={() => router.push('/(tabs)/prayers')}>
            <Heart color={colors.accent} size={40} />
            <Text style={[styles.gridText, { color: colors.text, fontSize: 18 * fontScale }]}>Orações</Text>
          </BibleCard>
          
          <BibleCard style={styles.gridItem} onPress={() => {}}>
            <BookOpen color={colors.accent} size={40} />
            <Text style={[styles.gridText, { color: colors.text, fontSize: 18 * fontScale }]}>Ler Bíblia</Text>
          </BibleCard>
        </View>

        {/* Citação Inspiradora Rodapé */}
        <View style={{ marginTop: 24, alignItems: 'center' }}>
            <Text style={{ fontStyle: 'italic', color: colors.textSecondary, textAlign: 'center' }}>
                "Lâmpada para os meus pés é tua palavra..."
            </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  headerTitle: {
    fontSize: 26,
    fontFamily: 'Merriweather-Bold',
    letterSpacing: 1,
  },
  content: { padding: 16, paddingBottom: 40 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  sectionTitle: {
    fontWeight: 'bold',
    fontFamily: 'Merriweather-Bold',
  },
  verseText: { 
    fontStyle: 'italic', 
    lineHeight: 34, 
    fontFamily: 'Merriweather-Regular',
    marginBottom: 12 
  },
  verseRef: { 
    fontWeight: 'bold', 
    fontFamily: 'Inter-Bold',
    textAlign: 'right',
    marginBottom: 16 
  },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between' },
  grid: { flexDirection: 'row', justifyContent: 'space-between' },
  gridItem: { width: '48%', alignItems: 'center', paddingVertical: 24, justifyContent: 'center' },
  gridText: { fontWeight: 'bold', marginTop: 12, fontFamily: 'Inter-Bold' }
});