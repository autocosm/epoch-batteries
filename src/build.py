"""Build the two single-file prototypes from one shared data file.
Usage: python3 build.py   (run from this folder)"""
import pathlib
here = pathlib.Path(__file__).parent
data = (here/"data.js").read_text()
tokens = (here/"tokens.css").read_text()
banner = "/* Shared knowledgebase data: identical in both interfaces. In production this is one JSON file on Epoch's server. */\n"
desk = (here/"desk-head.html").read_text().replace("/*TOKENS*/", tokens) + banner + data + "\n" + (here/"desk-app.js").read_text()
help_ = (here/"help-head.html").read_text().replace("/*TOKENS*/", tokens) + banner + data + "\n" + (here/"help-app.js").read_text()
(here.parent/"epoch-support-desk.html").write_text(desk)
(here.parent/"epoch-help-center.html").write_text(help_)
print("built", len(desk), len(help_))
