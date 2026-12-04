console.log("liawards activated")
    
window.onload = () => {
    const board = document.querySelector('cg-board');

    const bottomClock = document.querySelector('.rclock-bottom');
    const topClock = document.querySelector('.rclock-top');

    let invert = false;

    if (bottomClock.classList.contains('rclock-black')) {
        invert = true;
    }

    const fen = piecesToFen(getPiecesFromBoard(board, invert));
    const game = new Chess(fen);

    console.log(fen);

    let moves = [];
    let currentMove;
    let halfMoves = 0;
    
    const moveList = document.querySelector('i5d');
    let moveApp;

    let gameResult;

    let lastTime;
    let moveTimes = [];

    let mutationCallback = (mutationList, observer) => {
        if (!moveApp) {
            moveApp = moveList.querySelector('app');
            if (!moveApp) return;
        }

        moves = getMoves();
        let lastMove = moves[moves.length - 1];
        if (currentMove !== lastMove || halfMoves !== moves.length) {
            let time = Date.now();
            if (halfMoves < 2) {
                moveTimes.push(0);
                lastTime = time;
            } else {
                moveTimes.push((time - lastTime) / 1000);
                lastTime = time;
            }
            
            game.move(moves[moves.length - 1]);

            console.log(`Played: ${moves[moves.length - 1]} (FEN: ${game.fen()})`);
            console.log(`Time taken: ${moveTimes[moveTimes.length - 1]}s`);
        }

        currentMove = lastMove;
        halfMoves = moves.length;

        gameResult = document.querySelector('.result-wrap .result');

        if (gameResult) {
            console.log('Game finished!');

            const achievements = scanAchievements(game, invert ? "b" : "w", moveTimes);
            console.log(`Achievements earned: ${
                achievements.map(x => `${x.achievement} (${x.move})\n`)
            }`);

            observer.disconnect();
        }
    }

    let observer = new MutationObserver(mutationCallback);
    observer.observe(moveList, {childList: true, subtree: true});
}

function getMoves() {
    const moves = document.querySelectorAll('z7yx');
    return Array.from(moves).map(x => x.textContent);
}

function getPieces(game) {
    const files = "abcdefgh";
    const pieces = {};

    game.board().forEach((row, rowIndex) => {
        row.forEach((piece, colIndex) => {
        if (piece) {
            const square = `${files[colIndex]}${8 - rowIndex}`;
            pieces[square] = piece.color + piece.type.toUpperCase();
        }
        });
    });

    console.log(pieces);
    return pieces;
}

function piecesAround(game, square) {
    const files = "abcdefgh";
    const pieceFile = files.indexOf(square[0]);
    const pieces = [];

    for (let file = -1; file <= 1; file++) {
        for (let rank = -1; rank <= 1; rank++) {
            let squareFile = pieceFile + file;
            let squareRank = parseInt(square[1]) + rank;

            if (squareFile < 0 || squareFile >= 8 || squareRank < 0 || squareRank >= 8) {
                continue;
            }

            let newSquare = files[squareFile] + squareRank;
            if (newSquare === square) {
                continue;
            }

            let piece = game.get(newSquare);
            if (!piece) {
                pieces.push(null);
                continue;
            }
            pieces.push(piece.color + piece.type.toUpperCase());
        }
    }

    return pieces;
}

function all(array) {
    return array.filter(x => x).length === array.length;
}

