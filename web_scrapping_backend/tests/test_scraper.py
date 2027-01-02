import httpx
from tools.scraping_tools import scrape_url


def test_scrape_url_strips_scripts_and_styles(monkeypatch):
    html = """
    <html>
      <head><style>body { color: red; }</style></head>
      <body>
        <script>console.log("ignore me");</script>
        <h1>Hello World</h1>
        <p>Main content here.</p>
      </body>
    </html>
    """

    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, text=html)

    transport = httpx.MockTransport(handler)
    original_client = httpx.Client
    monkeypatch.setattr(
        httpx,
        "Client",
        lambda *args, **kwargs: original_client(transport=transport),
    )

    result = scrape_url.invoke({"url": "hhttps://godavariruchulu.shop/"})
    assert "Hello World" in result
    assert "Main content here." in result
    assert "ignore me" not in result
    assert "color: red" not in result