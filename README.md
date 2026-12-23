# Count Those Numbers

A fun and challenging memory game where you need to remember and calculate sequences of numbers. Built with React, TypeScript, and Three.js.

## Features

- 🎯 Three difficulty levels, and levels that keep getting faster
- 🎨 Three styles: Wild, 3D and Calm
- 📱 Works on phones, tablets and desktops: touch keypad or physical keyboard
- 📦 Installable from the browser, and playable offline
- 🏆 Top 10 scores per difficulty, kept on your device
- 🔊 Sound effects, vibration and reduced-motion support

There is no backend, account or configuration.

## Tech Stack

- React 19 with Vite and TypeScript
- Tailwind CSS
- Three.js/React Three Fiber (loaded only for the 3D style)
- Zustand for settings and scores, saved in localStorage

## Getting Started

You need Node.js 20.19+ or 22.12+.

```bash
git clone https://github.com/Krugou/countthosenumbers.git
cd countthosenumbers
npm install
npm run dev
```

The `mobile/` (Expo) and `desktop/` (Tauri) folders are unfinished prototypes. To play on either
kind of device, install the web game from the browser.

## Game Rules

1. Choose your difficulty (Easy, Medium, Hard) and how many numbers to start with
2. Watch the sequence of numbers that appear, one at a time
3. Add them up in your head
4. Enter the sum within 20 seconds
5. A correct answer takes you to the next level: numbers appear faster, and every second level adds one more
6. A wrong answer or running out of time ends the game

Each correct answer scores points based on:
   - Level (base points grow 1.5x per level)
   - Remaining time (time bonus)
   - Current streak (streak bonus)
   - Difficulty (1x, 1.5x or 2x multiplier)

## Development

### Project Structure

```
src/
├── components/     # React components
├── contexts/      # React contexts
├── hooks/         # Custom hooks
├── types/         # TypeScript types
└── utils/         # Utility functions
```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npx playwright test` - Run the browser tests

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Three.js for 3D graphics
- React Spring for animations
- Tailwind CSS for styling
- All contributors and supporters
