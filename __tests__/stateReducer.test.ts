import { gameReducer } from '../src/state/gameReducer';
import { createInitialGameState } from '../src/game/generator';

describe('Game Reducer', () => {
  test('TAP increments moves, updates playerTaps, and updates board', () => {
    const initialState = createInitialGameState('classic', 'easy', 'test-reducer');
    const startBoard = [...initialState.board];

    const nextState = gameReducer(initialState, { type: 'TAP', payload: { index: 0 } });

    expect(nextState.moves).toBe(1);
    expect(nextState.playerTaps[0]).toBe(1);
    expect(nextState.board).not.toEqual(startBoard);
  });

  test('Taps are ignored after game is won', () => {
    const state = createInitialGameState('classic', 'easy', 'test-won');
    state.isWon = true;
    const nextState = gameReducer(state, { type: 'TAP', payload: { index: 0 } });
    expect(nextState).toBe(state);
  });

  test('HINT finds next cell and increments hintsUsed up to 3', () => {
    let state = createInitialGameState('classic', 'easy', 'test-hint');

    state = gameReducer(state, { type: 'HINT' });
    expect(state.hintsUsed).toBe(1);
    expect(state.activeHintIndex).not.toBeNull();

    state = gameReducer(state, { type: 'HINT' });
    expect(state.hintsUsed).toBe(2);

    state = gameReducer(state, { type: 'HINT' });
    expect(state.hintsUsed).toBe(3);

    // 4th hint should be ignored (MAX_HINTS = 3)
    const fourth = gameReducer(state, { type: 'HINT' });
    expect(fourth.hintsUsed).toBe(3);
  });

  test('RESTART resets moves, hints and restores initialBoard', () => {
    let state = createInitialGameState('classic', 'easy', 'test-restart');
    state = gameReducer(state, { type: 'TAP', payload: { index: 2 } });
    state = gameReducer(state, { type: 'HINT' });

    expect(state.moves).toBe(1);
    expect(state.hintsUsed).toBe(1);

    const restarted = gameReducer(state, { type: 'RESTART' });
    expect(restarted.moves).toBe(0);
    expect(restarted.hintsUsed).toBe(0);
    expect(restarted.activeHintIndex).toBeNull();
    expect(restarted.board).toEqual(restarted.initialBoard);
  });
});
