/**
 * Quizio - Advanced Quiz Game
 * A responsive, accessible quiz application with advanced UI features
 */

class QuizApp {
    constructor() {
        this.state = {
            // Quiz state
            questions: [],
            currentQuestionIndex: 0,
            score: 0,
            selections: [],
            startTime: null,
            endTime: null,
            
            // Advanced scoring
            streak: 0,
            maxStreak: 0,
            bonusPoints: 0,
            timeBonus: 0,
            perfectAnswers: 0,
            
            // Settings
            settings: {
                difficulty: 'all',
                category: 'all',
                questionCount: 10,
                timerDuration: 20,
                theme: 'auto',
                soundEnabled: true,
                animationsEnabled: true,
                hapticFeedback: true
            },
            
            // UI state
            currentScreen: 'home',
            timer: null,
            timeRemaining: 0,
            lifelines: {
                '50-50': true,
                'skip': true,
                'time': true
            },
            
            // Advanced stats
            stats: {
                bestScore: 0,
                lastScore: 0,
                totalQuizzes: 0,
                totalQuestions: 0,
                correctAnswers: 0,
                averageTime: 0,
                bestStreak: 0,
                perfectQuizzes: 0,
                leaderboard: [],
                categoryStats: {},
                difficultyStats: {}
            }
        };
        
        this.init();
    }
    
    async init() {
        this.loadSettings();
        this.loadStats();
        this.setupEventListeners();
        this.applyTheme();
        this.updateStatsDisplay();
        
        try {
            await this.loadQuestions();
            this.hideLoadingScreen();
        } catch (error) {
            console.error('Failed to load questions:', error);
            this.showToast('Failed to load questions. Using fallback questions.', 'error');
            this.loadFallbackQuestions();
            this.hideLoadingScreen();
        }
    }
    
    // Question Loading
    async loadQuestions() {
        try {
            const response = await fetch('questions.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            this.state.questions = data;
        } catch (error) {
            throw error;
        }
    }
    
    loadFallbackQuestions() {
        this.state.questions = [
            {
                "id": "fallback-1",
                "category": "JavaScript",
                "difficulty": "easy",
                "question": "Which method converts a JSON string to an object?",
                "options": ["JSON.parse()", "JSON.stringify()", "Object.assign()", "toJSON()"],
                "answerIndex": 0,
                "explanation": "JSON.parse() converts a JSON string into a JavaScript object."
            },
            {
                "id": "fallback-2",
                "category": "HTML",
                "difficulty": "easy",
                "question": "What does HTML stand for?",
                "options": ["HyperText Markup Language", "High-level Text Markup Language", "Home Tool Markup Language", "Hyperlink and Text Markup Language"],
                "answerIndex": 0,
                "explanation": "HTML stands for HyperText Markup Language."
            },
            {
                "id": "fallback-3",
                "category": "CSS",
                "difficulty": "medium",
                "question": "Which CSS property is used to change the text color?",
                "options": ["font-color", "text-color", "color", "text-style"],
                "answerIndex": 2,
                "explanation": "The 'color' property is used to set the text color in CSS."
            }
        ];
    }
    
    // Event Listeners
    setupEventListeners() {
        // Theme toggle
        document.getElementById('theme-toggle').addEventListener('click', () => {
            this.toggleTheme();
        });
        
        // Sound toggle
        document.getElementById('sound-toggle').addEventListener('click', () => {
            this.toggleSound();
        });
        
        // Start quiz
        document.getElementById('start-quiz').addEventListener('click', () => {
            this.startQuiz();
        });
        
        // Quiz navigation
        document.getElementById('quiz-home').addEventListener('click', () => {
            this.showScreen('home');
        });
        
        document.getElementById('next-question').addEventListener('click', () => {
            this.nextQuestion();
        });
        
        // Lifelines
        document.getElementById('lifeline-50-50').addEventListener('click', () => {
            this.useLifeline('50-50');
        });
        
        document.getElementById('lifeline-skip').addEventListener('click', () => {
            this.useLifeline('skip');
        });
        
        document.getElementById('lifeline-time').addEventListener('click', () => {
            this.useLifeline('time');
        });
        
        // Results actions
        document.getElementById('retry-quiz').addEventListener('click', () => {
            this.startQuiz();
        });
        
        document.getElementById('review-answers').addEventListener('click', () => {
            this.showReview();
        });
        
        document.getElementById('results-home').addEventListener('click', () => {
            this.showScreen('home');
        });
        
        // Review navigation
        document.getElementById('review-back').addEventListener('click', () => {
            this.showScreen('results');
        });
        
        document.getElementById('review-incorrect-only').addEventListener('click', () => {
            this.toggleIncorrectOnly();
        });
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            this.handleKeyboard(e);
        });
        
