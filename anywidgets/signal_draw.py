"""Signal drawing widget for creating editable time-series inputs."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import anywidget
import traitlets


DEFAULT_POINTS = [
    {"t": 0.0, "value": 10.0},
    {"t": 1.0, "value": 15.0},
    {"t": 2.5, "value": 70.0},
    {"t": 5.0, "value": 60.0},
    {"t": 7.5, "value": 30.0},
    {"t": 10.0, "value": 45.0},
]


class SignalDrawWidget(anywidget.AnyWidget):
    """Draw and edit a signal over time.

    The widget renders an SVG plot with a time axis and a physical-value axis.
    Drag blank space to add/sketch points. Hover over an existing point to grab
    it, then drag to move it.

    Synced traits:
        points: list of ``{"t": seconds, "value": physical_value}`` dictionaries.
        time_max: duration of the x-axis in seconds.
        value_min: y-axis minimum.
        value_max: y-axis maximum.
        width: SVG viewBox width.
        height: SVG viewBox height.

    Examples:
        ```python
        from anywidgets import SignalDrawWidget

        widget = SignalDrawWidget(time_max=20, value_min=-10, value_max=10)
        widget
        ```
    """

    _esm = Path(__file__).parent / "static" / "signal-draw.js"
    _css = Path(__file__).parent / "static" / "signal-draw.css"

    points = traitlets.List(DEFAULT_POINTS).tag(sync=True)
    time_max = traitlets.Float(10.0).tag(sync=True)
    value_min = traitlets.Float(0.0).tag(sync=True)
    value_max = traitlets.Float(100.0).tag(sync=True)
    width = traitlets.Int(840).tag(sync=True)
    height = traitlets.Int(390).tag(sync=True)

    def __init__(
        self,
        points: list[dict[str, float]] | None = None,
        *,
        time_max: float = 10.0,
        value_min: float = 0.0,
        value_max: float = 100.0,
        width: int = 840,
        height: int = 390,
        **kwargs: Any,
    ) -> None:
        """Create a signal drawing widget."""
        super().__init__(
            points=DEFAULT_POINTS if points is None else points,
            time_max=time_max,
            value_min=value_min,
            value_max=value_max,
            width=width,
            height=height,
            **kwargs,
        )

    @property
    def data_as_polars(self):
        """Return drawn points as a Polars DataFrame with columns ``t`` and ``value``."""
        import polars as pl

        return pl.DataFrame(self.points, schema={"t": pl.Float64, "value": pl.Float64})

    @property
    def data_as_pandas(self):
        """Return drawn points as a pandas DataFrame with columns ``t`` and ``value``."""
        import pandas as pd

        return pd.DataFrame(self.points)
