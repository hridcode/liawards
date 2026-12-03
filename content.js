console.log("liawards activated")

window.onload = () => {
    const board = document.querySelector('cg-board');
    const game = new Chess();

    const bottomClock = document.querySelector('.rclock-bottom');
    const topClock = document.querySelector('.rclock-top');

    let invert = false;

    if (bottomClock.classList.contains('rclock-black')) {
        invert = true;
    }

    let moves = [];
    let currentMove;
    let halfMoves = 0;
    
    const moveList = document.querySelector('i5d');
    let gameResult;

    let lastTime;
    let moveTimes = [];

    let gameInterval = setInterval(() => {
        if (!moveList.querySelector('app')) return;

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
            clearInterval(gameInterval);
            console.log('Game finished!');
        }
    }, 20)
}

function getMoves() {
    const moves = document.querySelectorAll('z7yx');
    return Array.from(moves).map(x => x.textContent);
}

function scanAchievements(game) {
    `
    === Achievements: ===
    
    - Pawn/bishop/rook/queen/knight/king checkmate
    - Castle checkmate
    - Smothered checkmate
    - Full house
    - Royal fork
    `

    let achievements = [];
}