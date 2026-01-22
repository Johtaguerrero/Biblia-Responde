import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBibleTheme } from '../../context/ThemeContext';
import { BibleCard } from '../../components/BibleCard';
import { BibleButton } from '../../components/BibleButton';
import { speakText } from '../../services/ttsService';
import { Heart, Volume2 } from 'lucide-react-native';

const PRAYERS_MOCK = [
  { id: '1', theme: 'Fé', title: "Fortalecendo a Fé", text: "Senhor, aumenta a minha fé nos dias difíceis. Que eu possa ver tua luz mesmo na escuridão e confiar no Teu plano perfeito." },
  { id: '2', theme: 'Família', title: "Pela Proteção do Lar", text: "Deus, visita minha casa, protege meus filhos e guarda nossa entrada e nossa saída. Que a paz reine em nosso lar." },
  { id: '3', theme: 'Ansiedade', title: "Para dias de Angústia", text: "Pai, acalma meu coração. Entrego a Ti minhas preocupações, pois sei que Tu cuidas de mim. Traga o Teu descanso." },
];

export default function PrayersScreen() {
  const { colors, getFontScale } = useBibleTheme();
  const fontScale = getFontScale();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, borderColor: colors.accent }]}>
        <Text style={[styles.headerTitle, { color: '#F4EAD5' }]}>Orações</Text>
      </View>

      <FlatList 
        data={PRAYERS_MOCK}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <BibleCard>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Text style={{ fontSize: 14 * fontScale, color: colors.textSecondary, fontFamily: 'Inter-Bold', textTransform: 'uppercase' }}>
                  {item.theme}
                </Text>
                <Heart size={20} color={colors.accent} />
            </View>
            
            <Text style={{ fontSize: 20 * fontScale, fontFamily: 'Merriweather-Bold', color: colors.text, marginBottom: 12 }}>
              {item.title}
            </Text>
            
            <Text style={{ fontSize: 18 * fontScale, color: colors.text, lineHeight: 28, marginBottom: 20, fontFamily: 'Inter-Regular' }}>
              {item.text}
            </Text>
            
            <BibleButton 
              title="Ouvir Oração" 
              onPress={() => speakText(item.text, 0.85)} 
              variant="outline"
              icon={<Volume2 size={24} color={colors.text} />}
            />
          </BibleCard>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: 'Merriweather-Bold',
  },
});