        // Settings changes
        ['difficulty-select', 'category-select', 'question-count', 'timer-duration'].forEach(id => {
            document.getElementById(id).addEventListener('change', (e) => {
                this.updateSetting(id.replace('-select', ''), e.target.value);
            });
        });
    }
    
    // Screen Management
    showScreen(screenName) {
        // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.add('hidden');
        });
        
        // Show target screen
        document.getElementById(`${screenName}-screen`).classList.remove('hidden');
        this.state.currentScreen = screenName;
        
        // Update URL hash
        window.location.hash = screenName;
        
        // Screen-specific setup
        switch (screenName) {
            case 'home':
                this.updateStatsDisplay();
                break;
            case 'quiz':
                this.setupQuizScreen();
                break;
            case 'results':
                this.setupResultsScreen();
                break;
            case 'review':
                this.setupReviewScreen();
                break;
        }
    }
    
    hideLoadingScreen() {
        document.getElementById('loading-screen').style.display = 'none';
    }
    
    // Quiz Logic
    startQuiz() {
        const filteredQuestions = this.filterQuestions();
        if (filteredQuestions.length === 0) {
            this.showToast('No questions found with current filters.', 'error');
            return;
        }
        
        // Shuffle questions and take the requested amount
        const shuffledQuestions = this.shuffleArray([...filteredQuestions]);
        const questionCount = Math.min(this.state.settings.questionCount, shuffledQuestions.length);
        this.state.questions = shuffledQuestions.slice(0, questionCount);
        
        // Reset quiz state
        this.state.currentQuestionIndex = 0;
        this.state.score = 0;
        this.state.selections = [];
        this.state.startTime = Date.now();
        this.state.streak = 0;
        this.state.maxStreak = 0;
        this.state.bonusPoints = 0;
        this.state.timeBonus = 0;
        this.state.perfectAnswers = 0;
        this.state.lifelines = {
            '50-50': true,
            'skip': true,
            'time': true
        };
        
        this.showScreen('quiz');
        this.loadCurrentQuestion();
    }
    
    filterQuestions() {
        return this.state.questions.filter(question => {
            const difficultyMatch = this.state.settings.difficulty === 'all' || 
                                  question.difficulty === this.state.settings.difficulty;
            const categoryMatch = this.state.settings.category === 'all' || 
                                question.category === this.state.settings.category;
            return difficultyMatch && categoryMatch;
        });
    }
    
    loadCurrentQuestion() {
        const question = this.state.questions[this.state.currentQuestionIndex];
        if (!question) return;
        
        // Update question counter
        document.getElementById('question-counter').textContent = 
            `${this.state.currentQuestionIndex + 1} / ${this.state.questions.length}`;
        
        // Update question content
        document.getElementById('question-category').textContent = question.category;
        document.getElementById('question-difficulty').textContent = question.difficulty;
        document.getElementById('question-text').textContent = question.question;
        
        // Clear question image
        const questionImage = document.getElementById('question-image');
        questionImage.classList.add('hidden');
        questionImage.innerHTML = '';
        
        // Shuffle and display options
        const shuffledOptions = this.shuffleArray([...question.options]);
        const correctIndex = shuffledOptions.indexOf(question.options[question.answerIndex]);
        
        this.renderOptions(shuffledOptions, correctIndex);
        
        // Reset timer
        this.startTimer();
        
        // Update lifelines
        this.updateLifelines();
        
        // Disable next button
        document.getElementById('next-question').classList.add('disabled');
        document.getElementById('next-question').disabled = true;
    }
    
    renderOptions(options, correctIndex) {
        const optionsContainer = document.querySelector('.options-grid');
        optionsContainer.innerHTML = '';
        
        options.forEach((option, index) => {
            const optionButton = document.createElement('button');
            optionButton.className = 'option-button';
            optionButton.setAttribute('data-testid', `option-${index}`);
            optionButton.setAttribute('data-index', index);
            optionButton.setAttribute('data-correct', index === correctIndex);
            
            optionButton.innerHTML = `
                <span class="option-letter">${String.fromCharCode(65 + index)}</span>
                <span class="option-text">${option}</span>
            `;
            
            optionButton.addEventListener('click', () => {
                this.selectOption(optionButton, index, correctIndex);
            });
            
            optionsContainer.appendChild(optionButton);
        });
    }
    
    selectOption(button, selectedIndex, correctIndex) {
        // Disable all options
        document.querySelectorAll('.option-button').forEach(btn => {
            btn.disabled = true;
            btn.classList.add('disabled');
        });
        
        // Mark selected option
        button.classList.add('selected');
        
        // Mark correct/incorrect
        document.querySelectorAll('.option-button').forEach(btn => {
            const isCorrect = btn.getAttribute('data-correct') === 'true';
            if (isCorrect) {
                btn.classList.add('correct');
            } else if (btn.classList.contains('selected')) {
                btn.classList.add('incorrect');
            }
        });
        
        // Calculate advanced scoring
        const isCorrect = selectedIndex === correctIndex;
        const timeSpent = this.state.settings.timerDuration - this.state.timeRemaining;
        const timeBonus = Math.max(0, Math.floor(timeSpent / 2)); // 1 point per 2 seconds remaining
        
        let pointsEarned = 0;
        let bonusMessage = '';
        
        if (isCorrect) {
            // Base points
            pointsEarned = 10;
            
            // Streak bonus
            this.state.streak++;
            this.state.maxStreak = Math.max(this.state.maxStreak, this.state.streak);
            
            if (this.state.streak >= 3) {
                const streakBonus = Math.min(this.state.streak * 2, 20);
                pointsEarned += streakBonus;
                bonusMessage += ` +${streakBonus} streak bonus`;
            }
            
            // Time bonus
            if (timeBonus > 0) {
                pointsEarned += timeBonus;
                this.state.timeBonus += timeBonus;
                bonusMessage += ` +${timeBonus} time bonus`;
            }
            
            // Perfect answer bonus (answered quickly and correctly)
            if (timeSpent <= 5) {
                pointsEarned += 5;
                this.state.perfectAnswers++;
                bonusMessage += ` +5 perfect answer`;
            }
            
            this.state.score += pointsEarned;
            this.showToast(`Correct! +${pointsEarned} points${bonusMessage}`, 'success');
            this.playSound('correct');
            this.addHapticFeedback('success');
        } else {
            this.state.streak = 0;
            this.showToast('Incorrect!', 'error');
            this.playSound('incorrect');
            this.addHapticFeedback('error');
        }
        
        // Store selection with advanced data
        this.state.selections.push({
            questionIndex: this.state.currentQuestionIndex,
            selectedIndex: selectedIndex,
            correctIndex: correctIndex,
            isCorrect: isCorrect,
            timeSpent: timeSpent,
            pointsEarned: pointsEarned,
            streak: this.state.streak,
            timestamp: Date.now()
        });
        
        // Update score display with animation
        this.animateScoreUpdate();
        
        // Update streak display
        this.updateStreakDisplay();
        
        // Enable next button
        document.getElementById('next-question').classList.remove('disabled');
        document.getElementById('next-question').disabled = false;
        
        // Stop timer
        this.stopTimer();
    }
    
    nextQuestion() {
        this.state.currentQuestionIndex++;
        
        if (this.state.currentQuestionIndex >= this.state.questions.length) {
            this.finishQuiz();
        } else {
            this.loadCurrentQuestion();
        }
    }
    
    finishQuiz() {
        this.state.endTime = Date.now();
        this.stopTimer();
        
        // Update stats
        this.updateStats();
        
        this.showScreen('results');
    }
    
    // Timer Management
    startTimer() {
        this.state.timeRemaining = this.state.settings.timerDuration;
        this.updateTimerDisplay();
        
        this.state.timer = setInterval(() => {
            this.state.timeRemaining--;
            this.updateTimerDisplay();
            
            if (this.state.timeRemaining <= 0) {
                this.timeUp();
            }
        }, 1000);
    }
    
    stopTimer() {
        if (this.state.timer) {
            clearInterval(this.state.timer);
            this.state.timer = null;
        }
    }
    
    updateTimerDisplay() {
        const progress = (this.state.timeRemaining / this.state.settings.timerDuration) * 283;
        const progressCircle = document.getElementById('timer-progress');
        const timerText = document.getElementById('timer-text');
        
        progressCircle.style.strokeDashoffset = 283 - progress;
        timerText.textContent = this.state.timeRemaining;
        
        // Advanced timer visual effects
        if (this.state.timeRemaining <= 5) {
            progressCircle.classList.add('danger');
            timerText.classList.add('danger');
            if (this.state.timeRemaining <= 3) {
                this.playSound('timer-beep');
                this.addHapticFeedback('warning');
            }
        } else if (this.state.timeRemaining <= 10) {
            progressCircle.classList.remove('danger');
            progressCircle.classList.add('warning');
            timerText.classList.remove('danger');
            timerText.classList.add('warning');
        } else {
            progressCircle.classList.remove('warning', 'danger');
            timerText.classList.remove('warning', 'danger');
        }
        
        // Add pulsing effect for last 5 seconds
        if (this.state.timeRemaining <= 5) {
            document.querySelector('.timer-container').style.animation = 'timerPulse 0.5s ease-in-out infinite';
        } else {
            document.querySelector('.timer-container').style.animation = '';
        }
    }
    
    timeUp() {
        this.stopTimer();
        
        // Auto-select first option (incorrect)
        const firstOption = document.querySelector('.option-button');
        if (firstOption && !firstOption.disabled) {
            const selectedIndex = parseInt(firstOption.getAttribute('data-index'));
            const correctIndex = parseInt(firstOption.getAttribute('data-correct')) === 1 ? 0 : 
                               Array.from(document.querySelectorAll('.option-button')).findIndex(btn => 
                                   btn.getAttribute('data-correct') === 'true');
            
            this.selectOption(firstOption, selectedIndex, correctIndex);
        }
        
        this.showToast('Time\'s up!', 'warning');
    }
    
    // Lifelines
    useLifeline(type) {
        if (!this.state.lifelines[type]) {
            this.showToast('Lifeline already used!', 'error');
            this.addHapticFeedback('error');
            return;
        }
        
        switch (type) {
            case '50-50':
                this.useFiftyFifty();
                break;
            case 'skip':
                this.useSkip();
                break;
            case 'time':
                this.useExtraTime();
                break;
        }
        
        this.state.lifelines[type] = false;
        this.updateLifelines();
        this.showToast(`${type.toUpperCase()} lifeline used!`, 'success');
        this.playSound('lifeline');
        this.addHapticFeedback('success');
    }
    
    useFiftyFifty() {
        const options = document.querySelectorAll('.option-button');
        const correctIndex = Array.from(options).findIndex(btn => 
            btn.getAttribute('data-correct') === 'true');
        
        let removedCount = 0;
        options.forEach((option, index) => {
            if (index !== correctIndex && removedCount < 2) {
                option.style.opacity = '0.3';
                option.disabled = true;
                option.classList.add('disabled');
                removedCount++;
            }
        });
    }
    
    useSkip() {
        this.nextQuestion();
    }
    
    useExtraTime() {
        this.state.timeRemaining += 10;
        this.updateTimerDisplay();
    }
    
    updateLifelines() {
        Object.keys(this.state.lifelines).forEach(lifeline => {
            const button = document.getElementById(`lifeline-${lifeline}`);
            if (this.state.lifelines[lifeline]) {
                button.disabled = false;
                button.classList.remove('disabled');
            } else {
                button.disabled = true;
                button.classList.add('disabled');
            }
        });
    }
    
    // Quiz Screen Setup
    setupQuizScreen() {
        // Quiz screen is already set up when loadCurrentQuestion() is called
        // This method exists for consistency with other screen setups
    }
    
    // Results Screen
    setupResultsScreen() {
        const totalQuestions = this.state.questions.length;
        const correctAnswers = this.state.selections.filter(s => s.isCorrect).length;
        const accuracy = Math.round((correctAnswers / totalQuestions) * 100);
        const timeTaken = Math.round((this.state.endTime - this.state.startTime) / 1000);
        
        // Update score display
        document.getElementById('final-score').textContent = this.state.score;
        document.getElementById('accuracy-percentage').textContent = `${accuracy}%`;
        document.getElementById('time-taken').textContent = this.formatTime(timeTaken);
        document.getElementById('questions-answered').textContent = `${correctAnswers} / ${totalQuestions}`;
        
        // Update score message
        const scoreMessage = document.getElementById('score-message');
        const scoreDescription = document.getElementById('score-description');
        
        if (accuracy >= 90) {
            scoreMessage.textContent = 'Excellent!';
            scoreDescription.textContent = 'Outstanding performance!';
        } else if (accuracy >= 70) {
            scoreMessage.textContent = 'Good Job!';
            scoreDescription.textContent = 'Well done!';
        } else if (accuracy >= 50) {
            scoreMessage.textContent = 'Not Bad!';
            scoreDescription.textContent = 'Keep practicing!';
        } else {
            scoreMessage.textContent = 'Keep Trying!';
            scoreDescription.textContent = 'Practice makes perfect!';
        }
        
        // Update category breakdown
        this.updateCategoryBreakdown();
    }
    
    updateCategoryBreakdown() {
        const categoryStats = {};
        
        this.state.selections.forEach((selection, index) => {
            const question = this.state.questions[selection.questionIndex];
            const category = question.category;
            
            if (!categoryStats[category]) {
                categoryStats[category] = { correct: 0, total: 0 };
            }
            
            categoryStats[category].total++;
            if (selection.isCorrect) {
                categoryStats[category].correct++;
            }
        });
        
        const container = document.getElementById('category-stats');
        container.innerHTML = '';
        
        Object.entries(categoryStats).forEach(([category, stats]) => {
            const percentage = Math.round((stats.correct / stats.total) * 100);
            const statElement = document.createElement('div');
            statElement.className = 'category-stat';
            statElement.innerHTML = `
                <span class="category-name">${category}</span>
                <span class="category-score">${stats.correct}/${stats.total} (${percentage}%)</span>
            `;
            container.appendChild(statElement);
        });
    }
    
    // Review Screen
    setupReviewScreen() {
        const container = document.getElementById('review-questions');
        container.innerHTML = '';
        
        this.state.selections.forEach((selection, index) => {
            const question = this.state.questions[selection.questionIndex];
            const reviewElement = this.createReviewElement(question, selection, index);
            container.appendChild(reviewElement);
        });
    }
    
    createReviewElement(question, selection, index) {
        const element = document.createElement('div');
        element.className = 'review-question';
        
        const status = selection.isCorrect ? 'correct' : 'incorrect';
        const statusText = selection.isCorrect ? 'Correct' : 'Incorrect';
        
        element.innerHTML = `
            <div class="review-question-header">
                <span class="review-question-number">Question ${index + 1}</span>
                <span class="review-question-status ${status}">${statusText}</span>
            </div>
            <div class="review-question-text">${question.question}</div>
            <div class="review-options">
                ${question.options.map((option, optionIndex) => {
                    let className = 'review-option';
                    if (optionIndex === selection.selectedIndex) className += ' selected';
                    if (optionIndex === selection.correctIndex) className += ' correct';
                    if (optionIndex === selection.selectedIndex && !selection.isCorrect) className += ' incorrect';
                    
                    return `
                        <div class="${className}">
                            <span class="review-option-letter">${String.fromCharCode(65 + optionIndex)}</span>
                            <span class="review-option-text">${option}</span>
                        </div>
                    `;
                }).join('')}
            </div>
            ${question.explanation ? `<div class="review-explanation">${question.explanation}</div>` : ''}
        `;
        
        return element;
    }
    
    toggleIncorrectOnly() {
        const button = document.getElementById('review-incorrect-only');
        const showIncorrectOnly = button.classList.contains('active');
        
        if (showIncorrectOnly) {
            button.classList.remove('active');
            button.textContent = 'Show Incorrect Only';
            this.setupReviewScreen();
        } else {
            button.classList.add('active');
            button.textContent = 'Show All Questions';
            this.showIncorrectOnly();
        }
    }
    
    showIncorrectOnly() {
        const container = document.getElementById('review-questions');
        container.innerHTML = '';
        
        this.state.selections
            .filter(selection => !selection.isCorrect)
            .forEach((selection, index) => {
                const question = this.state.questions[selection.questionIndex];
                const reviewElement = this.createReviewElement(question, selection, selection.questionIndex);
                container.appendChild(reviewElement);
            });
    }
    
    // Settings Management
    toggleTheme() {
        const currentTheme = this.state.settings.theme;
        let newTheme;
        
        switch (currentTheme) {
            case 'light':
                newTheme = 'dark';
                break;
            case 'dark':
                newTheme = 'auto';
                break;
            default:
                newTheme = 'light';
        }
        
        this.state.settings.theme = newTheme;
        this.applyTheme();
        this.saveSettings();
    }
    
    applyTheme() {
        const { theme } = this.state.settings;
        
        if (theme === 'auto') {
            document.documentElement.removeAttribute('data-theme');
        } else {
            document.documentElement.setAttribute('data-theme', theme);
        }
    }
    
    toggleSound() {
        this.state.settings.soundEnabled = !this.state.settings.soundEnabled;
        this.saveSettings();
        this.updateSoundButton();
    }
    
    updateSoundButton() {
        const button = document.getElementById('sound-toggle');
        const icon = button.querySelector('.sound-icon');
        
        if (this.state.settings.soundEnabled) {
            icon.innerHTML = '<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>';
        } else {
            icon.innerHTML = '<path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>';
        }
    }
    
    updateSetting(key, value) {
        this.state.settings[key] = value;
        this.saveSettings();
    }
    
    // Advanced Stats Management
    updateStats() {
        const totalQuestions = this.state.questions.length;
        const correctAnswers = this.state.selections.filter(s => s.isCorrect).length;
        const score = this.state.score;
        const accuracy = Math.round((correctAnswers / totalQuestions) * 100);
        const timeTaken = Math.round((this.state.endTime - this.state.startTime) / 1000);
        
        // Update basic stats
        this.state.stats.lastScore = score;
        this.state.stats.totalQuizzes++;
        this.state.stats.totalQuestions += totalQuestions;
        this.state.stats.correctAnswers += correctAnswers;
        
        // Update best scores
        if (score > this.state.stats.bestScore) {
            this.state.stats.bestScore = score;
        }
        
        if (this.state.maxStreak > this.state.stats.bestStreak) {
            this.state.stats.bestStreak = this.state.maxStreak;
        }
        
        // Perfect quiz tracking
        if (accuracy === 100) {
            this.state.stats.perfectQuizzes++;
        }
        
        // Update average time
        const totalTime = this.state.stats.averageTime * (this.state.stats.totalQuizzes - 1) + timeTaken;
        this.state.stats.averageTime = Math.round(totalTime / this.state.stats.totalQuizzes);
        
        // Update category stats
        this.state.selections.forEach(selection => {
            const question = this.state.questions[selection.questionIndex];
            const category = question.category;
            const difficulty = question.difficulty;
            
            if (!this.state.stats.categoryStats[category]) {
                this.state.stats.categoryStats[category] = { correct: 0, total: 0 };
            }
            if (!this.state.stats.difficultyStats[difficulty]) {
                this.state.stats.difficultyStats[difficulty] = { correct: 0, total: 0 };
            }
            
            this.state.stats.categoryStats[category].total++;
            this.state.stats.difficultyStats[difficulty].total++;
            
            if (selection.isCorrect) {
                this.state.stats.categoryStats[category].correct++;
                this.state.stats.difficultyStats[difficulty].correct++;
            }
        });
        
        // Add to leaderboard with advanced data
        this.state.stats.leaderboard.push({
            score: score,
            accuracy: accuracy,
            date: new Date().toISOString(),
            questions: totalQuestions,
            timeTaken: timeTaken,
            streak: this.state.maxStreak,
            perfectAnswers: this.state.perfectAnswers,
            timeBonus: this.state.timeBonus
        });
        
        // Keep only top 10
        this.state.stats.leaderboard.sort((a, b) => b.score - a.score);
        this.state.stats.leaderboard = this.state.stats.leaderboard.slice(0, 10);
        
        this.saveStats();
    }
    
    updateStatsDisplay() {
        document.getElementById('best-score').textContent = this.state.stats.bestScore;
        document.getElementById('last-score').textContent = this.state.stats.lastScore;
        document.getElementById('total-quizzes').textContent = this.state.stats.totalQuizzes;
        document.getElementById('best-streak').textContent = this.state.stats.bestStreak;
        document.getElementById('perfect-quizzes').textContent = this.state.stats.perfectQuizzes;
        
        // Calculate and display accuracy rate
        const accuracyRate = this.state.stats.totalQuestions > 0 
            ? Math.round((this.state.stats.correctAnswers / this.state.stats.totalQuestions) * 100)
            : 0;
        document.getElementById('accuracy-rate').textContent = `${accuracyRate}%`;
    }
    
    updateStreakDisplay() {
        const streakElement = document.getElementById('current-streak');
        streakElement.textContent = this.state.streak;
        
        // Add visual effects for high streaks
        if (this.state.streak >= 5) {
            streakElement.classList.add('hot');
            this.playSound('streak');
        } else {
            streakElement.classList.remove('hot');
        }
    }
    
    // Local Storage
    saveSettings() {
        localStorage.setItem('quizio-settings', JSON.stringify(this.state.settings));
    }
    
    loadSettings() {
        const saved = localStorage.getItem('quizio-settings');
        if (saved) {
            this.state.settings = { ...this.state.settings, ...JSON.parse(saved) };
        }
        
        // Apply loaded settings to UI
        document.getElementById('difficulty-select').value = this.state.settings.difficulty;
        document.getElementById('category-select').value = this.state.settings.category;
        document.getElementById('question-count').value = this.state.settings.questionCount;
        document.getElementById('timer-duration').value = this.state.settings.timerDuration;
        
        this.updateSoundButton();
    }
    
    saveStats() {
        localStorage.setItem('quizio-stats', JSON.stringify(this.state.stats));
    }
    
    loadStats() {
        const saved = localStorage.getItem('quizio-stats');
        if (saved) {
            this.state.stats = { ...this.state.stats, ...JSON.parse(saved) };
        }
    }
    
    // Utility Functions
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
    
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
    
    // Advanced Sound System
    playSound(type) {
        if (!this.state.settings.soundEnabled) return;
        
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            const filterNode = audioContext.createBiquadFilter();
            
            oscillator.connect(filterNode);
            filterNode.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            let frequency, duration, filterFreq, type_sound;
            
            switch (type) {
                case 'correct':
                    frequency = 800;
                    duration = 0.3;
                    filterFreq = 2000;
                    type_sound = 'sine';
                    break;
                case 'incorrect':
                    frequency = 300;
                    duration = 0.4;
                    filterFreq = 1000;
                    type_sound = 'sawtooth';
                    break;
                case 'timer-beep':
                    frequency = 1200;
                    duration = 0.1;
                    filterFreq = 3000;
                    type_sound = 'square';
                    break;
                case 'lifeline':
                    frequency = 600;
                    duration = 0.2;
                    filterFreq = 1500;
                    type_sound = 'triangle';
                    break;
                case 'streak':
                    frequency = 1000;
                    duration = 0.5;
                    filterFreq = 2500;
                    type_sound = 'sine';
                    break;
                default:
                    frequency = 600;
                    duration = 0.15;
                    filterFreq = 1500;
                    type_sound = 'sine';
            }
            
            oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
            oscillator.type = type_sound;
            filterNode.frequency.setValueAtTime(filterFreq, audioContext.currentTime);
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + duration);
        } catch (error) {
            console.warn('Audio context not available:', error);
        }
    }
    
    // Haptic Feedback
    addHapticFeedback(type) {
        if (!this.state.settings.hapticFeedback) return;
        
        if ('vibrate' in navigator) {
            switch (type) {
                case 'success':
                    navigator.vibrate([100, 50, 100]);
                    break;
                case 'error':
                    navigator.vibrate([200, 100, 200]);
                    break;
                case 'warning':
                    navigator.vibrate([150]);
                    break;
                case 'selection':
                    navigator.vibrate([50]);
                    break;
            }
        }
    }
    
    // Animated Score Update
    animateScoreUpdate() {
        const scoreElement = document.getElementById('current-score');
        const currentScore = parseInt(scoreElement.textContent);
        const newScore = this.state.score;
        
        if (newScore > currentScore) {
            const difference = newScore - currentScore;
            let step = 0;
            const steps = 20;
            const increment = difference / steps;
            
            const animation = setInterval(() => {
                step++;
                const animatedScore = Math.round(currentScore + (increment * step));
                scoreElement.textContent = animatedScore;
                
                // Add visual feedback
                scoreElement.style.transform = 'scale(1.1)';
                scoreElement.style.color = 'var(--accent-success)';
                
                if (step >= steps) {
                    clearInterval(animation);
                    scoreElement.style.transform = 'scale(1)';
                    scoreElement.style.color = 'var(--accent-primary)';
                }
            }, 50);
        }
    }
    
    // Toast Notifications
    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        
        container.appendChild(toast);
        
        // Trigger animation
        setTimeout(() => toast.classList.add('show'), 10);
        
        // Remove after delay
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => container.removeChild(toast), 300);
        }, 3000);
    }
    
    // Advanced Keyboard Navigation
    handleKeyboard(e) {
        if (this.state.currentScreen !== 'quiz') return;
        
        // Prevent default for our custom keys
        if (['1', '2', '3', '4', 'Enter', ' ', 'Escape'].includes(e.key)) {
            e.preventDefault();
        }
        
        switch (e.key) {
            case '1':
            case '2':
            case '3':
            case '4':
                const optionIndex = parseInt(e.key) - 1;
                const option = document.querySelector(`[data-testid="option-${optionIndex}"]`);
                if (option && !option.disabled) {
                    option.click();
                    this.addHapticFeedback('selection');
                }
                break;
            case 'Enter':
            case ' ':
                const nextButton = document.getElementById('next-question');
                if (!nextButton.disabled) {
                    nextButton.click();
                }
                break;
            case 'Escape':
                this.showScreen('home');
                break;
            case 'h':
            case 'H':
                // Help shortcut
                this.showToast('Press 1-4 to select answers, Enter for next, Esc for home', 'info');
                break;
        }
    }
    
    // Performance optimizations
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
    
    // Advanced error handling
    handleError(error, context) {
        console.error(`Error in ${context}:`, error);
        this.showToast(`An error occurred: ${error.message}`, 'error');
        
        // Send error to analytics if available
        if (typeof gtag !== 'undefined') {
            gtag('event', 'exception', {
                description: `${context}: ${error.message}`,
                fatal: false
            });
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    try {
        window.quizApp = new QuizApp();
        
        // Add service worker for offline functionality
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js').catch(err => {
                console.log('Service worker registration failed:', err);
            });
        }
        
        // Add performance monitoring
        if ('performance' in window) {
            window.addEventListener('load', () => {
                setTimeout(() => {
                    const perfData = performance.getEntriesByType('navigation')[0];
                    console.log('Page load time:', perfData.loadEventEnd - perfData.loadEventStart, 'ms');
                }, 0);
            });
        }
        
    } catch (error) {
        console.error('Failed to initialize QuizApp:', error);
        document.body.innerHTML = '<div style="padding: 20px; text-align: center;"><h1>Error Loading Quiz</h1><p>Please refresh the page or check your browser compatibility.</p></div>';
    }
});

