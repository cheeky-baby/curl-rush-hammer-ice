'use strict';
/* Scoring system: house count, end result, hammer transfer, match end. */
function scoreEnd() {
  const c = liveCount();
  let pts = c.pts, team = c.team;
  if (team) { score[team] += pts; hammer = team === 'red' ? 'blue' : 'red'; }
  endHistory.push(team ? { team, pts } : { team: 'blank', pts: 0 });
  if (team) scoreSound(team);
  lastScore = team ? team.toUpperCase() + ' scores ' + pts + ' in end ' + endNo + '!'
                   : 'Blank end ' + endNo + ' — hammer stays.';
  if (endNo >= ENDS) {
    winner = score.red === score.blue ? 'DRAW' : (score.red > score.blue ? 'RED WINS' : 'BLUE WINS');
    state = 'over'; setMsg(winner + ' — press R to play again.');
  } else {
    endNo++; state = 'between'; setMsg(lastScore + ' Next end starting…');
    setTimeout(() => { if (state === 'between') startEnd(); }, 2600);
  }
  updateHud();
}
