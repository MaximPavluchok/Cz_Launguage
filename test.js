const wordElement = document.getElementById("czech-word");
const answersElement = document.getElementById("answers");
const quizCard = document.getElementById("quiz-card");

const resultIconElement = document.getElementById("result-icon");
const resultLabelElement = document.getElementById("result-label");
const resultWordElement = document.getElementById("result-word");
const copyButton =
    document.getElementById("copy-button");

/* =========================
   Копирование слова
========================= */

copyButton.addEventListener("click", async () => {

    if (!currentWord) {
        return;
    }

    try {

        await navigator.clipboard.writeText(
            currentWord.czech
        );


        copyButton.textContent = "✓";

        copyButton.classList.add("copied");


        setTimeout(() => {

            copyButton.textContent = "⧉";

            copyButton.classList.remove("copied");

        }, 1000);


    } catch (error) {

        console.error(
            "Не удалось скопировать слово:",
            error
        );

    }

});

/* =========================
   Проверка HTML
========================= */

if (!wordElement) {
    console.error('Не найден элемент: #czech-word');
}

if (!answersElement) {
    console.error('Не найден элемент: #answers');
}

if (!quizCard) {
    console.error('Не найден элемент: #quiz-card');
}

if (!resultIconElement) {
    console.error('Не найден элемент: #result-icon');
}

if (!resultLabelElement) {
    console.error('Не найден элемент: #result-label');
}

if (!resultWordElement) {
    console.error('Не найден элемент: #result-word');
}


/* =========================
   Переменные
========================= */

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


            if (!Array.isArray(words)) {

                throw new Error(
                    "JSON должен содержать массив слов"
                );

            }


            if (words.length < 4) {

                throw new Error(
                    "В JSON должно быть минимум 4 слова"
                );

            }


            console.log(
                "Загружены общие слова:",
                words.length
            );

        }


        nextQuestion();


    } catch (error) {

        console.error(
            "Ошибка:",
            error
        );


        if (wordElement) {

            wordElement.textContent =
                "Ошибка";

        }


        if (answersElement) {

            answersElement.innerHTML = `
                <div class="error-message">
                    ${escapeHTML(error.message)}
                </div>
            `;

        }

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

    if (
        !wordElement ||
        !answersElement ||
        !quizCard
    ) {

        console.error(
            "Необходимые элементы HTML не найдены."
        );

        return;

    }


    locked = false;


    quizCard.classList.remove(
        "flipped"
    );


    currentWord =
        selectRandomWord();


    console.log(
        "Текущий вопрос:",
        currentWord
    );


    /* =========================
       Чехское слово
    ========================= */

    wordElement.textContent =
        currentWord.czech;


    /* =========================
       Правильный ответ
    ========================= */

    const correctAnswer =
        currentWord.russian;


    /* =========================
       Неправильные ответы
    ========================= */

    const wrongAnswers =
        shuffle(
            words.filter(word => {

                return (
                    word !== currentWord &&
                    word.russian !== correctAnswer
                );

            })
        )
            .slice(0, 3)
            .map(word => word.russian);


    /* =========================
       Все ответы
    ========================= */

    const answers =
        shuffle([
            correctAnswer,
            ...wrongAnswers
        ]);


    /* =========================
       Создание кнопок
    ========================= */

    answersElement.innerHTML = "";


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
        currentWord.russian;


    /* =========================
       Блокируем кнопки
    ========================= */

    buttons.forEach(
        button => {

            button.disabled = true;

        }
    );


    /* =========================
       Правильный ответ
    ========================= */

    if (isCorrect) {

        selectedButton.classList.add(
            "correct"
        );


        if (resultIconElement) {

            resultIconElement.textContent =
                "✓";

        }


        if (resultLabelElement) {

            resultLabelElement.textContent =
                "ПРАВИЛЬНО";

        }


        if (resultWordElement) {

            resultWordElement.textContent =
                currentWord.russian;

        }

    }


    /* =========================
       Неправильный ответ
    ========================= */

    else {

        selectedButton.classList.add(
            "wrong"
        );


        buttons.forEach(
            button => {

                const text =
                    button.querySelector(
                        ".answer-text"
                    );


                if (
                    text &&
                    text.textContent.trim() ===
                    currentWord.russian
                ) {

                    button.classList.add(
                        "correct"
                    );

                }

            }
        );


        if (resultIconElement) {

            resultIconElement.textContent =
                "✕";

        }


        if (resultLabelElement) {

            resultLabelElement.textContent =
                "НЕПРАВИЛЬНО";

        }


        if (resultWordElement) {

            resultWordElement.textContent =
                currentWord.russian;

        }

    }


    /* =========================
       Переворот
    ========================= */

    setTimeout(
        () => {

            quizCard.classList.add(
                "flipped"
            );

        },
        400
    );


    /* =========================
       Следующий вопрос
    ========================= */

    setTimeout(
        () => {

            nextQuestion();

        },
        2200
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