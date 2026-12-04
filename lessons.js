const lessonsList = document.getElementById("lessonsList");

const addLessonButton =
    document.getElementById("addLessonButton");

const lessonModal =
    document.getElementById("lessonModal");

const closeModalButton =
    document.getElementById("closeModalButton");

const cancelLessonButton =
    document.getElementById("cancelLessonButton");

const createLessonButton =
    document.getElementById("createLessonButton");

const lessonTitle =
    document.getElementById("lessonTitle");

const lessonTopic =
    document.getElementById("lessonTopic");


let lessons = [];


/* =========================================
   ЗАГРУЗКА УРОКОВ
========================================= */

async function loadLessons() {

    try {

        const response =
            await fetch("/api/lessons");

        if (!response.ok) {
            throw new Error(
                "Ошибка загрузки уроков"
            );
        }

        const data =
            await response.json();

        lessons =
            Array.isArray(data.lessons)
                ? data.lessons
                : [];

        renderLessons();

    } catch (error) {

        console.error(error);

        lessonsList.innerHTML = `
            <div class="error">
                Не удалось загрузить уроки.
            </div>
        `;
    }
}


/* =========================================
   ОТОБРАЖЕНИЕ УРОКОВ
========================================= */

function renderLessons() {

    if (lessons.length === 0) {

        lessonsList.innerHTML = `
            <div class="empty-state">

                <div class="empty-title">
                    Пока нет уроков
                </div>

                <div class="empty-text">
                    Создай первый урок после занятия
                    с репетитором.
                </div>

            </div>
        `;

        return;
    }


    lessonsList.innerHTML = "";


    lessons.forEach((lesson) => {

        const card =
            document.createElement("button");

        card.className =
            "lesson-card";


        const wordsCount =
            Array.isArray(lesson.words)
                ? lesson.words.length
                : 0;


        card.innerHTML = `

            <div class="lesson-card-main">

                <div class="lesson-title">
                    ${escapeHtml(lesson.title)}
                </div>

                ${
                    lesson.topic
                        ? `
                            <div class="lesson-topic">
                                ${escapeHtml(lesson.topic)}
                            </div>
                          `
                        : ""
                }

            </div>


            <div class="lesson-card-bottom">

                <span>
                    ${wordsCount}
                    ${
                        getWordsEnding(wordsCount)
                    }
                </span>

                <span class="lesson-arrow">
                    →
                </span>

            </div>

        `;


        card.addEventListener(
            "click",
            () => {

                window.location.href =
                    `lesson.html?id=${encodeURIComponent(
                        lesson.id
                    )}`;

            }
        );


        lessonsList.appendChild(card);

    });

}


/* =========================================
   СОЗДАНИЕ УРОКА
========================================= */

async function createLesson() {

    const title =
        lessonTitle.value.trim();

    const topic =
        lessonTopic.value.trim();


    if (!title) {

        lessonTitle.focus();

        return;
    }


    createLessonButton.disabled = true;

    createLessonButton.textContent =
        "Создание...";


    const newLesson = {

        id:
            `lesson-${Date.now()}`,

        title,

        topic,

        words: []

    };


    const updatedLessons = {

        lessons: [
            ...lessons,
            newLesson
        ]

    };


    try {

        /*
         * Пока пароль не введён,
         * API не позволит сохранить данные.
         *
         * На следующем этапе добавим
         * нормальную авторизацию.
         */

        const password =
            prompt(
                "Введите пароль администратора:"
            );


        if (password === null) {

            resetCreateButton();

            return;
        }


        const response =
            await fetch(
                "/api/lessons",
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        password,

                        lessons:
                            updatedLessons

                    })

                }
            );


        const result =
            await response.json();


        if (!response.ok) {

            throw new Error(
                result.error ||
                "Ошибка сохранения"
            );

        }


        lessons =
            updatedLessons.lessons;


        closeModal();

        renderLessons();


        /*
         * Сразу открываем созданный урок.
         */

        window.location.href =
            `lesson.html?id=${encodeURIComponent(
                newLesson.id
            )}`;


    } catch (error) {

        console.error(error);

        alert(
            error.message ||
            "Не удалось создать урок."
        );

    } finally {

        resetCreateButton();

    }

}


/* =========================================
   MODAL
========================================= */

function openModal() {

    lessonModal.classList.remove(
        "hidden"
    );

    lessonTitle.value = "";
    lessonTopic.value = "";

    setTimeout(
        () => lessonTitle.focus(),
        50
    );

}


function closeModal() {

    lessonModal.classList.add(
        "hidden"
    );

}


/* =========================================
   ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
========================================= */

function resetCreateButton() {

    createLessonButton.disabled = false;

    createLessonButton.textContent =
        "Создать";

}


function escapeHtml(value) {

    return String(value)

        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

}


function getWordsEnding(number) {

    if (number % 10 === 1 &&
        number % 100 !== 11) {

        return "слово";

    }

    if (
        number % 10 >= 2 &&
        number % 10 <= 4 &&
        (
            number % 100 < 10 ||
            number % 100 >= 20
        )
    ) {

        return "слова";

    }

    return "слов";

}


/* =========================================
   СОБЫТИЯ
========================================= */

addLessonButton.addEventListener(
    "click",
    openModal
);


closeModalButton.addEventListener(
    "click",
    closeModal
);


cancelLessonButton.addEventListener(
    "click",
    closeModal
);


createLessonButton.addEventListener(
    "click",
    createLesson
);


lessonModal.addEventListener(
    "click",
    (event) => {

        if (
            event.target === lessonModal
        ) {

            closeModal();

        }

    }
);


lessonTitle.addEventListener(
    "keydown",
    (event) => {

        if (event.key === "Enter") {

            createLesson();

        }

    }
);


/* =========================================
   START
========================================= */

loadLessons();