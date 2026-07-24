import { Dimensions } from "react-native";

export const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

export const SHOW_FPS = true;

export const SLIDES = [
  {
    title: "Launch in seconds",
    subtitle: "Spin up a workspace and go from idea to orbit before your coffee cools.",
    color: "#7C5CFF",
  },
  {
    title: "Blazingly fast",
    subtitle: "Every frame runs on the UI thread. Two thousand particles, zero jank.",
    color: "#FFB800",
  },
  {
    title: "Made with love",
    subtitle: "Crafted details everywhere, even this heart is 2000 tiny stars.",
    color: "#FF4D6D",
  },
] as const;

export const SLIDE_COLORS = SLIDES.map((slide) => slide.color);

export const BACKGROUND_COLOR = "#0A0A0F";
