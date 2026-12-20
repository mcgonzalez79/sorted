// Item categories, each with its own pastel (see the Style 1 design).
export const CATEGORIES = [
  { key: 'school', label: 'School', color: 'var(--blue)' },
  { key: 'home', label: 'Home', color: 'var(--peach)' },
  { key: 'fun', label: 'Fun', color: 'var(--pink)' },
  { key: 'me', label: 'Me', color: 'var(--lavender)' },
];

export const categoryOf = (key) => CATEGORIES.find((c) => c.key === key) || null;

// Emoji a kid can stick on a task. Kept short so it fits one scrolling row.
export const EMOJI = ['📚', '✏️', '🧪', '🎨', '🎵', '⚽', '🎮', '🧹', '🐶', '🛒', '🎂', '💡', '🧺', '🦷', '💪', '⭐'];
