/** @odoo-module **/

import { Component, useState, onWillStart, useRef } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";

class CrosswordsGameTemplate extends Component {
    setup() {
        this.rpc = useService("rpc");
        this.notification = useService("notification");

        this.state = useState({
            loading: true,
            gameData: null,
            error: null,
            userGrid: [],
            selectedCell: null,
            currentDirection: "across",
        });

        this.gridRef = useRef("grid");

        onWillStart(async () => {
            await this.loadGameData();
        });
    }

    getGameId() {
        const action = this.props.action || {};
        const params = action.params || {};
        const context = action.context || {};

        return (
            params.game_id ||
            context.active_id ||
            (context.active_ids && context.active_ids[0]) ||
            null
        );
    }

    async loadGameData() {
        try {
            const gameId = this.getGameId();

            const gameData = await this.rpc("/crossword/game/data", {
                game_id: gameId,
            });

            if (gameData.error) {
                this.state.error = gameData.error;
                this.state.loading = false;
                return;
            }

            const userGrid = gameData.grid.map((row) =>
                row.map((cell) => (cell === 1 ? "" : null))
            );

            this.state.gameData = gameData;
            this.state.userGrid = userGrid;
            this.state.loading = false;
        } catch (error) {
            console.error("Failed to load crossword game:", error);
            this.state.error = error.message || "Failed to load game.";
            this.state.loading = false;
        }
    }

    isWhiteCell(row, col) {
        return this.state.gameData?.grid?.[row]?.[col] === 1;
    }

    onCellClick(row, col) {
        if (!this.isWhiteCell(row, col)) {
            return;
        }

        this.state.selectedCell = { row, col };
        this.focusCell(row, col);
    }

    focusCell(row, col) {
        setTimeout(() => {
            const input = this.gridRef.el?.querySelector(
                `input[data-row="${row}"][data-col="${col}"]`
            );

            if (input) {
                input.focus();
                input.select();
            }
        }, 0);
    }

    onCellInput(row, col, ev) {
        const rawValue = ev.target.value || "";
        const value = rawValue.slice(-1).toUpperCase();

        if (!/^[A-Z]$/.test(value)) {
            this.state.userGrid[row][col] = "";
            ev.target.value = "";
            return;
        }

        this.state.userGrid[row][col] = value;
        ev.target.value = value;

        this.advanceToNextCell(row, col);
    }

    onCellKeyDown(row, col, ev) {
        if (ev.key === "Backspace") {
            if (this.state.userGrid[row][col]) {
                this.state.userGrid[row][col] = "";
                ev.target.value = "";
                ev.preventDefault();
                return;
            }

            ev.preventDefault();
            this.moveToPreviousCell(row, col);
            return;
        }

        if (ev.key === "ArrowRight") {
            ev.preventDefault();
            this.advanceToNextCell(row, col, 0, 1);
        } else if (ev.key === "ArrowLeft") {
            ev.preventDefault();
            this.advanceToNextCell(row, col, 0, -1);
        } else if (ev.key === "ArrowDown") {
            ev.preventDefault();
            this.advanceToNextCell(row, col, 1, 0);
        } else if (ev.key === "ArrowUp") {
            ev.preventDefault();
            this.advanceToNextCell(row, col, -1, 0);
        } else if (ev.key === "Tab") {
            ev.preventDefault();
            this.advanceToNextCell(row, col);
        }
    }

    advanceToNextCell(startRow, startCol, rowDelta = null, colDelta = null) {
        const gameData = this.state.gameData;

        if (rowDelta === null || colDelta === null) {
            if (this.state.currentDirection === "down") {
                rowDelta = 1;
                colDelta = 0;
            } else {
                rowDelta = 0;
                colDelta = 1;
            }
        }

        let row = startRow;
        let col = startCol;

        const maxRow = gameData.height - 1;
        const maxCol = gameData.width - 1;

        do {
            row += rowDelta;
            col += colDelta;

            if (col > maxCol) {
                col = 0;
                row += 1;
            }

            if (col < 0) {
                col = maxCol;
                row -= 1;
            }

            if (row > maxRow) {
                row = 0;
            }

            if (row < 0) {
                row = maxRow;
            }

            if (this.isWhiteCell(row, col)) {
                this.state.selectedCell = { row, col };
                this.focusCell(row, col);
                return;
            }
        } while (row !== startRow || col !== startCol);
    }

    moveToPreviousCell(startRow, startCol) {
        const gameData = this.state.gameData;

        let row = startRow;
        let col = startCol;

        const maxRow = gameData.height - 1;
        const maxCol = gameData.width - 1;

        do {
            col -= 1;

            if (col < 0) {
                col = maxCol;
                row -= 1;
            }

            if (row < 0) {
                row = maxRow;
            }

            if (this.isWhiteCell(row, col)) {
                this.state.selectedCell = { row, col };
                this.focusCell(row, col);
                return;
            }
        } while (row !== startRow || col !== startCol);
    }

    checkSolution() {
        const { gameData, userGrid } = this.state;

        let correct = true;

        for (let row = 0; row < gameData.height; row++) {
            for (let col = 0; col < gameData.width; col++) {
                if (gameData.grid[row][col] !== 1) {
                    continue;
                }

                const userChar = (userGrid[row][col] || "").toUpperCase();
                const solutionChar = (gameData.solution[row][col] || "").toUpperCase();

                if (userChar !== solutionChar) {
                    correct = false;
                    break;
                }
            }

            if (!correct) {
                break;
            }
        }

        if (correct) {
            this.notification.add("Congratulations! You solved the crossword!", {
                type: "success",
            });
        } else {
            this.notification.add("Not quite right. Keep trying!", {
                type: "warning",
            });
        }
    }

    resetGame() {
        const userGrid = this.state.gameData.grid.map((row) =>
            row.map((cell) => (cell === 1 ? "" : null))
        );

        this.state.userGrid = userGrid;
        this.state.selectedCell = null;
    }

    toggleDirection() {
        this.state.currentDirection =
            this.state.currentDirection === "across" ? "down" : "across";
    }
}

CrosswordsGameTemplate.template = "crosswords_game.crosswords_game";

registry.category("actions").add("crosswords_game", CrosswordsGameTemplate);