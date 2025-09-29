// Minimal game script (vanilla JS) for Tic-Tac-Toe with animations
(function(){
  const boardEl = document.getElementById('board');
  const statusEl = document.getElementById('status');
  const restartBtn = document.getElementById('restart');
  const resetScoresBtn = document.getElementById('resetScores');
  const toggleAI = document.getElementById('toggleAI');
  const scoreX = document.getElementById('scoreX');
  const scoreO = document.getElementById('scoreO');
  const winLine = document.getElementById('line');
  const confettiRoot = document.getElementById('confetti');

  let cells = [];
  let board = Array(9).fill(null);
  let current = 'X';
  let playing = true;
  let scores = {X:0,O:0};

  const wins = [
    [0,1,2],[3,4,5],[6,7,8], // rows
    [0,3,6],[1,4,7],[2,5,8], // cols
    [0,4,8],[2,4,6]          // diags
  ];

  function createBoard(){
    boardEl.innerHTML='';
    cells = [];
    board = Array(9).fill(null);
    for(let i=0;i<9;i++){
      const cell = document.createElement('button');
      cell.className='cell';
      cell.setAttribute('role','gridcell');
      cell.dataset.index = i;
      cell.innerHTML = `<div class="mark">&nbsp;</div>`;
      cell.addEventListener('click', onCellClick);
      boardEl.appendChild(cell);
      cells.push(cell);
    }
    playing = true;
    current = 'X';
    statusEl.textContent = 'X to play';
    hideWinLine();
  }

  function onCellClick(e){
    const idx = Number(e.currentTarget.dataset.index);
    if(!playing || board[idx]) return;
    playMove(idx, current);
    if(toggleAI.checked && playing && current === 'O'){
      // slight delay for AI
      setTimeout(()=>{ aiMove(); }, 300);
    }
  }

  function playMove(idx, player){
    board[idx] = player;
    const cell = cells[idx];
    cell.classList.add(player.toLowerCase());
    const mark = cell.querySelector('.mark');
    mark.textContent = player === 'X' ? '✕' : '○';
    // animate mark
    mark.style.transform = 'scale(.6) rotate(-8deg)';
    mark.style.opacity = '0';
    requestAnimationFrame(()=>{
      mark.style.transition = 'all 320ms cubic-bezier(.2,.9,.3,1)';
      mark.style.transform = 'scale(1) rotate(0deg)';
      mark.style.opacity = '1';
    });

    const result = checkWin();
    if(result){
      endRound(result);
    } else if(board.every(Boolean)){
      endRound({draw:true});
    } else {
      current = current === 'X' ? 'O' : 'X';
      statusEl.textContent = `${current} to play`;
      if(toggleAI.checked && current === 'O'){
        setTimeout(()=>aiMove(), 350);
      }
    }
  }

  function checkWin(){
    for(const combo of wins){
      const [a,b,c] = combo;
      if(board[a] && board[a] === board[b] && board[a] === board[c]){
        return {player: board[a], combo};
      }
    }
    return null;
  }

  function endRound(result){
    playing = false;
    if(result.draw){
      statusEl.textContent = 'Draw — play again!';
    } else {
      const {player, combo} = result;
      statusEl.textContent = `${player} wins!`;
      scores[player]++;
      scoreX.textContent = scores.X;
      scoreO.textContent = scores.O;
      animateWinLine(combo);
      burstConfetti();
    }
  }

  function animateWinLine(combo){
    // calculate positions
    const first = cells[combo[0]].getBoundingClientRect();
    const last = cells[combo[2]].getBoundingClientRect();
    const parent = boardEl.getBoundingClientRect();
    const cx1 = first.left + first.width/2 - parent.left;
    const cy1 = first.top + first.height/2 - parent.top;
    const cx2 = last.left + last.width/2 - parent.left;
    const cy2 = last.top + last.height/2 - parent.top;
    const line = winLine;
    line.style.opacity = '1';
    line.style.width = Math.hypot(cx2-cx1, cy2-cy1) + 'px';
    line.style.left = (parent.left + Math.min(cx1,cx2)) - parent.left + 'px';
    line.style.top = (parent.top + (cy1+cy2)/2) - parent.top + 'px';
    const angle = Math.atan2(cy2-cy1, cx2-cx1) * 180/Math.PI;
    line.style.transform = `translateX(${cx1}px) rotate(${angle}deg)`;
    line.style.transition = 'opacity 260ms, transform 400ms';
  }

  function hideWinLine(){
    winLine.style.opacity = '0';
    winLine.style.width = '0px';
    winLine.style.transform = 'translateX(0px) rotate(0deg)';
  }

  function aiMove(){
    if(!playing) return;
    // very simple AI: take win, block, else random
    const available = board.map((v,i)=> v?null:i).filter(v=>v!==null);
    // win
    for(const i of available){
      const copy = board.slice(); copy[i]='O';
      if(checkPotentialWin(copy,'O')) return playMove(i,'O');
    }
    // block
    for(const i of available){
      const copy = board.slice(); copy[i]='X';
      if(checkPotentialWin(copy,'X')) return playMove(i,'O');
    }
    // center
    if(available.includes(4)) return playMove(4,'O');
    // random corner preference
    const corners = available.filter(i=>[0,2,6,8].includes(i));
    if(corners.length) return playMove(corners[Math.floor(Math.random()*corners.length)],'O');
    // fallback
    playMove(available[Math.floor(Math.random()*available.length)],'O');
  }

  function checkPotentialWin(arr,player){
    for(const [a,b,c] of wins){
      if(arr[a]===player && arr[b]===player && arr[c]===player) return true;
    }
    return false;
  }

  function burstConfetti(){
    confettiRoot.innerHTML='';
    confettiRoot.setAttribute('aria-hidden','false');
    const colors = ['#06b6d4','#7c3aed','#ffd166','#ff6b6b','#06d6a0'];
    const count = 36;
    const rect = document.body.getBoundingClientRect();
    for(let i=0;i<count;i++){
      const d = document.createElement('div');
      d.className='c';
      d.style.left = Math.random()*100 + '%';
      d.style.top = Math.random()*20 + '%';
      d.style.background = colors[i%colors.length];
      d.style.transform = `translateY(-20px) rotate(${Math.random()*360}deg)`;
      d.style.opacity = '1';
      confettiRoot.appendChild(d);
      // animate
      const dx = (Math.random()-0.5)*300;
      const dy = 300 + Math.random()*200;
      d.animate([
        {transform: d.style.transform, opacity:1},
        {transform: `translate(${dx}px, ${dy}px) rotate(${Math.random()*720}deg)`, opacity:0}
      ],{duration:1200+Math.random()*700,easing:'cubic-bezier(.2,.9,.3,1)'});
    }
    setTimeout(()=>{ confettiRoot.innerHTML=''; confettiRoot.setAttribute('aria-hidden','true'); },1700);
  }

  restartBtn.addEventListener('click', ()=>{ createBoard(); });
  resetScoresBtn.addEventListener('click', ()=>{ scores={X:0,O:0}; scoreX.textContent='0'; scoreO.textContent='0'; createBoard(); });

  // init
  createBoard();

  // expose to window for debugging
  window.__ttt = {createBoard, playMove};
})();
