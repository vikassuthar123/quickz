const config = {
    port: Number(process.env.PORT) || 4000,
    clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
    groqApiKey: process.env.GROQ_API_KEY || '',
    model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
    questionTimeSec: Number(process.env.QUESTION_TIME_SEC) || 20,
    revealDelayMs: Number(process.env.REVEAL_DELAY_MS) || 6000
};
import { generateQuestions } from './genQuestion.js';

const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const rooms = new Map();

const TOPICS = ['JavaScript','c language', 'Python', 'Data Structures & Algorithms', 'Web Development', 'SQL & Databases', 'General Programming'];

const DIFFICULTIES = ['easy', 'medium', 'hard'];


function genRoomCode() {
    let code;
    do {
        code = Array.from(
            { length: 5 },
            () => ROOM_CODE_CHARS[Math.floor(Math.random() * ROOM_CODE_CHARS.length)]).join('');



    } while (rooms.has(code))

    return code;
}

function getScore({ correct, timeTakenMs, timeLimitMs, streak }) {
    if (!correct) return 0;
    const speedFactor = Math.max(0, 1 - timeTakenMs / timeLimitMs);
    const base = 500 + Math.round(speedFactor * 500);
    const streakBonus = Math.min(streak, 5) * 50;
    return base + streakBonus;
}

function publicPlayers(room) {
    return [...room.players.values()]
        .sort((a, b) => b.score - a.score)
        .map((p, i) => ({
            id: p.id,
            name: p.name,
            score: p.score,
            streak: p.streak,
            connected: p.connected,
            rank: i + 1,
            prevRank: p.prevRank ?? i + 1
        }));
}

function clearRoomTimer(room) {
    if (room.timer) {
        clearTimeout(room.timer);
        room.timer = null;

    }
};
function roomSnapshot(room) {
  return {
    code: room.code,
    hostId: room.hostId,
    status: room.status,
    settings: room.settings,
    players: publicPlayers(room),
    questionCount: room.questions?.length || room.settings.numQuestions
  };
}

export function createRoom({ hostSocketId, hostName, settings }) {
    var roomCode = genRoomCode();
    const room =
    {
        code:roomCode,
         hostId: hostSocketId,
        status: 'lobby',
        settings:
        {
            topic: settings.topic && TOPICS.includes(settings.topic) ? settings.topic : 'General Programming',
            difficulty: DIFFICULTIES.includes(settings.difficulty) ? settings.difficulty : 'medium',
            numQuestions: Math.min(Math.max(Number(settings.numQuestions) || 8, 3), 20),
            questionTimeSec: Math.min(Math.max(Number(settings.questionTimeSec) || config.questionTimeSec, 5), 60)


        },
        players: new Map(),
        questions: [],
        currentQuestionIndex: -1,
        currentQuestionStartTime: 0,
        answers: new Map(),
        timer: null,
        createdAt: Date.now()
    };

    room.players.set(hostSocketId,
        {
            id: hostSocketId,
            name: hostName || 'host',
            score: 0,
            streak: 0,
            connected: true,
            isHost: true,
            prevRank: 1
        }
    );
    rooms.set(roomCode, room);
    return room;
}

export function getRoom(code) {
    return rooms.get((code || '').toUpperCase());
}
export function updateRoomSettings({ code, settings }) {
    const room = getRoom(code);
    if (room && room.status === 'lobby') {
        room.settings = { ...room.settings, ...settings };
    }
    return room;
}

export function joinRoom({ code, socketId, name }) {
    const room = getRoom(code);
    if (!room) return { error: 'room not found' };

    if (room.status != 'lobby') return { error: 'This game already started !, you cant join now' };

    const editedName = (name || '').trim().slice(0, 20) || 'Player';

    const nameTaken = [...room.players.values()].some(p => p.connected && p.name.toLowerCase() === editedName.toLowerCase());

    room.players.set(socketId,
        {
            id: socketId,
            name: nameTaken ? `${editedName} (${room.players.size + 1})` : editedName,
            score: 0,
            streak: 0,
            connected: true,
            isHost: false,
            prevRank: room.players.size + 1
        }
    );

    return { room };
}

