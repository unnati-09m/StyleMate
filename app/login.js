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

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function login() {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      Alert.alert("Enter your details", "Please enter your email and password.");
      return;
    }

    try {
      setBusy(true);
      const savedText = await AsyncStorage.getItem("stylemate-profile");
      const profile = savedText ? JSON.parse(savedText) : null;

      if (!profile || profile.email !== cleanEmail) {
        Alert.alert("Profile not found", "No StyleMate profile with this email exists on this device.");
        return;
      }

      const savedPassword = await SecureStore.getItemAsync("stylemate-password:" + cleanEmail);
      if (!savedPassword) {
        Alert.alert(
          "Set up your password",
          "This profile was created before password login was added. Choose Create Profile and use the same email to add a password. Your wardrobe will be kept."
        );
        return;
      }
      if (savedPassword !== password) {
        Alert.alert("Incorrect password", "Please check your password and try again.");
        return;
      }

      const now = new Date().toISOString();
      const updatedProfile = {
        ...profile,
        lastLoginAt: now,
        loginCount: (profile.loginCount || 0) + 1,
      };
      const savedHistory = await AsyncStorage.getItem("stylemate-login-history");
      const history = savedHistory ? JSON.parse(savedHistory) : [];
      await AsyncStorage.setItem("stylemate-profile", JSON.stringify(updatedProfile));
      await AsyncStorage.setItem(
        "stylemate-login-history",
        JSON.stringify([
          { action: "login", email: cleanEmail, at: now },
          ...(Array.isArray(history) ? history : []),
        ].slice(0, 50))
      );
      await AsyncStorage.setItem("stylemate-session", "true");
      router.replace("/(tabs)");
    } catch (error) {
      console.error("Profile login failed:", error);
      Alert.alert("Couldn't open your profile", "Please try again.");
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
            <Text style={styles.eyebrow}>WELCOME BACK</Text>
            <Text style={styles.title}>Your wardrobe{"\\n"}missed you.</Text>
            <Text style={styles.description}>Log in with the email and password you used when creating your profile.</Text>
          </View>
          <View style={styles.formCard}>
            <Text style={styles.label}>EMAIL ADDRESS</Text>
            <TextInput value={email} onChangeText={setEmail} placeholder="you@example.com" placeholderTextColor="#A29A92" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} style={styles.input} returnKeyType="next" />
            <Text style={[styles.label, styles.fieldGap]}>PASSWORD</Text>
            <TextInput value={password} onChangeText={setPassword} placeholder="Your password" placeholderTextColor="#A29A92" secureTextEntry style={styles.input} returnKeyType="done" onSubmitEditing={login} />
            <Pressable style={[styles.primaryButton, busy && styles.disabled]} onPress={login} disabled={busy}>
              <Text style={styles.primaryText}>{busy ? "Opening your profile…" : "Continue to StyleMate"}</Text>
              <Text style={styles.arrow}>→</Text>
            </Pressable>
            <View style={styles.bottom}>
              <Text style={styles.bottomText}>New to StyleMate? </Text>
              <Link href="/signup" asChild><Pressable><Text style={styles.link}>Create a profile</Text></Pressable></Link>
            </View>
          </View>
          <View style={styles.infoBlock}>
            <Text style={styles.infoEyebrow}>YOUR PERSONAL SPACE</Text>
            <Text style={styles.infoTitle}>Everything stays together.</Text>
            <View style={styles.infoRow}><Text style={styles.infoNumber}>01</Text><Text style={styles.infoText}>Your clothing photos and details stay in your wardrobe.</Text></View>
            <View style={styles.infoRow}><Text style={styles.infoNumber}>02</Text><Text style={styles.infoText}>Build outfits from pieces you have already added.</Text></View>
            <View style={styles.infoRow}><Text style={styles.infoNumber}>03</Text><Text style={styles.infoText}>Your saved looks and wear history are kept on this device.</Text></View>
          </View>
          <Text style={styles.note}>StyleMate uses a local profile on this device. It does not create an online account or sync between devices.</Text>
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
  fieldGap: { marginTop: 14 },
  input: { height: 49, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E3DDD7", borderRadius: 11, paddingHorizontal: 13, color: "#171717", fontSize: 11 },
  primaryButton: { minHeight: 50, backgroundColor: "#171717", borderRadius: RADIUS.pill, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 17 },
  primaryText: { color: "#FFFFFF", fontSize: 10, fontWeight: "900" },
  arrow: { color: "#FFFFFF", fontSize: 19 },
  bottom: { flexDirection: "row", justifyContent: "center", marginTop: 17 },
  bottomText: { color: "#77716B", fontSize: 9 },
  link: { color: "#171717", fontSize: 9, fontWeight: "900" },
  infoBlock: { marginTop: 25, borderTopWidth: 1, borderTopColor: "#E8E3DE", paddingTop: 17 },
  infoEyebrow: { color: "#98775F", fontSize: 7, fontWeight: "900", letterSpacing: 1.3 },
  infoTitle: { color: "#171717", fontSize: 17, fontWeight: "900", marginTop: 6, marginBottom: 8 },
  infoRow: { flexDirection: "row", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#EEEAE6", gap: 10 },
  infoNumber: { color: "#A08774", fontSize: 8, fontWeight: "900", paddingTop: 1 },
  infoText: { color: "#6F6963", fontSize: 9, lineHeight: 14, flex: 1 },
  note: { color: "#837970", fontSize: 7, lineHeight: 12, textAlign: "center", marginTop: 16, paddingHorizontal: 8 },
  disabled: { opacity: 0.55 },
});
