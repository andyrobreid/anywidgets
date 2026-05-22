# /// script
# dependencies = [
#     "marimo",
#     "polars",
# ]
# requires-python = ">=3.10"
# ///

import marimo

__generated_with = "0.23.8"
app = marimo.App(width="medium")


@app.cell
def _():
    import marimo as mo
    from anywidgets import SignalDrawWidget

    return SignalDrawWidget, mo


@app.cell
def _(SignalDrawWidget, mo):
    signal_draw = mo.ui.anywidget(SignalDrawWidget())
    signal_draw
    return (signal_draw,)


@app.cell
def _(mo, signal_draw):
    mo.ui.table(signal_draw.value.get("points", []))
    return


if __name__ == "__main__":
    app.run()
