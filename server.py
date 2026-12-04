from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path


PORT = 8000
PROGRESS_FILE = Path("progress.json")


class Handler(SimpleHTTPRequestHandler):

    def do_GET(self):

        if self.path == "/api/progress":
            self.send_progress()
            return

        super().do_GET()


    def do_POST(self):

        if self.path == "/api/progress":
            self.save_progress()
            return

        self.send_error(404)


    def send_progress(self):

        try:

            if PROGRESS_FILE.exists():
                data = json.loads(
                    PROGRESS_FILE.read_text(encoding="utf-8")
                )
            else:
                data = {}

            response = json.dumps(
                data,
                ensure_ascii=False,
                indent=4
            ).encode("utf-8")

            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(response)))
            self.end_headers()

            self.wfile.write(response)

        except Exception as error:

            print("Ошибка чтения progress.json:", error)

            self.send_error(500)


    def save_progress(self):

        try:

            content_length = int(
                self.headers.get("Content-Length", 0)
            )

            body = self.rfile.read(content_length)

            data = json.loads(
                body.decode("utf-8")
            )

            PROGRESS_FILE.write_text(
                json.dumps(
                    data,
                    ensure_ascii=False,
                    indent=4
                ),
                encoding="utf-8"
            )

            response = b'{"success":true}'

            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(response)))
            self.end_headers()

            self.wfile.write(response)

            print("Progress saved")


        except Exception as error:

            print("Ошибка сохранения progress.json:", error)

            self.send_error(500)


print(f"Server started: http://localhost:{PORT}")

server = ThreadingHTTPServer(
    ("localhost", PORT),
    Handler
)

server.serve_forever()