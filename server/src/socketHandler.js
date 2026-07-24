
import {
    createRoom,
    getRoom,
    joinRoom,
    eraseSocket,
    startQuiz,
    nextQuestion,
    submitAnswer,
    createRPayload,
    markQuestionResult,
    setTimer,
    snapshot,
    finalPayload,
    TOPIC_OPTIONS,
    updateRoomSettings,
    DIFFICULTY_OPTIONS
} from './quizManager.js';

const config = {
    port: Number(process.env.PORT) || 4000,
    clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
    groqApiKey: process.env.GROQ_API_KEY || '',
    model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
    questionTimeSec: Number(process.env.QUESTION_TIME_SEC) || 20,
    revealDelayMs: Number(process.env.REVEAL_DELAY_MS) || 6000
};


function revealResults(io, room) {
    markQuestionResult(room);
    io.to(room.code).emit('game:question_result', createRPayload(room));
                    io.to(room.code).emit('room:update', snapshot(room));

  setTimer(room, () => goToNextQuestion(io, room), config.revealDelayMs);
}

function goToNextQuestion(io, room) {
    const result = nextQuestion(room);
    if (result.done) {
        io.to(room.code).emit('game:over', finalPayload(room));
                        io.to(room.code).emit('room:update', snapshot(room));

        return;
    }
    io.to(room.code).emit('game:question', result.payload);
                    io.to(room.code).emit('room:update', snapshot(room));

    setTimer(room, () => revealResults(io, room), result.payload.timeLimitSec * 1000);
}


export function connectSocketHandler(io) {
    io.on('connection', (socket) => {
        socket.emit('quiz:options', { topic: TOPIC_OPTIONS, difficulties: DIFFICULTY_OPTIONS })

        socket.on("host:create_room", ({ name, settings }, ack) => {
            const room = createRoom({ hostSocketId: socket.id, hostName: name, settings: settings || {} });

            socket.join(room.code);
            ack?.({ ok: true, code: room.code });

            io.to(room.code).emit('room:update', snapshot(room));


 });

 
        socket.on('host:update_settings', ({ code, settings }, ack) => {
            const room = updateRoomSettings({ code, settings });
            if (room) {
               io.to(room.code).emit('room:update', snapshot(room));
                ack?.({ ok: true });
            } else {
                ack?.({ ok: false, error: 'Room not found or game already started' });
            }
        });

            socket.on("player:join_room", ({ code, name }, ack) => {
                const { room, error } = joinRoom({ code, socketId: socket.id, name });
                if (error) {
                    ack?.({ ok: false, error });
                    return;
                }

                socket.join(room.code);
                ack?.({ ok: true, code: room.code });
                io.to(room.code).emit('room:update', snapshot(room));


            });

            socket.on('host:start_game', async ({ code }, ack) => {
                const { room, error } = await startQuiz({
                    code,
                    requesterId: socket.id
                });

                if (error) {
                    ack?.({ ok: false, error });
                    return;
                }
                io.to(room.code).emit('room:update', snapshot(room));

                ack?.({ ok: true });
                goToNextQuestion(io, room);
            })



       


        // socket.on('player:submit_answer', ({ code, optionIndex }, ack) => {


        //     const result = submitAnswer({ code, socketId: socket.id });
        //     if (result.error) {
        //         ack?.({ ok: false, error: result.error });
        //         return;
        //     }
        //     ack?.({ ok: true, correct: result.correct, gained: result.gained });

        //     const room = getRoom(code);
        //     io.to(room.code).emit('room:update', snapshot(room));

        //     if (result.allAnswered) {
        //         revealResults(io, room);
        //     }

        // })

      

        socket.on('player:submit_answer', ({ code, optionIndex }, ack) => {
            
            const result = submitAnswer({ code, socketId: socket.id, optionIndex });
            
            if (result.error) {
                ack?.({ ok: false, error: result.error });
                return;
            }
            ack?.({ ok: true, correct: result.correct, gained: result.gained });

            const room = getRoom(code);
            io.to(room.code).emit('room:update', snapshot(room));

            if (result.allAnswered) {
                revealResults(io, room);
            }
        });

        socket.on('host:next_question', ({ code } = {}, ack) => {
            const room = getRoom(code);
            if (!room) return ack?.({ ok: false, error: 'Room not found.' });
           
            
            goToNextQuestion(io, room);
            ack?.({ ok: true });
        });


        socket.on('disconnect', () => {
            const { room } = eraseSocket(socket.id);
            if (room) {
                io.to(room.code).emit('room:update', snapshot(room));
            };
        });

    });

}