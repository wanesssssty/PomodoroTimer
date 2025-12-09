import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  Modal,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { ThemedText } from "./themed-text";
import { vibrate } from "../utils/vibrate";
import { useTheme } from "../contexts/ThemeContext";

const { width, height } = Dimensions.get("window");

type TimerMode = "work" | "break";

interface PomodoroTimerProps {
  workTime?: number;
  breakTime?: number;
}

export default function PomodoroTimer({
  workTime = 25,
  breakTime = 5,
}: PomodoroTimerProps) {
  const { theme, toggleTheme, colors } = useTheme();
  const [timeLeft, setTimeLeft] = useState(workTime * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<TimerMode>("work");
  const [customWorkTime, setCustomWorkTime] = useState(workTime);
  const [customBreakTime, setCustomBreakTime] = useState(breakTime);
  const [showSettings, setShowSettings] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  const startTimer = () => setIsRunning(true);
  const stopTimer = () => setIsRunning(false);
  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(mode === "work" ? customWorkTime * 60 : customBreakTime * 60);
  };
  const switchMode = () => {
    const newMode = mode === "work" ? "break" : "work";
    setMode(newMode);
    setTimeLeft(
      newMode === "work" ? customWorkTime * 60 : customBreakTime * 60
    );
    setIsRunning(false);
  };

  const saveSettings = () => {
    if (customWorkTime < 1 || customBreakTime < 1) {
      Alert.alert("Помилка", "Час повинен бути більше 0 хвилин");
      return;
    }
    setCustomWorkTime(customWorkTime);
    setCustomBreakTime(customBreakTime);
    if (!isRunning) {
      setTimeLeft(mode === "work" ? customWorkTime * 60 : customBreakTime * 60);
    }
    setShowSettings(false);
  };

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prevTime) => {
          if (prevTime <= 1) {
            vibrate();
            setIsRunning(false);
            const newMode = mode === "work" ? "break" : "work";
            setMode(newMode);
            Alert.alert(
              mode === "work"
                ? "Час роботи завершено!"
                : "Час перерви завершено!",
              mode === "work"
                ? "Час для перерви! Відпочиньте 5 хвилин."
                : "Час повертатися до роботи!",
              [
                {
                  text: "OK",
                  onPress: () => {
                    setTimeLeft(
                      newMode === "work"
                        ? customWorkTime * 60
                        : customBreakTime * 60
                    );
                  },
                },
              ]
            );
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning, timeLeft, mode, customWorkTime, customBreakTime]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <LinearGradient
      colors={mode === "work" ? colors.workGradient : colors.breakGradient}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={styles.contentContainer}>
        <View style={styles.headerContainer}>
          <TouchableOpacity
            style={[styles.themeButton, { backgroundColor: colors.surface }]}
            onPress={toggleTheme}
            activeOpacity={0.8}
          >
            <ThemedText style={[styles.themeButtonText, { color: colors.text }]}>
              {theme === 'light' ? '🌙' : '☀️'}
            </ThemedText>
          </TouchableOpacity>
          
          <ThemedText type="title" style={[styles.title, { color: 'white' }]}>
            🍅 Pomodoro Timer
          </ThemedText>
          
          <View style={[styles.modeContainer, { backgroundColor: 'rgba(255, 255, 255, 0.2)' }]}>
            <ThemedText type="subtitle" style={[styles.modeText, { color: 'white' }]}>
              {mode === "work" ? "⏰ Час роботи" : "☕ Час перерви"}
            </ThemedText>
          </View>
        </View>
        
        <View style={styles.timerContainer}>
          <View style={[styles.timerCircle, { borderColor: mode === "work" ? '#4CAF50' : '#FF9800' }]}>
            <ThemedText type="title" style={[styles.timerText, { color: 'white' }]}>
              {formatTime(timeLeft)}
            </ThemedText>
          </View>
        </View>
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: isRunning ? '#f44336' : colors.buttonColors.start }]}
            onPress={isRunning ? stopTimer : startTimer}
            activeOpacity={0.8}
          >
            <ThemedText style={styles.buttonText}>
              {isRunning ? "⏸️ Пауза" : "▶️ Старт"}
            </ThemedText>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.buttonColors.reset }]}
            onPress={resetTimer}
            activeOpacity={0.8}
          >
            <ThemedText style={styles.buttonText}>🔄 Скинути</ThemedText>
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.buttonColors.switch }]}
          onPress={switchMode}
          activeOpacity={0.8}
        >
          <ThemedText style={styles.buttonText}>
            {mode === "work" ? "☕ Перерва" : "⏰ Робота"}
          </ThemedText>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.buttonColors.settings, marginTop: 15 }]}
          onPress={() => setShowSettings(true)}
          activeOpacity={0.8}
        >
          <ThemedText style={styles.buttonText}>⚙️ Налаштування</ThemedText>
        </TouchableOpacity>
      </View>
      <Modal
        visible={showSettings}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowSettings(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <ThemedText type="subtitle" style={[styles.modalTitle, { color: colors.text }]}>
              ⚙️ Налаштування таймера
            </ThemedText>
            
            <View style={styles.inputContainer}>
              <ThemedText style={[styles.inputLabel, { color: colors.text }]}>
                ⏰ Час роботи (хвилини):
              </ThemedText>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.text 
                }]}
                value={customWorkTime.toString()}
                onChangeText={(text) => setCustomWorkTime(parseInt(text) || 0)}
                keyboardType="numeric"
                placeholder="25"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
            
            <View style={styles.inputContainer}>
              <ThemedText style={[styles.inputLabel, { color: colors.text }]}>
                ☕ Час перерви (хвилини):
              </ThemedText>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.text 
                }]}
                value={customBreakTime.toString()}
                onChangeText={(text) => setCustomBreakTime(parseInt(text) || 0)}
                keyboardType="numeric"
                placeholder="5"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
            
            <View style={styles.modalButtonContainer}>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.buttonColors.cancel }]}
                onPress={() => setShowSettings(false)}
                activeOpacity={0.8}
              >
                <ThemedText style={styles.buttonText}>❌ Скасувати</ThemedText>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.buttonColors.save }]}
                onPress={saveSettings}
                activeOpacity={0.8}
              >
                <ThemedText style={styles.buttonText}>✅ Зберегти</ThemedText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: width,
    height: height,
  },
  contentContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 40,
    position: 'relative',
  },
  themeButton: {
    position: 'absolute',
    top: -70,
    right: -60,
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  themeButtonText: {
    fontSize: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  modeContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  modeText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  timerCircle: {
    width: 150,
    height: 150,
    borderRadius: 100,
    borderWidth: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.8,
    shadowRadius: 12,
    elevation: 8,
  },
  timerText: {
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    fontFamily: 'monospace',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    minWidth: 1800,
    gap: 15,
    marginBottom: 15,
  },
  button: {
    borderRadius: 2,
    minWidth: 120,
    paddingHorizontal: 15,
    paddingVertical: 50,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 6,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    maxWidth: 350,
    borderRadius: 20,
    padding: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 20,
  },
  modalTitle: {
    textAlign: 'center',
    marginBottom: 25,
    fontSize: 22,
    fontWeight: 'bold',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    marginBottom: 8,
    fontSize: 16,
    fontWeight: '600',
  },
  input: {
    borderWidth: 2,
    borderRadius: 15,
    padding: 15,
    fontSize: 16,
    textAlign: 'center',
  },
  modalButtonContainer: {
    flexDirection: 'row',
    gap: 15,
    justifyContent: 'center',
    marginTop: 10,
  },
});
