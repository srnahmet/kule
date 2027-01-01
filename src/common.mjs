export const categories = [
  "Genel Kültür",
  "Bilim ve Teknoloji",
  "Tarih",
  "Coğrafya",
  "Spor ve Oyun",
  "Sanat ve Popüler Kültür",
];
export const levels = ["Kolay", "Orta", "Zor"];
export const scenarios = {
  normal: "Normal yarış",
  spread: "Uzak katlar",
  lift: "Asansör yarışı",
  final: "Çatı finali",
  share: "Birinciliği paylaşma",
};
export const icons = [
  "🦊",
  "🐧",
  "🐰",
  "🐸",
  "🐱",
  "🐼",
  "🐯",
  "🐵",
  "🐻",
  "🐨",
  "🦉",
  "🐙",
];
export const colors = [
  "#e33750",
  "#0066e0",
  "#9041d9",
  "#008a4e",
  "#cb5600",
  "#006878",
  "#90526e",
  "#543ccd",
  "#8c5127",
  "#c6128c",
  "#536521",
  "#784029",
];
export const maxPlayers = 12;
export const teams = ["Şimşek", "Yıldız", "Alev", "Dalga", "Çınar", "Kartal"];
export const stops = (n) =>
  [0.2, 0.5, 0.8].map((p) => Math.min(n - 2, Math.round(n * p)));
export const defaults = {
  height: 24,
  mode: false,
  bet: false,
  level: 1,
  cats: [0, 1, 2, 3, 4, 5],
  vote: 10,
  question: 18,
  number: 20,
};
export const ranges = {
  height: [8, 32],
  level: [0, 2],
  vote: [6, 20],
  question: [10, 35],
  number: [12, 45],
};
