import { useCallback, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import JoinScreen from './components/JoinScreen';
import ResultsScreen from './components/ResultsScreen';
import QuizScreen from './components/QuizScreen';
import Lobby from './components/Lobby';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || `http://${window.location.hostname}:4000`;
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

  const handleUpdateSettings = (newSettings) => {
    if (socket && roomState) {
      socket.emit('host:update_settings', { 
        code: roomState.code, 
        settings: newSettings 
      });
    }
  };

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
    screen = <Lobby roomState={roomState} selfId={selfId} isHost={isHost} onUpdateSettings={handleUpdateSettings} onStart={handleStart} starting={starting} />;
  }

return (
    <div className="overflow-hidden min-h-[90vh] bg-gradient-to-br from-slate-50 via-white to-indigo-50/50 text-slate-800 font-sans antialiased flex flex-col items-center p-4 md:p-8 selection:bg-indigo-100">
      
      <div className="w-full max-w-3xl flex justify-between items-center ">
        
        <div className="text-4xl md:text-5xl font-black tracking-tighter bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent drop-shadow-sm">
          QUICKZ
        </div>
        
        

      </div>
      
      <div className="w-full max-w-3xl flex-1 flex flex-col">
        
        {roomState && error && !loading && (
          <div className="bg-rose-50 border-l-4 border-rose-500 text-rose-800 p-4 rounded-r-xl mb-8 text-sm shadow-sm flex items-center gap-3 font-medium animate-fade-in">
            <span className="font-extrabold flex items-center justify-center bg-rose-200 rounded-full w-6 h-6 text-rose-700">!</span>
            {error}
          </div>
        )}
        
        {screen}
        
      </div>
    </div>
  );
}