import type { MemoBoard, SudokuBoard } from "../types/sudoku";

export function createEmptyMemoBoard(): MemoBoard {
    return Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => []));
}

export function parseBoardJson(json: string): SudokuBoard {
    const parsed = JSON.parse(json);

    if (!Array.isArray(parsed) || parsed.length !== 9) {
        throw new Error("盤面JSONは9行である必要があります。");
    }

    for (const row of parsed) {
        if (!Array.isArray(row) || row.length !== 9) {
            throw new Error("盤面JSONは9×9である必要があります。");
        }

        for (const value of row) {
            if (typeof value !== "number" || value < 0 || value > 9) {
                throw new Error("盤面の値は0〜9の数値である必要があります。");
            }
        }
    }

    return parsed;
}

export function cloneBoard(board: SudokuBoard): SudokuBoard {
    return board.map((row) => [...row]);
}

export function isGivenCell(puzzle: SudokuBoard, row: number, col: number) {
    return puzzle[row][col] !== 0;
}

export function isBoardCleared(board: SudokuBoard, solution: SudokuBoard) {
    return board.every((row, rowIndex) =>
        row.every((value, colIndex) => value === solution[rowIndex][colIndex]),
    );
}

export function countFilledCells(board: SudokuBoard, puzzle: SudokuBoard) {
    let count = 0;

    for (let row = 0; row < 9; row += 1) {
        for (let col = 0; col < 9; col += 1) {
            if (puzzle[row][col] === 0 && board[row][col] !== 0) {
                count += 1;
            }
        }
    }

    return count;
}

export function getGivensCount(puzzle: SudokuBoard) {
    return puzzle.flat().filter((value) => value !== 0).length;
}

export function createInitialBoardFromPuzzle(puzzle: SudokuBoard): SudokuBoard {
    return cloneBoard(puzzle);
}

type ValidationResult = {
    ok: boolean;
    message?: string;
};

export function validateStageBoards(
    puzzle: SudokuBoard,
    solution: SudokuBoard,
): ValidationResult {
    const puzzleValidation = validateNoDuplicateNumbers(puzzle, "問題");
    if (!puzzleValidation.ok) {
        return puzzleValidation;
    }

    const solutionValidation = validateNoDuplicateNumbers(solution, "解答");
    if (!solutionValidation.ok) {
        return solutionValidation;
    }

    const consistencyValidation = validatePuzzleMatchesSolution(
        puzzle,
        solution,
    );
    if (!consistencyValidation.ok) {
        return consistencyValidation;
    }

    return { ok: true };
}

function validateNoDuplicateNumbers(
    board: SudokuBoard,
    label: string,
): ValidationResult {
    // 行チェック
    for (let row = 0; row < 9; row += 1) {
        const duplicatedNumber = findDuplicatedNumber(board[row]);

        if (duplicatedNumber !== null) {
            return {
                ok: false,
                message: `${label}の${row + 1}行目に同じ数字「${duplicatedNumber}」が存在します。`,
            };
        }
    }

    // 列チェック
    for (let col = 0; col < 9; col += 1) {
        const values: number[] = [];

        for (let row = 0; row < 9; row += 1) {
            values.push(board[row][col]);
        }

        const duplicatedNumber = findDuplicatedNumber(values);

        if (duplicatedNumber !== null) {
            return {
                ok: false,
                message: `${label}の${col + 1}列目に同じ数字「${duplicatedNumber}」が存在します。`,
            };
        }
    }

    // 3×3マスチェック
    for (let boxRow = 0; boxRow < 3; boxRow += 1) {
        for (let boxCol = 0; boxCol < 3; boxCol += 1) {
            const values: number[] = [];

            for (let row = boxRow * 3; row < boxRow * 3 + 3; row += 1) {
                for (let col = boxCol * 3; col < boxCol * 3 + 3; col += 1) {
                    values.push(board[row][col]);
                }
            }

            const duplicatedNumber = findDuplicatedNumber(values);

            if (duplicatedNumber !== null) {
                return {
                    ok: false,
                    message: `${label}の${boxRow + 1}段目・${boxCol + 1}列目の3×3マス内に同じ数字「${duplicatedNumber}」が存在します。`,
                };
            }
        }
    }

    return { ok: true };
}

