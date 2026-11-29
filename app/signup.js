import { useState } from "react";
import {
  Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from "react-native";
import { Link, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { RADIUS } from "../constants/theme";

export default function SignupScreen() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function createProfile() {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password || !confirmPassword) {
      Alert.alert("A little more information", "Please complete every field.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      Alert.alert("Check your email", "Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      Alert.alert("Choose a stronger password", "Use at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Passwords do not match", "Please enter the same password twice.");
      return;
    }

    try {
      setBusy(true);
      const existingText = await AsyncStorage.getItem("stylemate-profile");
      const existingProfile = existingText ? JSON.parse(existingText) : null;

      if (existingProfile && existingProfile.email === cleanEmail) {
        const existingPassword = await SecureStore.getItemAsync(
          "stylemate-password:" + cleanEmail
        );

        if (existingPassword) {
          Alert.alert(
            "You already have a StyleMate profile",
            "This email is already registered on this device. Please log in instead of creating another profile.",
            [
              { text: "Not now", style: "cancel" },
              { text: "Go to login", onPress: () => router.replace("/login") },
            ]
          );
          return;
        }
      }

      if (existingProfile && existingProfile.email !== cleanEmail) {
        Alert.alert(
          "A profile already exists",
          "This app currently supports one local profile on this device. Log in with the saved email instead."
        );
        return;
      }

      const now = new Date().toISOString();
      const profile = {
        ...(existingProfile || {}),
        name: cleanName,
        email: cleanEmail,
        createdAt: existingProfile?.createdAt || now,
        lastLoginAt: now,
        loginCount: (existingProfile?.loginCount || 0) + 1,
      };

      await SecureStore.setItemAsync("stylemate-password:" + cleanEmail, password);
      await AsyncStorage.setItem("stylemate-profile", JSON.stringify(profile));
      await AsyncStorage.setItem("stylemate-session", "true");

      const savedHistory = await AsyncStorage.getItem("stylemate-login-history");
      const history = savedHistory ? JSON.parse(savedHistory) : [];
      await AsyncStorage.setItem(
        "stylemate-login-history",
        JSON.stringify([
          { action: existingProfile ? "password_added" : "profile_created", email: cleanEmail, at: now },
          ...(Array.isArray(history) ? history : []),
        ].slice(0, 50))
      );

      router.replace("/(tabs)");
    } catch (error) {
      console.error("Profile creation failed:", error);
      Alert.alert("Couldn't create your profile", "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.screen} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <Link href="/welcome" asChild><Pressable><Text style={styles.back}>←  BACK TO STYLEMATE</Text></Pressable></Link>
          <View style={styles.heading}>
            <Text style={styles.eyebrow}>LET'S MAKE THIS YOUR SPACE</Text>
            <Text style={styles.title}>A wardrobe that{"\n"}feels like you.</Text>
            <Text style={styles.description}>Create your profile and keep your personal style saved on this device.</Text>
          </View>
          <View style={styles.formCard}>
            <Text style={styles.label}>YOUR NAME</Text>
            <TextInput value={name} onChangeText={setName} placeholder="How should we call you?" placeholderTextColor="#A29A92" autoCapitalize="words" style={styles.input} returnKeyType="next" />
            <Text style={[styles.label, styles.fieldGap]}>EMAIL ADDRESS</Text>
            <TextInput value={email} onChangeText={setEmail} placeholder="you@example.com" placeholderTextColor="#A29A92" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} style={styles.input} returnKeyType="next" />
            <Text style={[styles.label, styles.fieldGap]}>PASSWORD (MINIMUM 8 CHARACTERS)</Text>
            <TextInput value={password} onChangeText={setPassword} placeholder="Create a password" placeholderTextColor="#A29A92" secureTextEntry style={styles.input} returnKeyType="next" />
            <Text style={[styles.label, styles.fieldGap]}>CONFIRM PASSWORD</Text>
            <TextInput value={confirmPassword} onChangeText={setConfirmPassword} placeholder="Enter it again" placeholderTextColor="#A29A92" secureTextEntry style={styles.input} returnKeyType="done" onSubmitEditing={createProfile} />
            <Pressable style={[styles.primaryButton, busy && styles.disabled]} onPress={createProfile} disabled={busy}>
              <Text style={styles.primaryText}>{busy ? "Creating your profile…" : "Create my profile"}</Text>
              <Text style={styles.arrow}>→</Text>
            </Pressable>
            <View style={styles.bottom}>
              <Text style={styles.bottomText}>Already joined? </Text>
              <Link href="/login" asChild><Pressable><Text style={styles.link}>Log in</Text></Pressable></Link>
            </View>
          </View>
          <View style={styles.privacyCard}>
            <Text style={styles.privacyTitle}>Your style stays yours.</Text>
            <Text style={styles.privacyText}>Your password is kept in the device's secure storage. Your wardrobe, photos, favourites and history remain on this device. This is not a cloud account.</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FFFFFF" },
  keyboard: { flex: 1, backgroundColor: "#FFFFFF" },
  screen: { flexGrow: 1, paddingHorizontal: 19, paddingTop: 21, paddingBottom: 30 },
  back: { color: "#77716B", fontSize: 7, fontWeight: "900", letterSpacing: 1.1, marginBottom: 15 },
  heading: { marginTop: 12 },
  eyebrow: { color: "#98775F", fontSize: 7, fontWeight: "900", letterSpacing: 1.4 },
  title: { color: "#171717", fontSize: 32, lineHeight: 35, fontWeight: "900", letterSpacing: -1.2, marginTop: 7 },
  description: { color: "#706A64", fontSize: 10, lineHeight: 16, marginTop: 8 },
  formCard: { backgroundColor: "#F5F2EF", borderRadius: 17, padding: 15, marginTop: 19 },
  label: { color: "#77716B", fontSize: 7, fontWeight: "900", letterSpacing: 1.2, marginBottom: 8 },
  fieldGap: { marginTop: 13 },
  input: { height: 47, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E3DDD7", borderRadius: 11, paddingHorizontal: 13, color: "#171717", fontSize: 11 },
  primaryButton: { minHeight: 50, backgroundColor: "#171717", borderRadius: RADIUS.pill, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 17 },
  primaryText: { color: "#FFFFFF", fontSize: 10, fontWeight: "900" },
  arrow: { color: "#FFFFFF", fontSize: 19 },
  bottom: { flexDirection: "row", justifyContent: "center", marginTop: 17 },
  bottomText: { color: "#77716B", fontSize: 9 },
  link: { color: "#171717", fontSize: 9, fontWeight: "900" },
  privacyCard: { backgroundColor: "#F5F2EF", padding: 14, borderRadius: 14, marginTop: 17 },
  privacyTitle: { color: "#171717", fontSize: 10, fontWeight: "900" },
  privacyText: { color: "#716A64", fontSize: 8, lineHeight: 13, marginTop: 5 },
  disabled: { opacity: 0.55 },
});
