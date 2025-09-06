# Quizio - Advanced Quiz Game

A responsive, accessible quiz application built with vanilla HTML, CSS, and JavaScript. Features an advanced glassmorphism UI, multiple difficulty levels, real-time scoring, and comprehensive accessibility support.

![Quizio Screenshot](https://via.placeholder.com/800x400/6366f1/ffffff?text=Quizio+Quiz+Game)

## 🚀 Features

### Core Functionality
- **Question Engine**: Load questions from JSON with randomization
- **Multiple Difficulty Levels**: Easy, Medium, Hard across different categories
- **Real-time Timer**: Animated progress ring with countdown
- **Scoring System**: Points-based scoring with accuracy tracking
- **Lifelines**: 50/50, Skip, and Extra Time options
- **Review Mode**: Detailed answer review with explanations

### Advanced UI
- **Glassmorphism Design**: Modern translucent cards with blur effects
- **Dark/Light Themes**: Automatic system detection with manual toggle
- **Responsive Layout**: Mobile-first design with breakpoints at 360px, 768px, 1024px, 1440px
- **Micro-interactions**: Smooth animations and hover effects
- **Progress Indicators**: Visual progress bars and question counters

### Accessibility (A11y)
- **Keyboard Navigation**: Full Tab/Shift+Tab support with Enter/Space activation
- **ARIA Roles**: Proper semantic markup for screen readers
- **High Contrast**: Support for high contrast mode
- **Focus Management**: Clear focus indicators and logical tab order
- **Reduced Motion**: Respects `prefers-reduced-motion` setting

### Performance
- **Lighthouse Score**: Optimized for 90+ performance on mobile
- **No External Dependencies**: Self-contained with no CDN requirements
- **Efficient Animations**: CSS transforms and requestAnimationFrame
- **Lazy Loading**: Questions loaded asynchronously with fallback

## 📁 File Structure

```
/
├── index.html          # Main HTML file
├── styles.css          # Advanced CSS with glassmorphism
├── app.js             # Core JavaScript functionality
├── questions.json     # Question database (40 questions)
└── README.md          # This file
```

## 🛠️ Setup & Installation

### Quick Start
1. **Clone or Download** the project files
2. **Open** `index.html` in any modern web browser
3. **Start Quizzing!** No server or build process required

### Local Development
```bash
# Clone the repository
git clone <repository-url>
cd quizio

# Serve locally (optional, for CORS-free development)
python -m http.server 8000
# or
npx serve .
```

### Browser Requirements
- **Modern Browsers**: Chrome 60+, Firefox 55+, Safari 12+, Edge 79+
- **JavaScript**: ES6+ support required
- **CSS**: CSS Grid and Flexbox support
- **Audio**: Web Audio API for sound effects

## 🎮 How to Play

### Starting a Quiz
1. **Select Settings**: Choose difficulty, category, and question count
2. **Click Start Quiz**: Questions will be randomized and loaded
3. **Answer Questions**: Click options or use keyboard (1-4 keys)
4. **Use Lifelines**: 50/50, Skip, or Extra Time (once each)
5. **Review Results**: See your score, accuracy, and time taken

### Controls
- **Mouse**: Click to select options and navigate
- **Keyboard**: 
  - `1-4`: Select answer options
  - `Enter/Space`: Confirm selection or next question
  - `Escape`: Return to home screen
  - `Tab`: Navigate between elements

### Scoring
- **Correct Answer**: +10 points
- **Incorrect Answer**: 0 points
- **Time Bonus**: No time bonus (focus on accuracy)
- **Lifelines**: No penalty for using lifelines

## ⚙️ Configuration

### Question Database
Edit `questions.json` to add or modify questions:

```json
{
  "id": "unique-id",
  "category": "JavaScript|HTML|CSS|General",
  "difficulty": "easy|medium|hard",
  "question": "Your question text?",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "answerIndex": 0,
  "explanation": "Why this answer is correct."
}
```

### Settings
The app automatically saves your preferences:
- **Theme**: Light, Dark, or Auto (system)
- **Sound**: Enable/disable audio feedback
- **Difficulty**: Filter by difficulty level
- **Category**: Filter by subject category
- **Question Count**: 5-20 questions per quiz
- **Timer Duration**: 15-45 seconds per question

## 🎨 Customization

### Themes
Modify CSS variables in `styles.css`:

```css
:root {
  --accent-primary: #6366f1;    /* Primary color */
  --accent-secondary: #8b5cf6;  /* Secondary color */
  --bg-primary: #f8fafc;        /* Background */
  --text-primary: #1e293b;      /* Text color */
}
```

### Branding
Update the app title in `index.html`:
```html
<h1 class="app-title">Your Quiz App</h1>
```

### Sounds
Modify the sound system in `app.js`:
```javascript
playSound(type) {
  // Customize frequency and duration
  const frequencies = {
    correct: 800,
    incorrect: 300,
    timer: 1000
  };
}
```

## 📊 Question Categories

### JavaScript (10 questions)
- Basic syntax and operators
- Data types and variables
- Functions and closures
- Advanced concepts (ES6+)

### HTML (10 questions)
- Basic elements and structure
- Forms and inputs
- Semantic HTML5
- Accessibility attributes

### CSS (10 questions)
- Selectors and properties
- Layout and positioning
- Responsive design
- Advanced features

### General Knowledge (10 questions)
- Geography and capitals
- Science and nature
- History and culture
- Literature and arts

## 🔧 Technical Details

### Architecture
- **Vanilla JavaScript**: No frameworks or libraries
- **Modular Design**: Separated concerns with clear interfaces
- **State Management**: Single state object with reactive updates
- **Event-Driven**: Clean event handling with proper cleanup

### Performance Optimizations
- **Debounced Handlers**: Prevent excessive function calls
- **Efficient Animations**: CSS transforms over layout changes
- **Lazy Loading**: Questions loaded on demand
- **Memory Management**: Proper cleanup of timers and listeners

### Browser Compatibility
- **Modern Features**: Uses latest web standards
- **Progressive Enhancement**: Graceful degradation for older browsers
- **Polyfills**: None required for target browsers
- **Fallbacks**: Offline question set included

## 🧪 Testing

### Manual Testing
- **Cross-browser**: Test in Chrome, Firefox, Safari, Edge
- **Responsive**: Check all breakpoints (360px, 768px, 1024px, 1440px)
- **Accessibility**: Use keyboard navigation and screen readers
- **Performance**: Run Lighthouse audits

### Test Data Attributes
The app includes `data-testid` attributes for automated testing:
- `loading-screen`
- `home-screen`
- `quiz-screen`
- `timer-container`
- `current-score`
- `option-0`, `option-1`, etc.

## 🐛 Troubleshooting

### Common Issues

**Questions not loading:**
- Check browser console for errors
- Ensure `questions.json` is in the same directory
- Verify JSON syntax is valid

**Timer not working:**
- Check if JavaScript is enabled
- Ensure browser supports Web Audio API
- Try refreshing the page

**Styling issues:**
- Clear browser cache
- Check CSS file is loading
- Verify browser supports CSS Grid/Flexbox

**Sound not playing:**
- Check browser audio permissions
- Ensure sound is enabled in settings
- Try clicking on the page first (user interaction required)

### Browser Support
- **Chrome**: 60+ ✅
- **Firefox**: 55+ ✅
- **Safari**: 12+ ✅
- **Edge**: 79+ ✅
- **IE**: Not supported ❌

## 📈 Performance Metrics

### Lighthouse Scores (Target)
- **Performance**: 90+
- **Accessibility**: 90+
- **Best Practices**: 90+
- **SEO**: 90+

### Bundle Size
- **HTML**: ~15KB
- **CSS**: ~25KB
- **JavaScript**: ~35KB
- **Questions**: ~8KB
- **Total**: ~83KB (uncompressed)

## 🤝 Contributing

### Adding Questions
1. Edit `questions.json`
2. Follow the existing schema
3. Ensure balanced difficulty distribution
4. Test with different settings

### Improving Accessibility
1. Test with screen readers
2. Verify keyboard navigation
3. Check color contrast ratios
4. Validate ARIA attributes

### Performance Optimization
1. Profile with browser dev tools
2. Optimize animations
3. Reduce bundle size
4. Improve loading times

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- **Design Inspiration**: Modern glassmorphism trends
- **Accessibility**: WCAG 2.1 guidelines
- **Performance**: Web.dev best practices
- **Questions**: Curated from various educational sources

---

**Built with ❤️ using vanilla HTML, CSS, and JavaScript**

For questions or support, please open an issue in the repository.
