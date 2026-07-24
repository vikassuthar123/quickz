import { useCallback, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import JoinScreen from './components/JoinScreen';
import ResultsScreen from './components/ResultsScreen';
import QuizScreen from './components/QuizScreen';
import Lobby from './components/Lobby';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:4000';

const socket = io(SERVER_URL, {
  autoConnect: true,
  transports: ['websocket', 'polling']
});

export default function App() {
  const [connected, setConnected] = useState(socket.connected);
  const [roomState, setRoomState] = useState(null);
  const [question, setQuestion] = useState(null);
  const [result, setResult] = useState(null);
  const [finalLeaderboard, setFinalLeaderboard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {

    socket.on('connect', () => setConnected(true));

    socket.on('disconnect', () => setConnected(false));

    socket.on('room:update', (data) => {
      setRoomState(data);
      if (data.status === 'generating') setStarting(true);
      if (data.status === 'lobby') {
        setStarting(false);
        setQuestion(null);
        setResult(null);
        setFinalLeaderboard(null);
      }
    });

    socket.on('game:question', (data) => {
      setStarting(false);
      setResult(null);
      setQuestion(data);
    });

    socket.on('game:question_result', (data) => setResult(data));
   
    socket.on('game:over', (data) => {
      setFinalLeaderboard(data.leaderboard);
      setQuestion(null);
      setResult(null);
    });

    socket.on('error', (data) => setError(data.message));

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('room:update');
      socket.off('game:question');
      socket.off('game:question_result');
      socket.off('game:over');
      socket.off('error');
    };
  }, []);

const handleCreateRoom = useCallback(({ name, settings }) => {
    setLoading(true);
    setError('');
    socket.emit('host:create_room', { name, settings }, (res) => {
      setLoading(false);
      if (!res?.ok) setError(res?.error || 'Could not create room.');
    });
  }, []);

  const handleJoinRoom = useCallback (({name,code}) => {
    setLoading(true);
    setError('');
    socket.emit('player:join_room', {name,code}, (res) => {
      setLoading(false);
      if (!res?.ok) setError(res?.error || 'Could not join room.');

    })
  },[]);

  const handleStart = useCallback(() => {
    setStarting(true);
    socket.emit('host:start_game', {code:roomState.code}, (res) => {
      if (!res?.ok) {
        setStarting(false);
        setError(res?.error || 'Could not start game.');
      }
    })
  },[roomState])

  const handleAnswer = useCallback((optionIndex) => {
    socket.emit('player:submit_answer', {code:roomState.code, optionIndex}, (res) => {
        if (!res?.ok) setError(res?.error || 'Could not submit answer.');
    })
  },[roomState]);

  const handleNext = useCallback(()=> {
    socket.emit('host:next_question', {code: roomState.code});
  },[roomState]);

  const selfId = socket.id;
  const isHost = roomState?.hostId === selfId;

  let screen;
  if(!roomState)
  {
    screen = <JoinScreen onCreateRoom={handleCreateRoom} onJoinRoom={handleJoinRoom} loading={loading} error={error} />;
    
  }else if (finalLeaderboard) {
    screen = (
      <ResultsScreen
        finalLeaderboard={finalLeaderboard}
        selfId={selfId}
        isHost={isHost}
        onPlayAgain={handlePlayAgain}
        roomState={roomState}
      />
    );
  } else if (question || result) {
screen = (
      <QuizScreen
        question={question}
        result={result}
        roomState={roomState}
        selfId={selfId}
        isHost={isHost}
        onAnswer={handleAnswer}
        onNext={handleNext}
      />
    );
  } else {
    screen = <Lobby roomState={roomState} selfId={selfId} isHost={isHost} onStart={handleStart} starting={starting} />;
  }

 return (
    <div className="min-h-screen bg-zinc-950 text-zinc-300 font-mono flex flex-col items-center p-4 md:p-8">
      
      <div className="w-full max-w-3xl flex justify-between items-end mb-8 border-b border-zinc-800 pb-4">
        <div className="text-3xl font-bold text-zinc-100 tracking-tight">
          QUICKZ
           </div>
        <div className={`text-sm mb-1 ${connected ? 'text-green-400' : 'text-amber-400 animate-pulse'}`}>
          {connected ? 'connected' : 'reconnecting…'}
        </div>
      </div>
      
      <div className="w-full max-w-3xl flex-1 flex flex-col">
        {roomState && error && !loading && (
          <div className="bg-red-950/50 border border-red-700 text-red-300 p-4 rounded-md mb-8 text-sm shadow-inner">
            error: {error}
          </div>
        )}
        
        {screen}
        
        
      </div>

    </div>
  );
}