import json

from odoo import http, _
from odoo.http import request


class CrosswordController(http.Controller):

    @http.route('/crossword/game/data', type='json', auth='user')
    def get_crossword_data(self, game_id=None, **kwargs):
        if not game_id:
            game = request.env['crossword.game'].search([], limit=1)
        else:
            game = request.env['crossword.game'].browse(int(game_id))

        if not game or not game.exists():
            return {
                'error': _('Game not found.'),
            }

        try:
            grid = json.loads(game.grid_data or '[]')
            solution = json.loads(game.solution_data or '[]')
        except Exception:
            return {
                'error': _('Invalid grid or solution JSON.'),
            }

        across_clues = []
        down_clues = []

        clue_number = 1

        for word in game.across_word_ids:
            across_clues.append({
                'number': clue_number,
                'definition': word.definition,
                'length': word.length,
            })
            clue_number += 1

        for word in game.down_word_ids:
            down_clues.append({
                'number': clue_number,
                'definition': word.definition,
                'length': word.length,
            })
            clue_number += 1

        return {
            'id': game.id,
            'name': game.name,
            'width': game.width,
            'height': game.height,
            'grid': grid,
            'solution': solution,
            'across_clues': across_clues,
            'down_clues': down_clues,
        }