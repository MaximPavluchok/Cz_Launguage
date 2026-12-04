const GITHUB_API = "https://api.github.com";

const OWNER = "MaximPavluchok";
const REPO = "Cz_Launguage";
const FILE_PATH = "lessons.json";
const BRANCH = "main";

function githubHeaders() {
    return {
        "Authorization": `Bearer ${process.env.GITHUB_TOKEN}`,
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json"
    };
}

async function getLessonsFile() {
    const url =
        `${GITHUB_API}/repos/${OWNER}/${REPO}/contents/${FILE_PATH}?ref=${BRANCH}`;

    const response = await fetch(url, {
        headers: githubHeaders()
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
            `GitHub GET error ${response.status}: ${errorText}`
        );
    }

    return await response.json();
}

function decodeGitHubContent(content) {
    const cleanContent = content.replace(/\n/g, "");

    return Buffer
        .from(cleanContent, "base64")
        .toString("utf-8");
}

function encodeGitHubContent(content) {
    return Buffer
        .from(content, "utf-8")
        .toString("base64");
}

module.exports = async function handler(req, res) {

    // =========================
    // GET — получить уроки
    // =========================

    if (req.method === "GET") {
        try {
            const file = await getLessonsFile();

            const jsonText = decodeGitHubContent(file.content);
            const lessons = JSON.parse(jsonText);

            return res.status(200).json(lessons);

        } catch (error) {
            console.error(error);

            return res.status(500).json({
                error: "Не удалось загрузить уроки"
            });
        }
    }


    // =========================
    // POST — сохранить уроки
    // =========================

    if (req.method === "POST") {

        try {

            // Проверяем пароль
            const password = req.body?.password;

            if (
                !process.env.LESSONS_PASSWORD ||
                password !== process.env.LESSONS_PASSWORD
            ) {
                return res.status(401).json({
                    error: "Неверный пароль"
                });
            }


            // Получаем новые данные
            const lessons = req.body?.lessons;

            if (!lessons || typeof lessons !== "object") {
                return res.status(400).json({
                    error: "Некорректные данные уроков"
                });
            }


            // Получаем текущий файл из GitHub
            const currentFile = await getLessonsFile();


            // Превращаем JSON в красивый текст
            const jsonText = JSON.stringify(
                lessons,
                null,
                2
            ) + "\n";


            // Кодируем в Base64
            const encodedContent =
                encodeGitHubContent(jsonText);


            // Отправляем изменение в GitHub
            const url =
                `${GITHUB_API}/repos/${OWNER}/${REPO}/contents/${FILE_PATH}`;


            const response = await fetch(url, {
                method: "PUT",

                headers: githubHeaders(),

                body: JSON.stringify({
                    message: "Update lessons",
                    content: encodedContent,
                    sha: currentFile.sha,
                    branch: BRANCH
                })
            });


            if (!response.ok) {
                const errorText = await response.text();

                throw new Error(
                    `GitHub PUT error ${response.status}: ${errorText}`
                );
            }


            return res.status(200).json({
                success: true
            });

        } catch (error) {

            console.error(error);

            return res.status(500).json({
                error: "Не удалось сохранить уроки"
            });
        }
    }


    // =========================
    // Остальные методы
    // =========================

    res.setHeader("Allow", ["GET", "POST"]);

    return res.status(405).json({
        error: "Метод не поддерживается"
    });
};