function scanAchievements(game, playerColor, times) {
    `
    === Achievements: ===
    
    - Pawn/bishop/rook/queen/knight/king checkmate
    - Castle checkmate
    - Smothered checkmate
    - Full house
    - Royal fork
    `

    let achievements = [];

    const formatMove = (achievement, move, fen) => {
        return {
            'achievement': achievement,
            'move': move,
            'fen': fen
        }
    }

    const oppositeColor = playerColor === "w" ? "b" : "w";

    // Mates

    const gameHistory = game.history({ verbose: true });
    const lastMove = gameHistory[gameHistory.length - 1];

    if (lastMove.san.endsWith('#') && lastMove.color === playerColor) {
        // Piece mates
        switch (lastMove.piece) {
            case 'p':
                achievements.push(formatMove('pawn-mate', lastMove.san, lastMove.after));
                break;
            case 'r':
                achievements.push(formatMove('rook-mate', lastMove.san, lastMove.after));
                break;
            case 'b':
                achievements.push(formatMove('bishop-mate', lastMove.san, lastMove.after));
                break;
            case 'n':
                achievements.push(formatMove('knight-mate', lastMove.san, lastMove.after));
                break;
            case 'q':
                achievements.push(formatMove('queen-mate', lastMove.san, lastMove.after));
                break;
            case 'k':
                achievements.push(formatMove('king-mate', lastMove.san, lastMove.after));
                break;
        }

        const pieceDict = getPieces(game);
        const pieces = Object.values(pieceDict);

        // Bishop-knight mate
        if (pieces.includes(playerColor + 'N') && pieces.includes(playerColor + 'B') && pieces.length === 4) {
            achievements.push(formatMove('bn-mate', lastMove.san, lastMove.after));
        }

        // Smothered mate
        const kingSquare = Object.keys(pieceDict).find(k => pieceDict[k] === oppositeColor + 'K');
        const aroundKing = piecesAround(game, kingSquare);
        if (all(aroundKing.map(x => x ? x.startsWith(oppositeColor) : false))) {
            achievements.push(formatMove('smothered-mate', lastMove.san, lastMove.after));
        }

        // Trapped mate (queen, rook, bishop only)
        if (['q', 'r', 'b'].includes(lastMove.piece) && aroundKing.filter(x => x === null).length === 1 && all(aroundKing.filter(x => x).map(x => x.startsWith(oppositeColor)))) {
            achievements.push(formatMove('trapped-mate', lastMove.san, lastMove.after));
        }

    }

    return achievements;
}

function getPiecesFromBoard(board, invert = false) {
    const pieces = board.querySelectorAll('piece');
    const squareSize = Math.floor(board.clientWidth / 8);

    const result = [];

    for (const piece of pieces) {
        const [pieceColor, pieceType] = piece.classList;

        const pieceTransform = piece.getAttribute("style");
       
        let pixelMatch = pieceTransform.match(/translate\((\d+)px, (\d+)px\)/)
        let positionMatch = pieceTransform.match(/top:\s*([0-9.]+)%;\s*left:\s*([0-9.]+)%/);

        let x;
        let y;
        let squareX;
        let squareY;

        if (pixelMatch) {
            [x, y] = pixelMatch.slice(1, 3);
            [x, y] = [+y, +x];
            [squareX, squareY] = [Math.floor(x / squareSize), Math.floor(y / squareSize)];
        } else if (positionMatch) {
            [x, y] = positionMatch.slice(1, 3);
            [x, y] = [+y, +x];
            [squareX, squareY] = [x / 12.5, y / 12.5];
        }

        squareY = 7 - squareY;

        if (invert) {
            squareX = 7 - squareX;
            squareY = 7 - squareY;
        }

        let columns = ["a", "b", "c", "d", "e", "f", "g", "h"];

        const pieceTypes = {
            'rook': 'R',
            'knight': 'N',
            'bishop': 'B',
            'queen': 'Q',
            'king': 'K',
            'pawn': 'P'
        }

        result.push({
            piece: pieceColor[0] + pieceTypes[pieceType],
            square: columns[squareX] + (squareY + 1)
        });
    }

    return result;
}

function piecesToFen(pieces) {
    let board = Array.from({ length: 8 }, () => Array(8).fill(null));

    const file = "abcdefgh";

    for (let piece of pieces) {
        const square = piece.square;
        board[7 - file.indexOf(square[0])][+square[1] - 1] = piece.piece[0] === "b" ? piece.piece[1].toLowerCase() : piece.piece[1].toUpperCase();
    }

    board.reverse();

    let rowStrings = [];

    for (let row = 0; row < 8; row++) {
        let rowString = "";
        let spaces = 0;
        for (let column = 0; column < 8; column++) {
            if (board[row][column] === null) {
                spaces++;
            } else {
                if (spaces > 0) {
                    rowString += spaces;
                }
                spaces = 0;
                rowString += board[row][column];
            }
        }
        if (spaces > 0) {
            rowString += spaces;
        }
        rowString = rowString.split("").reverse().join("");
        rowStrings.push(rowString);
    }

    return rowStrings.join('/') + ' w KQkq - 0 1';
}