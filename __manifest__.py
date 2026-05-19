{
    'name': 'Crosswords Game',
    'version': '16.0.1.0.0',
    'category': 'Games',
    'summary': 'Interactive crossword puzzles for Odoo',
    'description': """
        Create and play interactive crossword puzzles in Odoo.
        Features include:
        * Word and definition management
        * Grid configuration
        * Interactive gameplay
        * Solution validation
    """,
    'author': 'Gadeer Mahmoud',
    'website': 'https://github.com/Gadero5565',
    'depends': ['web'],
    'data': [
        'security/ir.model.access.csv',

        'views/crossword_word_views.xml',
        'views/crossword_game_views.xml',
        'views/crossword_actions_menus.xml',
    ],
    'assets': {
        'web.assets_backend': [
            'crossword_game/static/src/components/*.js',
            'crossword_game/static/src/components/*.xml',
            'crossword_game/static/src/components/*.css',
        ],
    },
    'installable': True,
    'application': True,
    'license': 'LGPL-3',
}