// Handle page visibility changes with advanced features
document.addEventListener('visibilitychange', () => {
    if (!window.quizApp) return;
    
    if (document.hidden) {
        // Pause timer when page is hidden
        if (window.quizApp.state.timer) {
            window.quizApp.stopTimer();
        }
        
        // Save state when leaving
        window.quizApp.saveSettings();
        window.quizApp.saveStats();
    } else {
        // Resume timer when page becomes visible
        if (window.quizApp.state.currentScreen === 'quiz' && window.quizApp.state.timeRemaining > 0) {
            window.quizApp.startTimer();
        }
    }
});

// Handle hash changes for navigation
window.addEventListener('hashchange', () => {
    const hash = window.location.hash.slice(1);
    if (hash && window.quizApp) {
        window.quizApp.showScreen(hash);
    }
});

// Handle online/offline status
window.addEventListener('online', () => {
    if (window.quizApp) {
        window.quizApp.showToast('Connection restored!', 'success');
    }
});

window.addEventListener('offline', () => {
    if (window.quizApp) {
        window.quizApp.showToast('You are offline. Quiz will continue to work.', 'warning');
    }
});

// Handle beforeunload for data persistence
window.addEventListener('beforeunload', (e) => {
    if (window.quizApp && window.quizApp.state.currentScreen === 'quiz') {
        window.quizApp.saveSettings();
        window.quizApp.saveStats();
    }
});

// Add keyboard shortcuts help
document.addEventListener('keydown', (e) => {
    if (e.key === '?' && window.quizApp) {
        window.quizApp.showToast('Keyboard shortcuts: 1-4 (select), Enter (next), Esc (home), H (help)', 'info');
    }
});
