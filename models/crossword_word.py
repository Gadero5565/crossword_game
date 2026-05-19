import json

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError

class CrosswordWord(models.Model):
    _name = 'crossword.word'
    _description = 'Crossword Word'

    name = fields.Char('Word', required=True)
    definition = fields.Text('Definition', required=True)
    direction = fields.Selection([
        ('across', 'Across'),
        ('down', 'Down')
    ], 'Direction', required=True)
    length = fields.Integer('Length', compute='_compute_length', store=True)

    @api.depends('name')
    def _compute_length(self):
        for record in self:
            record.length = len(record.name) if record.name else 0


class CrosswordGame(models.Model):
    _name = 'crossword.game'
    _description = 'Crossword Game'

    name = fields.Char('Game Name', required=True)
    width = fields.Integer('Width', required=True, default=6)
    height = fields.Integer('Height', required=True, default=6)
    grid_data = fields.Text('Grid Data', help="JSON string representing the grid")
    solution_data = fields.Text('Solution Data', help="JSON string representing the solution")

    across_word_ids = fields.Many2many(
        'crossword.word',
        'crossword_game_across_rel',
        'game_id',
        'word_id',
        string='Across Words',
        domain=[('direction', '=', 'across')],
    )

    down_word_ids = fields.Many2many(
        'crossword.word',
        'crossword_game_down_rel',
        'game_id',
        'word_id',
        string='Down Words',
        domain=[('direction', '=', 'down')],
    )

    grid_display = fields.Text('Grid Display', compute='_compute_grid_display')

    @api.depends('grid_data')
    def _compute_grid_display(self):
        for record in self:
            if not record.grid_data:
                record.grid_display = ''
                continue

            try:
                grid = json.loads(record.grid_data)
                record.grid_display = '\n'.join(
                    ' '.join(str(cell) for cell in row)
                    for row in grid
                )
            except Exception:
                record.grid_display = 'Invalid grid data'

    def action_play_crossword(self):
        self.ensure_one()
        return {
            'type': 'ir.actions.client',
            'name': self.name,
            'tag': 'crosswords_game',
            'target': 'current',
            'params': {
                'game_id': self.id,
            },
        }

    def validate_grid_words(self):
        for game in self:
            if not game.grid_data or not game.solution_data:
                continue

            try:
                grid = json.loads(game.grid_data)
                solution = json.loads(game.solution_data)
            except Exception:
                raise ValidationError(_("Grid Data or Solution Data is not valid JSON."))

            for word in game.across_word_ids:
                if not game._validate_word_placement(word, grid, solution, 'across'):
                    raise ValidationError(_("Word '%s' does not fit in the grid.") % word.name)

            for word in game.down_word_ids:
                if not game._validate_word_placement(word, grid, solution, 'down'):
                    raise ValidationError(_("Word '%s' does not fit in the grid.") % word.name)

    def _validate_word_placement(self, word, grid, solution, direction):
        word_length = len(word.name or '')

        if not grid or not solution or not word_length:
            return False

        if direction == 'across':
            for row in range(len(grid)):
                for col in range(len(grid[0]) - word_length + 1):
                    if self._check_word_fit(word, grid, solution, row, col, 0, 1):
                        return True
        else:
            for row in range(len(grid) - word_length + 1):
                for col in range(len(grid[0])):
                    if self._check_word_fit(word, grid, solution, row, col, 1, 0):
                        return True

        return False

    def _check_word_fit(self, word, grid, solution, start_row, start_col, row_inc, col_inc):
        for i, char in enumerate(word.name or ''):
            row = start_row + i * row_inc
            col = start_col + i * col_inc

            if grid[row][col] != 1:
                return False

            solution_char = solution[row][col] or ''
            if solution_char.upper() != char.upper():
                return False

        return True