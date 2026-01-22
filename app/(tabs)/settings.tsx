import React from 'react';
import { View, Text, Switch, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBibleTheme } from '../../context/ThemeContext';
import { BibleCard } from '../../components/BibleCard';
import { BibleButton } from '../../components/BibleButton';

export default function SettingsScreen() {
  const { colors, theme, toggleTheme, fontSize, setFontSize, getFontScale } = useBibleTheme();
  const fontScale = getFontScale();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, borderColor: colors.accent }]}>
        <Text style={[styles.headerTitle, { color: '#F4EAD5' }]}>Ajustes</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Aparência</Text>
        <BibleCard>
          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.text, fontSize: 18 * fontScale }]}>Modo Noturno (Escuro)</Text>
            <Switch 
              value={theme === 'dark'} 
              onValueChange={toggleTheme}
              trackColor={{ false: '#767577', true: colors.accent }}
              thumbColor={'#f4f3f4'}
            />
          </View>
        </BibleCard>

        <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 24 }]}>Leitura</Text>
        <BibleCard>
            <Text style={[styles.label, { color: colors.text, marginBottom: 16, fontSize: 18 * fontScale }]}>Tamanho do Texto</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                    <BibleButton 
                        title="A" 
                        onPress={() => setFontSize('normal')} 
                        variant={fontSize === 'normal' ? 'primary' : 'outline'} 
                        style={{ height: 50 }}
                    />
                </View>
                <View style={{ flex: 1 }}>
                    <BibleButton 
                        title="A+" 
                        onPress={() => setFontSize('large')} 
                        variant={fontSize === 'large' ? 'primary' : 'outline'} 
                        style={{ height: 50 }}
                    />
                </View>
                <View style={{ flex: 1 }}>
                    <BibleButton 
                        title="A++" 
                        onPress={() => setFontSize('extra')} 
                        variant={fontSize === 'extra' ? 'primary' : 'outline'} 
                        style={{ height: 50 }}
                    />
                </View>
            </View>
        </BibleCard>

        <View style={{ marginTop: 40 }}>
           <BibleButton title="Termos de Uso" onPress={() => {}} variant="ghost" />
           <Text style={{ textAlign: 'center', marginTop: 20, color: colors.textSecondary }}>Versão 1.0.0 (MVP)</Text>
        </View>

      </ScrollView>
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
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Merriweather-Bold',
    marginBottom: 8,
    marginTop: 8,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontFamily: 'Inter-Regular' },
});