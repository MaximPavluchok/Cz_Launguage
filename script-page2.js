const wordElement =
    document.getElementById("czech-word");

const answersElement =
    document.getElementById("answers");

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


/* =========================
   Загрузка слов
========================= */

async function loadWords() {

    try {

        // Проверяем, открыт ли тест внутри конкретного урока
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


            if (words.length < 4) {

                throw new Error(
                    "В этом уроке должно быть минимум 4 слова для теста."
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
                words.length < 4
            ) {

                throw new Error(
                    "В JSON должно быть минимум 4 слова"
                );

            }


            console.log(
                "Загружены общие слова:",
                words.length
            );

        }


        /*
            Не ждём loadProgress(),
            чтобы прогресс не мог зависнуть
            и заблокировать сам тест.
        */

        nextQuestion();


    } catch (error) {

        console.error(
            "Ошибка:",
            error
        );


        wordElement.textContent =
            "Ошибка";


        answersElement.innerHTML = `
            <div class="error-message">
                ${escapeHTML(error.message)}
            </div>
        `;

    }

}

/* =========================
   Перемешивание
========================= */

function shuffle(array) {

    const result = [...array];


    for (
        let i = result.length - 1;
        i > 0;
        i--
    ) {

        const j =
            Math.floor(
                Math.random() * (i + 1)
            );


        [
            result[i],
            result[j]
        ] =
        [
            result[j],
            result[i]
        ];

    }


    return result;

}


/* =========================
   Выбор слова
========================= */

function selectRandomWord() {

    return words[
        Math.floor(
            Math.random() * words.length
        )
    ];

}


/* =========================
   Новый вопрос
========================= */

function nextQuestion() {

    locked = false;


    quizCard.classList.remove(
        "flipped"
    );


    currentWord =
        selectRandomWord();


    /*
        Показываем русский перевод.
    */

    wordElement.textContent =
        currentWord.russian;


    /*
        Правильный ответ —
        чешское слово.
    */

    const correctAnswer =
        currentWord.czech;


    /*
        Получаем 3 неправильных
        чешских варианта.
    */

    const wrongAnswers =
        shuffle(
            words.filter(word => {

                return (
                    word !== currentWord &&
                    word.czech !== correctAnswer
                );

            })
        )
        .slice(0, 3)
        .map(word => word.czech);


    /*
        Все варианты.
    */

    const answers =
        shuffle([
            correctAnswer,
            ...wrongAnswers
        ]);


    /*
        Очищаем старые кнопки.
    */

    answersElement.innerHTML = "";


    /*
        Создаём кнопки.
    */

    answers.forEach(
        (answer, index) => {

            const button =
                document.createElement("button");


            button.type = "button";


            button.className =
                "answer";


            button.innerHTML = `
                <span class="answer-number">
                    ${String(index + 1).padStart(2, "0")}
                </span>

                <span class="answer-text">
                    ${escapeHTML(answer)}
                </span>
            `;


            button.addEventListener(
                "click",
                () => {

                    checkAnswer(
                        button,
                        answer
                    );

                }
            );


            answersElement.appendChild(
                button
            );

        }
    );

}


/* =========================
   Проверка ответа
========================= */

function checkAnswer(
    selectedButton,
    selectedAnswer
) {

    if (locked) {
        return;
    }


    locked = true;


    const buttons =
        answersElement.querySelectorAll(
            ".answer"
        );


    const isCorrect =
        selectedAnswer ===
        currentWord.czech;


    /*
        Блокируем все кнопки.
    */

    buttons.forEach(
        button => {

            button.disabled = true;

        }
    );


    /* =========================
       Правильно
    ========================= */

    if (isCorrect) {

        selectedButton.classList.add(
            "correct"
        );


        resultIconElement.textContent =
            "✓";


        resultLabelElement.textContent =
            "ПРАВИЛЬНО";


        resultWordElement.textContent =
            currentWord.czech;


        /*
            Если progress.js имеет
            markCorrect() — используем.
        */

        if (
            typeof markCorrect ===
            "function"
        ) {

            markCorrect(currentWord);

        }

    }


    /* =========================
       Неправильно
    ========================= */

    else {

        selectedButton.classList.add(
            "wrong"
        );


        /*
            Показываем правильный
            вариант зелёным.
        */

        buttons.forEach(
            button => {

                const text =
                    button.querySelector(
                        ".answer-text"
                    );


                if (
                    text &&
                    text.textContent.trim() ===
                    currentWord.czech
                ) {

                    button.classList.add(
                        "correct"
                    );

                }

            }
        );


        resultIconElement.textContent =
            "✕";


        resultLabelElement.textContent =
            "НЕПРАВИЛЬНО";


        resultWordElement.textContent =
            currentWord.czech;


        /*
            Если progress.js имеет
            markWrong() — используем.
        */

        if (
            typeof markWrong ===
            "function"
        ) {

            markWrong(currentWord);

        }

    }


    /*
        Переворачиваем карточку.
    */

    setTimeout(
        () => {

            quizCard.classList.add(
                "flipped"
            );

        },
        350
    );


    /*
        Следующий вопрос.
    */

    setTimeout(
        () => {

            nextQuestion();

        },
        2100
    );

}


/* =========================
   Защита HTML
========================= */

function escapeHTML(value) {

    return String(value)
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}


/* =========================
   Запуск
========================= */

loadWords();