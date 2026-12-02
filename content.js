console.log("liawards activated")

window.onload = () => {
    const board = document.querySelector('cg-board');
    const game = new Chess();

    const bottomClock = document.querySelector('.rclock-bottom');

    let invert = false;

    if (bottomClock.classList.contains('rclock-black')) {
        invert = true;
    }

    let moves = [];
    let currentMove;
    let halfMoves = 0;
    
    const moveList = document.querySelector('i5d');
    let gameResult;
    
    let gameInterval = setInterval(() => {
        // console.log('tick');
        if (!moveList.querySelector('app')) return;
        // console.log('app exists');
        moves = getMoves();
        let lastMove = moves[moves.length - 1];
        if (currentMove !== lastMove || halfMoves !== moves.length) {
            console.log('Played:', lastMove);
        }
        currentMove = lastMove;
        halfMoves = moves.length;

        gameResult = document.querySelector('.result-wrap .result');
        if (gameResult) {
            clearInterval(gameInterval);
            console.log('Game finished!');
        }
    }, 20)
}

function getMoves() {
    const moves = document.querySelectorAll('z7yx');
    return Array.from(moves).map(x => x.textContent);
}

// function getPieces(invert = false) {
//     const pieces = board.querySelectorAll('piece');
//     const squareSize = Math.floor(board.clientWidth / 8);

//     const result = [];

//     for (const piece of pieces) {
//         const [pieceColor, pieceType] = piece.classList;

//         const pieceTransform = piece.getAttribute("style");
//         console.log(piece, pieceTransform);
       
//         let pixelMatch = pieceTransform.match(/translate\((\d+)px, (\d+)px\)/)
//         let positionMatch = pieceTransform.match(/top:\s*([0-9.]+)%;\s*left:\s*([0-9.]+)%/);

//         let x;
//         let y;
//         let squareX;
//         let squareY;

//         console.log(pieceTransform, pixelMatch, positionMatch);

//         if (pixelMatch) {
//             [x, y] = pixelMatch.slice(1, 3);
//             [x, y] = [+y, +x];
//             [squareX, squareY] = [Math.floor(x / squareSize), Math.floor(y / squareSize)];
//         } else if (positionMatch) {
//             [x, y] = positionMatch.slice(1, 3);
//             [x, y] = [+y, +x];
//             [squareX, squareY] = [x / 12.5, y / 12.5];
//         }

//         squareY = 7 - squareY;

//         if (invert) {
//             squareX = 7 - squareX;
//             squareY = 7 - squareY;
//         }

//         let columns = ["a", "b", "c", "d", "e", "f", "g", "h"];

//         console.log(squareX, squareY);

//         result.push({
//             piece: pieceColor[0] + pieceType[0].toUpperCase(),
//             square: columns[squareX] + (squareY + 1)
//         });
//     }

//     return result;
// }
