let lessons = [];
let currentLesson = null;

const lessonId = new URLSearchParams(window.location.search).get("id");

const lessonTitle = document.getElementById("lessonTitle");
const lessonTopic = document.getElementById("lessonTopic");
const wordsCount = document.getElementById("wordsCount");
const wordsList = document.getElementById("wordsList");

const wordModal = document.getElementById("wordModal");
const czechWordInput = document.getElementById("czechWord");
const russianWordInput = document.getElementById("russianWord");

const lessonModal = document.getElementById("lessonModal");
const editLessonTitle = document.getElementById("editLessonTitle");
const editLessonTopic = document.getElementById("editLessonTopic");


// =========================
// LOAD LESSONS
// =========================

async function loadLessons() {
    try {
        const response = await fetch("/api/lessons");

        if (!response.ok) {
            throw new Error("Не удалось загрузить уроки");
        }

        const data = await response.json();

        lessons = data.lessons || [];

        currentLesson = lessons.find(
            lesson => lesson.id === lessonId
        );

        if (!currentLesson) {
            lessonTitle.textContent = "Урок не найден";
            lessonTopic.textContent = "";
            wordsList.innerHTML = `
                <div class="empty-message">
                    Такой урок не существует.
                </div>
            `;
            return;
        }

        renderLesson();

    } catch (error) {
        console.error(error);

        lessonTitle.textContent = "Ошибка загрузки";

        wordsList.innerHTML = `
            <div class="empty-message">
                Не удалось загрузить урок.
            </div>
        `;
    }
}


// =========================
// RENDER LESSON
// =========================

function renderLesson() {

    lessonTitle.textContent = currentLesson.title || "Без названия";

    if (currentLesson.topic) {
        lessonTopic.textContent = currentLesson.topic;
        lessonTopic.style.display = "block";
    } else {
        lessonTopic.textContent = "";
        lessonTopic.style.display = "none";
    }

    renderWords();
    updateTestLinks();
}


// =========================
// RENDER WORDS
// =========================

function renderWords() {

    const words = currentLesson.words || [];

    wordsCount.textContent = `${words.length} ${getWordEnding(words.length)}`;

    if (words.length === 0) {

        wordsList.innerHTML = `
            <div class="empty-message">
                В этом уроке пока нет слов.
            </div>
        `;

        return;
    }


    wordsList.innerHTML = words.map((word, index) => {

        return `
            <div class="word-card">

                <div class="word-info">

                    <div class="czech-word">
                        ${escapeHtml(word.czech)}
                    </div>

                    <div class="russian-word">
                        ${escapeHtml(word.russian)}
                    </div>

                </div>

                <button
                    class="delete-word-btn"
                    data-index="${index}"
                    title="Удалить слово"
                >
                    🗑️
                </button>

            </div>
        `;

    }).join("");


    document.querySelectorAll(".delete-word-btn").forEach(button => {

        button.addEventListener("click", () => {

            const index = Number(button.dataset.index);

            deleteWord(index);

        });

    });
}


// =========================
// TEST LINKS
// =========================

function updateTestLinks() {

    const id = encodeURIComponent(currentLesson.id);

    document.getElementById("testCzRu").href =
        `test.html?lesson=${id}`;

    document.getElementById("testRuCz").href =
        `page2.html?lesson=${id}`;

    document.getElementById("testWriteRu").href =
        `mode-write.html?lesson=${id}`;

    document.getElementById("testWriteCz").href =
        `mode-write-cz.html?lesson=${id}`;
}


// =========================
// ADD WORD
// =========================

document.getElementById("addWordBtn").addEventListener("click", () => {

    czechWordInput.value = "";
    russianWordInput.value = "";

    wordModal.classList.remove("hidden");

    setTimeout(() => {
        czechWordInput.focus();
    }, 50);
});


document.getElementById("cancelWordBtn").addEventListener("click", () => {

    wordModal.classList.add("hidden");

});


document.getElementById("saveWordBtn").addEventListener("click", addWord);


async function addWord() {

    const czech = czechWordInput.value.trim();
    const russian = russianWordInput.value.trim();


    if (!czech || !russian) {

        alert("Заполни оба поля.");

        return;
    }


    if (!currentLesson.words) {
        currentLesson.words = [];
    }


    currentLesson.words.push({
        czech,
        russian
    });


    await saveLessons();

    wordModal.classList.add("hidden");

    renderWords();
}


// =========================
// DELETE WORD
// =========================

async function deleteWord(index) {

    const word = currentLesson.words[index];

    const confirmed = confirm(
        `Удалить слово "${word.czech}"?`
    );

    if (!confirmed) {
        return;
    }


    currentLesson.words.splice(index, 1);

    await saveLessons();

    renderWords();
}


// =========================
// EDIT LESSON
// =========================

document.getElementById("editLessonBtn").addEventListener("click", () => {

    editLessonTitle.value = currentLesson.title || "";
    editLessonTopic.value = currentLesson.topic || "";

    lessonModal.classList.remove("hidden");

});


document.getElementById("cancelLessonBtn").addEventListener("click", () => {

    lessonModal.classList.add("hidden");

});


document.getElementById("saveLessonBtn").addEventListener("click", async () => {

    const title = editLessonTitle.value.trim();
    const topic = editLessonTopic.value.trim();


    if (!title) {

        alert("Название урока не может быть пустым.");

        return;
    }


    currentLesson.title = title;
    currentLesson.topic = topic;


    await saveLessons();

    lessonModal.classList.add("hidden");

    renderLesson();

});


// =========================
// SAVE TO GITHUB
// =========================

async function saveLessons() {

    const password = prompt(
        "Введите пароль администратора:"
    );


    if (!password) {
        return false;
    }


    try {

        const response = await fetch("/api/lessons", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                password,
                lessons
            })

        });


        const data = await response.json();


        if (!response.ok) {

            alert(
                data.error ||
                "Не удалось сохранить изменения."
            );

            return false;
        }


        return true;

    } catch (error) {

        console.error(error);

        alert(
            "Ошибка соединения с сервером."
        );

        return false;
    }
}


// =========================
// HELPERS
// =========================

function escapeHtml(text) {

    const div = document.createElement("div");

    div.textContent = text;

    return div.innerHTML;
}


function getWordEnding(number) {

    const n = Math.abs(number) % 100;

    if (n >= 11 && n <= 14) {
        return "слов";
    }

    const last = n % 10;

    if (last === 1) {
        return "слово";
    }

    if (last >= 2 && last <= 4) {
        return "слова";
    }

    return "слов";
}


// =========================
// START
// =========================

loadLessons();