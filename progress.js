const PROGRESS_API = "/api/progress";

let progress = {};


// Загружаем прогресс с сервера
async function loadProgress() {

    try {

        const response = await fetch(PROGRESS_API);

        if (!response.ok) {
            throw new Error("Не удалось загрузить progress.json");
        }

        progress = await response.json();

        if (typeof progress !== "object" || progress === null) {
            progress = {};
        }

    } catch (error) {

        console.error("Ошибка загрузки прогресса:", error);

        progress = {};
    }
}


// Сохраняем прогресс в progress.json
async function saveProgress() {

    try {

        const response = await fetch(PROGRESS_API, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(progress)
        });

        if (!response.ok) {
            throw new Error("Не удалось сохранить прогресс");
        }

    } catch (error) {

        console.error("Ошибка сохранения прогресса:", error);
    }
}


// Получаем прогресс конкретного слова
function getWordProgress(word) {

    const key = word.czech;

    if (!progress[key]) {

        progress[key] = {
            correct: 0,
            wrong: 0,
            level: 0
        };
    }

    return progress[key];
}


// Правильный ответ
async function markCorrect(word) {

    const data = getWordProgress(word);

    data.correct++;

    data.level = Math.min(
        data.level + 1,
        5
    );

    await saveProgress();
}


// Неправильный ответ
async function markWrong(word) {

    const data = getWordProgress(word);

    data.wrong++;

    data.level = Math.max(
        data.level - 2,
        0
    );

    await saveProgress();
}


// Вес слова
function getWordWeight(word) {

    const data = getWordProgress(word);

    const weights = [
        10,
        8,
        5,
        3,
        1.5,
        0.5
    ];

    return weights[data.level];
}


// Выбираем слово
function selectWord(words) {

    if (!words || words.length === 0) {
        return null;
    }

    const weightedWords = [];

    for (const word of words) {

        const weight = getWordWeight(word);

        for (let i = 0; i < weight * 10; i++) {
            weightedWords.push(word);
        }
    }

    return weightedWords[
        Math.floor(
            Math.random() * weightedWords.length
        )
    ];
}