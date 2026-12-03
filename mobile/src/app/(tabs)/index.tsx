import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Bob } from "@/components/Bob";
import { Button } from "@/components/ui";
import { colors, fonts, radius, space, type } from "@/theme";

const steps = [
  "Lägg till det du har hemma under Råvaror.",
  "Tryck på Laga och välj vad du är sugen på.",
  "Spara förslaget – eller be Bob om ett nytt.",
];

export default function Page() {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.page}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View style={styles.hero}>
        <Bob variant="welcome" size={210} accessibilityLabel="Bob Le Chef hälsar" />
        <Text style={styles.greeting}>Hej, hungrig?</Text>
        <Text style={styles.title}>Vad ska vi laga?</Text>
        <Text style={styles.lead}>
          Bob tittar i ditt förråd och föreslår något gott att laga.
        </Text>
        <Button
          label="Hitta något att laga"
          onPress={() => router.push("/generate-recipe")}
          style={styles.cta}
        />
        <Pressable
          accessibilityLabel="Visa mina råvaror"
          accessibilityRole="link"
          onPress={() => router.push("/ingredients")}
          style={({ pressed }) => [pressed ? styles.pressed : null]}
        >
          <Text style={styles.link}>Se mina råvaror</Text>
        </Pressable>
      </View>

      <View style={styles.steps}>
        <Text style={styles.stepsTitle}>Så funkar det</Text>
        {steps.map((step, index) => (
          <View key={step} style={styles.stepRow}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{index + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  page: {
    paddingHorizontal: space.xl,
    paddingTop: space.lg,
    paddingBottom: space.xxxl,
    gap: space.xxxl,
  },
  hero: {
    alignItems: "center",
    gap: space.sm,
  },
  greeting: {
    marginTop: space.sm,
    fontFamily: fonts.headingMedium,
    fontSize: type.meta,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.textMuted,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: type.display,
    lineHeight: 44,
    textAlign: "center",
    color: colors.text,
  },
  lead: {
    maxWidth: 320,
    fontSize: type.body,
    lineHeight: 24,
    textAlign: "center",
    color: colors.textMuted,
  },
  cta: {
    alignSelf: "stretch",
    marginTop: space.md,
  },
  link: {
    paddingVertical: space.sm,
    fontSize: type.list,
    fontWeight: "600",
    color: colors.brandForeground,
    textDecorationLine: "underline",
  },
  pressed: {
    opacity: 0.7,
  },
  steps: {
    gap: space.md,
  },
  stepsTitle: {
    fontFamily: fonts.heading,
    fontSize: type.sectionTitle,
    color: colors.text,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: space.md,
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    backgroundColor: colors.actionPrimary,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumberText: {
    fontFamily: fonts.headingMedium,
    fontSize: type.meta,
    color: colors.brandForeground,
  },
  stepText: {
    flex: 1,
    fontSize: type.list,
    lineHeight: 24,
    color: colors.text,
    paddingTop: 3,
  },
});
