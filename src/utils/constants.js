export const MOODS = [
  { id: 'joyful', label: 'Joyful', emoji: '☀️', color: '#c9924a' },
  { id: 'calm', label: 'Calm', emoji: '🌿', color: '#7d9a80' },
  { id: 'reflective', label: 'Reflective', emoji: '🌙', color: '#8b83b5' },
  { id: 'grateful', label: 'Grateful', emoji: '🤍', color: '#b98c7c' },
  { id: 'energetic', label: 'Energetic', emoji: '⚡', color: '#c97b52' },
  { id: 'sad', label: 'Low', emoji: '🌧️', color: '#7c92a8' },
  { id: 'anxious', label: 'Anxious', emoji: '🌀', color: '#a88a72' },
]

export const WEATHER = ['Sunny', 'Cloudy', 'Rainy', 'Snowy', 'Windy', 'Warm', 'Cool']

export const QUOTES = [
  { text: 'The days that make us happy make us wise.', author: 'John Masefield' },
  { text: 'There is no such thing as a small act of awareness.', author: 'Thich Nhat Hanh' },
  { text: 'How we spend our days is, of course, how we spend our lives.', author: 'Annie Dillard' },
  { text: 'Keep a diary, and someday it will keep you.', author: 'Mae West' },
  { text: 'Memory is a way of holding on to the things you love.', author: 'Carol Brennan' },
  { text: 'The more grateful I am, the more beauty I see.', author: 'Mary Davis' },
  { text: 'Life is made of ever so many partings welded together.', author: 'Charles Dickens' },
]

export const moodById = (id) => MOODS.find((m) => m.id === id)
