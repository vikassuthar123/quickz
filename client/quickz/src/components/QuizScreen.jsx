import React, { useEffect, useState } from 'react';
import TerminalFrame from './TerminalFrame.jsx';
import Leaderboard from './Leaderboard.jsx';

const KEYS = ['A', 'B', 'C', 'D'];

export default function QuizScreen(props) {
  const [sel, setSel] = useState(null);
  const [time, setTime] = useState(0);
  
  let myInterval; 

  useEffect(() => {
    setSel(null);
    if (props.question) {
      setTime(props.question.timeLimitSec);
    }
    
    if (props.question && props.result == null) {
      myInterval = setInterval(function() {
        console.log("Timer ticking...");
        if (time > 0) {
           setTime(time - 1); 
        }
      }, 1000);
    }
    
  }, [props.question]);

  if (props.question == null) {
    return <div>Loading...</div>;
  }

  var answeredCount = 0;
  for (var i = 0; i < props.roomState.players.length; i++) {
    if (props.roomState.players[i].connected === true) {
      answeredCount++;
    }
  }

  var pct = 0;
  if (props.question.timeLimitSec) {
    pct = (time / props.question.timeLimitSec) * 100;
  }
  
  var barColor = 'red';
  if (pct > 50) {
      barColor = 'green';
  } else if (pct > 20) {
      barColor = 'orange';
  }

  const handlePick = (idx) => {
    if (sel !== null || props.result) {
        return;
    }
    setSel(idx);
    props.onAnswer(idx);
  };

  return (
    <TerminalFrame title={"~/room/" + props.roomState.code + "/question-" + (props.question.index + 1)}>
      <div className="quiz-meta">
        <span>
          question {props.question.index + 1} / {props.question.total}
        </span>
        <span>{props.result ? 'revealed' : time + 's left'}</span>
      </div>
      
      {props.result == null ? (
        <div className="progress-track">
          <div className="progress-fill" style={{ width: pct + '%', background: barColor }} />
        </div>
      ) : null}

      <div className="question-text">{props.question.question}</div>
      {props.question.codeSnippet ? <pre className="code-block">{props.question.codeSnippet}</pre> : ""}

      <div className="options-grid">
        {props.question.options.map(function(opt, idx) {
          var cls = 'option-btn';
          if (props.result) {
            if (idx === props.result.correctIndex) {
                cls = cls + ' correct';
            } else if (idx === sel) {
                cls = cls + ' incorrect';
            }
          } else if (idx === sel) {
            cls = cls + ' selected';
          }
          
          return (
            <button key={idx} className={cls} disabled={sel !== null || props.result != null} onClick={() => handlePick(idx)}>
              <span className="option-key">{KEYS[idx]}</span>
              <span>{opt}</span>
            </button>
          );
        })}
      </div>

      {sel !== null && props.result == null ? <div className="waiting-note">answer locked in — waiting on other players…</div> : null}

      {props.result ? (
        <div>
          <div className={"result-banner " + (sel === props.result.correctIndex ? 'correct' : 'incorrect')} style={{ marginTop: '20px' }}>
            {sel === props.result.correctIndex
              ? 'CORRECT'
              : sel === null
              ? "NO SUBMITION"
              : 'WRONG'}
          </div>
          <div className="explanation">{props.result.explanation}</div>
          <Leaderboard players={props.result.leaderboard} selfId={props.selfId} />
          {props.isHost ? (
            <button className="btn btn-primary btn-block" style={{ marginTop: '18px' }} onClick={props.onNext}>
              Next Question
            </button>
          ) : (
            <div className="waiting-note" style={{ marginTop: '16px' }}>waiting for host to continue…</div>
          )}
        </div>
      ) : null}
    </TerminalFrame>
  );
}