function findDuplicatedNumber(values: number[]): number | null {
    const seen = new Set<number>();

    for (const value of values) {
        // 0 は空白マスとして扱うため、重複チェック対象外
        if (value === 0) {
            continue;
        }

        if (seen.has(value)) {
            return value;
        }

        seen.add(value);
    }

    return null;
}

function validatePuzzleMatchesSolution(
    puzzle: SudokuBoard,
    solution: SudokuBoard,
): ValidationResult {
    for (let row = 0; row < 9; row += 1) {
        for (let col = 0; col < 9; col += 1) {
            const puzzleValue = puzzle[row][col];
            const solutionValue = solution[row][col];

            // 問題側が空欄ならチェック不要
            if (puzzleValue === 0) {
                continue;
            }

            if (puzzleValue !== solutionValue) {
                return {
                    ok: false,
                    message: `問題の${row + 1}行${col + 1}列の数字「${puzzleValue}」と、解答の同じ位置の数字「${solutionValue}」が一致していません。`,
                };
            }
        }
    }

    return { ok: true };
}

export function getAutoMemoNumbers(
    board: SudokuBoard,
    row: number,
    col: number,
): number[] {
    if (board[row][col] !== 0) {
        return [];
    }

    const usedNumbers = new Set<number>();

    // 同じ行にある数字を除外対象にする
    for (let currentCol = 0; currentCol < 9; currentCol += 1) {
        const value = board[row][currentCol];

        if (value >= 1 && value <= 9) {
            usedNumbers.add(value);
        }
    }

    // 同じ列にある数字を除外対象にする
    for (let currentRow = 0; currentRow < 9; currentRow += 1) {
        const value = board[currentRow][col];

        if (value >= 1 && value <= 9) {
            usedNumbers.add(value);
        }
    }

    // 同じ3×3マスにある数字を除外対象にする
    const blockStartRow = Math.floor(row / 3) * 3;
    const blockStartCol = Math.floor(col / 3) * 3;

    for (
        let currentRow = blockStartRow;
        currentRow < blockStartRow + 3;
        currentRow += 1
    ) {
        for (
            let currentCol = blockStartCol;
            currentCol < blockStartCol + 3;
            currentCol += 1
        ) {
            const value = board[currentRow][currentCol];

            if (value >= 1 && value <= 9) {
                usedNumbers.add(value);
            }
        }
    }

    return [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(
        (number) => !usedNumbers.has(number),
    );
}

export function createAutoMemoBoard(board: SudokuBoard): MemoBoard {
    return board.map((rowValues, row) =>
        rowValues.map((_, col) => getAutoMemoNumbers(board, row, col)),
    );
}

export function fillSingleCandidateCells(board: SudokuBoard): {
    nextBoard: SudokuBoard;
    filledCount: number;
} {
    const nextBoard = cloneBoard(board);
    let filledCount = 0;
    let changed = true;

    while (changed) {
        changed = false;

        for (let row = 0; row < 9; row += 1) {
            for (let col = 0; col < 9; col += 1) {
                if (nextBoard[row][col] !== 0) {
                    continue;
                }

                const candidates = getAutoMemoNumbers(nextBoard, row, col);

                if (candidates.length === 1) {
                    nextBoard[row][col] = candidates[0];
                    filledCount += 1;
                    changed = true;
                }
            }
        }
    }

    return {
        nextBoard,
        filledCount,
    };
}

export function fillOneSingleCandidateCell(board: SudokuBoard): {
    nextBoard: SudokuBoard;
    filledCell: {
        row: number;
        col: number;
        value: number;
    } | null;
} {
    const nextBoard = cloneBoard(board);

    for (let row = 0; row < 9; row += 1) {
        for (let col = 0; col < 9; col += 1) {
            if (nextBoard[row][col] !== 0) {
                continue;
            }

            const candidates = getAutoMemoNumbers(nextBoard, row, col);

            if (candidates.length === 1) {
                const value = candidates[0];

                nextBoard[row][col] = value;

                return {
                    nextBoard,
                    filledCell: {
                        row,
                        col,
                        value,
                    },
                };
            }
        }
    }

    return {
        nextBoard,
        filledCell: null,
    };
}
