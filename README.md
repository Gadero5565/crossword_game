# Crosswords Game for Odoo 16

Interactive crossword puzzle module for Odoo 16, built with Python models, JSON controllers, and an Owl client action.

The module lets internal Odoo users create crossword words, configure crossword grids, assign across/down clues, and play the crossword directly inside the Odoo backend.

## Features

- Create crossword words with definitions.
- Separate words by direction: Across or Down.
- Configure crossword games with custom width and height.
- Store grid layout as JSON.
- Store solution layout as JSON.
- Preview the grid inside the backend form.
- Validate whether configured words exist in the solution grid.
- Launch a playable crossword from a game form.
- Play using an Owl client action.
- Keyboard support for typing, arrow navigation, tab navigation, backspace, reset, and solution checking.
- Odoo notification feedback for correct and incorrect answers.

## Compatibility

- Odoo 16.0
- Backend web client
- Owl-based client action
- Python 3, as supported by Odoo 16

## Installation

1. Copy the `crossword_game` folder into your Odoo custom addons directory.

2. Make sure your Odoo configuration includes the custom addons path.

   Example:

   ```ini
   addons_path = /path/to/odoo/addons,/path/to/custom/addons
   ```

3. Restart the Odoo server.

4. Activate developer mode.

5. Update the apps list.

6. Search for **Crosswords Game**.

7. Install the module.

## How to Create a Crossword

Go to:

```text
Crosswords > Configuration > Words
```

Create the words and definitions.

Each word requires:

- Word
- Definition
- Direction: Across or Down

Then go to:

```text
Crosswords > Configuration > Games
```

Create a new game and configure:

- Game name
- Width
- Height
- Grid Data
- Solution Data
- Across Words
- Down Words

## Grid Data Format

`grid_data` must be a JSON matrix.

Use:

- `1` for white/playable cells
- `0` for black/blocked cells

Example:

```json
[
  [1, 1, 1, 0, 1, 1],
  [1, 0, 1, 0, 1, 0],
  [1, 1, 1, 1, 1, 1],
  [0, 0, 1, 0, 1, 1],
  [1, 1, 1, 1, 0, 1],
  [1, 0, 1, 1, 1, 1]
]
```

## Solution Data Format

`solution_data` must be a JSON matrix with the same shape as `grid_data`.

For white cells, add the solution letter.

For black cells, use an empty string.

Example:

```json
[
  ["C", "A", "T", "", "T", "O"],
  ["A", "", "R", "", "I", ""],
  ["R", "A", "T", "E", "S", "T"],
  ["", "", "E", "", "E", "A"],
  ["D", "O", "G", "S", "", "R"],
  ["O", "", "E", "A", "R", "S"]
]
```

## Playing a Game

Open a crossword game form and click:

```text
Play Game
```

The Owl client action opens the interactive game screen.

Players can:

- Click cells.
- Type letters.
- Use arrow keys.
- Use Tab to move forward.
- Use Backspace to clear/move backward.
- Toggle between Across and Down movement.
- Reset the game.
- Check the solution.

## License

LGPL-3

## Author

Gadeer Mahmoud

GitHub: https://github.com/Gadero5565
