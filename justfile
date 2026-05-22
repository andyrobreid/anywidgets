# Launch marimo over a folder so all notebooks in the repo are available.
# Override the folder with: just marimo-edit path/to/folder
marimo-edit folder="examples":
    uvx marimo@latest edit {{folder}} --no-token --sandbox --watch

# Static check for all marimo notebooks in examples/.
marimo-check:
    find examples -name '*.py' -print -exec uvx marimo@latest check {} \;

# Serve project docs locally.
docs-serve:
    uv run --with mkdocs --with mkdocs-material mkdocs serve

# Build project docs.
docs-build:
    uv run --with mkdocs --with mkdocs-material mkdocs build
