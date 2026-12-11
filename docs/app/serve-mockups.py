"""Serves the mock-ups at http://localhost:8090/docs/app/mockups.html.

It serves the repository's files, and passes /seoul-crowd/ on to the site's dev server (port 5173).
That puts the mock-up page and the site on one address, so the page can hide the site's header
inside each phone. Start the site's dev server first.

The figures come from this repository's own `data/` folder, not from GitHub, so the mock-ups work offline.
"""
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

SITE = 'http://localhost:5173'
FIGURES = b'https://raw.githubusercontent.com/Parvis123/seoul-crowd/main/data'


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if not self.path.startswith('/seoul-crowd/'):
            return super().do_GET()
        request = urllib.request.Request(SITE + self.path, headers={'Accept': self.headers.get('Accept', '*/*')})
        try:
            with urllib.request.urlopen(request) as answer:
                body = answer.read().replace(FIGURES, b'/data')
                self.send_response(answer.status)
                self.send_header('Content-Type', answer.headers.get('Content-Type', 'application/octet-stream'))
                self.send_header('Content-Length', str(len(body)))
                self.end_headers()
                self.wfile.write(body)
        except Exception as error:  # the dev server is not running, or the file is not there
            self.send_error(502, str(error))

    def log_message(self, *args):
        pass


ThreadingHTTPServer(('127.0.0.1', 8090), Handler).serve_forever()
