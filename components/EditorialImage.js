
import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

export default function EditorialImage({
  source,
  style,
  resizeMode = "cover",
  fallbackLabel = "STYLEMATE",
}) {
  const [failed, setFailed] = useState(false);

  // Supports require(), image objects and URL strings.
  const imageSource =
    typeof source === "string" ? { uri: source } : source;

  return (
    <View style={[styles.frame, style]}>
      {!failed && imageSource ? (
        <Image
          source={imageSource}
          style={styles.image}
          resizeMode={resizeMode}
          onError={() => setFailed(true)}
          accessible
          accessibilityLabel={fallbackLabel}
        />
      ) : (
        <View style={styles.fallback}>
          <Text style={styles.fallbackBrand}>STYLEMATE</Text>
          <Text style={styles.fallbackText}>
            YOUR PERSONAL STYLE SPACE
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: "hidden",
    backgroundColor: "#EAE5DF",
  },

  image: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },

  fallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EAE5DF",
    padding: 20,
  },

  fallbackBrand: {
    color: "#171717",
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: 2,
  },

  fallbackText: {
    color: "#796B61",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.4,
    marginTop: 7,
  },
});
