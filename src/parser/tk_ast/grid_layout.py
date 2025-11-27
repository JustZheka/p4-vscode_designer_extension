from typing import Dict, List, Any


class GridLayoutAnalyzer:

    def __init__(self):
        self.grid_widgets = []
        self.cell_width = 100
        self.cell_height = 40
        self.padding_x = 10
        self.padding_y = 10

    def analyze_grid_layout(self, widgets: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        grid_widgets = []
        for w in widgets:
            placement = w.get('placement')
            if placement and placement.get('method') == 'grid':
                grid_widgets.append(w)

        if not grid_widgets:
            return widgets

        max_row = max((w['placement']['row'] for w in grid_widgets), default=0)
        max_col = max((w['placement']['column'] for w in grid_widgets), default=0)

        window_width = 800
        window_height = 600

        if max_col > 0:
            self.cell_width = (window_width - 2 * self.padding_x) // (max_col + 1)
        if max_row > 0:
            self.cell_height = (window_height - 2 * self.padding_y) // (max_row + 1)

        for widget in grid_widgets:
            placement = widget.get('placement', {})
            if not placement:
                continue
            row = placement.get('row', 0)
            col = placement.get('column', 0)

            x = col * self.cell_width + self.padding_x
            y = row * self.cell_height + self.padding_y

            width = self.cell_width * placement.get('columnspan', 1)
            height = self.cell_height * placement.get('rowspan', 1)

            widget['placement'] = {
                'method': 'place',
                'x': x,
                'y': y,
                'width': width,
                'height': height
            }

        return widgets