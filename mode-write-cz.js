const wordElement =
    document.getElementById("russian-word");

const inputElement =
    document.getElementById("answer-input");

const checkButton =
    document.getElementById("check-button");

const quizCard =
    document.getElementById("quiz-card");

const resultIconElement =
    document.getElementById("result-icon");

const resultLabelElement =
    document.getElementById("result-label");

const resultWordElement =
    document.getElementById("result-word");


let words = [];
let currentWord = null;
let locked = false;


// ================================
// Загрузка слов
// ================================

async function loadWords() {

    try {

        // Проверяем, открыт ли режим внутри конкретного урока
        const lessonId =
            new URLSearchParams(window.location.search)
                .get("lesson");


        // =========================
        // ЕСЛИ ЕСТЬ УРОК
        // =========================

        if (lessonId) {

            const response =
                await fetch("/api/lessons");


            if (!response.ok) {

                throw new Error(
                    `Ошибка загрузки уроков: ${response.status}`
                );

            }


            const data =
                await response.json();


            const lessons =
                data.lessons || [];


            const lesson =
                lessons.find(
                    item => item.id === lessonId
                );


            if (!lesson) {

                throw new Error(
                    "Урок не найден"
                );

            }


            words =
                lesson.words || [];


            if (words.length === 0) {

                throw new Error(
                    "В этом уроке пока нет слов."
                );

            }


            console.log(
                "Загружены слова урока:",
                lesson.title,
                words.length
            );

        }


        // =========================
        // ЕСЛИ УРОК НЕ УКАЗАН
        // =========================

        else {

            const response =
                await fetch("czech_russian_words.json");


            if (!response.ok) {

                throw new Error(
                    `Ошибка загрузки JSON: ${response.status}`
                );

            }


            words =
                await response.json();


            if (
                !Array.isArray(words) ||
                words.length === 0
            ) {

                throw new Error(
                    "JSON не содержит слов"
                );

            }


            console.log(
                "Загружены общие слова:",
                words.length
            );

        }


        nextQuestion();


    } catch (error) {

        console.error(error);


        wordElement.textContent =
            "Ошибка загрузки слов";


        inputElement.disabled = true;
        checkButton.disabled = true;

    }

}

// ================================
// Следующий вопрос
// ================================

function nextQuestion() {

    locked = false;

    quizCard.classList.remove("flipped");


    // Используем систему прогресса,
    // если она существует

    if (typeof selectWord === "function") {

        currentWord =
            selectWord(words);

    } else {

        currentWord =
            words[
                Math.floor(
                    Math.random() * words.length
                )
            ];
    }


    // Показываем русский перевод

    wordElement.textContent =
        currentWord.russian;


    // Сбрасываем поле

    inputElement.value = "";

    inputElement.disabled = false;
    checkButton.disabled = false;


    // Сбрасываем результат

    resultIconElement.textContent = "✓";

    resultLabelElement.textContent =
        "ПРАВИЛЬНО";

    resultWordElement.textContent =
        currentWord.czech;


    // Фокус на поле

    setTimeout(() => {
        inputElement.focus();
    }, 100);
}


// ================================
// Проверка ответа
// ================================

function checkAnswer() {

    if (locked) {
        return;
    }


    const userAnswer =
        inputElement.value
            .trim()
            .toLowerCase();


    const correctAnswer =
        currentWord.czech
            .trim()
            .toLowerCase();


    if (userAnswer === "") {
        inputElement.focus();
        return;
    }


    locked = true;


    inputElement.disabled = true;
    checkButton.disabled = true;


    const isCorrect =
        userAnswer === correctAnswer;


    // ============================
    // Правильный ответ
    // ============================

    if (isCorrect) {

        if (
            typeof markCorrect ===
            "function"
        ) {
            markCorrect(currentWord);
        }


        resultIconElement.textContent =
            "✓";

        resultLabelElement.textContent =
            "ПРАВИЛЬНО";

        resultWordElement.textContent =
            currentWord.czech;
    }


    // ============================
    // Неправильный ответ
    // ============================

    else {

        if (
            typeof markWrong ===
            "function"
        ) {
            markWrong(currentWord);
        }


        resultIconElement.textContent =
            "✕";

        resultLabelElement.textContent =
            "НЕПРАВИЛЬНО";

        resultWordElement.textContent =
            currentWord.czech;
    }


    // ============================
    // Переворачиваем карточку
    // ============================

    setTimeout(() => {

        quizCard.classList.add(
            "flipped"
        );

    }, 350);


    // ============================
    // Следующий вопрос
    // ============================

    setTimeout(() => {

        nextQuestion();

    }, 2100);
}


// ================================
// Проверка кнопкой
// ================================

checkButton.addEventListener(
    "click",
    checkAnswer
);


// ================================
// Enter
// ================================

inputElement.addEventListener(
    "keydown",
    (event) => {

        if (event.key === "Enter") {

            event.preventDefault();

            checkAnswer();
        }

    }
);


// ================================
// Запуск
// ================================

loadWords();