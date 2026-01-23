const lottoNumbersContainer = document.getElementById('lotto-numbers');
const generateBtn = document.getElementById('generate-btn');
const themeToggleBtn = document.getElementById('theme-toggle-btn');

const generateLottoNumbers = () => {
    const numbers = new Set();
    while (numbers.size < 6) {
        numbers.add(Math.floor(Math.random() * 45) + 1);
    }
    return Array.from(numbers).sort((a, b) => a - b);
};

const displayNumbers = (numbers) => {
    lottoNumbersContainer.innerHTML = '';
    for (const number of numbers) {
        const span = document.createElement('span');
        span.textContent = number;
        lottoNumbersContainer.appendChild(span);
    }
};

const handleClick = () => {
    const numbers = generateLottoNumbers();
    displayNumbers(numbers);
};

const toggleTheme = () => {
    document.body.classList.toggle('dark-theme');
};

generateBtn.addEventListener('click', handleClick);
themeToggleBtn.addEventListener('click', toggleTheme);

// Initial generation
handleClick();