export function eraseSocket(socketId) {
    for (let room of rooms.values()) {
        if (!room.players.has(socketId)) continue;

        const player = room.players.get(socketId);

        if (room.status === 'lobby') {
            room.players.delete(socketId);
        } else {
            player.connected = false;
        }

        // if (room.hostId === socketId) {
        //     const newHost = [...room.players.values()].find((p) => !p.connected);
        //     if (newHost) {

        //         room.hostId = nextHost?.id;
        //         nextHost.isHost = true;
        //     }

        // }

        if ([...room.players.values()].every((p) => !p.connected)) {
            clearRoomTimer(room);
            // room.delete(room.code);
            return { room: null, code: room.code };
        }
        return { room };
    }

    return { room: null };

}


export async function startQuiz({ code, requesterId }) {
    const room = getRoom(code);
    if (!room) return { error: 'Room not found.' };
    //   if (room.hostId !== requesterId) return { error: 'Only the host can start the game.' };


    if (room.status !== 'lobby') return { error: 'Game already started.' };

    room.status = 'generating';
    const { topic, difficulty, numQuestions } = room.settings;
    room.questions = await generateQuestions({ topic, difficulty, count: numQuestions });
    room.currentQuestionIndex = -1;

    return { room }
}

export function createQPayload(room)
{
    const q = room.questions[room.currentQuestionIndex];
    return{
        index:room.currentQuestionIndex,
        total:room.questions.length,
        question:q.question,
        codeSnippet: q.codeSnippet || '',
    options: q.options,
    timeLimitSec: room.settings.questionTimeSec
    }
}

export function nextQuestion(room)
{
    clearRoomTimer(room);
    room.currentQuestionIndex+=1;
    if(room.currentQuestionIndex >= room.questions.length)
    {
        room.status = 'finished';
        return {done:true};
    }

    room.status = 'in_progress';
    room.answers = new Map();
    room.currentQuestionStartTime = Date.now();

    const ranked = publicPlayers(room);
    ranked.forEach((p) => {
        room.players.get(p.id).prevRank = p.rank;
    });

    return {done:false, payload : createQPayload(room)};

}


export function submitAnswer({code, socketId, optionIndex})
{
    const room = getRoom(code);
    if(!room) return { error : 'Room not found'};

    if (room.answers.has(socketId)) return { error: 'Already answered.' };
  const player = room.players.get(socketId);
  const q = room.questions[room.currentQuestionIndex];
  const timeLimitMs = room.settings.questionTimeSec * 1000;
  const timeTakenMs = Math.min(Date.now() - room.currentQuestionStartTime, timeLimitMs);
  const correct = optionIndex === q.correctIndex;
  player.streak = correct ? player.streak + 1 : 0;
  const gained = getScore({ correct, timeTakenMs, timeLimitMs, streak: player.streak });
  player.score += gained;

 room.answers.set(socketId, { optionIndex, correct, gained, timeTakenMs });

  const activePlayers = [...room.players.values()].filter((p) => p.connected && !p.isHostOnlySpectator);
  const allAnswered = activePlayers.every((p) => room.answers.has(p.id));

  return { room, correct, gained, allAnswered };
}



export function createRPayload(room) {
  const q = room.questions[room.currentQuestionIndex];
  return {
    index: room.currentQuestionIndex,
    total: room.questions.length,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
    leaderboard: publicPlayers(room),
    answers: Object.fromEntries(room.answers)
  };
} 


export function markQuestionResult(room) {
  clearRoomTimer(room);
  room.status = 'question_result';
}

export function setTimer(room, fn, ms) {
  clearRoomTimer(room);
  room.timer = setTimeout(fn, ms);
}

export function snapshot(room) {
  return roomSnapshot(room);
}

export function finalPayload(room) {
  return { leaderboard: publicPlayers(room) };
}


export const TOPIC_OPTIONS = TOPICS;
export const DIFFICULTY_OPTIONS = DIFFICULTIES;
